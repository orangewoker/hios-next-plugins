import {
  normalizeOutputTarget,
  outputTargetSpec,
  sanitizeBaseName,
  type ScultaExportFormat,
  type ScultaOutputTarget,
  type ScultaView,
} from './sculta-client';

export interface PersistedOutputAsset {
  source: string;
  alreadyStored: boolean;
}

export interface ScultaExportAdapter {
  exportSceneBytes(format: ScultaExportFormat): Uint8Array;
  exportScenePngBytes(size: number, view: ScultaView): Uint8Array;
  exportSceneSvg(): string;
}

export type ScultaPersistFn = (name: string, mime: string, bytes: Uint8Array) => Promise<PersistedOutputAsset>;

export interface ScultaNodeOutputItem {
  kind: 'file' | 'image' | 'text';
  portId: 'model' | 'preview' | 'blueprint' | 'script';
  source?: string;
  url?: string;
  value?: string;
  text?: string;
  name: string;
  mime?: string;
  width?: number;
  height?: number;
  metadata?: Record<string, unknown>;
}

export function isModelExportFormat(target: ScultaOutputTarget): target is ScultaExportFormat {
  return target === 'glb' || target === 'step' || target === '3mf' || target === 'stl' || target === 'obj';
}

export function exportFilenameForTarget(baseName: string, target: ScultaOutputTarget, view: ScultaView): string {
  const safe = sanitizeBaseName(baseName);
  if (target === 'png') return `${safe}-${view}.png`;
  if (target === 'svg') return `${safe}-blueprint.svg`;
  return `${safe}.${target}`;
}

export function exportPayloadForTarget(
  adapter: ScultaExportAdapter,
  target: ScultaOutputTarget,
  baseName: string,
  view: ScultaView,
  cache?: { glb?: Uint8Array | null; png?: Uint8Array | null; svg?: string | null },
): { name: string; mime: string; bytes: Uint8Array } {
  const spec = outputTargetSpec(target);
  const name = exportFilenameForTarget(baseName, target, view);
  if (target === 'png') {
    const bytes = cache?.png || adapter.exportScenePngBytes(1024, view);
    return { name, mime: spec.mime, bytes };
  }
  if (target === 'svg') {
    const svgText = cache?.svg || adapter.exportSceneSvg();
    return { name, mime: spec.mime, bytes: new TextEncoder().encode(svgText) };
  }
  if (target === 'glb' && cache?.glb) {
    return { name, mime: spec.mime, bytes: cache.glb };
  }
  const bytes = adapter.exportSceneBytes(target);
  return { name, mime: spec.mime, bytes };
}

export async function buildSingleTargetOutput(params: {
  adapter: ScultaExportAdapter;
  persist: ScultaPersistFn;
  target: ScultaOutputTarget;
  baseName: string;
  view: ScultaView;
  addToCanvas: boolean;
  cache?: { glb?: Uint8Array | null; png?: Uint8Array | null; svg?: string | null };
}): Promise<ScultaNodeOutputItem> {
  const target = normalizeOutputTarget(params.target);
  const spec = outputTargetSpec(target);
  const payload = exportPayloadForTarget(params.adapter, target, params.baseName, params.view, params.cache);
  const persisted = await params.persist(payload.name, payload.mime, payload.bytes);
  const metadata: Record<string, unknown> = {
    addToCanvas: params.addToCanvas,
    alreadyStored: persisted.alreadyStored,
    size: payload.bytes.byteLength,
    outputFormat: target,
  };
  if (spec.kind === 'image') {
    return {
      kind: 'image',
      portId: 'preview',
      source: persisted.source,
      url: persisted.source,
      name: payload.name,
      mime: payload.mime,
      width: 1024,
      height: 1024,
      metadata,
    };
  }
  if (spec.portId === 'model') {
    if (spec.preview3d) metadata.fileKind = 'model';
    metadata.modelFormat = spec.shortLabel;
  }
  return {
    kind: 'file',
    portId: spec.portId,
    source: persisted.source,
    url: persisted.source,
    name: payload.name,
    mime: payload.mime,
    metadata,
  };
}

/**
 * Builds the full multi-port output batch for a canvas node `run` invocation.
 * - The user's selected `outputFormat` is emitted on its corresponding port with
 *   `addToCanvas: true` (and exact format/extension/MIME when a CAD/mesh format
 *   such as STEP / 3MF / STL / OBJ / GLB is chosen).
 * - Other ports remain populated (`addToCanvas: false`) so wired downstream
 *   edges continue receiving their declared types without spawning extra cards.
 */
export async function buildRunOutputs(params: {
  adapter: ScultaExportAdapter;
  persist: ScultaPersistFn;
  target: ScultaOutputTarget;
  baseName: string;
  view: ScultaView;
  code: string;
  cache?: { glb?: Uint8Array | null; png?: Uint8Array | null; svg?: string | null };
}): Promise<{ outputs: ScultaNodeOutputItem[]; primary: ScultaNodeOutputItem }> {
  const target = normalizeOutputTarget(params.target);
  const modelTarget: ScultaExportFormat = isModelExportFormat(target) ? target : 'glb';
  const safeBase = sanitizeBaseName(params.baseName);

  const [modelOut, previewOut, blueprintOut] = await Promise.all([
    buildSingleTargetOutput({
      adapter: params.adapter,
      persist: params.persist,
      target: modelTarget,
      baseName: safeBase,
      view: params.view,
      addToCanvas: isModelExportFormat(target),
      cache: params.cache,
    }),
    buildSingleTargetOutput({
      adapter: params.adapter,
      persist: params.persist,
      target: 'png',
      baseName: safeBase,
      view: params.view,
      addToCanvas: target === 'png',
      cache: params.cache,
    }),
    buildSingleTargetOutput({
      adapter: params.adapter,
      persist: params.persist,
      target: 'svg',
      baseName: safeBase,
      view: params.view,
      addToCanvas: target === 'svg',
      cache: params.cache,
    }),
  ]);

  const scriptOut: ScultaNodeOutputItem = {
    kind: 'text',
    portId: 'script',
    value: params.code,
    text: params.code,
    name: `${safeBase}.sculta`,
  };

  const outputs = [modelOut, previewOut, blueprintOut, scriptOut];
  const primary = target === 'png' ? previewOut : target === 'svg' ? blueprintOut : modelOut;
  return { outputs, primary };
}
