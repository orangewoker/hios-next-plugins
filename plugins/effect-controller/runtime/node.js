import { modes, categories, getControls, getPresets } from "../shared/catalog.js";
import { createDefaultState, normalizeState, applyPreset, compilePrompt } from "../shared/compiler.js";
import { syncSelects, closeSelect } from "./select.js";

const $ = (id) => document.getElementById(id);
const protocol = "hios-plugin-node/v1", pluginId = "effect-controller";
const VALID_MODES = new Set(modes.map((m) => m.id));
const SIMPLE_SIZE = { width: 440, height: 430 };
const ADVANCED_SIZE = { width: 460, height: 720 };

let nodeId = new URLSearchParams(location.search).get("nodeId") || "", origin, bound = false, restored = false;
let state = createDefaultState(), uiMode = "simple", presetSource = "builtin", previewOpen = false, searchOpen = false;
let drafts = {}, customPresets = [], pending = null, visibleControls = {}, dirty = {}, favorites = [], recent = [], lastReceived = "";
const awaitingEcho = new Set();

const clone = (value) => JSON.parse(JSON.stringify(value));
const uid = () => globalThis.crypto?.randomUUID?.() || Date.now().toString(36) + "-" + Math.random().toString(36).slice(2);
const key = (mode, category) => `${mode}:${category}`;
const post = (type, payload = {}) => {
  if (parent !== window && (bound || type === "ready")) {
    parent.postMessage({ protocol, nodeId, pluginId, type, payload }, bound && origin && origin !== "null" ? origin : "*");
  }
};
const option = (select, value, label) => {
  const item = document.createElement("option");
  item.value = value;
  item.textContent = label;
  select.append(item);
};
const button = (label, action, id, cls = "hios-control") => {
  const b = document.createElement("button");
  b.type = "button";
  if (cls) b.className = cls;
  b.textContent = label;
  if (action) b.dataset.action = action;
  if (id) b.dataset.id = id;
  return b;
};

const currentCategory = () => categories.find((c) => c.id === state.categoryId) || categories[0];
const currentModeMeta = () => modes.find((m) => m.id === state.mode) || modes[0];

function result() {
  return compilePrompt(state);
}

function output() {
  const r = result();
  post("output", { output: { kind: "text", portId: "prompt", value: r.text, text: r.text, name: "效果控制提示词" } });
}

function snapshot() {
  return { version: 1, uiMode, current: state, drafts, customPresets, visibleControls, dirty, favorites, recent };
}

function save() {
  drafts[key(state.mode, state.categoryId)] = clone(state);
  const data = clone(snapshot());
  const encoded = JSON.stringify(data);
  if (new TextEncoder().encode(encoded).length > 24e4) {
    $("presetStatus").textContent = "保存失败：节点数据过大，请删除部分预设或缩短补充内容";
    post("error", { message: "节点数据过大，请删除部分预设或缩短补充内容" });
    return;
  }
  awaitingEcho.add(encoded);
  if (awaitingEcho.size > 64) awaitingEcho.delete(awaitingEcho.values().next().value);
  post("state", { state: data });
  output();
}

function visible() {
  const k = key(state.mode, state.categoryId);
  if (!Array.isArray(visibleControls[k])) {
    visibleControls[k] = getControls(state.categoryId).filter((c) => state.controls[c.id]?.enabled).map((c) => c.id);
  }
  return visibleControls[k];
}

function markDirty() {
  dirty[key(state.mode, state.categoryId)] = true;
}

function remember() {
  if (state.categoryId === "auto") return;
  const v = { categoryId: state.categoryId, typeId: state.typeId };
  recent = [v, ...recent.filter((x) => x.categoryId !== v.categoryId || x.typeId !== v.typeId)].slice(0, 8);
}

function detectFidelity() {
  const cam = state.controls.camera, str = state.controls.structure;
  if (cam?.enabled && str?.enabled) {
    if (cam.value === "strict" && str.value === "strict") return "strict";
    if (cam.value === "basic" && str.value === "basic") return "balanced";
    if (cam.value === "slight" && str.value === "free") return "creative";
  }
  return "";
}

function applyFidelity(level) {
  const map = {
    strict: { camera: "strict", structure: "strict" },
    balanced: { camera: "basic", structure: "basic" },
    creative: { camera: "slight", structure: "free" }
  };
  const cfg = map[level];
  if (!cfg) return;
  for (const [id, val] of Object.entries(cfg)) {
    if (state.controls[id]) {
      state.controls[id].enabled = true;
      state.controls[id].value = val;
      if (!visible().includes(id)) visible().push(id);
    }
  }
  render();
  save();
}

function refreshPreview() {
  const r = result();
  $("preview").value = r.text;
  $("count").textContent = `已启用 ${r.enabledCount} 项`;
  $("advBadge").textContent = String(r.enabledCount);
  $("conflicts").hidden = !r.conflicts?.length;
  $("conflicts").textContent = (r.conflicts || []).map((x) => x.message).join("；");
}

function renderPresetCards(presets) {
  const grid = $("presetGrid");
  grid.replaceChildren();

  if (presetSource === "custom") {
    if (!customPresets.length) {
      const empty = document.createElement("div");
      empty.className = "preset-empty";
      empty.textContent = "暂无已保存预设，可在「高级 → 我的预设管理」中保存当前配置";
      grid.append(empty);
      return;
    }
    for (const p of customPresets) {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "preset-card";
      card.setAttribute("role", "option");
      card.setAttribute("aria-selected", "false");
      card.dataset.action = "apply-custom-card";
      card.dataset.id = p.id;
      const top = document.createElement("div");
      top.className = "preset-card-top";
      const dot = document.createElement("span");
      dot.className = "preset-dot";
      dot.style.background = "var(--hios-accent)";
      const title = document.createElement("span");
      title.className = "preset-title";
      title.textContent = p.name;
      top.append(dot, title);
      const desc = document.createElement("span");
      desc.className = "preset-desc";
      const mLabel = modes.find((m) => m.id === p.state.mode)?.label || "模型出图";
      const cLabel = categories.find((c) => c.id === p.state.categoryId)?.label || "";
      desc.textContent = `${mLabel} · ${cLabel}`;
      card.append(top, desc);
      grid.append(card);
    }
    return;
  }

  for (const p of presets) {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "preset-card";
    card.setAttribute("role", "option");
    const active = state.presetId === p.id;
    card.setAttribute("aria-selected", String(active));
    card.dataset.action = "preset-card";
    card.dataset.id = p.id;
    const top = document.createElement("div");
    top.className = "preset-card-top";
    const dot = document.createElement("span");
    dot.className = "preset-dot";
    dot.style.background = p.swatch || "var(--hios-accent)";
    const title = document.createElement("span");
    title.className = "preset-title";
    title.textContent = p.label;
    top.append(dot, title);
    if (p.recommended) {
      const rec = document.createElement("span");
      rec.className = "preset-rec";
      rec.textContent = "推荐";
      top.append(rec);
    }
    const desc = document.createElement("span");
    desc.className = "preset-desc";
    desc.textContent = p.summary || currentModeMeta().short;
    card.append(top, desc);
    grid.append(card);
  }
}

function renderAvailableControls(availItems) {
  const container = $("available");
  container.replaceChildren();
  if (!availItems.length) {
    const empty = document.createElement("p");
    empty.textContent = "当前场景下全部控制项均已添加";
    container.append(empty);
    return;
  }
  const bySection = new Map();
  for (const c of availItems) {
    if (!bySection.has(c.section)) bySection.set(c.section, []);
    bySection.get(c.section).push(c);
  }
  for (const [sec, items] of bySection.entries()) {
    const group = document.createElement("div");
    group.className = "avail-group";
    const title = document.createElement("span");
    title.className = "avail-group-title";
    title.textContent = sec;
    const pills = document.createElement("div");
    pills.className = "avail-pills";
    for (const c of items) {
      const b = button(`+ ${c.label}`, "add", c.id, "add-pill");
      pills.append(b);
    }
    group.append(title, pills);
    container.append(group);
  }
}

function render() {
  closeSelect();
  const isAdvanced = uiMode === "advanced";
  $("app").dataset.uiMode = uiMode;
  $("viewSimple").setAttribute("aria-selected", String(!isAdvanced));
  $("viewAdvanced").setAttribute("aria-selected", String(isAdvanced));
  $("sceneSection").hidden = !isAdvanced;
  $("advancedSection").hidden = !isAdvanced;
  $("presetGrid").hidden = isAdvanced;
  $("presetSelectWrap").hidden = !isAdvanced;
  $("fidelityBar").hidden = isAdvanced;
  $("sceneFinder").hidden = !isAdvanced || !searchOpen;
  $("toggleSearch").setAttribute("aria-expanded", String(isAdvanced && searchOpen));
  $("previewDrawer").hidden = !previewOpen;
  $("togglePreview").setAttribute("aria-expanded", String(previewOpen));

  $("modes").replaceChildren();
  for (const m of modes) {
    const b = button(m.label, "mode", m.id);
    b.title = m.short;
    b.setAttribute("aria-pressed", String(state.mode === m.id));
    if (state.mode === m.id) b.classList.add("hios-primary");
    $("modes").append(b);
  }

  $("category").replaceChildren();
  categories.forEach((c) => option($("category"), c.id, c.label));
  $("category").value = state.categoryId;

  const isAutoScene = state.categoryId === "auto";
  $("type").replaceChildren();
  currentCategory().types.forEach((t) => option($("type"), t.id, t.label));
  $("type").value = state.typeId;
  $("type").hidden = isAutoScene;
  $("sceneSelects").classList.toggle("is-auto", isAutoScene);

  const activeSceneChip = $("activeSceneChip");
  if (!isAdvanced && !isAutoScene) {
    const typeObj = currentCategory().types.find((t) => t.id === state.typeId) || currentCategory().types[0];
    const sceneName = state.categoryId === "custom" ? (state.customScene || "自定义") : typeObj.label;
    activeSceneChip.textContent = `${sceneName} ×`;
    activeSceneChip.hidden = false;
  } else {
    activeSceneChip.hidden = true;
  }

  const presets = getPresets(state.mode, state.categoryId, state.typeId);
  $("preset").replaceChildren();
  option($("preset"), "", "选择效果预设");
  presets.forEach((p) => option($("preset"), p.id, p.label));
  $("preset").value = state.presetId || "";

  if (!customPresets.length && presetSource === "custom") presetSource = "builtin";
  $("presetSourceTabs").hidden = isAdvanced || !customPresets.length;
  $("myPresetBadge").textContent = String(customPresets.length);
  for (const tab of $("presetSourceTabs").querySelectorAll("button[data-preset-source]")) {
    tab.classList.toggle("is-active", tab.dataset.presetSource === presetSource);
  }

  const activePreset = presets.find((p) => p.id === state.presetId);
  $("presetCount").textContent = presetSource === "custom"
    ? `${customPresets.length} 个自建`
    : activePreset ? `${presets.length} 套 · ${activePreset.label}` : `${presets.length} 套可选`;
  if (!isAdvanced) renderPresetCards(presets);

  const fidelity = detectFidelity();
  for (const btn of $("fidelityBar").querySelectorAll("button[data-fidelity]")) {
    btn.setAttribute("aria-pressed", String(btn.dataset.fidelity === fidelity));
  }

  $("supplement").value = state.supplement || "";
  $("supplement").placeholder = currentModeMeta().placeholder;
  $("customSceneLabel").hidden = state.categoryId !== "custom";
  $("customScene").value = state.customScene || "";

  const isFav = !isAutoScene && favorites.some((x) => x.categoryId === state.categoryId && x.typeId === state.typeId);
  $("favorite").disabled = isAutoScene;
  $("favorite").setAttribute("aria-pressed", String(isFav));
  $("favorite").setAttribute("aria-label", isAutoScene ? "通用模式无需收藏" : isFav ? "取消收藏当前场景" : "收藏当前场景");
  $("favorite").title = isAutoScene ? "选择具体场景后可收藏" : isFav ? "取消收藏当前场景" : "收藏当前场景";

  for (const [id, items, heading] of [["favorites", favorites, "收藏"], ["recent", recent, "最近"]]) {
    const el = $(id);
    el.replaceChildren();
    const validItems = items
      .map((x) => {
        const c = categories.find((c2) => c2.id === x.categoryId);
        const t = c?.types.find((t2) => t2.id === x.typeId);
        return c && t ? { c, t } : null;
      })
      .filter(Boolean);
    if (!validItems.length) continue;
    const title = document.createElement("span");
    title.className = "shortcut-label";
    title.textContent = heading;
    el.append(title);
    validItems.forEach(({ c, t }) => {
      const b = button(`${c.label} / ${t.label}`, "shortcut", "", "chip-btn");
      b.dataset.category = c.id;
      b.dataset.type = t.id;
      el.append(b);
    });
  }

  $("controls").replaceChildren();
  const availItems = [];
  for (const c of getControls(state.categoryId)) {
    const value = state.controls[c.id];
    if (!value) continue;
    if (!visible().includes(c.id)) {
      availItems.push(c);
      continue;
    }
    const row = document.createElement("div");
    row.className = "control-row";
    const top = document.createElement("div");
    top.className = "control-top";
    const label = document.createElement("label");
    const check = document.createElement("input");
    check.type = "checkbox";
    check.checked = value.enabled;
    check.dataset.action = "toggle";
    check.dataset.id = c.id;
    const caption = document.createElement("span");
    caption.textContent = c.label;
    label.append(check, caption);
    top.append(label);

    const select = document.createElement("select");
    select.className = "hios-control";
    select.dataset.action = "value";
    select.dataset.id = c.id;
    select.setAttribute("aria-label", c.label);
    c.options.forEach((o) => option(select, o.id, o.label));
    select.value = value.value;
    select.disabled = !value.enabled;

    const remove = button("×", "remove", c.id);
    remove.setAttribute("aria-label", `移除${c.label}`);
    top.append(select, remove);
    row.append(top);

    if (value.value === "custom") {
      const input = document.createElement("input");
      input.className = "hios-control";
      input.placeholder = "输入自定义内容";
      input.maxLength = 500;
      input.value = value.custom || "";
      input.disabled = !value.enabled;
      input.setAttribute("aria-label", `${c.label}自定义内容`);
      input.dataset.action = "custom";
      input.dataset.id = c.id;
      row.append(input);
    }
    $("controls").append(row);
  }
  renderAvailableControls(availItems);

  $("customPreset").replaceChildren();
  option($("customPreset"), "", "选择已保存预设");
  customPresets.forEach((p) => {
    const mLabel = modes.find((m) => m.id === p.state.mode)?.label || "模型出图";
    const cLabel = categories.find((c) => c.id === p.state.categoryId)?.label || "";
    option($("customPreset"), p.id, `${p.name} · ${mLabel} / ${cLabel}`);
  });

  refreshPreview();
  syncSelects();
}

function changeContext(mode, category) {
  drafts[key(state.mode, state.categoryId)] = clone(state);
  const existing = drafts[key(mode, category)];
  if (existing) {
    state = normalizeState(existing);
  } else {
    state = normalizeState(createDefaultState(mode, category));
    // Preserve matching typeId if staying in the same category across modes.
    if (category === state.categoryId && currentCategory().types.some((t) => t.id === drafts[key(state.mode, category)]?.typeId)) {
      state.typeId = drafts[key(state.mode, category)].typeId;
    }
  }
  remember();
  pending = null;
  $("confirm").hidden = true;
  render();
  save();
}

function switchMode(nextMode) {
  if (nextMode === state.mode) return;
  const keepTypeId = state.typeId;
  const keepCustomScene = state.customScene;
  drafts[key(state.mode, state.categoryId)] = clone(state);
  const savedDraft = drafts[key(nextMode, state.categoryId)];
  if (savedDraft) {
    state = normalizeState(savedDraft);
  } else {
    state = normalizeState(createDefaultState(nextMode, state.categoryId));
    if (currentCategory().types.some((t) => t.id === keepTypeId)) state.typeId = keepTypeId;
    if (state.categoryId === "custom" && keepCustomScene) state.customScene = keepCustomScene;
    const first = getPresets(nextMode, state.categoryId, state.typeId)[0];
    if (first) state = applyPreset(state, first.id);
  }
  presetApplied(false);
  remember();
  pending = null;
  $("confirm").hidden = true;
  render();
  save();
}

function askApply(action, forceConfirm = false) {
  const shouldAsk = (uiMode === "advanced" || forceConfirm) && dirty[key(state.mode, state.categoryId)];
  if (!shouldAsk) {
    action();
    return;
  }
  pending = action;
  $("confirm").hidden = false;
}

function presetApplied(clearDirty = true) {
  visibleControls[key(state.mode, state.categoryId)] = getControls(state.categoryId).filter((c) => state.controls[c.id]?.enabled).map((c) => c.id);
  if (clearDirty) dirty[key(state.mode, state.categoryId)] = false;
}

function safePreset(p) {
  if (!p || typeof p !== "object" || !VALID_MODES.has(p.state?.mode) || !categories.some((c) => c.id === p.state?.categoryId) || typeof p.name !== "string" || !p.name.trim() || p.name.length > 50 || !p.state || typeof p.state !== "object") return null;
  const s = normalizeState(p.state);
  return { id: typeof p.id === "string" && p.id.length <= 100 ? p.id : uid(), name: p.name.trim(), state: s };
}

function status(message) {
  $("presetStatus").textContent = message;
}

function setUiMode(next, notifyHost = true) {
  if (next !== "simple" && next !== "advanced") return;
  if (uiMode === next) return;
  uiMode = next;
  if (uiMode === "advanced") presetSource = "builtin";
  render();
  save();
  if (notifyHost) post("resize-request", uiMode === "advanced" ? ADVANCED_SIZE : SIMPLE_SIZE);
}

async function copyPrompt(btn) {
  const text = $("preview").value;
  let ok = false;
  try {
    await navigator.clipboard.writeText(text);
    ok = true;
  } catch {
    const wasHidden = $("previewDrawer").hidden;
    if (wasHidden) $("previewDrawer").hidden = false;
    $("preview").select();
    ok = document.execCommand("copy");
    if (wasHidden) $("previewDrawer").hidden = true;
  }
  $("status").textContent = ok ? "已复制到剪贴板" : "复制失败，请展开预览后手动复制";
  if (btn) {
    const orig = btn.textContent;
    btn.textContent = ok ? "已复制" : "失败";
    setTimeout(() => { if (btn.isConnected) btn.textContent = orig; }, 1200);
  }
}

$("viewSimple").addEventListener("click", () => setUiMode("simple"));
$("viewAdvanced").addEventListener("click", () => setUiMode("advanced"));
$("togglePreview").addEventListener("click", () => { previewOpen = !previewOpen; render(); });
$("quickCopy").addEventListener("click", () => copyPrompt($("quickCopy")));
$("copy").addEventListener("click", () => copyPrompt($("copy")));
$("activeSceneChip").addEventListener("click", () => changeContext(state.mode, "auto"));

$("toggleSearch").addEventListener("click", () => {
  searchOpen = !searchOpen;
  render();
  if (searchOpen) $("search").focus();
});

$("modes").addEventListener("click", (e) => {
  const b = e.target.closest("button[data-action=mode]");
  if (b && b.dataset.id !== state.mode) switchMode(b.dataset.id);
});

$("category").addEventListener("change", (e) => changeContext(state.mode, e.target.value));

$("type").addEventListener("change", (e) => {
  state.typeId = e.target.value;
  // Auto-select recommended preset for the new business type if not dirty.
  const presets = getPresets(state.mode, state.categoryId, state.typeId);
  if (!dirty[key(state.mode, state.categoryId)] && presets.length) {
    const nextPreset = presets.find((p) => p.recommended) || presets.find((p) => p.id === state.presetId) || presets[0];
    state = applyPreset(state, nextPreset.id);
    presetApplied();
  } else {
    state.presetId = "";
  }
  remember();
  save();
  render();
});

function pickScene(cat, type) {
  if (cat !== state.categoryId) changeContext(state.mode, cat);
  state.typeId = type;
  const presets = getPresets(state.mode, state.categoryId, state.typeId);
  if (!dirty[key(state.mode, state.categoryId)] && presets.length) {
    const nextPreset = presets.find((p) => p.recommended) || presets[0];
    state = applyPreset(state, nextPreset.id);
    presetApplied();
  } else {
    state.presetId = "";
  }
  remember();
  $("search").value = "";
  $("searchResults").hidden = true;
  $("searchMatches").hidden = true;
  searchOpen = false;
  render();
  save();
}

$("search").addEventListener("input", (e) => {
  const q = e.target.value.trim().toLowerCase();
  const sel = $("searchResults");
  const matches = $("searchMatches");
  sel.replaceChildren();
  matches.replaceChildren();
  if (!q) {
    sel.hidden = true;
    matches.hidden = true;
    syncSelects();
    return;
  }
  option(sel, "", "选择搜索结果");
  const found = [];
  categories.forEach((c) => {
    if (c.id === "auto") return;
    c.types.filter((t) => `${c.label} ${t.label}`.toLowerCase().includes(q)).forEach((t) => {
      option(sel, `${c.id}|${t.id}`, `${c.label} / ${t.label}`);
      found.push({ c, t });
    });
  });
  sel.hidden = true;
  matches.hidden = !found.length;
  found.slice(0, 18).forEach(({ c, t }) => {
    const b = button(`${c.label} / ${t.label}`, "shortcut", "", "chip-btn");
    b.dataset.category = c.id;
    b.dataset.type = t.id;
    matches.append(b);
  });
  syncSelects();
});

$("searchResults").addEventListener("change", (e) => {
  if (!e.target.value) return;
  const [cat, type] = e.target.value.split("|");
  pickScene(cat, type);
});

$("searchMatches").addEventListener("click", (e) => {
  const b = e.target.closest("[data-action=shortcut]");
  if (b) pickScene(b.dataset.category, b.dataset.type);
});

$("presetSourceTabs").addEventListener("click", (e) => {
  const b = e.target.closest("button[data-preset-source]");
  if (!b) return;
  presetSource = b.dataset.presetSource;
  render();
});

$("presetGrid").addEventListener("click", (e) => {
  const card = e.target.closest("button.preset-card");
  if (!card) return;
  if (card.dataset.action === "preset-card") {
    const id = card.dataset.id;
    state = applyPreset(state, id);
    presetApplied();
    render();
    save();
  } else if (card.dataset.action === "apply-custom-card") {
    const p = customPresets.find((x) => x.id === card.dataset.id);
    if (!p) return;
    drafts[key(state.mode, state.categoryId)] = clone(state);
    state = normalizeState(clone(p.state));
    presetApplied();
    render();
    save();
  }
});

$("preset").addEventListener("change", (e) => {
  const id = e.target.value;
  if (!id) return;
  askApply(() => {
    state = applyPreset(state, id);
    presetApplied();
    render();
    save();
  }, true);
  e.target.value = state.presetId || "";
});

$("resetPreset").addEventListener("click", () => {
  const first = getPresets(state.mode, state.categoryId, state.typeId)[0];
  if (!first) return;
  state = applyPreset(state, first.id);
  presetApplied();
  render();
  save();
});

$("fidelityBar").addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-fidelity]");
  if (btn) applyFidelity(btn.dataset.fidelity);
});

$("confirmApply").onclick = () => {
  const action = pending;
  pending = null;
  $("confirm").hidden = true;
  if (action) action();
};
$("cancelApply").onclick = () => {
  pending = null;
  $("confirm").hidden = true;
};

$("app").addEventListener("click", (e) => {
  const b = e.target.closest("button[data-action]");
  if (!b || ["mode", "shortcut", "preset-card", "apply-custom-card"].includes(b.dataset.action)) return;
  const v = state.controls[b.dataset.id];
  if (!v) return;
  if (b.dataset.action === "add") {
    v.enabled = true;
    if (!visible().includes(b.dataset.id)) visible().push(b.dataset.id);
  }
  if (b.dataset.action === "remove") {
    v.enabled = false;
    visibleControls[key(state.mode, state.categoryId)] = visible().filter((id) => id !== b.dataset.id);
  }
  state.presetId = "";
  markDirty();
  render();
  save();
});

$("controls").addEventListener("change", (e) => {
  const el = e.target, v = state.controls[el.dataset.id];
  if (!v) return;
  if (el.dataset.action === "value") v.value = el.value;
  if (el.dataset.action === "toggle") v.enabled = el.checked;
  state.presetId = "";
  markDirty();
  render();
  save();
});

$("controls").addEventListener("input", (e) => {
  if (e.target.dataset.action !== "custom") return;
  state.controls[e.target.dataset.id].custom = e.target.value;
  state.presetId = "";
  markDirty();
  refreshPreview();
  save();
});

$("customScene").addEventListener("input", (e) => {
  state.customScene = e.target.value;
  markDirty();
  refreshPreview();
  save();
});

$("supplement").addEventListener("input", (e) => {
  state.supplement = e.target.value;
  markDirty();
  refreshPreview();
  save();
});

$("favorite").onclick = () => {
  if (state.categoryId === "auto") return;
  const found = favorites.some((x) => x.categoryId === state.categoryId && x.typeId === state.typeId);
  favorites = favorites.filter((x) => x.categoryId !== state.categoryId || x.typeId !== state.typeId);
  if (!found && favorites.length < 20) favorites.push({ categoryId: state.categoryId, typeId: state.typeId });
  render();
  save();
};

for (const id of ["favorites", "recent"]) {
  $(id).addEventListener("click", (e) => {
    const b = e.target.closest("[data-action=shortcut]");
    if (b) pickScene(b.dataset.category, b.dataset.type);
  });
}

$("savePreset").onclick = () => {
  const name = $("presetName").value.trim();
  if (!name) {
    status("请输入预设名称");
    return;
  }
  if (customPresets.length >= 20) {
    status("最多保存 20 个预设");
    return;
  }
  const item = { id: uid(), name, state: clone(state) };
  if (new TextEncoder().encode(JSON.stringify({ ...snapshot(), customPresets: [...customPresets, item] })).length > 22e4) {
    status("节点数据过大，请删除部分预设");
    return;
  }
  customPresets.push(item);
  $("presetName").value = "";
  render();
  save();
  status("已保存，可在简易/高级模式一键应用");
};

$("applyCustom").onclick = () => {
  const p = customPresets.find((x) => x.id === $("customPreset").value);
  if (!p) return;
  askApply(() => {
    drafts[key(state.mode, state.categoryId)] = clone(state);
    state = normalizeState(clone(p.state));
    presetApplied();
    render();
    save();
  }, true);
};

$("deleteCustom").onclick = () => {
  const id = $("customPreset").value;
  if (!id) return;
  customPresets = customPresets.filter((x) => x.id !== id);
  render();
  save();
  status("已删除");
};

$("exportCustom").onclick = () => {
  const blob = new Blob([JSON.stringify({ version: 1, presets: customPresets }, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "effect-controller-presets.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1e3);
};

$("importCustom").onclick = () => $("file").click();
$("file").onchange = async (e) => {
  const file = e.target.files[0];
  e.target.value = "";
  if (!file) return;
  try {
    if (file.size > 1024 * 1024) throw Error("文件不能超过 1 MB");
    const data = JSON.parse(await file.text());
    if (data.version !== 1 || !Array.isArray(data.presets) || data.presets.length > 20) throw Error("预设格式不正确");
    const imported = data.presets.map((p) => {
      const x = safePreset(p);
      if (x) x.id = uid();
      return x;
    });
    if (imported.some((x) => !x) || customPresets.length + imported.length > 20) throw Error("预设无效或超过 20 个");
    if (new TextEncoder().encode(JSON.stringify({ ...snapshot(), customPresets: [...customPresets, ...imported] })).length > 22e4) throw Error("导入后节点数据过大");
    customPresets.push(...imported);
    render();
    save();
    status(`已导入 ${imported.length} 个预设`);
  } catch (err) {
    status(`导入失败：${err.message}`);
  }
};

window.addEventListener("message", (event) => {
  const m = event.data;
  if (event.source !== parent || !m || m.protocol !== protocol || m.pluginId && m.pluginId !== pluginId) return;
  if (!bound) {
    if (m.type !== "init" || !m.nodeId || nodeId && m.nodeId !== nodeId) return;
    nodeId = m.nodeId;
    origin = event.origin;
    bound = true;
  } else if (m.nodeId !== nodeId || event.origin !== origin) return;

  if (m.type === "init") {
    const saved = m.payload?.state, fingerprint = JSON.stringify(saved || {});
    if (restored && awaitingEcho.has(fingerprint)) {
      lastReceived = fingerprint;
      awaitingEcho.delete(fingerprint);
      return;
    }
    if (restored && (fingerprint === lastReceived || fingerprint === JSON.stringify(snapshot()))) {
      lastReceived = fingerprint;
      return;
    }
    if (new TextEncoder().encode(fingerprint).length > 24e4) {
      post("error", { message: "节点状态过大，无法恢复" });
      return;
    }
    restored = true;
    lastReceived = fingerprint;
    awaitingEcho.clear();
    if (saved && typeof saved === "object") {
      try {
        uiMode = saved.uiMode === "advanced" ? "advanced" : "simple";
        state = normalizeState(saved.current || saved);
        drafts = {};
        if (saved.drafts && typeof saved.drafts === "object") {
          for (const [k, v] of Object.entries(saved.drafts).slice(0, 100)) drafts[k] = normalizeState(v);
        }
        customPresets = Array.isArray(saved.customPresets) ? saved.customPresets.slice(0, 20).map(safePreset).filter(Boolean) : [];
        visibleControls = {};
        if (saved.visibleControls && typeof saved.visibleControls === "object") {
          for (const [k, v] of Object.entries(saved.visibleControls).slice(0, 100)) {
            if (Array.isArray(v)) visibleControls[k] = v.filter((x) => typeof x === "string").slice(0, 100);
          }
        }
        dirty = saved.dirty && typeof saved.dirty === "object" ? Object.fromEntries(Object.entries(saved.dirty).slice(0, 100).filter(([k, v]) => v === true)) : {};
        const valid = (x) => x && categories.some((c) => c.id === x.categoryId && c.types.some((t) => t.id === x.typeId));
        favorites = Array.isArray(saved.favorites) ? saved.favorites.filter(valid).slice(0, 20) : [];
        recent = Array.isArray(saved.recent) ? saved.recent.filter(valid).slice(0, 8) : [];
      } catch {
        uiMode = "simple";
        state = createDefaultState();
      }
    }
    pending = null;
    $("confirm").hidden = true;
    render();
    post("loaded");
    output();
  } else if (m.type === "run") {
    try {
      output();
    } catch (error) {
      post("error", { message: String(error.message || error) });
    }
  }
});

render();
post("ready");
