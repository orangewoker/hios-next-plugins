import type { ScultaEngine, ScultaLintReport, ScultaObservation, ScultaSession } from 'sculta-3d/edge';
import type { DshLiveProgress } from './dsh-client';

export interface AiModelChoice {
  routeId: string;
  routeName: string;
  model: string;
  modes: string[];
}

export interface ChatTurn {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  images?: Array<{ name: string; url: string }>;
  versionId?: string;
  meta?: string;
  error?: boolean;
  createdAt: number;
  dshProcess?: DshLiveProgress;
}

export interface ModelVersion {
  id: string;
  title: string;
  code: string;
  prompt: string;
  summary: string;
  createdAt: number;
}

export type AiRequestFn = (payload: Record<string, unknown>) => Promise<any>;

export const SCULTA_INSPIRATION_PROMPTS: Array<{ label: string; prompt: string }> = [
  {
    label: '铝合金散热电机底座',
    prompt: '建一个 60×50mm 的铝合金散热电机底座，底板厚 6mm，上面均匀排列 9 片高 22mm 的散热鳍片，四角开 4 个 M4 安装通孔，深灰阳极氧化铝材质。',
  },
  {
    label: '圆角桌面收纳盒',
    prompt: '设计一个 120×85×55mm 的圆角桌面收纳盒，四周大圆角倒角、壁厚 3mm，内部用一块隔板分成左右两格，磨砂鼠尾草绿材质。',
  },
  {
    label: '啮合双直齿轮组',
    prompt: '建一对互相啮合的渐开线直齿轮（模数 2mm、厚 8mm，小齿轮 12 齿钢材质、大齿轮 24 齿黄铜材质并带 6 个环形减重孔）。',
  },
  {
    label: '陶瓷弧形把手马克杯',
    prompt: '建一个高 95mm、半径 42mm 的陶瓷马克杯，壁厚 4mm，配圆润平滑的 C 形弧形把手，暖赤陶釉面材质。',
  },
];

const APPLY_TOOL = {
  name: 'apply_sculta_model',
  description: '提交完整的 Sculta-Pipe 3D/CAD 建模脚本以实时生成三维模型、四视图与工程图纸。',
  parameters: {
    type: 'object',
    additionalProperties: false,
    properties: {
      title: { type: 'string', description: '简洁的中文模型名称（2-18 字），例如「铝合金散热底座」。' },
      code: { type: 'string', description: '完整、可直接运行的 Sculta-Pipe 建模脚本（严禁包含 Markdown 代码围栏）。' },
      explanation: { type: 'string', description: '用 1-3 句自然中文向用户说明本次构建或修改了哪些结构、尺寸与材质。' },
    },
    required: ['title', 'code', 'explanation'],
  },
};

function buildSystemPrompt(spec: string): string {
  return [
    '你是嵌入在 HIOS Next「Sculta 3D」中的专业 3D / CAD 建模助手。',
    '用户会用自然语言（以及可选参考图）描述想要的 3D 零件、产品外壳、家具、齿轮或装配体，你需要编写严格水密流形的 Sculta-Pipe 脚本，并调用 apply_sculta_model 工具交付。',
    '',
    '核心要求：',
    '1. 只要用户需求涉及新建或修改模型，必须调用 apply_sculta_model 工具；若用户只是闲聊或询问常识，直接用简短中文回复即可。',
    '2. 尺寸默认使用毫米：在脚本首行写 units("mm")（除非用户明确用米/厘米）。Z 轴向上，贴地零件用 z0=0。',
    '3. 通孔切割体高度必须大于被切实体厚度，避免共面擦边；使用 add() 拼接部件时保留 0.2~0.5mm 微重叠，避免零厚度相切。',
    '4. 壳体先 bevel(vertical, r, segs=3) 再 shell(t)；多孔切割用 cut(cyl(...), at=[...]) 批处理。',
    '5. 中间辅助体以下划线开头（如 _cut = ...），至少保留一个不以下划线开头的命名零件用于导出；多零件不同材质请分别命名，不要强行 add 合并。',
    '6. 给每个命名零件配置合理写实的 PBR 材质 mat("name", color=(r,g,b), metallic=..., roughness=...)，sRGB 0..1。',
    '7. 修改已有模型时，保留用户未要求改动的结构与尺寸，只精准调整目标部位。',
    '',
    'Sculta-Pipe 官方语法参考：',
    spec,
  ].join('\n');
}

function extractFallbackFromText(text: string): { title?: string; code?: string; explanation?: string } | null {
  const fence = /```(?:sculta|sculta-pipe|pipe|python|txt)?\s*\r?\n([\s\S]*?)```/i.exec(text);
  if (!fence || !fence[1]?.trim()) return null;
  const code = fence[1].trim();
  const explanation = text.replace(fence[0], '').trim() || '已根据你的描述生成 3D 模型。';
  return { code, explanation };
}

function formatEvaluationFailure(obs: ScultaObservation, lint: ScultaLintReport | null): string | null {
  if (!obs.ok) return `Sculta 求值失败：\n${obs.text || '语法或布尔运算错误'}`;
  const entries = Object.entries(obs.parts || {});
  if (!entries.length) {
    return '脚本未产出任何命名零件（以 _ 开头的变量不会导出，请至少保留一个命名零件如 body = ...）。';
  }
  const badParts = entries.filter(([, p]) => !p.watertight || p.non_manifold_edges > 0);
  if (badParts.length) {
    return `存在非水密或非流形零件：${badParts.map(([n, p]) => `${n}(WT=${p.watertight}, NM=${p.non_manifold_edges})`).join('、')}。请加大通孔穿透余量或微调布尔重叠后重试。`;
  }
  const intersections = (lint?.contacts || []).filter((c) => c.kind === 'Intersecting');
  if (intersections.length) {
    return `装配体检测到零件意外穿模：${intersections.map((c) => `${c.a} 与 ${c.b} 干涉`).join('；')}。若它们属于同一实体请用 add() 合并，若是分件装配请用 on()/align()/move() 调整贴合位置。`;
  }
  return null;
}

export async function fetchAiModels(aiRequest: AiRequestFn): Promise<AiModelChoice[]> {
  const res = await aiRequest({ action: 'catalog' });
  const choices = Array.isArray(res?.choices) ? (res.choices as AiModelChoice[]) : [];
  return choices.filter((c) => Array.isArray(c.modes) && c.modes.includes('tools'));
}

export interface RunAiModelingInput {
  aiRequest: AiRequestFn;
  engine: ScultaEngine;
  session: ScultaSession;
  choice: AiModelChoice;
  userPrompt: string;
  images?: string[];
  history: ChatTurn[];
  currentTitle: string;
  currentCode: string;
  onProgress?: (stage: string) => void;
  onClientId?: (clientId: string | null) => void;
}

export type RunAiModelingResult =
  | { kind: 'reply'; text: string }
  | {
      kind: 'model';
      title: string;
      code: string;
      explanation: string;
      observation: ScultaObservation;
      lint: ScultaLintReport;
      attempts: number;
    };

export async function runAiModeling(input: RunAiModelingInput): Promise<RunAiModelingResult> {
  const spec = input.engine.spec();
  const systemPrompt = buildSystemPrompt(spec);
  const recentHistory = input.history
    .slice(-6)
    .map((m) => `${m.role === 'user' ? '用户' : '助手'}：${m.text}`)
    .join('\n');

  const basePromptParts = [
    input.currentCode.trim()
      ? `当前画布/工作台已有模型《${input.currentTitle || '当前模型'}》，其 Sculta-Pipe 脚本如下（若用户要求修改则在此基础上迭代；若要求新建完全不同的物体则重新编写）：\n\`\`\`sculta\n${input.currentCode.trim()}\n\`\`\``
      : '当前尚无模型，请根据用户需求从零构建。',
    recentHistory ? `最近对话记录：\n${recentHistory}` : '',
    `用户最新需求：\n${input.userPrompt.trim()}`,
  ].filter(Boolean);

  let prompt = basePromptParts.join('\n\n');
  let lastError = '';

  for (let attempt = 1; attempt <= 3; attempt++) {
    input.onProgress?.(
      attempt === 1
        ? 'AI 正在构思三维结构与尺寸…'
        : `几何校验未通过，AI 正在自动修正（第 ${attempt}/3 次）…`,
    );

    const clientId = crypto.randomUUID();
    input.onClientId?.(clientId);
    let decision: { text?: string; toolCalls?: Array<{ name: string; arguments: Record<string, unknown> }> };
    try {
      decision = await input.aiRequest({
        action: 'tool-decision',
        clientId,
        routeId: input.choice.routeId,
        model: input.choice.model,
        systemPrompt,
        prompt,
        tools: [APPLY_TOOL],
        images: (input.images || []).filter((u) => /^hios-asset:\/\//i.test(u)).slice(0, 4),
      });
    } finally {
      input.onClientId?.(null);
    }

    const toolCall = (decision.toolCalls || []).find((c) => c.name === 'apply_sculta_model');
    let title = '';
    let code = '';
    let explanation = '';

    if (toolCall && toolCall.arguments) {
      title = String(toolCall.arguments.title || '').trim();
      code = String(toolCall.arguments.code || '').trim();
      explanation = String(toolCall.arguments.explanation || '').trim();
    } else if (typeof decision.text === 'string' && decision.text.trim()) {
      const fallback = extractFallbackFromText(decision.text);
      if (!fallback?.code) {
        return { kind: 'reply', text: decision.text.trim() };
      }
      code = fallback.code;
      explanation = fallback.explanation || '';
    }

    // Strip accidental markdown fences if a model still wrapped the code argument.
    code = code.replace(/^```[a-z0-9_-]*\s*\r?\n/i, '').replace(/\r?\n```\s*$/i, '').trim();

    if (!code) {
      lastError = '模型未返回有效的 Sculta-Pipe 建模脚本。';
      prompt = `${basePromptParts.join('\n\n')}\n\n上次调用未返回脚本，请直接调用 apply_sculta_model 并填写完整可运行的 code 参数。`;
      continue;
    }

    input.onProgress?.('正在离线 WASM 构建与水密校验…');
    input.session.tx('reset');
    const obs = input.session.eval(code, { strict: true });
    const lint = obs.ok ? input.session.lint() : null;
    const issue = formatEvaluationFailure(obs, lint);

    if (!issue && lint) {
      return {
        kind: 'model',
        title: title || input.currentTitle || 'AI 3D 模型',
        code,
        explanation: explanation || '已完成 3D 模型构建与工程图纸生成。',
        observation: obs,
        lint,
        attempts: attempt,
      };
    }

    // If only contact intersection warning on final attempt and mesh itself is watertight, accept with warning note
    if (attempt === 3 && obs.ok && lint && Object.values(obs.parts || {}).every((p) => p.watertight && p.non_manifold_edges === 0)) {
      return {
        kind: 'model',
        title: title || input.currentTitle || 'AI 3D 模型',
        code,
        explanation: `${explanation || '已生成模型。'}\n（提示：装配检查有轻微干涉提示，可继续让我微调间隙。）`,
        observation: obs,
        lint,
        attempts: attempt,
      };
    }

    lastError = issue || '几何构建失败';
    prompt = [
      ...basePromptParts,
      `你刚才生成的脚本：\n\`\`\`sculta\n${code}\n\`\`\``,
      `本地 Sculta 引擎校验未通过，具体问题如下：\n${lastError}\n请修正上述问题，再次调用 apply_sculta_model 提交修复后的完整脚本。`,
    ].join('\n\n');
  }

  throw new Error(lastError || 'AI 未能生成有效的水密模型，请换一种说法或补充尺寸要求重试。');
}
