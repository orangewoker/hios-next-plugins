import { DEG2RAD } from '../shared/panorama-math.js';

const VERT_300 = `#version 300 es
precision highp float;
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAG_300 = `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 outColor;

uniform sampler2D uTex;
uniform int uMode;          // 0=equirect, 1=cylindrical, 2=little-planet, 3=flat
uniform float uYaw;         // radians
uniform float uPitch;       // radians
uniform float uFov;         // vertical FOV radians
uniform float uVpAspect;    // viewport width / height
uniform float uImgAspect;   // image width / height
uniform float uSpanH;       // cylindrical horizontal angular span (radians)
uniform float uCylHalfH;    // cylindrical vertical half-height on unit cylinder
uniform float uWrapX;       // 1.0 if seamless 360 wrap, else 0.0
uniform float uShowGrid;    // 1.0 to draw horizon / azimuth / seam lines
uniform float uFlatZoom;    // flat mode zoom >= 1
uniform vec2 uFlatPan;      // flat mode pan offset in UV units
uniform vec3 uBgColor;      // neutral theme backdrop
uniform vec3 uAccentColor;  // theme accent color
uniform float uHasImage;    // 1.0 if texture uploaded

const float PI = 3.14159265358979323846;
const float TWO_PI = 6.28318530717958647692;

vec4 sampleSeamFree(vec2 uv) {
  // Prevent 1px mipmap discontinuity when atan2 wraps across u=0/1.
  float uWrapped = fract(uv.x);
  float uShifted = fract(uv.x + 0.5);
  vec2 gradU0 = vec2(dFdx(uWrapped), dFdy(uWrapped));
  vec2 gradU1 = vec2(dFdx(uShifted), dFdy(uShifted));
  vec2 gradU = dot(gradU0, gradU0) <= dot(gradU1, gradU1) ? gradU0 : gradU1;
  vec2 gradV = vec2(dFdx(uv.y), dFdy(uv.y));
  return textureGrad(uTex, vec2(uWrapped, clamp(uv.y, 0.0005, 0.9995)), vec2(gradU.x, gradV.x), vec2(gradU.y, gradV.y));
}

vec3 computeCameraRay(vec2 ndc) {
  float sy = sin(uYaw);
  float cy = cos(uYaw);
  float sp = sin(uPitch);
  float cp = cos(uPitch);
  vec3 fwd = vec3(sy * cp, sp, cy * cp);
  vec3 right = vec3(cy, 0.0, -sy);
  vec3 up = vec3(-sy * sp, cp, -cy * sp);
  float halfH = tan(uFov * 0.5);
  float halfW = halfH * uVpAspect;
  return normalize(fwd + ndc.x * halfW * right + ndc.y * halfH * up);
}

vec3 applyGridOverlay(vec3 col, float theta, float phi, bool showSeam) {
  if (uShowGrid < 0.5) return col;
  // Horizon line (phi = 0)
  float horizonDist = abs(phi);
  float horizonW = max(fwidth(phi) * 1.35, 0.0022);
  float horizonAlpha = (1.0 - smoothstep(horizonW * 0.4, horizonW * 1.4, horizonDist)) * 0.55;
  col = mix(col, vec3(1.0), horizonAlpha);

  // Subtle vertical azimuth lines every 45 deg
  float step45 = PI * 0.25;
  float azMod = abs(mod(theta + step45 * 0.5, step45) - step45 * 0.5);
  float azW = max(min(fwidth(theta), 0.05) * 1.2, 0.0022);
  float azAlpha = (1.0 - smoothstep(azW * 0.4, azW * 1.3, azMod)) * 0.22;
  col = mix(col, vec3(1.0), azAlpha);

  // Highlight +/-180 deg back stitch seam in 360 mode
  if (showSeam) {
    float seamDist = PI - abs(theta);
    float seamW = max(min(fwidth(seamDist), 0.05) * 1.6, 0.0028);
    float dash = step(0.35, fract(phi * 14.0));
    float seamAlpha = (1.0 - smoothstep(seamW * 0.35, seamW * 1.4, seamDist)) * (0.45 + 0.4 * dash);
    col = mix(col, uAccentColor, seamAlpha);
  }
  return col;
}

void main() {
  if (uHasImage < 0.5) {
    outColor = vec4(uBgColor, 1.0);
    return;
  }

  vec2 ndc = vUv * 2.0 - 1.0;

  if (uMode == 3) {
    // Flat 2D inspection (contain-fit + pan/zoom + live camera marker)
    vec2 scale = uVpAspect >= uImgAspect
      ? vec2(uImgAspect / uVpAspect, 1.0)
      : vec2(1.0, uVpAspect / uImgAspect);
    vec2 centered = (vUv - 0.5) / (scale * uFlatZoom) - uFlatPan;
    vec2 uv = vec2(centered.x + 0.5, 0.5 - centered.y);
    if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
      outColor = vec4(uBgColor, 1.0);
      return;
    }
    vec3 col = texture(uTex, uv).rgb;
    if (uShowGrid > 0.5) {
      float hDist = abs(uv.y - 0.5);
      float hW = max(fwidth(uv.y) * 1.4, 0.0015);
      col = mix(col, vec3(1.0), (1.0 - smoothstep(hW * 0.4, hW * 1.3, hDist)) * 0.5);
      // Draw subtle marker for current camera (yaw, pitch)
      float camU = fract(0.5 + uYaw / max(uSpanH, 0.001));
      float camV = uWrapX > 0.5 && abs(uSpanH - TWO_PI) < 0.05 && abs(uImgAspect - 2.0) < 0.35
        ? clamp(0.5 - uPitch / PI, 0.02, 0.98)
        : clamp(0.5 - tan(clamp(uPitch, -1.2, 1.2)) / max(2.0 * uCylHalfH, 0.001), 0.02, 0.98);
      vec2 delta = (uv - vec2(camU, camV)) * vec2(uImgAspect, 1.0);
      float dist = length(delta);
      float ring = 1.0 - smoothstep(0.005, 0.011, abs(dist - 0.042));
      float dotC = 1.0 - smoothstep(0.004, 0.009, dist);
      float ringHalo = 1.0 - smoothstep(0.009, 0.017, abs(dist - 0.042));
      col = mix(col, vec3(1.0), ringHalo * 0.45);
      col = mix(col, uAccentColor, max(ring * 0.92, dotC * 0.95));
    }
    outColor = vec4(col, 1.0);
    return;
  }

  if (uMode == 2) {
    // Little Planet (stereographic projection centered at nadir)
    vec2 p = vec2(ndc.x * uVpAspect, ndc.y) * tan(uFov * 0.5) * 1.45;
    float r2 = dot(p, p);
    vec3 d = vec3(2.0 * p.x, r2 - 1.0, 2.0 * p.y) / (1.0 + r2);
    // Optional gentle pitch tilt
    float tp = uPitch * 0.55;
    float cp = cos(tp);
    float sp = sin(tp);
    d = vec3(d.x, d.y * cp - d.z * sp, d.y * sp + d.z * cp);
    // Spin around Y by yaw
    float cy = cos(uYaw);
    float sy = sin(uYaw);
    d = vec3(d.x * cy + d.z * sy, d.y, -d.x * sy + d.z * cy);
    float theta = atan(d.x, d.z);
    float phi = asin(clamp(d.y, -1.0, 1.0));
    vec2 uv = vec2(0.5 + theta / TWO_PI, 0.5 - phi / PI);
    vec3 col = sampleSeamFree(uv).rgb;
    col = applyGridOverlay(col, theta, phi, true);
    outColor = vec4(col, 1.0);
    return;
  }

  vec3 dir = computeCameraRay(ndc);
  float theta = atan(dir.x, dir.z);
  float phi = asin(clamp(dir.y, -1.0, 1.0));

  if (uMode == 1) {
    // Isotropic Cylindrical Projection (ideal for phone panoramas & partial sweeps)
    float u = 0.5 + theta / max(uSpanH, 0.001);
    float horiz = max(0.0001, length(dir.xz));
    float yCyl = dir.y / horiz;
    float v = 0.5 - yCyl / max(2.0 * uCylHalfH, 0.001);

    bool inV = v >= 0.0 && v <= 1.0;
    bool inU = uWrapX > 0.5 || (u >= 0.0 && u <= 1.0);
    if (!inU || !inV) {
      // Soft matte backdrop outside partial panorama bounds
      float distOut = max(
        uWrapX > 0.5 ? 0.0 : max(-u, u - 1.0),
        max(-v, v - 1.0)
      );
      float borderGlow = exp(-distOut * 160.0) * 0.08;
      outColor = vec4(uBgColor + vec3(borderGlow), 1.0);
      return;
    }

    vec3 col = uWrapX > 0.5
      ? sampleSeamFree(vec2(u, v)).rgb
      : texture(uTex, vec2(clamp(u, 0.0005, 0.9995), clamp(v, 0.0005, 0.9995))).rgb;
    col = applyGridOverlay(col, theta, phi, uWrapX > 0.5);
    outColor = vec4(col, 1.0);
    return;
  }

  // Default Mode 0: 360 x 180 Equirectangular Sphere
  vec2 uv = vec2(0.5 + theta / TWO_PI, 0.5 - phi / PI);
  vec3 col = sampleSeamFree(uv).rgb;
  col = applyGridOverlay(col, theta, phi, true);
  outColor = vec4(col, 1.0);
}
`;

const VERT_100 = `
precision highp float;
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAG_100 = `
precision highp float;

varying vec2 vUv;

uniform sampler2D uTex;
uniform int uMode;
uniform float uYaw;
uniform float uPitch;
uniform float uFov;
uniform float uVpAspect;
uniform float uImgAspect;
uniform float uSpanH;
uniform float uCylHalfH;
uniform float uWrapX;
uniform float uShowGrid;
uniform float uFlatZoom;
uniform vec2 uFlatPan;
uniform vec3 uBgColor;
uniform vec3 uAccentColor;
uniform float uHasImage;

const float PI = 3.14159265358979323846;
const float TWO_PI = 6.28318530717958647692;

vec3 computeCameraRay(vec2 ndc) {
  float sy = sin(uYaw);
  float cy = cos(uYaw);
  float sp = sin(uPitch);
  float cp = cos(uPitch);
  vec3 fwd = vec3(sy * cp, sp, cy * cp);
  vec3 right = vec3(cy, 0.0, -sy);
  vec3 up = vec3(-sy * sp, cp, -cy * sp);
  float halfH = tan(uFov * 0.5);
  float halfW = halfH * uVpAspect;
  return normalize(fwd + ndc.x * halfW * right + ndc.y * halfH * up);
}

vec3 applyGridOverlay(vec3 col, float theta, float phi, bool showSeam) {
  if (uShowGrid < 0.5) return col;
  float horizonAlpha = (1.0 - smoothstep(0.0015, 0.0055, abs(phi))) * 0.55;
  col = mix(col, vec3(1.0), horizonAlpha);
  float step45 = PI * 0.25;
  float azMod = abs(mod(theta + step45 * 0.5, step45) - step45 * 0.5);
  float azAlpha = (1.0 - smoothstep(0.0015, 0.0055, azMod)) * 0.22;
  col = mix(col, vec3(1.0), azAlpha);
  if (showSeam) {
    float seamDist = PI - abs(theta);
    float seamAlpha = (1.0 - smoothstep(0.002, 0.007, seamDist)) * 0.75;
    col = mix(col, uAccentColor, seamAlpha);
  }
  return col;
}

void main() {
  if (uHasImage < 0.5) {
    gl_FragColor = vec4(uBgColor, 1.0);
    return;
  }
  vec2 ndc = vUv * 2.0 - 1.0;

  if (uMode == 3) {
    vec2 scale = uVpAspect >= uImgAspect
      ? vec2(uImgAspect / uVpAspect, 1.0)
      : vec2(1.0, uVpAspect / uImgAspect);
    vec2 centered = (vUv - 0.5) / (scale * uFlatZoom) - uFlatPan;
    vec2 uv = vec2(centered.x + 0.5, 0.5 - centered.y);
    if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
      gl_FragColor = vec4(uBgColor, 1.0);
      return;
    }
    vec3 col = texture2D(uTex, uv).rgb;
    gl_FragColor = vec4(col, 1.0);
    return;
  }

  if (uMode == 2) {
    vec2 p = vec2(ndc.x * uVpAspect, ndc.y) * tan(uFov * 0.5) * 1.45;
    float r2 = dot(p, p);
    vec3 d = vec3(2.0 * p.x, r2 - 1.0, 2.0 * p.y) / (1.0 + r2);
    float tp = uPitch * 0.55;
    float cp = cos(tp);
    float sp = sin(tp);
    d = vec3(d.x, d.y * cp - d.z * sp, d.y * sp + d.z * cp);
    float cy = cos(uYaw);
    float sy = sin(uYaw);
    d = vec3(d.x * cy + d.z * sy, d.y, -d.x * sy + d.z * cy);
    float theta = atan(d.x, d.z);
    float phi = asin(clamp(d.y, -1.0, 1.0));
    vec2 uv = vec2(fract(0.5 + theta / TWO_PI), clamp(0.5 - phi / PI, 0.0005, 0.9995));
    vec3 col = texture2D(uTex, uv).rgb;
    col = applyGridOverlay(col, theta, phi, true);
    gl_FragColor = vec4(col, 1.0);
    return;
  }

  vec3 dir = computeCameraRay(ndc);
  float theta = atan(dir.x, dir.z);
  float phi = asin(clamp(dir.y, -1.0, 1.0));

  if (uMode == 1) {
    float u = 0.5 + theta / max(uSpanH, 0.001);
    float horiz = max(0.0001, length(dir.xz));
    float yCyl = dir.y / horiz;
    float v = 0.5 - yCyl / max(2.0 * uCylHalfH, 0.001);
    bool inV = v >= 0.0 && v <= 1.0;
    bool inU = uWrapX > 0.5 || (u >= 0.0 && u <= 1.0);
    if (!inU || !inV) {
      gl_FragColor = vec4(uBgColor, 1.0);
      return;
    }
    vec2 uv = vec2(uWrapX > 0.5 ? fract(u) : clamp(u, 0.0005, 0.9995), clamp(v, 0.0005, 0.9995));
    vec3 col = texture2D(uTex, uv).rgb;
    col = applyGridOverlay(col, theta, phi, uWrapX > 0.5);
    gl_FragColor = vec4(col, 1.0);
    return;
  }

  vec2 uv = vec2(fract(0.5 + theta / TWO_PI), clamp(0.5 - phi / PI, 0.0005, 0.9995));
  vec3 col = texture2D(uTex, uv).rgb;
  col = applyGridOverlay(col, theta, phi, true);
  gl_FragColor = vec4(col, 1.0);
}
`;

const MODE_INT = {
  equirectangular: 0,
  cylindrical: 1,
  'little-planet': 2,
  flat: 3,
};

function isPowerOfTwo(v) {
  return v > 0 && (v & (v - 1)) === 0;
}

function parseColorTriplet(cssColor, fallback) {
  if (!cssColor || typeof cssColor !== 'string') return fallback;
  const trimmed = cssColor.trim();
  const hex = trimmed.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (hex) {
    let h = hex[1];
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    return [
      parseInt(h.slice(0, 2), 16) / 255,
      parseInt(h.slice(2, 4), 16) / 255,
      parseInt(h.slice(4, 6), 16) / 255,
    ];
  }
  const rgb = trimmed.match(/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/i);
  if (rgb) {
    return [
      Math.min(1, Math.max(0, Number(rgb[1]) / 255)),
      Math.min(1, Math.max(0, Number(rgb[2]) / 255)),
      Math.min(1, Math.max(0, Number(rgb[3]) / 255)),
    ];
  }
  return fallback;
}

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  if (!shader) throw new Error('WebGL shader creation failed');
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader) || 'Unknown shader compile error';
    gl.deleteShader(shader);
    throw new Error(log);
  }
  return shader;
}

function createProgram(gl, vertSrc, fragSrc) {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vertSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fragSrc);
  const prog = gl.createProgram();
  if (!prog) throw new Error('WebGL program creation failed');
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    const log = gl.getProgramInfoLog(prog) || 'Unknown shader link error';
    gl.deleteProgram(prog);
    throw new Error(log);
  }
  return prog;
}

export class PanoramaRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.gl = null;
    this.isWebGL2 = false;
    this.program = null;
    this.buffer = null;
    this.texture = null;
    this.uniforms = {};
    this.maxTextureSize = 4096;
    this.anisoExt = null;
    this.maxAniso = 1;
    this.hasImage = false;
    this.imageWidth = 0;
    this.imageHeight = 0;
    this.textureWidth = 0;
    this.textureHeight = 0;
    this.sourceImage = null;
    this.wrapMode = true;
    this.bgColor = [0.09, 0.1, 0.12];
    this.accentColor = [0.16, 0.56, 1.0];
    this.lastRenderParams = null;
    this.fallback2d = null;
    this.disposed = false;

    this._onContextLost = (e) => {
      e.preventDefault();
    };
    this._onContextRestored = () => {
      if (this.disposed) return;
      this._initGL();
      if (this.sourceImage) this.setImage(this.sourceImage);
      if (this.lastRenderParams) this.render(this.lastRenderParams);
    };

    canvas.addEventListener('webglcontextlost', this._onContextLost, false);
    canvas.addEventListener('webglcontextrestored', this._onContextRestored, false);

    this._initGL();
  }

  _initGL() {
    const opts = {
      alpha: false,
      antialias: true,
      depth: false,
      stencil: false,
      preserveDrawingBuffer: false,
      powerPreference: 'high-performance',
    };
    let gl = this.canvas.getContext('webgl2', opts);
    let isWebGL2 = Boolean(gl);
    if (!gl) {
      gl = this.canvas.getContext('webgl', opts) || this.canvas.getContext('experimental-webgl', opts);
      isWebGL2 = false;
    }
    if (!gl) {
      this.gl = null;
      this.fallback2d = this.canvas.getContext('2d');
      return;
    }

    this.gl = gl;
    this.isWebGL2 = isWebGL2;
    this.maxTextureSize = Math.max(2048, Number(gl.getParameter(gl.MAX_TEXTURE_SIZE)) || 4096);
    this.anisoExt =
      gl.getExtension('EXT_texture_filter_anisotropic') ||
      gl.getExtension('MOZ_EXT_texture_filter_anisotropic') ||
      gl.getExtension('WEBKIT_EXT_texture_filter_anisotropic');
    this.maxAniso = this.anisoExt
      ? Math.min(8, Number(gl.getParameter(this.anisoExt.MAX_TEXTURE_MAX_ANISOTROPY_EXT)) || 1)
      : 1;

    try {
      this.program = createProgram(gl, isWebGL2 ? VERT_300 : VERT_100, isWebGL2 ? FRAG_300 : FRAG_100);
    } catch (err) {
      // Fallback to WebGL1 shader if GLSL 300 failed on an unusual driver
      if (isWebGL2) {
        this.isWebGL2 = false;
        this.program = createProgram(gl, VERT_100, FRAG_100);
      } else {
        throw err;
      }
    }

    this.buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    );

    const posLoc = gl.getAttribLocation(this.program, 'aPos');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const uniformNames = [
      'uTex', 'uMode', 'uYaw', 'uPitch', 'uFov', 'uVpAspect', 'uImgAspect',
      'uSpanH', 'uCylHalfH', 'uWrapX', 'uShowGrid', 'uFlatZoom', 'uFlatPan',
      'uBgColor', 'uAccentColor', 'uHasImage',
    ];
    this.uniforms = {};
    for (const name of uniformNames) {
      this.uniforms[name] = gl.getUniformLocation(this.program, name);
    }
  }

  setThemeColors(bgCss, accentCss) {
    this.bgColor = parseColorTriplet(bgCss, this.bgColor);
    this.accentColor = parseColorTriplet(accentCss, this.accentColor);
  }

  setImage(image) {
    this.sourceImage = image;
    this.imageWidth = image.naturalWidth || image.width || 0;
    this.imageHeight = image.naturalHeight || image.height || 0;
    this.hasImage = this.imageWidth > 0 && this.imageHeight > 0;

    if (!this.gl || !this.hasImage) return;

    const gl = this.gl;
    if (this.texture) {
      gl.deleteTexture(this.texture);
      this.texture = null;
    }

    // Downscale safely if image exceeds GPU MAX_TEXTURE_SIZE (e.g. 10K+ on 8K GPUs)
    let uploadSource = image;
    let texW = this.imageWidth;
    let texH = this.imageHeight;
    if (texW > this.maxTextureSize || texH > this.maxTextureSize) {
      const scale = Math.min(this.maxTextureSize / texW, this.maxTextureSize / texH);
      texW = Math.max(1, Math.floor(texW * scale));
      texH = Math.max(1, Math.floor(texH * scale));
      const scratch = document.createElement('canvas');
      scratch.width = texW;
      scratch.height = texH;
      const ctx = scratch.getContext('2d');
      if (ctx) {
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(image, 0, 0, texW, texH);
        uploadSource = scratch;
      }
    }
    this.textureWidth = texW;
    this.textureHeight = texH;

    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, uploadSource);

    const canRepeatAndMipmap = this.isWebGL2 || (isPowerOfTwo(texW) && isPowerOfTwo(texH));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    if (canRepeatAndMipmap) {
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      if (this.anisoExt && this.maxAniso > 1) {
        gl.texParameterf(gl.TEXTURE_2D, this.anisoExt.TEXTURE_MAX_ANISOTROPY_EXT, this.maxAniso);
      }
    } else {
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    }
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, canRepeatAndMipmap ? gl.REPEAT : gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    this.texture = tex;
  }

  clearImage() {
    this.sourceImage = null;
    this.hasImage = false;
    this.imageWidth = 0;
    this.imageHeight = 0;
    this.textureWidth = 0;
    this.textureHeight = 0;
    if (this.gl && this.texture) {
      this.gl.deleteTexture(this.texture);
      this.texture = null;
    }
  }

  resize(cssWidth, cssHeight, dpr = Math.min(2, window.devicePixelRatio || 1)) {
    const w = Math.max(1, Math.round(cssWidth * dpr));
    const h = Math.max(1, Math.round(cssHeight * dpr));
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
      return true;
    }
    return false;
  }

  _drawInternal(targetWidth, targetHeight, params) {
    const gl = this.gl;
    if (!gl || !this.program) {
      this._draw2DFallback(targetWidth, targetHeight, params);
      return;
    }

    gl.viewport(0, 0, targetWidth, targetHeight);
    gl.useProgram(this.program);

    const canRepeat = this.isWebGL2 || (isPowerOfTwo(this.textureWidth) && isPowerOfTwo(this.textureHeight));
    if (this.texture) {
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.texture);
      const wrapS = params.wrapX && canRepeat ? gl.REPEAT : gl.CLAMP_TO_EDGE;
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrapS);
    }

    const u = this.uniforms;
    const modeCode = MODE_INT[params.mode] ?? 0;
    const vpAspect = targetWidth / Math.max(1, targetHeight);
    const imgAspect = this.imageWidth > 0 && this.imageHeight > 0 ? this.imageWidth / this.imageHeight : 2.0;

    gl.uniform1i(u.uTex, 0);
    gl.uniform1i(u.uMode, modeCode);
    gl.uniform1f(u.uYaw, (Number(params.yaw) || 0) * DEG2RAD);
    gl.uniform1f(u.uPitch, (Number(params.pitch) || 0) * DEG2RAD);
    gl.uniform1f(u.uFov, (Number(params.fov) || 72) * DEG2RAD);
    gl.uniform1f(u.uVpAspect, vpAspect);
    gl.uniform1f(u.uImgAspect, imgAspect);
    gl.uniform1f(u.uSpanH, Number(params.spanHRad) || Math.PI * 2);
    gl.uniform1f(u.uCylHalfH, Number(params.cylHalfHeight) || 1.0);
    gl.uniform1f(u.uWrapX, params.wrapX ? 1.0 : 0.0);
    gl.uniform1f(u.uShowGrid, params.showGrid ? 1.0 : 0.0);
    gl.uniform1f(u.uFlatZoom, Math.max(1, Number(params.flatZoom) || 1));
    gl.uniform2f(u.uFlatPan, Number(params.flatPanX) || 0, Number(params.flatPanY) || 0);
    gl.uniform3fv(u.uBgColor, this.bgColor);
    gl.uniform3fv(u.uAccentColor, this.accentColor);
    gl.uniform1f(u.uHasImage, this.hasImage ? 1.0 : 0.0);

    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
    const posLoc = gl.getAttribLocation(this.program, 'aPos');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }

  _draw2DFallback(width, height, params) {
    const ctx = this.fallback2d;
    if (!ctx) return;
    ctx.fillStyle = `rgb(${Math.round(this.bgColor[0] * 255)}, ${Math.round(this.bgColor[1] * 255)}, ${Math.round(this.bgColor[2] * 255)})`;
    ctx.fillRect(0, 0, width, height);
    if (!this.sourceImage || !this.hasImage) return;

    const imgW = this.imageWidth;
    const imgH = this.imageHeight;
    if (params.mode === 'flat') {
      const scale = Math.min(width / imgW, height / imgH) * Math.max(1, params.flatZoom || 1);
      const dw = imgW * scale;
      const dh = imgH * scale;
      const dx = (width - dw) / 2 + (params.flatPanX || 0) * dw;
      const dy = (height - dh) / 2 - (params.flatPanY || 0) * dh;
      ctx.drawImage(this.sourceImage, dx, dy, dw, dh);
      return;
    }

    // Simple panoramic strip fallback when WebGL is unavailable
    const spanHDeg = (params.spanHRad || Math.PI * 2) / DEG2RAD;
    const fovFrac = Math.min(1, (params.fov || 72) / Math.max(30, spanHDeg));
    const cropW = imgW * fovFrac;
    const centerU = 0.5 + (params.yaw || 0) / Math.max(30, spanHDeg);
    const sx = Math.max(0, Math.min(imgW - cropW, centerU * imgW - cropW * 0.5));
    ctx.drawImage(this.sourceImage, sx, 0, cropW, imgH, 0, 0, width, height);
  }

  render(params) {
    this.lastRenderParams = params;
    this._drawInternal(this.canvas.width, this.canvas.height, params);
  }

  /**
   * Map client pointer coordinates inside flat mode to normalized image UV (0..1).
   * Returns null if outside the image bounds.
   */
  flatPointerToUv(normX, normY, flatZoom = 1, flatPanX = 0, flatPanY = 0) {
    if (!this.hasImage) return null;
    const vpAspect = this.canvas.width / Math.max(1, this.canvas.height);
    const imgAspect = this.imageWidth / Math.max(1, this.imageHeight);
    const scaleX = vpAspect >= imgAspect ? imgAspect / vpAspect : 1;
    const scaleY = vpAspect >= imgAspect ? 1 : vpAspect / imgAspect;
    const vUvX = normX;
    const vUvY = 1 - normY;
    const cx = (vUvX - 0.5) / (scaleX * Math.max(1, flatZoom)) - flatPanX;
    const cy = (vUvY - 0.5) / (scaleY * Math.max(1, flatZoom)) - flatPanY;
    const u = cx + 0.5;
    const v = 0.5 - cy;
    if (u < 0 || u > 1 || v < 0 || v > 1) return null;
    return { u, v };
  }

  /**
   * Capture a clean, high-resolution perspective render without HUD/grid overlays
   * via an offscreen WebGL framebuffer (never flickers the live canvas).
   */
  captureView(outWidth, outHeight, params) {
    if (!this.hasImage) throw new Error('尚未加载全景图，无法截取视角');
    const w = Math.max(64, Math.min(4096, Math.round(outWidth)));
    const h = Math.max(64, Math.min(4096, Math.round(outHeight)));

    const cleanParams = { ...params, showGrid: false };

    if (!this.gl || !this.program) {
      const outCanvas = document.createElement('canvas');
      outCanvas.width = w;
      outCanvas.height = h;
      const saved2d = this.fallback2d;
      this.fallback2d = outCanvas.getContext('2d');
      this._draw2DFallback(w, h, cleanParams);
      this.fallback2d = saved2d;
      return { dataUrl: outCanvas.toDataURL('image/png'), width: w, height: h };
    }

    const gl = this.gl;
    const colorTex = gl.createTexture();
    const fbo = gl.createFramebuffer();
    try {
      gl.bindTexture(gl.TEXTURE_2D, colorTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, colorTex, 0);

      const status = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
      if (status !== gl.FRAMEBUFFER_COMPLETE) {
        throw new Error(`离屏帧缓冲不可用 (${status})`);
      }

      this._drawInternal(w, h, cleanParams);

      const pixels = new Uint8Array(w * h * 4);
      gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, pixels);

      // Flip WebGL bottom-up rows to standard top-down 2D canvas
      const outCanvas = document.createElement('canvas');
      outCanvas.width = w;
      outCanvas.height = h;
      const ctx = outCanvas.getContext('2d');
      if (!ctx) throw new Error('无法创建输出画布');
      const imgData = ctx.createImageData(w, h);
      const rowBytes = w * 4;
      for (let y = 0; y < h; y++) {
        const srcOffset = (h - 1 - y) * rowBytes;
        const dstOffset = y * rowBytes;
        imgData.data.set(pixels.subarray(srcOffset, srcOffset + rowBytes), dstOffset);
      }
      ctx.putImageData(imgData, 0, 0);

      return { dataUrl: outCanvas.toDataURL('image/png'), width: w, height: h };
    } finally {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.deleteFramebuffer(fbo);
      gl.deleteTexture(colorTex);
      gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    }
  }

  dispose() {
    this.disposed = true;
    this.canvas.removeEventListener('webglcontextlost', this._onContextLost, false);
    this.canvas.removeEventListener('webglcontextrestored', this._onContextRestored, false);
    const gl = this.gl;
    if (gl) {
      if (this.texture) gl.deleteTexture(this.texture);
      if (this.buffer) gl.deleteBuffer(this.buffer);
      if (this.program) gl.deleteProgram(this.program);
      this.texture = null;
      this.buffer = null;
      this.program = null;
    }
    this.sourceImage = null;
    this.hasImage = false;
  }
}
