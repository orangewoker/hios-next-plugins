import { loadSculta, type ScultaEngine, type ScultaSession } from 'sculta-3d/edge';

export type ScultaView = 'quad' | 'iso' | 'front' | 'back' | 'right' | 'left' | 'top';
export type ScultaStageMode = 'png' | 'svg' | '3d';
export type ScultaExportFormat = 'glb' | 'step' | '3mf' | 'stl' | 'obj';
export type ScultaOutputTarget = ScultaExportFormat | 'png' | 'svg';

export interface ScultaOutputTargetSpec {
  id: ScultaOutputTarget;
  label: string;
  shortLabel: string;
  description: string;
  mime: string;
  ext: string;
  portId: 'model' | 'preview' | 'blueprint';
  kind: 'file' | 'image';
  preview3d?: boolean;
}

export const SCULTA_VIEWS: Array<{ id: ScultaView; label: string }> = [
  { id: 'quad', label: '4 视图' },
  { id: 'iso', label: '等轴测' },
  { id: 'front', label: '前视' },
  { id: 'back', label: '后视' },
  { id: 'right', label: '右视' },
  { id: 'left', label: '左视' },
  { id: 'top', label: '顶视' },
];

export const SCULTA_EXPORTS: Array<{ format: ScultaExportFormat; label: string; mime: string }> = [
  { format: 'glb', label: 'GLB', mime: 'model/gltf-binary' },
  { format: 'step', label: 'STEP', mime: 'application/step' },
  { format: '3mf', label: '3MF', mime: 'model/3mf' },
  { format: 'stl', label: 'STL', mime: 'model/stl' },
  { format: 'obj', label: 'OBJ', mime: 'model/obj' },
];

export const SCULTA_OUTPUT_TARGETS: ScultaOutputTargetSpec[] = [
  { id: 'glb', label: 'GLB 模型', shortLabel: 'GLB', description: '可交互 3D 预览与通用导出', mime: 'model/gltf-binary', ext: 'glb', portId: 'model', kind: 'file', preview3d: true },
  { id: 'step', label: 'STEP 工程', shortLabel: 'STEP', description: 'SolidWorks / Fusion CAD', mime: 'application/step', ext: 'step', portId: 'model', kind: 'file' },
  { id: '3mf', label: '3MF 打印', shortLabel: '3MF', description: 'Bambu / Prusa 切片打印', mime: 'model/3mf', ext: '3mf', portId: 'model', kind: 'file' },
  { id: 'stl', label: 'STL 网格', shortLabel: 'STL', description: '通用 3D 打印与网格预览', mime: 'model/stl', ext: 'stl', portId: 'model', kind: 'file', preview3d: true },
  { id: 'obj', label: 'OBJ 网格', shortLabel: 'OBJ', description: 'Blender / Maya 通用网格', mime: 'model/obj', ext: 'obj', portId: 'model', kind: 'file', preview3d: true },
  { id: 'png', label: '四视图 PNG', shortLabel: 'PNG', description: '1024px 棚拍视图图片', mime: 'image/png', ext: 'png', portId: 'preview', kind: 'image' },
  { id: 'svg', label: '工程图纸 SVG', shortLabel: 'SVG', description: '三视图 + 等轴测矢量蓝图', mime: 'image/svg+xml', ext: 'svg', portId: 'blueprint', kind: 'file' },
];

export function normalizeOutputTarget(value: unknown): ScultaOutputTarget {
  return SCULTA_OUTPUT_TARGETS.some((item) => item.id === value)
    ? (value as ScultaOutputTarget)
    : 'glb';
}

export function outputTargetSpec(target: ScultaOutputTarget): ScultaOutputTargetSpec {
  return SCULTA_OUTPUT_TARGETS.find((item) => item.id === target) || SCULTA_OUTPUT_TARGETS[0];
}

let cachedEnginePromise: Promise<ScultaEngine> | null = null;

/**
 * Load Sculta WASM via ArrayBuffer fetch so it works reliably across custom
 * protocol origins (hios-plugin://) regardless of streaming MIME quirks.
 */
export function loadScultaEngine(wasmUrl = '../assets/sculta.wasm'): Promise<ScultaEngine> {
  if (!cachedEnginePromise) {
    cachedEnginePromise = (async () => {
      const response = await fetch(wasmUrl);
      if (!response.ok) {
        throw new Error(`无法加载 Sculta WASM 引擎（HTTP ${response.status}）`);
      }
      const bytes = await response.arrayBuffer();
      return loadSculta(bytes);
    })().catch((error) => {
      cachedEnginePromise = null;
      throw error;
    });
  }
  return cachedEnginePromise;
}

export function createSession(engine: ScultaEngine): ScultaSession {
  return engine.createSession();
}

export function bytesToDataUrl(bytes: Uint8Array, mime: string): string {
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return `data:${mime};base64,${btoa(binary)}`;
}

export function triggerDownload(data: Uint8Array | string, filename: string, mime: string) {
  const blob = new Blob([data as BlobPart], { type: mime });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function sanitizeBaseName(name: string, fallback = 'sculta-model'): string {
  const cleaned = String(name || '')
    .trim()
    .replace(/[\\/:*?"<>|]/g, '_')
    .replace(/\s+/g, '-')
    .slice(0, 64);
  return cleaned || fallback;
}

export function formatNum(value: number, digits = 2): string {
  return Number.isFinite(value) ? Number(value.toFixed(digits)).toString() : String(value);
}
