const PRIMS = new Set([
  'box', 'cyl', 'cone', 'sphere', 'torus', 'pipe', 'revolve', 'extrude2d',
  'loft', 'sheet', 'gear', 'arc_tube', 'tube', 'thread', 'text3d',
]);

const OPS = new Set([
  'add', 'cut', 'intersect', 'mirror', 'array', 'radial', 'shell', 'subsurf',
  'bevel', 'extrude', 'inset', 'move', 'rot', 'scale', 'align', 'on', 'align_z0',
  'mat', 'color', 'smooth', 'flat', 'group', 'inst', 'pattern_linear',
  'pattern_radial', 'decimate', 'solidify', 'deform', 'sweep', 'unwrap',
  'remesh', 'bisect', 'load',
]);

const QUERIES = new Set(['clearance', 'section', 'features']);

const SELECTORS = new Set([
  'vertical', 'top_rim', 'bottom_rim', 'outer_rim', 'sharp', 'all',
  'top', 'bottom', 'sides', 'min', 'center', 'max', 'x', 'y', 'z',
]);

const KEYWORDS = new Set(['def', 'del', 'units', 'pass', 'range', 'for', 'in', 'true', 'false']);

const TOKEN =
  /#[^\n]*|\/\/[^\n]*|"[^"\n]*"|'[^'\n]*'|\b\d+(?:\.\d+)?\b|[A-Za-z_][A-Za-z0-9_]*|\s+|[|()[\]{},=]|[^\s]/g;

const escapeHtml = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function nextNonSpace(code: string, from: number): string {
  let i = from;
  while (i < code.length && /\s/.test(code[i]!)) i += 1;
  return code[i] ?? '';
}

function prevNonSpace(code: string, from: number): string {
  let i = from;
  while (i >= 0 && /\s/.test(code[i]!)) i -= 1;
  return code[i] ?? '';
}

function classify(token: string, code: string, start: number, end: number): string | null {
  if (token.startsWith('#') || token.startsWith('//')) return 'comment';
  if (token.startsWith('"') || token.startsWith("'")) return 'string';
  if (/^\d/.test(token)) return 'num';
  if (/^[A-Za-z_]/.test(token)) {
    if (KEYWORDS.has(token)) return 'kw';
    if (PRIMS.has(token)) return 'prim';
    if (OPS.has(token)) return 'op';
    if (QUERIES.has(token)) return 'query';
    if (SELECTORS.has(token)) return 'sel';
    const prev = prevNonSpace(code, start - 1);
    const next = nextNonSpace(code, end);
    if (next === '=' && (prev === '(' || prev === ',')) return 'prop';
    return 'ident';
  }
  if (/^\s+$/.test(token)) return null;
  if (/^[|()[\]{},=]$/.test(token)) return 'punct';
  return null;
}

export function highlightSculta(code: string): string {
  let html = '';
  let last = 0;
  TOKEN.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = TOKEN.exec(code)) !== null) {
    const token = match[0];
    const start = match.index;
    html += escapeHtml(code.slice(last, start));
    const kind = classify(token, code, start, start + token.length);
    html += kind ? `<span class="tok-${kind}">${escapeHtml(token)}</span>` : escapeHtml(token);
    last = start + token.length;
  }
  html += escapeHtml(code.slice(last));
  return html;
}
