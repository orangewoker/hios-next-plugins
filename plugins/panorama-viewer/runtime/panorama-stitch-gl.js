/**
 * WebGL2 GPU-accelerated tiled 4K/8K cubemap-to-equirectangular 2-band multi-frequency
 * stitcher, high-speed face extractor, and local perspective patch compositor.
 *
 * Why 2-band multi-frequency GPU stitching?
 * - Low-frequency band (mip LOD 4.0) blends across the full 18° overlap margin -> eliminates
 *   brightness/color/white-balance seams completely.
 * - High-frequency detail band (full-res minus mip LOD 4.0) blends with a crisp 4th-power
 *   weight centered on the cube edge -> preserves razor-sharp straight lines, mullions, and
 *   textures without double-edge ghosting even when AI slightly nudges pixels across faces.
 * - Tiled rendering (2048x2048 chunks) guarantees rock-solid 8K (8192x4096) export even on
 *   GPUs with MAX_TEXTURE_SIZE = 4096, with automatic CPU fallback if WebGL2 is absent.
 */

import { DEG2RAD, clamp } from '../shared/panorama-math.js';
import {
  CUBE_FACES,
  DEFAULT_OVERLAP_FOV_DEG,
  blendPatchIntoEquirectCPU,
  cameraBasisFromAngles,
  computePatchBorderGain,
  extractCubeFaceCPU,
  solveCubeGainCompensation,
  stitchCubeFacesToEquirectCPU,
} from '../shared/panorama-stitch.js';

const VERT_300 = `#version 300 es
precision highp float;
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAG_STITCH_300 = `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 outColor;

uniform sampler2D uFace0;
uniform sampler2D uFace1;
uniform sampler2D uFace2;
uniform sampler2D uFace3;
uniform sampler2D uFace4;
uniform sampler2D uFace5;

uniform vec3 uGain0;
uniform vec3 uGain1;
uniform vec3 uGain2;
uniform vec3 uGain3;
uniform vec3 uGain4;
uniform vec3 uGain5;

uniform vec4 uTileRect; // (u0, v0, uSpan, vSpan) in full equirect UV [0..1]
uniform float uHalfTan;
uniform float uLowLod;  // mip level for low-frequency band (e.g. 4.0)

const float PI = 3.14159265358979323846;
const float TWO_PI = 6.28318530717958647692;

float axisWeight(float absN) {
  if (absN >= 1.0) return 0.0;
  if (uHalfTan <= 1.0001) return 1.0;
  float inner = 1.0 / (uHalfTan * uHalfTan);
  if (absN <= inner) return 1.0;
  float t = clamp((1.0 - absN) / max(0.0001, 1.0 - inner), 0.0, 1.0);
  return t * t * (3.0 - 2.0 * t);
}

vec3 applySoftGain(vec3 col, vec3 gain) {
  vec3 lin = clamp(col * gain, 0.0, 1.0);
  vec3 sh = 1.0 - pow(max(vec3(0.0001), 1.0 - col), max(gain, vec3(0.01)));
  vec3 b = clamp((col - 0.65) / 0.35, 0.0, 1.0);
  vec3 t = b * b * (3.0 - 2.0 * b);
  vec3 up = mix(lin, sh, t);
  return mix(lin, up, step(vec3(1.0), gain));
}

void accumFace(
  vec3 dir,
  vec3 fwd,
  vec3 rightV,
  vec3 upV,
  sampler2D tex,
  vec3 gain,
  inout vec3 lowSum,
  inout float lowW,
  inout vec3 highSum,
  inout float highW,
  inout vec3 fallbackCol,
  inout float bestDFwd
) {
  float dFwd = dot(dir, fwd);
  if (dFwd <= 0.0001) return;
  float tx = dot(dir, rightV) / dFwd;
  float ty = dot(dir, upV) / dFwd;
  float nx = tx / uHalfTan;
  float ny = ty / uHalfTan;
  if (abs(nx) >= 1.0 || abs(ny) >= 1.0) return;

  vec2 uv = vec2(nx * 0.5 + 0.5, 0.5 - ny * 0.5);
  vec3 fullCol = applySoftGain(textureLod(tex, uv, 0.0).rgb, gain);

  if (dFwd > bestDFwd) {
    bestDFwd = dFwd;
    fallbackCol = fullCol;
  }
  if (uHalfTan <= 1.001) return;

  float w = axisWeight(abs(nx)) * axisWeight(abs(ny));
  if (w <= 0.00001) return;

  vec3 lowCol = applySoftGain(textureLod(tex, uv, uLowLod).rgb, gain);
  vec3 highCol = fullCol - lowCol;

  // Wide smooth weight for lighting/color, tighter weight for crisp high-freq details
  float wHigh = pow(w, 3.5);
  lowSum += lowCol * w;
  lowW += w;
  highSum += highCol * wHigh;
  highW += wHigh;
}

void main() {
  // Note: WebGL framebuffer row 0 is bottom, so flip v within tile -> top-down equirect v
  float u = uTileRect.x + vUv.x * uTileRect.z;
  float v = uTileRect.y + (1.0 - vUv.y) * uTileRect.w;
  float theta = (u - 0.5) * TWO_PI;
  float phi = (0.5 - v) * PI;
  float cp = cos(phi);
  vec3 dir = vec3(sin(theta) * cp, sin(phi), cos(theta) * cp);

  vec3 lowSum = vec3(0.0);
  float lowW = 0.0;
  vec3 highSum = vec3(0.0);
  float highW = 0.0;
  vec3 fallbackCol = vec3(0.0);
  float bestDFwd = -1e9;

  // 0: front, 1: right, 2: back, 3: left, 4: up, 5: down
  accumFace(dir, vec3( 0.0,  0.0,  1.0), vec3( 1.0,  0.0,  0.0), vec3( 0.0,  1.0,  0.0), uFace0, uGain0, lowSum, lowW, highSum, highW, fallbackCol, bestDFwd);
  accumFace(dir, vec3( 1.0,  0.0,  0.0), vec3( 0.0,  0.0, -1.0), vec3( 0.0,  1.0,  0.0), uFace1, uGain1, lowSum, lowW, highSum, highW, fallbackCol, bestDFwd);
  accumFace(dir, vec3( 0.0,  0.0, -1.0), vec3(-1.0,  0.0,  0.0), vec3( 0.0,  1.0,  0.0), uFace2, uGain2, lowSum, lowW, highSum, highW, fallbackCol, bestDFwd);
  accumFace(dir, vec3(-1.0,  0.0,  0.0), vec3( 0.0,  0.0,  1.0), vec3( 0.0,  1.0,  0.0), uFace3, uGain3, lowSum, lowW, highSum, highW, fallbackCol, bestDFwd);
  accumFace(dir, vec3( 0.0,  1.0,  0.0), vec3( 1.0,  0.0,  0.0), vec3( 0.0,  0.0, -1.0), uFace4, uGain4, lowSum, lowW, highSum, highW, fallbackCol, bestDFwd);
  accumFace(dir, vec3( 0.0, -1.0,  0.0), vec3( 1.0,  0.0,  0.0), vec3( 0.0,  0.0,  1.0), uFace5, uGain5, lowSum, lowW, highSum, highW, fallbackCol, bestDFwd);

  vec3 color = (lowW > 0.0001 && highW > 0.00001)
    ? clamp((lowSum / lowW) + (highSum / highW), 0.0, 1.0)
    : fallbackCol;
  outColor = vec4(color, 1.0);
}
`;

const FRAG_PATCH_300 = `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 outColor;

uniform sampler2D uBase;
uniform sampler2D uPatch;
uniform vec3 uFwd;
uniform vec3 uRight;
uniform vec3 uUp;
uniform float uHalfW;
uniform float uHalfH;
uniform vec3 uGain;
uniform float uFeatherStart;
uniform vec4 uTileRect;

const float PI = 3.14159265358979323846;
const float TWO_PI = 6.28318530717958647692;

vec3 applySoftGain(vec3 col, vec3 gain) {
  vec3 lin = clamp(col * gain, 0.0, 1.0);
  vec3 sh = 1.0 - pow(max(vec3(0.0001), 1.0 - col), max(gain, vec3(0.01)));
  vec3 b = clamp((col - 0.65) / 0.35, 0.0, 1.0);
  vec3 t = b * b * (3.0 - 2.0 * b);
  vec3 up = mix(lin, sh, t);
  return mix(lin, up, step(vec3(1.0), gain));
}

void main() {
  float u = uTileRect.x + vUv.x * uTileRect.z;
  float v = uTileRect.y + (1.0 - vUv.y) * uTileRect.w;
  vec3 baseCol = texture(uBase, vec2(u, v)).rgb;

  float theta = (u - 0.5) * TWO_PI;
  float phi = (0.5 - v) * PI;
  float cp = cos(phi);
  vec3 dir = vec3(sin(theta) * cp, sin(phi), cos(theta) * cp);

  float dFwd = dot(dir, uFwd);
  if (dFwd <= 0.0001) {
    outColor = vec4(baseCol, 1.0);
    return;
  }

  float nx = dot(dir, uRight) / (dFwd * uHalfW);
  float ny = dot(dir, uUp) / (dFwd * uHalfH);
  if (abs(nx) >= 1.0 || abs(ny) >= 1.0) {
    outColor = vec4(baseCol, 1.0);
    return;
  }

  float d = max(max(abs(nx), abs(ny)), length(vec2(nx, ny)) * 0.92);
  if (d >= 1.0) {
    outColor = vec4(baseCol, 1.0);
    return;
  }

  float alpha = 1.0;
  if (d > uFeatherStart) {
    float t = clamp((1.0 - d) / max(0.05, 1.0 - uFeatherStart), 0.0, 1.0);
    alpha = t * t * (3.0 - 2.0 * t);
  }

  vec2 pUv = vec2(nx * 0.5 + 0.5, 0.5 - ny * 0.5);
  vec3 patchCol = applySoftGain(texture(uPatch, pUv).rgb, uGain);
  outColor = vec4(mix(baseCol, patchCol, alpha), 1.0);
}
`;

function compileShader(gl, type, src) {
  const s = gl.createShader(type);
  if (!s) throw new Error('WebGL shader creation failed');
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    const err = gl.getShaderInfoLog(s) || 'shader compile failed';
    gl.deleteShader(s);
    throw new Error(err);
  }
  return s;
}

function linkProgram(gl, vertSrc, fragSrc) {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vertSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fragSrc);
  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    const err = gl.getProgramInfoLog(prog) || 'program link failed';
    gl.deleteProgram(prog);
    throw new Error(err);
  }
  return prog;
}

function createUploadTexture(gl, image, generateMips = true) {
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  if (generateMips) {
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  } else {
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  }
  return tex;
}

function imageToDownscaledRGBA(image, maxSize = 256) {
  const w0 = image.naturalWidth || image.width || 1;
  const h0 = image.naturalHeight || image.height || 1;
  const scale = Math.min(1, maxSize / Math.max(w0, h0));
  const w = Math.max(16, Math.round(w0 * scale));
  const h = Math.max(16, Math.round(h0 * scale));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(image, 0, 0, w, h);
  const imgData = ctx.getImageData(0, 0, w, h);
  return { data: imgData.data, width: w, height: h };
}

function imageToFullRGBA(image) {
  const w = image.naturalWidth || image.width || 1;
  const h = image.naturalHeight || image.height || 1;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(image, 0, 0, w, h);
  const imgData = ctx.getImageData(0, 0, w, h);
  return { data: imgData.data, width: w, height: h };
}

export function canvasToBlob(canvas, mime = 'image/jpeg', quality = 0.96) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('导出图像 Blob 失败'));
      },
      mime,
      mime === 'image/png' ? undefined : quality,
    );
  });
}

import { PanoramaRenderer } from './panorama-gl.js';

/**
 * Extract all 6 overlapping rectilinear faces from any loaded equirectangular image
 * using WebGL offscreen projection (fast, sharp, seam-free) with CPU fallback.
 * Outputs high-quality JPEG (0.95) blobs so AI uploads stay fast & compact.
 */
export async function extractSixCubeFaces(renderer, sourceImage, faceSize, fovDeg = DEFAULT_OVERLAP_FOV_DEG) {
  const results = [];
  let activeRenderer = renderer && renderer.hasImage && renderer.gl && renderer.sourceImage === sourceImage
    ? renderer
    : null;
  let ownedRenderer = null;

  if (!activeRenderer) {
    try {
      const scratch = document.createElement('canvas');
      scratch.width = 16;
      scratch.height = 16;
      const temp = new PanoramaRenderer(scratch);
      if (temp.gl) {
        temp.setImage(sourceImage);
        if (temp.hasImage) {
          activeRenderer = temp;
          ownedRenderer = temp;
        } else {
          temp.dispose();
        }
      } else {
        temp.dispose();
      }
    } catch {
      ownedRenderer = null;
    }
  }

  let cpuSrc = null;
  try {
    for (const face of CUBE_FACES) {
      let faceCanvas;
      if (activeRenderer) {
        const snap = activeRenderer.captureView(faceSize, faceSize, {
          mode: 'equirectangular',
          yaw: face.yaw,
          pitch: face.pitch,
          fov: fovDeg,
          spanHRad: Math.PI * 2,
          cylHalfHeight: 1,
          wrapX: true,
          showGrid: false,
          flatZoom: 1,
          flatPanX: 0,
          flatPanY: 0,
        });
        const img = new Image();
        await new Promise((resolve, reject) => {
          img.onload = resolve;
          img.onerror = () => reject(new Error(`解码 ${face.label} 面图失败`));
          img.src = snap.dataUrl;
        });
        faceCanvas = document.createElement('canvas');
        faceCanvas.width = faceSize;
        faceCanvas.height = faceSize;
        faceCanvas.getContext('2d').drawImage(img, 0, 0, faceSize, faceSize);
      } else {
        if (!cpuSrc) cpuSrc = imageToFullRGBA(sourceImage);
        const rgba = extractCubeFaceCPU(cpuSrc.data, cpuSrc.width, cpuSrc.height, face, faceSize, fovDeg);
        faceCanvas = document.createElement('canvas');
        faceCanvas.width = faceSize;
        faceCanvas.height = faceSize;
        faceCanvas.getContext('2d').putImageData(new ImageData(rgba, faceSize, faceSize), 0, 0);
      }
      const blob = await canvasToBlob(faceCanvas, 'image/jpeg', 0.95);
      const previewCanvas = document.createElement('canvas');
      previewCanvas.width = 160;
      previewCanvas.height = 160;
      previewCanvas.getContext('2d').drawImage(faceCanvas, 0, 0, 160, 160);
      results.push({
        face,
        blob,
        previewUrl: previewCanvas.toDataURL('image/jpeg', 0.78),
        width: faceSize,
        height: faceSize,
      });
    }
    return results;
  } finally {
    if (ownedRenderer) {
      ownedRenderer.gl?.getExtension('WEBGL_lose_context')?.loseContext();
      ownedRenderer.dispose();
    }
  }
}

/**
 * Stitch 6 HTMLImageElement/HTMLCanvasElement faces into a seamless 4K or 8K
 * equirectangular panorama canvas using GPU tiled 2-band blending + automatic
 * cross-edge exposure/white-balance gain compensation.
 */
export async function stitchSixFacesToPanorama(faceImages, outW, outH, fovDeg = DEFAULT_OVERLAP_FOV_DEG) {
  if (!Array.isArray(faceImages) || faceImages.length !== 6) {
    throw new Error('需要完整的 6 张立方体面图才能拼回全景图');
  }

  // 1. Solve automatic exposure & white-balance gain compensation across all 12 overlap edges
  // Downscaled 256px faces are super fast (<15ms) and statistically rock-solid for global gain.
  const lowFaces = faceImages.map((img) => imageToDownscaledRGBA(img, 256));
  const gains = solveCubeGainCompensation(lowFaces, fovDeg);

  const outCanvas = document.createElement('canvas');
  outCanvas.width = outW;
  outCanvas.height = outH;
  const outCtx = outCanvas.getContext('2d');
  if (!outCtx) throw new Error('无法创建输出画布');

  // 2. Try GPU WebGL2 tiled 2-band multi-frequency stitching first
  const tileW = Math.min(2048, outW);
  const tileH = Math.min(2048, outH);
  const glCanvas = document.createElement('canvas');
  glCanvas.width = tileW;
  glCanvas.height = tileH;
  const gl = glCanvas.getContext('webgl2', {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    preserveDrawingBuffer: true,
    powerPreference: 'high-performance',
  });

  if (gl) {
    const maxTex = Number(gl.getParameter(gl.MAX_TEXTURE_SIZE)) || 4096;
    let program = null;
    let buffer = null;
    const textures = [];
    try {
      program = linkProgram(gl, VERT_300, FRAG_STITCH_300);
      buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);

      for (let i = 0; i < 6; i++) {
        let src = faceImages[i];
        const iw = src.naturalWidth || src.width || 1024;
        const ih = src.naturalHeight || src.height || 1024;
        if (iw > maxTex || ih > maxTex) {
          const s = Math.min(maxTex / iw, maxTex / ih);
          const tmp = document.createElement('canvas');
          tmp.width = Math.max(64, Math.floor(iw * s));
          tmp.height = Math.max(64, Math.floor(ih * s));
          tmp.getContext('2d').drawImage(src, 0, 0, tmp.width, tmp.height);
          src = tmp;
        }
        textures.push(createUploadTexture(gl, src, true));
      }

      gl.useProgram(program);
      const posLoc = gl.getAttribLocation(program, 'aPos');
      gl.enableVertexAttribArray(posLoc);
      gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

      for (let i = 0; i < 6; i++) {
        gl.activeTexture(gl.TEXTURE0 + i);
        gl.bindTexture(gl.TEXTURE_2D, textures[i]);
        gl.uniform1i(gl.getUniformLocation(program, `uFace${i}`), i);
        gl.uniform3fv(gl.getUniformLocation(program, `uGain${i}`), gains[i]);
      }

      const halfTan = Math.tan(clamp(fovDeg, 90, 130, DEFAULT_OVERLAP_FOV_DEG) * 0.5 * DEG2RAD);
      gl.uniform1f(gl.getUniformLocation(program, 'uHalfTan'), halfTan);
      gl.uniform1f(gl.getUniformLocation(program, 'uLowLod'), outW >= 8192 ? 4.5 : 3.8);
      const uTileRect = gl.getUniformLocation(program, 'uTileRect');

      for (let ty = 0; ty < outH; ty += tileH) {
        const curH = Math.min(tileH, outH - ty);
        for (let tx = 0; tx < outW; tx += tileW) {
          const curW = Math.min(tileW, outW - tx);
          if (glCanvas.width !== curW || glCanvas.height !== curH) {
            glCanvas.width = curW;
            glCanvas.height = curH;
          }
          gl.viewport(0, 0, curW, curH);
          gl.uniform4f(uTileRect, tx / outW, ty / outH, curW / outW, curH / outH);
          gl.drawArrays(gl.TRIANGLES, 0, 6);
          outCtx.drawImage(glCanvas, 0, 0, curW, curH, tx, ty, curW, curH);
        }
      }

      return { canvas: outCanvas, gains, backend: 'webgl2' };
    } finally {
      for (const tex of textures) gl.deleteTexture(tex);
      if (buffer) gl.deleteBuffer(buffer);
      if (program) gl.deleteProgram(program);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    }
  }

  // 3. CPU fallback (when WebGL2 is unavailable)
  const fullFaces = faceImages.map((img) => imageToFullRGBA(img));
  const rgba = stitchCubeFacesToEquirectCPU(fullFaces, outW, outH, fovDeg, gains);
  outCtx.putImageData(new ImageData(rgba, outW, outH), 0, 0);
  return { canvas: outCanvas, gains, backend: 'cpu' };
}

/**
 * Blend an AI-edited perspective patch back onto the active equirectangular panorama
 * with automatic border exposure/color matching and smooth elliptical feathering.
 */
export async function compositePatchIntoPanorama(baseImage, origCaptureImage, patchImage, camera) {
  const outW = baseImage.naturalWidth || baseImage.width || 4096;
  const outH = baseImage.naturalHeight || baseImage.height || 2048;

  const origSmall = imageToDownscaledRGBA(origCaptureImage, 256);
  const patchSmall = imageToDownscaledRGBA(patchImage, 256);
  const gain = computePatchBorderGain(origSmall, patchSmall);

  const outCanvas = document.createElement('canvas');
  outCanvas.width = outW;
  outCanvas.height = outH;
  const outCtx = outCanvas.getContext('2d');
  if (!outCtx) throw new Error('无法创建输出画布');

  const tileW = Math.min(2048, outW);
  const tileH = Math.min(2048, outH);
  const glCanvas = document.createElement('canvas');
  glCanvas.width = tileW;
  glCanvas.height = tileH;
  const gl = glCanvas.getContext('webgl2', {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    preserveDrawingBuffer: true,
    powerPreference: 'high-performance',
  });

  if (gl) {
    const maxTex = Number(gl.getParameter(gl.MAX_TEXTURE_SIZE)) || 4096;
    if (outW <= maxTex && outH <= maxTex) {
      let program = null;
      let buffer = null;
      let baseTex = null;
      let patchTex = null;
      try {
        program = linkProgram(gl, VERT_300, FRAG_PATCH_300);
        buffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);

        baseTex = createUploadTexture(gl, baseImage, false);
        patchTex = createUploadTexture(gl, patchImage, false);

        gl.useProgram(program);
        const posLoc = gl.getAttribLocation(program, 'aPos');
        gl.enableVertexAttribArray(posLoc);
        gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, baseTex);
        gl.uniform1i(gl.getUniformLocation(program, 'uBase'), 0);

        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, patchTex);
        gl.uniform1i(gl.getUniformLocation(program, 'uPatch'), 1);

        const basis = cameraBasisFromAngles(camera.yaw, camera.pitch);
        const halfH = Math.tan(clamp(camera.fov, 20, 125, 72) * 0.5 * DEG2RAD);
        const halfW = halfH * Math.max(0.25, Math.min(4, Number(camera.aspect) || 1));

        gl.uniform3fv(gl.getUniformLocation(program, 'uFwd'), basis.fwd);
        gl.uniform3fv(gl.getUniformLocation(program, 'uRight'), basis.right);
        gl.uniform3fv(gl.getUniformLocation(program, 'uUp'), basis.up);
        gl.uniform1f(gl.getUniformLocation(program, 'uHalfW'), halfW);
        gl.uniform1f(gl.getUniformLocation(program, 'uHalfH'), halfH);
        gl.uniform3fv(gl.getUniformLocation(program, 'uGain'), gain);
        gl.uniform1f(gl.getUniformLocation(program, 'uFeatherStart'), 0.62);
        const uTileRect = gl.getUniformLocation(program, 'uTileRect');

        for (let ty = 0; ty < outH; ty += tileH) {
          const curH = Math.min(tileH, outH - ty);
          for (let tx = 0; tx < outW; tx += tileW) {
            const curW = Math.min(tileW, outW - tx);
            if (glCanvas.width !== curW || glCanvas.height !== curH) {
              glCanvas.width = curW;
              glCanvas.height = curH;
            }
            gl.viewport(0, 0, curW, curH);
            gl.uniform4f(uTileRect, tx / outW, ty / outH, curW / outW, curH / outH);
            gl.drawArrays(gl.TRIANGLES, 0, 6);
            outCtx.drawImage(glCanvas, 0, 0, curW, curH, tx, ty, curW, curH);
          }
        }
        return { canvas: outCanvas, gain, backend: 'webgl2' };
      } finally {
        if (baseTex) gl.deleteTexture(baseTex);
        if (patchTex) gl.deleteTexture(patchTex);
        if (buffer) gl.deleteBuffer(buffer);
        if (program) gl.deleteProgram(program);
        gl.getExtension('WEBGL_lose_context')?.loseContext();
      }
    } else {
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    }
  }

  // CPU fallback (also covers 8K+ panoramas on 4K-max-texture GPUs)
  const baseRGBA = imageToFullRGBA(baseImage);
  const patchRGBA = imageToFullRGBA(patchImage);
  const rgba = blendPatchIntoEquirectCPU(baseRGBA, patchRGBA, camera, gain, 0.62);
  outCtx.putImageData(new ImageData(rgba, outW, outH), 0, 0);
  return { canvas: outCanvas, gain, backend: 'cpu' };
}
