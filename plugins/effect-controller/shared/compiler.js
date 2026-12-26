import { categories, controls, getControls, getPresets } from "./catalog.js";

const sections = ["保持要求", "风格", "光照与环境", "材质表现", "色彩与氛围", "场景细节", "画面点缀", "表现质量", "限制要求"];

const structuralDetails = {
  auto: "保持原图中的主体结构、空间比例、构图关系与主要元素布局",
  residential: "保持墙体、门窗、空间比例及主要家具布局",
  dining: "保持墙体、门窗、吧台和桌椅布局",
  retail: "保持墙体、门窗、货架、展示台与陈列布局",
  service: "保持空间布局、镜面及主要设备位置",
  hotel: "保持空间结构、门窗、家具及服务设施位置",
  office: "保持空间结构、办公家具和设施布局",
  mall: "保持空间结构、通道、扶梯与公共设施位置",
  culture: "保持空间结构、展陈与公共设施布局",
  medical: "保持空间结构、医疗设备及服务设施位置",
  civic: "保持通道、服务窗口、导视及公共设施位置",
  leisure: "保持空间结构和娱乐设施布局",
  exhibition: "保持展台、展品及展示结构的位置",
  storefront: "保持门头轮廓、招牌位置、入口及橱窗分格",
  architecture: "保持建筑体量、层数、立面分格和门窗位置",
  landscape: "保持地形、道路走向、铺装分区、水体边界及构筑物位置",
  planning: "保持鸟瞰视角、建筑分布、道路网络和用地边界",
  product: "保持产品轮廓、比例、构件与细节",
  custom: "保持主要主体、布局和空间比例"
};

const clean = (value) => typeof value === "string" ? value.trim().slice(0, 5e3) : "";
const record = (value) => value && typeof value === "object" && !Array.isArray(value) ? value : {};
const validModes = new Set(["render", "mood", "style", "enhance"]);
const validMode = (mode) => validModes.has(mode) ? mode : "render";
const validCategory = (id) => categories.find((c) => c.id === id) || categories[0];
const ending = (text) => /[。！？.!?]$/.test(text) ? text : `${text}。`;

function createDefaultState(mode = "render", categoryId = "auto") {
  const category = validCategory(categoryId), actualMode = validMode(mode);
  const base = { version: 1, mode: actualMode, categoryId: category.id, typeId: category.types[0].id, presetId: "", controls: {}, supplement: "", customScene: "" };
  for (const c of getControls(category.id)) base.controls[c.id] = { enabled: false, value: c.defaultValue, custom: "" };
  const presets = getPresets(actualMode, category.id);
  return presets.length ? applyPreset(base, presets[0].id) : base;
}

function normalizeState(input) {
  const raw = record(input), category = validCategory(raw.categoryId), mode = validMode(raw.mode);
  const defaults = createDefaultState(mode, category.id), entries = record(raw.controls);
  const hasControls = raw.controls && typeof raw.controls === "object" && !Array.isArray(raw.controls);
  const normalizedControls = {};
  for (const c of getControls(category.id)) {
    const entry = record(entries[c.id]);
    const candidate = clean(entry.value);
    normalizedControls[c.id] = {
      enabled: typeof entry.enabled === "boolean" ? entry.enabled : hasControls ? false : defaults.controls[c.id].enabled,
      value: c.options.some((o) => o.id === candidate) ? candidate : hasControls ? c.defaultValue : defaults.controls[c.id].value,
      custom: clean(entry.custom)
    };
  }
  return {
    version: 1,
    mode,
    categoryId: category.id,
    typeId: category.types.some((t) => t.id === raw.typeId) ? raw.typeId : category.types[0].id,
    presetId: hasControls ? clean(raw.presetId) : (clean(raw.presetId) || defaults.presetId),
    controls: normalizedControls,
    supplement: clean(raw.supplement),
    customScene: clean(raw.customScene).slice(0, 200)
  };
}

function applyPreset(state, presetId) {
  const raw = record(state), category = validCategory(raw.categoryId), mode = validMode(raw.mode);
  const preset = getPresets(mode, category.id, raw.typeId).find((p) => p.id === presetId);
  if (!preset) return { ...raw, controls: { ...record(raw.controls) } };
  const previous = record(raw.controls), next = {};
  for (const c of getControls(category.id)) {
    const entry = record(previous[c.id]), value = preset.values[c.id];
    next[c.id] = {
      enabled: typeof value === "string",
      value: value || (c.options.some((o) => o.id === entry.value) ? entry.value : c.defaultValue),
      custom: clean(entry.custom)
    };
  }
  return {
    version: 1,
    mode,
    categoryId: category.id,
    typeId: category.types.some((t) => t.id === raw.typeId) ? raw.typeId : category.types[0].id,
    presetId: preset.id,
    controls: next,
    supplement: clean(raw.supplement),
    customScene: clean(raw.customScene).slice(0, 200)
  };
}

function taskGoalFor(mode, scene) {
  if (!scene) {
    if (mode === "enhance") return "在原有效果图基础上优化表现质量，保持原图主体内容与原设计，避免重新设计。";
    if (mode === "mood") return "在保持原有效果图主体结构、空间内容、布局与设计元素不变的前提下，重塑画面的光照时间、环境氛围与整体色调。";
    if (mode === "style") return "保持原图空间的结构框架、门窗比例、镜头视角与主要布局不变，将整体装饰风格、表面材质与软装氛围重塑为目标设计风格。";
    return "将输入的模型截图转化为自然真实的效果图，准确延续原图中的空间类型、构图与主体内容。";
  }
  if (mode === "enhance") return `在原有${scene}效果图基础上优化表现质量，避免重新设计。`;
  if (mode === "mood") return `在保持原有${scene}效果图主体结构、布局与设计元素不变的前提下，重塑画面的光照时间、环境氛围与整体色调。`;
  if (mode === "style") return `保持原有${scene}空间的结构框架、门窗比例、镜头视角与主要布局不变，将整体装饰风格、表面材质与软装氛围重塑为目标设计风格。`;
  return `将输入的${scene}模型截图转化为自然真实的效果图。`;
}

function compilePrompt(input) {
  const state = normalizeState(input), category = validCategory(state.categoryId);
  const type = category.types.find((t) => t.id === state.typeId) || category.types[0];
  const scene = category.id === "auto"
    ? ""
    : type.label === "自定义场景" ? state.customScene || category.label : type.label;
  const groups = new Map(sections.map((s) => [s, []]));
  const active = new Map();
  let enabledCount = 0;

  for (const c of getControls(category.id)) {
    const entry = state.controls[c.id];
    if (!entry.enabled) continue;
    const option = c.options.find((o) => o.id === entry.value);
    const text = entry.value === "custom" ? entry.custom : option?.text;
    if (!text) continue;
    enabledCount++;
    active.set(c.id, entry.value);
    groups.get(c.section)?.push(ending(clean(text)));
    if (c.id === "structure" && entry.value === "strict") {
      groups.get("保持要求").push(ending(structuralDetails[category.id]));
    }
  }

  const conflicts = [];
  if (["keep", "quality"].includes(active.get("materialsKeep")) && active.has("materialTarget")) {
    conflicts.push({
      id: "material-replacement",
      message: "保持原有材质类别和颜色与指定对象替换材质可能冲突，请调整其中一项，或在补充要求中说明例外。",
      controlIds: ["materialsKeep", "materialTarget"]
    });
  }
  if (["night", "blue"].includes(active.get("time")) && ["side", "angled", "diffuse", "skylight", "backlit"].includes(active.get("daylight"))) {
    conflicts.push({
      id: "night-daylight",
      message: "夜晚或蓝调时刻与自然日光可能冲突，请调整时间或自然光。",
      controlIds: ["time", "daylight"]
    });
  }
  if (active.get("restriction") === "nochange") {
    for (const [id, additions] of [["people", ["few", "blur"]], ["plants", ["few", "garden"]], ["decoration", ["few"]], ["furniture", ["add"]]]) {
      if (additions.includes(active.get(id))) {
        conflicts.push({
          id: `nochange-${id}`,
          message: "“不新增或删除设计物体”与添加人物、植物或软装的要求可能冲突，请调整限制或点缀选项。",
          controlIds: ["restriction", id]
        });
      }
    }
  }

  const parts = [`【任务目标】\n${taskGoalFor(state.mode, scene)}`];
  for (const section of sections) {
    const lines = [...new Set(groups.get(section))];
    if (lines.length) parts.push(`【${section}】\n${lines.join("\n")}`);
  }
  if (state.supplement) parts.push(`【补充要求】\n${state.supplement}`);

  const negativeText = active.has("restriction")
    ? state.controls.restriction.value === "custom"
      ? state.controls.restriction.custom
      : controls.find((c) => c.id === "restriction").options.find((o) => o.id === state.controls.restriction.value)?.text || ""
    : "";

  return { text: parts.join("\n\n"), negativeText, enabledCount, conflicts };
}

export {
  applyPreset,
  compilePrompt,
  createDefaultState,
  normalizeState
};
