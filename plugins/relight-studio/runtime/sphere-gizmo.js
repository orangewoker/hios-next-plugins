import { clamp, lightColorHex, normalizeAzimuth } from '../shared/compiler.js';

/**
 * Interactive 3D wireframe light-sphere gizmo (Canvas 2D, Retina DPR, on-demand draw).
 * Coordinate convention:
 *   azimuth = 0°   => front (+Z, bottom-front of tilted sphere)
 *   azimuth = -90° => viewer's left (-X)
 *   azimuth = +90° => viewer's right (+X)
 *   azimuth = 180° => behind subject (-Z, rear hemisphere)
 *   elevation > 0° => top (+Y)
 */
export class LightSphereGizmo {
  constructor(canvas, callbacks) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.callbacks = callbacks || {};
    this.lights = [];
    this.activeLightId = '';
    this.dragging = false;
    this.dragBackHemisphere = false;
    this.viewTiltRad = (18 * Math.PI) / 180; // gentle downward viewing tilt for 3D depth clarity
    this.resize();
    this.bindEvents();
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const size = Math.max(120, Math.round(this.canvas.clientWidth || 156));
    this.size = size;
    this.canvas.width = Math.round(size * dpr);
    this.canvas.height = Math.round(size * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.cx = size / 2;
    this.cy = size / 2;
    this.radius = size * 0.375;
    this.draw();
  }

  /** Project normalized 3D unit point (x=right, y=up, z=front) into 2D gizmo coords with subtle perspective tilt. */
  project(x, y, z) {
    const cosT = Math.cos(this.viewTiltRad);
    const sinT = Math.sin(this.viewTiltRad);
    // Rotate slightly around X so front (+Z) sits lower and back (-Z) sits slightly higher
    const yr = y * cosT - z * sinT;
    const zr = y * sinT + z * cosT;
    const persp = 1 + zr * 0.08;
    return {
      px: this.cx + x * this.radius * persp,
      py: this.cy - yr * this.radius * persp,
      depth: zr,
    };
  }

  lightToUnit(light) {
    const az = (light.azimuth * Math.PI) / 180;
    const el = (light.elevation * Math.PI) / 180;
    const cosEl = Math.cos(el);
    return {
      x: Math.sin(az) * cosEl,
      y: Math.sin(el),
      z: Math.cos(az) * cosEl,
    };
  }

  setState(lights, activeLightId) {
    this.lights = Array.isArray(lights) ? lights : [];
    this.activeLightId = activeLightId || (this.lights[0]?.id ?? '');
    this.draw();
  }

  cssVar(name, fallback) {
    const val = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    return val || fallback;
  }

  drawEllipseRing(sampleFn, strokeStyle, lineWidth = 1, dashed = false) {
    const ctx = this.ctx;
    ctx.save();
    ctx.beginPath();
    const steps = 64;
    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * Math.PI * 2;
      const p3 = sampleFn(t);
      const p2 = this.project(p3.x, p3.y, p3.z);
      if (i === 0) ctx.moveTo(p2.px, p2.py);
      else ctx.lineTo(p2.px, p2.py);
    }
    ctx.strokeStyle = strokeStyle;
    ctx.lineWidth = lineWidth;
    if (dashed) ctx.setLineDash([2.5, 3]);
    ctx.stroke();
    ctx.restore();
  }

  draw() {
    const ctx = this.ctx;
    if (!ctx || !this.size) return;
    ctx.clearRect(0, 0, this.size, this.size);

    const isDark = document.documentElement.dataset.theme !== 'light';
    const textMuted = this.cssVar('--hios-text-muted', isDark ? '#7f8590' : '#7b828e');
    const accent = this.cssVar('--hios-accent', '#007aff');
    const ringOuter = isDark ? 'rgba(255,255,255,0.16)' : 'rgba(15,23,42,0.16)';
    const ringInner = isDark ? 'rgba(255,255,255,0.10)' : 'rgba(15,23,42,0.10)';
    const ringEq = isDark ? 'rgba(255,255,255,0.18)' : 'rgba(15,23,42,0.18)';
    const sphereFill = isDark ? 'rgba(255,255,255,0.025)' : 'rgba(15,23,42,0.03)';

    // Subtle shaded sphere disc
    ctx.save();
    ctx.beginPath();
    ctx.arc(this.cx, this.cy, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = sphereFill;
    ctx.fill();
    ctx.strokeStyle = ringOuter;
    ctx.lineWidth = 1.1;
    ctx.stroke();
    ctx.restore();

    // Wireframe latitude/longitude guides
    // Equator (y = 0)
    this.drawEllipseRing((t) => ({ x: Math.cos(t), y: 0, z: Math.sin(t) }), ringEq, 1.05, false);
    // Upper +45° latitude
    const c45 = Math.cos(Math.PI / 4);
    const s45 = Math.sin(Math.PI / 4);
    this.drawEllipseRing((t) => ({ x: Math.cos(t) * c45, y: s45, z: Math.sin(t) * c45 }), ringInner, 0.85, true);
    // Center meridian (x = 0)
    this.drawEllipseRing((t) => ({ x: 0, y: Math.sin(t), z: Math.cos(t) }), ringInner, 0.85, true);
    // Left-right meridian (z = 0)
    this.drawEllipseRing((t) => ({ x: Math.cos(t), y: Math.sin(t), z: 0 }), ringInner, 0.85, true);

    // Cardinal direction micro-labels (左 / 右 / 前 / 后)
    ctx.save();
    ctx.font = '500 10px system-ui, -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillStyle = textMuted;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('后', this.cx, this.cy - this.radius - 10);
    ctx.fillText('前', this.cx, this.cy + this.radius + 11);
    ctx.fillText('左', this.cx - this.radius - 11, this.cy);
    ctx.fillText('右', this.cx + this.radius + 11, this.cy);
    ctx.restore();

    // Sort lights back-to-front so rear lights draw behind center anchor & front lights pop above
    const projected = this.lights.map((light) => {
      const u = this.lightToUnit(light);
      const p = this.project(u.x, u.y, u.z);
      return { light, u, p, isBack: Math.abs(light.azimuth) > 90 };
    });

    const drawSubjectDiamond = () => {
      const c = this.project(0, 0, 0);
      ctx.save();
      ctx.translate(c.px, c.py);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = isDark ? 'rgba(240,242,248,0.85)' : 'rgba(30,36,48,0.75)';
      ctx.fillRect(-3.5, -3.5, 7, 7);
      ctx.restore();
    };

    const drawLightNode = ({ light, p, isBack }) => {
      const isActive = light.id === this.activeLightId;
      const col = lightColorHex(light);
      const c = this.project(0, 0, 0);
      const alpha = !light.enabled ? 0.28 : isBack ? 0.62 : 1;

      // Dotted beam ray from light orb to center subject (high-contrast in light mode even for bright daylight)
      const rayColor = !isActive
        ? (isDark ? '#d0d5df' : '#556070')
        : (!isDark && light.colorMode !== 'gel' && light.kelvin >= 4400 && light.kelvin <= 6800)
          ? accent
          : col;
      ctx.save();
      ctx.globalAlpha = isActive ? alpha * 0.88 : alpha * 0.42;
      ctx.beginPath();
      ctx.moveTo(c.px, c.py);
      ctx.lineTo(p.px, p.py);
      ctx.strokeStyle = rayColor;
      ctx.lineWidth = isActive ? 1.6 : 1.0;
      ctx.setLineDash(isBack ? [2, 3] : [3, 3]);
      ctx.stroke();
      ctx.restore();

      // Soft halo for active enabled light
      if (isActive && light.enabled) {
        ctx.save();
        const grad = ctx.createRadialGradient(p.px, p.py, 2, p.px, p.py, 16);
        grad.addColorStop(0, col);
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.globalAlpha = isBack ? 0.35 : 0.62;
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.px, p.py, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Light orb
      const r = isActive ? 6.5 : 4.8;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(p.px, p.py, r, 0, Math.PI * 2);
      ctx.fillStyle = light.enabled ? col : (isDark ? '#5a606c' : '#a0a6b2');
      ctx.fill();
      ctx.lineWidth = isActive ? 2 : 1.25;
      ctx.strokeStyle = isActive ? (isDark ? '#ffffff' : accent) : (isDark ? 'rgba(255,255,255,0.65)' : 'rgba(15,23,42,0.55)');
      if (isBack) ctx.setLineDash([2, 1.5]);
      ctx.stroke();
      ctx.restore();
    };

    // Draw rear lights -> center diamond -> front lights
    projected.filter((item) => item.p.depth < 0).forEach(drawLightNode);
    drawSubjectDiamond();
    projected.filter((item) => item.p.depth >= 0).forEach(drawLightNode);
  }

  pointerToAngles(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    const nx = ((clientX - rect.left) - this.cx) / this.radius;
    const ny = -(((clientY - rect.top) - this.cy) / this.radius);

    // Clamp radial distance smoothly onto unit hemisphere
    const dist = Math.hypot(nx, ny);
    let x = nx;
    let y = ny;
    if (dist > 1) {
      x /= dist;
      y /= dist;
    }

    const r2 = Math.min(1, x * x + y * y);
    let z = Math.sqrt(Math.max(0, 1 - r2));
    if (this.dragBackHemisphere) z = -z;

    // Elevation from y (clamped cleanly to [-45°, +90°])
    const elevation = Math.round(clamp((Math.asin(clamp(y, -1, 1)) * 180) / Math.PI, -45, 90));
    const azimuth = normalizeAzimuth((Math.atan2(x, z) * 180) / Math.PI);
    return { azimuth, elevation };
  }

  hitTestLight(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    const mx = clientX - rect.left;
    const my = clientY - rect.top;
    let best = null;
    let bestD = 14;
    for (const light of this.lights) {
      const u = this.lightToUnit(light);
      const p = this.project(u.x, u.y, u.z);
      const d = Math.hypot(p.px - mx, p.py - my);
      if (d < bestD) {
        bestD = d;
        best = light;
      }
    }
    return best;
  }

  bindEvents() {
    this.canvas.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();

      const hit = this.hitTestLight(e.clientX, e.clientY);
      if (hit && hit.id !== this.activeLightId) {
        this.activeLightId = hit.id;
        this.callbacks.onSelectLight?.(hit.id);
      }

      const active = this.lights.find((l) => l.id === this.activeLightId) || this.lights[0];
      this.dragBackHemisphere = active ? Math.abs(active.azimuth) > 90 : false;
      this.dragging = true;
      this.canvas.setPointerCapture?.(e.pointerId);

      const angles = this.pointerToAngles(e.clientX, e.clientY);
      this.callbacks.onAngleChange?.(angles, false);
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (!this.dragging) return;
      e.preventDefault();
      const angles = this.pointerToAngles(e.clientX, e.clientY);
      this.callbacks.onAngleChange?.(angles, false);
    });

    const finish = (e) => {
      if (!this.dragging) return;
      this.dragging = false;
      try { this.canvas.releasePointerCapture?.(e.pointerId); } catch {}
      const angles = this.pointerToAngles(e.clientX, e.clientY);
      this.callbacks.onAngleChange?.(angles, true);
    };
    this.canvas.addEventListener('pointerup', finish);
    this.canvas.addEventListener('pointercancel', finish);
  }
}
