// Isolated world: interact only with visible Flow controls. Never invoke private endpoints.
(() => {
  'use strict';
  const image = 'Nano Banana 3',
    omni = 'Omni 1.2 Flash',
    veo = 'Veo 3.1 - Lite';
  const project = () => location.origin + location.pathname.replace(/\/$/, '');
  // Unlike a tab id, this changes on every navigation/reload.
  const pageId = crypto.randomUUID();
  const visible = (e) =>
    e.getClientRects().length &&
    !e.closest('[inert],[aria-hidden="true"]') &&
    getComputedStyle(e).visibility !== 'hidden';
  const enabled = (e) => !!e && !e.matches(':disabled,[aria-disabled="true"],[data-disabled]');
  const selected = (e) =>
    e?.matches(
      '[aria-checked="true"],[aria-selected="true"],[aria-pressed="true"],[data-state="checked"],[data-state="active"],:checked'
    );
  const query = (selector, root = document) => Array.from(root.querySelectorAll(selector)).filter(visible);
  const tidy = (s) =>
    String(s || '')
      .replace(/[\u200b\ufeff]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  const labels = (e) =>
    [e.getAttribute('aria-label'), e.title, ...(e.innerText || '').split('\n'), e.innerText].map(tidy).filter(Boolean);
  const matches = (e, re) => labels(e).some((s) => re.test(s));
  const only = (items) => (items.length === 1 ? items[0] : null);
  const find = (selector, re) => only(query(selector).filter((e) => matches(e, re)));
  const button = (re) => find('button,[role="button"]', re);
  const radios = () => query('[role="radio"],input[type="radio"]');
  const radio = (re) => only(radios().filter((e) => matches(e, re)));
  const imageTab = /^(图片|image|images)$/i,
    videoTab = /^(视频|video|videos)$/i;
  const trigger = () => button(/^(设置触发器|settings trigger|generation settings|生成设置)$/i);
  const agent = () => button(/^Flow (智能体|agent)$/i);
  const modelButton = () => button(/^(选择模型系列|select model family|choose model family|select model)$/i);
  const menus = () => query('[role="menuitem"],[role="menuitemradio"],[role="option"]');
  const patterns = new Map([
    [image, /Nano Banana 3(?:$|\s)/i],
    [omni, /Omni (?:1\.2 Flash|Flash 1\.2)/i],
    [veo, /Veo 3\.1\s*[-–]?\s*Lite/i],
  ]);
  const isModel = (node, name) => node && matches(node, patterns.get(name));
  const slider = () => only(query('input[type="range"]').filter((e) => matches(e, /^(时长|duration|length)$/i)));
  const editor = () =>
    only(
      query('textarea:not([readonly]),[contenteditable="true"]').filter(
        (e) => !e.querySelector('[contenteditable="true"]') && !e.closest('[role="dialog"]')
      )
    );
  function text(e) {
    if (e instanceof HTMLTextAreaElement || e instanceof HTMLInputElement) return tidy(e.value);
    if (e?.isContentEditable && e.querySelector('[data-slate-placeholder]')) {
      const copy = e.cloneNode(true);
      copy.querySelectorAll('[data-slate-placeholder]').forEach((n) => n.remove());
      return tidy(copy.textContent);
    }
    return tidy(e?.innerText);
  }
  const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const assert = (ok, reason) => {
    if (!ok) throw Error(reason);
  };
  let running = null,
    inspecting = false,
    failure;
  function guard() {
    if (running) assert(!running.stopped && project() === running.project, '任务已停止或项目已切换');
  }
  async function until(read, reason, ms = 6000, interval = 140) {
    const end = Date.now() + ms;
    do {
      guard();
      const value = read();
      if (value) return value;
      await delay(interval);
    } while (Date.now() < end);
    throw Error(reason);
  }
  function accountEmails() {
    const selector = '[aria-label*="Google" i][aria-label*="@"]';
    // Flow renders the Google avatar inside an inert subtree of the visible
    // account button. Read only its label; inert controls must never be clicked.
    const headers = query('.header-user-button[role="button"], [role="button"][aria-label="账号详情"], [role="button"][aria-label="Account details" i]');
    const labels = headers.length
      ? headers.flatMap((header) => [
          ...(header.matches(selector) ? [header] : []),
          ...Array.from(header.querySelectorAll(selector)).filter(
            (el) => el.getClientRects().length && getComputedStyle(el).visibility === 'visible' && !el.closest('[aria-hidden="true"]')
          ),
        ])
      : query(selector);
    return new Set(labels.flatMap((el) => el.getAttribute('aria-label').toLowerCase().match(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/g) || []));
  }
  async function identity(waitForHeader = false) {
    const emails = waitForHeader
      ? await until(() => {
          const found = accountEmails();
          return found.size ? found : null;
        }, '未读到右上角「账号详情」中的邮箱。请刷新项目，等头像加载后再配对。', 5000)
      : accountEmails();
    if (emails.size !== 1) {
      if (waitForHeader) throw Error('项目页显示了多个 Google 账号，请确认当前账号并关闭账号菜单后再配对。');
      return '';
    }
    const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('hios-flow:' + Array.from(emails)[0]));
    return Array.from(new Uint8Array(hash), (x) => x.toString(16).padStart(2, '0')).join('');
  }
  async function click(e) {
    guard();
    assert(enabled(e), 'Flow 选项不可用，请检查订阅或账号');
    e.click();
    await delay(175);
  }
  async function openMenu(e) {
    assert(enabled(e), '未找到模型或宽高比菜单');
    // Radix dropdowns open on pointerdown, other controls use click.
    e.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 0, pointerType: 'mouse' }));
    e.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, button: 0, pointerType: 'mouse' }));
    await delay(130);
    if (!menus().length && e.getAttribute('aria-expanded') !== 'true') await click(e);
    await until(() => menus().length, '无法打开 Flow 选项');
    return menus();
  }
  async function dismiss() {
    // A programmatic menu click may leave focus on the trigger. Material
    // handles Escape on the menu and also checks the legacy key code.
    const e = menus()[0] || document.activeElement || document.body;
    for (const type of ['keydown', 'keyup'])
      e.dispatchEvent(new KeyboardEvent(type, { key: 'Escape', code: 'Escape', keyCode: 27, which: 27, bubbles: true, cancelable: true }));
    await delay(180);
  }
  async function closeSettings() {
    if (menus().length) await dismiss();
    if (radio(imageTab)) await dismiss();
    if (radio(imageTab)) await click(trigger());
    await until(() => !radio(imageTab), '无法收起生成设置');
  }
  async function manual() {
    if (trigger()) return;
    const side = button(/^(智能体设置|agent settings)$/i);
    if (!agent() && side) {
      const close = button(/^(关闭|close|close sidebar)$/i);
      if (close) await click(close);
    }
    const toggle = await until(() => trigger() || agent(), '请关闭 Flow 智能体侧栏，进入手动生成模式');
    if (!trigger() && selected(toggle)) await click(toggle);
    await until(trigger, '请切换到 Flow 手动生成模式');
  }
  async function settings() {
    await manual();
    if (!radio(imageTab)) await click(trigger());
    await until(() => radio(imageTab) && radio(videoTab), '无法读取图片/视频生成设置');
  }
  async function choose(re, label) {
    const el = await until(() => radio(re), '当前网页未提供：' + label);
    if (!selected(el)) await click(el);
    await until(() => selected(radio(re)), '无法确认选项：' + label);
  }
  async function model(name) {
    const current = await until(modelButton, '找不到模型选择器');
    if (!isModel(current, name)) {
      const choices = await openMenu(current);
      const option = only(choices.filter((e) => isModel(e, name)));
      assert(enabled(option), '当前账号不支持 ' + name);
      await click(option);
      await until(() => isModel(modelButton(), name), '模型切换失败：' + name);
    }
  }
  async function inspect() {
    assert(!running && !inspecting, '项目正在使用');
    inspecting = true;
    try {
      const start = project(),
        user = await identity(true);
      const panel = !!button(/^(关闭|close)$/i) && !agent() && !trigger();
      const wasAgent = !trigger();
      await manual();
      assert(editor() && !text(editor()), '请选择没有未发送文字的专用项目');
      await settings();
      const wasVideo = selected(radio(videoTab));
      const caps = { models: [], lowRes: false, maxSeconds: 10, twoK: false };
      try {
        for (const [tab, names] of [
          [imageTab, [image]],
          [videoTab, [omni, veo]],
        ]) {
          await choose(tab, '生成类型');
          const current = await until(modelButton, '请确认网页版本');
          const original = names.find((name) => isModel(current, name));
          const items = await openMenu(current);
          const found = names.filter((name) => items.some((e) => enabled(e) && isModel(e, name)));
          await dismiss();
          await until(() => !menus().length, '请关闭模型菜单');
          caps.models.push(...found);
          if (tab === imageTab && found.includes(image)) {
            await model(image);
            caps.twoK = enabled(radio(/^2K$/i));
          } else if (tab === videoTab && found.includes(omni)) {
            await model(omni);
            caps.lowRes = enabled(radio(/^360p\b/i));
            caps.maxSeconds = Number(slider()?.max) >= 12 ? 15 : 10;
          }
          if (original) await model(original);
        }
      } finally {
        await choose(wasVideo ? videoTab : imageTab, '生成类型');
        await closeSettings();
        if (wasAgent && agent() && !selected(agent())) await click(agent());
        const side = button(/^(使用侧边栏|use sidebar)$/i);
        if (panel && side) await click(side);
      }
      assert(project() === start && (await identity()) === user, '配对期间页面已切换');
      assert(caps.models.length, '未识别目标模型，请更新扩展');
      return { caps, identity: user };
    } finally {
      inspecting = false;
    }
  }
  const exact = (str) => new RegExp('^' + str + '$', 'i');
  const ratioButton = () => button(/^(宽高比|aspect ratio)\s*[:：]/i);
  const modePattern = (job) => (job.mode === 'frames' ? /^(帧|frames)$/i : /^(素材|ingredients|references)$/i);
  const resPattern = (job) => (job.resolution === '720p' ? /^720p\b/i : /^360p\b/i);
  const thinkingPattern = (job) =>
    [/^(低|low)$/i, /^(中|medium)$/i, /^(高|high)$/i][['低', '中', '高'].indexOf(job.thinking)];
  const countPattern = (job) => new RegExp('^[x×]' + job.count + '$', 'i');
  function durationMatches(job) {
    const el = slider();
    if (!el) return false;
    const displayed = new RegExp('(?:^|\\s)' + job.seconds + '\\s*(秒|s|seconds?)$', 'i');
    return (
      Number(el.value) === job.seconds - (Number(el.min) === 0 ? 3 : 0) &&
      [
        el.parentElement,
        el.parentElement?.parentElement,
        el.parentElement?.parentElement?.parentElement,
        document.body,
      ].some(
        (n) =>
          n &&
          n.innerText
            .split('\n')
            .map(tidy)
            .some((t) => displayed.test(t))
      )
    );
  }
  async function configure(job, verify = false) {
    const picture = job.kind === 'image',
      type = picture ? imageTab : videoTab;
    await settings();
    if (!verify) {
      await choose(type, job.kind);
      await model(job.model);
      if (picture) {
        const ratio = ratioButton();
        if (!ratio || !labels(ratio).some((t) => t.endsWith(job.size))) {
          const items = await openMenu(ratio);
          await click(only(items.filter((e) => matches(e, new RegExp('^' + job.size + '(?: |$)')))));
        }
        await choose(exact(job.quality), job.quality);
        await choose(thinkingPattern(job), '思考等级');
      } else {
        await choose(modePattern(job), '视频类型');
        await choose(exact(job.size), job.size);
        if (job.model === omni) {
          await choose(resPattern(job), job.resolution);
          const el = slider();
          assert(el, '无法识别视频时长');
          const target = job.seconds - (Number(el.min) === 0 ? 3 : 0);
          assert(target >= Number(el.min) && target <= Number(el.max), '当前账号不支持该时长');
          if (Number(el.value) !== target) {
            Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, String(target));
            for (const event of ['input', 'change']) el.dispatchEvent(new Event(event, { bubbles: true }));
          }
          await until(() => durationMatches(job), '时长未生效');
        }
      }
      await choose(countPattern(job), '生成数量');
    }
    const ok =
      selected(radio(type)) &&
      isModel(modelButton(), job.model) &&
      selected(radio(countPattern(job))) &&
      (picture
        ? ratioButton() &&
          labels(ratioButton()).some((t) => t.endsWith(job.size)) &&
          selected(radio(exact(job.quality))) &&
          selected(radio(thinkingPattern(job)))
        : selected(radio(modePattern(job))) &&
          selected(radio(exact(job.size))) &&
          (job.model === veo || (selected(radio(resPattern(job))) && durationMatches(job))));
    assert(ok, '页面模型、比例、时长或数量与任务不一致，已阻止提交');
    const credit = only(query('a').filter((e) => /^\d+\s*(个点数|credits?)/i.test(text(e))));
    const estimate = text(credit);
    await closeSettings();
    if (job.model === veo) {
      const description = text(trigger());
      assert(/720p/i.test(description) && /\b8\s*(秒|s)/i.test(description), '未确认 Veo 为 720p、8 秒，未提交');
    }
    return estimate;
  }

  async function post(message, retry = false) {
    const job = running;
    for (let attempt = 0; ; attempt++) {
      guard();
      try {
        const data = await chrome.runtime.sendMessage({ ...message, jobId: job.id, pageId });
        if (!data || data.error) throw Error(data?.error || '扩展未连接');
        return data;
      } catch (e) {
        if (!retry || attempt >= 10 || !/连接本机|未连接|message port|message channel/i.test(e.message)) throw e;
        await delay(1800);
      }
    }
  }
  const frameButton = (i) =>
    button(i === 0 ? /^(开始|start|start frame|first frame)$/i : /^(结束|end|end frame|last frame)$/i);
  const plus = () =>
    button(/^(在提示框中添加素材|add (?:an? )?(?:ingredient|media|asset)s? (?:to|in) (?:the )?prompt(?: box)?)$/i);
  function composer() {
    let parent = editor();
    while (parent && parent !== document.body) {
      if (parent.contains(trigger()) && parent.querySelector('button')) return parent;
      parent = parent.parentElement;
    }
  }
  function attached() {
    const root = composer();
    assert(root, '找不到独立的提示词区域');
    // A chip can contain both a poster and video. Count the attachment, not its children.
    const chips = query('flow-ingredient-chip button.chip-container', root);
    if (chips.length) return chips.length;
    const previews = query('img,video,[style*="background-image"]', root).filter(
      (e) => !e.closest('[role="dialog"],[role="menu"],[role="listbox"]')
    );
    const removals = query('button', root).filter((e) =>
      matches(e, /^(移除|删除素材|remove (?:ingredient|media|reference|image|asset)|remove$)/i)
    );
    return Math.max(previews.length, removals.length);
  }
  const pickerSelector = '.add-menu-popover-container';
  const addToPrompt = /^(添加到提示(?:词)?|add to (?:the )?prompt)$/i;
  function pickerAction(picker, file) {
    // The project gallery also has controls named after the file. Only the
    // matching option in the open picker may select a reference for this job.
    const rows = query('[role="listbox"] [role="option"]', picker);
    const matchesFile = rows.filter((row) =>
      tidy(row.querySelector('.asset-title')?.textContent) === file.name || labels(row).includes(file.name)
    );
    assert(matchesFile.length <= 1, '资源列表中有多个同名素材，未提交');
    const row = only(matchesFile);
    if (!enabled(row)) return;
    assert(!rows.some((r) => r !== row && selected(r)), '资源列表中还选中了其他素材，未提交');
    if (row.matches('[aria-busy="true"]') || query('[role="progressbar"],[aria-busy="true"]', row).length) return;
    const confirm = only(query('flow-add-menu-detail-pane button,button.detail-add-to-prompt-btn', picker)
      .filter((el) => matches(el, addToPrompt)));
    const preview = only(query('flow-add-menu-detail-pane img,flow-add-menu-detail-pane video', picker));
    // The highlighted row is not necessarily aria-selected. Flow often opens
    // directly on the right preview while aria-selected is still false.
    const active = row.classList.contains('asset-item-active') || selected(row);
    const named = preview && [preview.alt, preview.title, preview.getAttribute('aria-label')]
      .some((s) => s?.includes(file.name));
    if (!active && !named) return { row };
    if (!enabled(confirm) || !preview) return;
    if (preview instanceof HTMLImageElement) {
      if (!named || !preview.complete || !preview.naturalWidth) return;
    } else if (!named && !(active && preview.currentSrc && preview.readyState >= 1)) return;
    return { confirm };
  }
  async function confirmAttachment(file, index) {
    const number = (index + 1) + '/' + running.refs;
    const start = Date.now();
    let selectedAt = 0, confirmedAt = 0, reason = '未找到本次上传的素材';
    while (Date.now() - start < 90000) {
      guard();
      const picker = only(query(pickerSelector));
      if (picker && !confirmedAt) {
        const next = pickerAction(picker, file);
        if (next?.row && !selectedAt) {
          running.stage = '选择参考素材 ' + number;
          selectedAt = Date.now();
          await click(next.row);
          continue;
        }
        // Some versions close the picker and attach on row click. Never click
        // twice while that transition is pending, or click an unrelated preview.
        if (next?.confirm && Date.now() - selectedAt > 700) {
          assert((await identity()) === running.identity, '确认素材前检测到 Google 账号变化');
          guard();
          if (picker.isConnected && pickerAction(picker, file)?.confirm === next.confirm) {
            running.stage = '确认参考素材 ' + number;
            confirmedAt = Date.now();
            await click(next.confirm);
            continue;
          }
        }
        if (selectedAt || query('.asset-title', picker).some(el => tidy(el.textContent) === file.name)) {
          running.stage = '等待添加到提示 ' + number;
          reason = '已上传，但未确认同名预览或「添加到提示」按钮';
        }
      } else if (!picker && !button(/^(上传媒体|upload media)$/i) && composer()) {
        const count = attached();
        assert(count <= index + 1, '提示框中出现额外素材，未提交');
        if (count === index + 1) return;
        reason = '提示框未出现对应的素材卡片';
      }
      if (confirmedAt && Date.now() - confirmedAt > 12000) {
        reason = '已点击「添加到提示」，但未确认素材卡片';
        break;
      }
      await delay(200);
    }
    throw Error('参考素材 ' + number + '：' + reason + '，未提交生成');
  }
  async function attach(ref, index, frames) {
    const response = await fetch(ref);
    const blob = await response.blob();
    assert((await identity()) === running.identity, '上传前检测到 Google 账号变化');
    const file = new File([blob], 'hios-' + running.id + '-' + index + '.' + blob.type.split('/')[1], {
      type: blob.type,
    });
    const dt = new DataTransfer();
    dt.items.add(file);
    assert(attached() === index, '提示框中的参考素材数量发生变化，未提交');
    running.stage = '上传参考素材 ' + (index + 1) + '/' + running.refs;
    await click(frames ? frameButton(index) : plus());
    const upload = await until(() => button(/^(上传媒体|upload media|upload|上传)$/i), '找不到上传媒体按钮');
    // Intercept just the file picker's default action. No access to user files.
    let target;
    function capture(e) {
      if (e.target instanceof HTMLInputElement && e.target.type === 'file') {
        e.preventDefault();
        target = e.target;
      }
    }
    window.addEventListener('click', capture, true);
    try {
      await click(upload);
    } finally {
      window.removeEventListener('click', capture, true);
    }
    target ||= only(
      Array.from(document.querySelectorAll('input[type="file"]')).filter(
        (el) =>
          !el.disabled &&
          (!el.accept || el.accept.includes(blob.type) || el.accept.includes(blob.type.split('/')[0] + '/*'))
      )
    );
    assert(target, '无法确定上传位置，请检查 Flow 页面');
    guard();
    target.files = dt.files;
    target.dispatchEvent(new Event('input', { bubbles: true }));
    target.dispatchEvent(new Event('change', { bubbles: true }));
    await confirmAttachment(file, index);
  }
  async function fillPrompt(value) {
    const field = editor();
    assert(field && !text(field), '输入框存在草稿，未覆盖');
    field.focus();
    if (field instanceof HTMLTextAreaElement) {
      Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(field, value);
      field.dispatchEvent(new Event('input', { bubbles: true }));
    } else {
      const dt = new DataTransfer();
      dt.setData('text/plain', value);
      field.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }));
      await delay(250);
      if (!text(field)) document.execCommand('insertText', false, value);
    }
    await until(() => text(editor()) === tidy(value), '网页未完整接收提示词，未提交');
  }
  const generateLabel = /^(开始生成|start generating|generate|create)$/i;
  function generateButton() {
    const root = editor()?.closest('flow-base-prompt-box') || composer();
    if (!root) return null;
    const controls = query('flow-generate-icon-button button', root);
    return only((controls.length ? controls : query('button,[role="button"]', root))
      .filter((el) => matches(el, generateLabel)));
  }
  const grid = 'flow-grid-tile-container';
  const pendingTiles = () => Array.from(document.querySelectorAll(grid + ' flow-pending-tile'))
    .filter((tile) => visible(tile) || query('.loading-percentage', tile).length);
  const busy = (pending = pendingTiles()) =>
    pending.length > 0 || query('[role="progressbar"],[aria-busy="true"]').length > 0;
  function intactDraft(job) {
    return !!composer() && text(editor()) === tidy(job.prompt) && attached() === job.refs;
  }
  function ready(job, target) {
    if (!enabled(target) || generateButton() !== target || busy() || !intactDraft(job)) return false;
    const rect = target.getBoundingClientRect();
    const hit = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
    return target.contains(hit);
  }
  let lastNotice;
  function showNotice(message) {
    lastNotice?.remove();
    const note = document.createElement('div');
    note.setAttribute('role', 'status');
    note.style.cssText = 'position:fixed;top:70px;left:50%;transform:translateX(-50%);z-index:2147483646;' +
      'max-width:min(90vw,560px);padding:12px 18px;border-radius:12px;background:#fff4d6;color:#342700;' +
      'box-shadow:0 4px 18px #0004;font:14px/1.6 system-ui;pointer-events:none';
    note.textContent = 'HIOS · ' + message;
    document.body.append(note);
    lastNotice = note;
    return note;
  }
  const tileTitle = (tile) => tidy(tile?.getAttribute('aria-label'));
  function sources(kind) {
    const root = composer();
    const hasGrid = !!document.querySelector(grid);
    const list = query(kind === 'image' ? 'img' : 'video').filter((el) => {
      if (root?.contains(el) || el.closest('[role="dialog"],nav,header,[role="menu"],[role="listbox"]')) return false;
      const tile = el.closest(grid);
      if (hasGrid && (!tile || tile.querySelector('flow-pending-tile') || /^hios-.*-\d+\.\w+$/i.test(tileTitle(tile)))) return false;
      if (kind === 'image' && (!el.complete || el.naturalWidth < 64 || el.naturalHeight < 64)) return false;
      return true;
    });
    const results = new Map();
    for (const el of list) {
      const src = el.currentSrc || el.src || el.querySelector('source')?.src;
      if (!src) continue;
      if (!/^(blob:https:\/\/flow\.google\.com\/|data:(image|video)\/)/i.test(src)) {
        if (!src.startsWith('https://')) continue;
        const url = new URL(src);
        if (url.port || url.username || url.password ||
          !(url.hostname === 'flow.google.com' || url.hostname.endsWith('.googleusercontent.com') ||
            url.hostname === 'storage.googleapis.com')) continue;
      }
      results.set(downloadKey(src), {
        url: src, title: tileTitle(el.closest(grid)), width: el.naturalWidth, height: el.naturalHeight,
      });
    }
    return results;
  }
  function downloadKey(value) {
    if (!value.startsWith('https:')) return value;
    const u = new URL(value);
    // Ignore rotated signatures but retain stable resource ids on redirect links.
    return (
      u.origin + u.pathname + '?' + ['name', 'id', 'mediaId', 'key'].map((k) => u.searchParams.get(k) || '').join(':')
    );
  }
  async function waitForResults(job, baseline) {
    const start = Date.now();
    let previous = '', since = 0, accepted = false, note;
    try {
      return await until(() => {
        const err = query('[role="alert"]').find((e) =>
          /生成失败|点数不足|额度不足|failed|insufficient credits|verify|验证身份/i.test(text(e))
        );
        if (err) throw Error('Flow 页面报告生成失败或需要验证，请查看项目');
        const pending = pendingTiles();
        const processing = busy(pending);
        const matching = pending.filter((el) => tileTitle(el.closest(grid)) === tidy(job.prompt));
        const fresh = sources(job.kind);
        for (const key of baseline) fresh.delete(key);
        if (matching.length) {
          accepted = true;
          const percent = text(only(matching)?.querySelector('.loading-percentage'));
          job.stage = /^(\d{1,2}|100)%$/.test(percent) ? 'Flow 生成中 ' + percent : 'Flow 生成中';
        } else if (accepted || fresh.size) {
          job.stage = '正在核对网页结果';
        } else if (Date.now() - start > 10000) {
          job.stage = '未确认受理，请查看 Flow 项目';
        }
        // No retry, even on timeout. A user can finish an unchanged draft on
        // the page and we can still collect the result using the same baseline.
        if (job.stage === '未确认受理，请查看 Flow 项目' && !processing &&
            !query('[role="alert"]').length && intactDraft(job) && enabled(generateButton())) {
          note ||= showNotice('尚未看到生成任务。请先核对项目，仅确定未提交时才手动点一次生成箭头。画布会继续等待回传，无需重新运行。');
        } else {
          note?.remove();
          note = undefined;
        }
        if (processing || !fresh.size || (!accepted && text(editor()))) {
          previous = '';
          return;
        }
        const signature = JSON.stringify(Array.from(fresh.keys()));
        if (signature !== previous) {
          previous = signature;
          since = Date.now();
          return;
        }
        if (Date.now() - since < 2400) return;
        assert(fresh.size <= job.count, '出现多余媒体，无法确定归属。请检查专用项目');
        if (fresh.size === job.count) return [...fresh.values()];
      }, '未找到本次全部结果，请在 Flow 核对；未重发', job.kind === 'image' ? 480000 : 1200000, 1000);
    } finally {
      note?.remove();
    }
  }
  function originalURL(picker, item, minSize) {
    const rows = query('[role="listbox"] [role="option"]', picker)
      .filter((row) => tidy(row.querySelector('.asset-title')?.textContent) === item.title);
    const img = only(rows)?.querySelector('img.asset-thumbnail-image');
    if (!img?.complete || !visible(img) || img.naturalWidth <= item.width || img.naturalHeight <= item.height) return;
    if (Math.max(img.naturalWidth, img.naturalHeight) < minSize) return;
    if (Math.abs(img.naturalWidth * item.height / (img.naturalHeight * item.width) - 1) > 0.02) return;
    if (/^https:\/\/flow-content\.google\/image\/[^/?#]/.test(img.currentSrc)) return img.currentSrc;
  }
  async function findOriginals(job, previews, minSize) {
    // Flow's grid serves 512px previews. The media picker can render the
    // full-size file. Never select, attach, or infer an asset from list order.
    const tiles = Array.from(document.querySelectorAll(grid));
    const candidates = previews.filter((item) =>
      item.title && tiles.filter((tile) => tileTitle(tile) === item.title).length === 1);
    if (!candidates.length || !composer() || text(editor()) || attached() || busy() ||
        query(pickerSelector).length || !enabled(plus())) return;
    job.stage = '正在查找高清图片';
    assert((await identity()) === job.identity, 'Google 账号发生变化');
    await click(plus());
    const end = Date.now() + 5000;
    let picker, previous;
    try {
      do {
        guard();
        picker ||= only(query(pickerSelector));
        if (picker) {
          if (!picker.isConnected) return;
          const urls = candidates.map((item) => originalURL(picker, item, minSize));
          const stable = urls.map((url, i) => url && previous?.[i] === url);
          if (stable.every(Boolean) || Date.now() >= end) {
            candidates.forEach((item, i) => {
              if (stable[i] && urls.indexOf(urls[i]) === urls.lastIndexOf(urls[i])) item.original = urls[i];
            });
            return;
          }
          previous = urls;
        } else if (Date.now() >= end) return;
        await delay(200);
      } while (true);
    } finally {
      if (picker?.isConnected && project() === job.project && !job.stopped) {
        await dismiss();
        if (picker.isConnected && visible(picker) && enabled(plus())) await click(plus());
      }
    }
  }
  async function collect(job, baseline) {
    const results = await waitForResults(job, baseline);
    const minSize = job.quality === '2K' ? 2048 : 1024;
    const previews = job.kind === 'image'
      ? results.filter((item) => Math.max(item.width, item.height) < minSize) : [];
    if (previews.length) await findOriginals(job, previews, minSize);
    job.stage = '正在回传网页结果';
    let preview = false;
    for (const [index, item] of results.entries()) {
      guard();
      assert((await identity()) === job.identity, 'Google 账号发生变化');
      if (item.original) {
        const result = await post({ action: 'media', index, url: item.original, original: true });
        if (result.ok) continue;
        assert(result.unavailable, '高清图片回传状态不明，请在 Flow 核对');
      }
      if (previews.includes(item)) preview = true;
      const { url } = item;
      let blob;
      try {
        const res = await fetch(url, { credentials: 'same-origin', signal: AbortSignal.timeout(90000) });
        if (!res.ok) throw Error('无法下载');
        blob = await res.blob();
      } catch {
        await post({ action: 'media', index, url }, true);
        continue;
      }
      assert(blob.size > 0 && blob.size <= 120 * 1024 * 1024, '返回文件为空或超过 120 MB');
      const step = 768 * 1024;
      for (let pos = 0; pos < blob.size; pos += step) {
        const data = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result).split(',')[1]);
          reader.onerror = () => reject(Error('无法读取生成结果'));
          reader.readAsDataURL(blob.slice(pos, pos + step));
        });
        await post({ action: 'chunk', index, offset: (pos / 3) * 4, data, end: pos + step >= blob.size }, true);
      }
    }
    await post({ action: 'complete', preview }, true);
    if (preview) {
      const note = showNotice('已回传预览图。请在 Flow 中右键结果 → 下载 → 原始大小，无需重新生成。');
      setTimeout(() => note.remove(), 45000);
    }
  }
  async function run(job) {
    guard();
    job.stage = '正在确认接单';
    assert((await identity()) === job.identity, 'Google 账号与配对时不同');
    if (job.pageId) {
      // No clicks, uploads or form mutations before the host acknowledges.
      const receipt = await post({ action: 'accept', identity: job.identity });
      assert(receipt.ok, 'HIOS 未确认接单，未操作 Flow');
      guard();
    }
    lastNotice?.remove();
    job.stage = '正在设置网页参数';
    assert(!query(pickerSelector).length, '请先关闭 Flow 中打开的资源弹窗，再运行任务');
    await manual();
    assert(editor() && !text(editor()) && !attached(), '专用项目有未发送的提示或素材，请清空后重试');
    assert(!busy(), '请等待项目当前任务结束');
    await configure(job);
    for (let i = 0; i < job.refs; i++) {
      const { ref } = await post({ action: 'ref', index: i }, true);
      await attach(ref, i, job.kind === 'video' && job.mode === 'frames');
    }
    job.stage = '填写并核对提示词';
    await fillPrompt(job.prompt);
    const credits = await configure(job, true);
    // Let the settings overlay disappear and the editor finish its re-render.
    // A disabled or covered arrow must not consume the one-shot permit.
    const target = await until(() => {
      const el = generateButton();
      return ready(job, el) && el;
    }, '请检查提示词、素材和生成箭头是否可用，未提交', 15000);
    target.focus({ preventScroll: true });
    await delay(500);
    guard();
    assert(ready(job, target), '页面或素材发生变化，未提交');
    const baseline = new Set(sources(job.kind).keys());
    const current = await identity();
    assert(current === job.identity, 'Google 登录已变化');
    // Only this transition authorizes a click. No automatic replay on network loss.
    const permit = await post({ action: 'commit', identity: current, credits });
    guard();
    assert(permit.ok && (await identity()) === job.identity && ready(job, target), '无法确认提交条件');
    guard();
    job.stage = '正在确认网页受理';
    target.click();
    await collect(job, baseline);
  }
  chrome.runtime.onMessage.addListener((msg, sender, reply) => {
    if (sender.id !== chrome.runtime.id) return;
    if (msg.action === 'probe') {
      // Same return path as a job receipt, without invoking run/inspect or
      // touching any Flow controls, drafts, or the generation queue.
      (async () => {
        assert(project() === msg.project, '请打开已配对的 Flow 项目');
        const user = await identity();
        assert(user, '未识别到项目账号，请检查登录状态');
        const result = await chrome.runtime.sendMessage({ action: 'probe', identity: user, pageId });
        reply(result || { error: '项目无法联系扩展，请刷新 Flow 项目页' });
      })().catch((e) => reply({ error: e.message }));
      return true;
    }
    if (msg.action === 'stop') {
      if (running?.id === msg.id) running.stopped = true;
      reply({ ok: true });
      return;
    }
    if (msg.action === 'run') {
      if (msg.job.project !== project() || (msg.job.pageId && msg.job.pageId !== pageId)) {
        reply({ error: 'Flow 项目或页面已切换，未执行生成' });
        return;
      }
      if (running?.id === msg.job.id) {
        reply({ ok: true, jobId: running.id });
        return;
      }
      if (running || inspecting || failure?.failedJob === msg.job.id) {
        reply({ error: '专用标签页已切换或正在执行任务' });
        return;
      }
      failure = undefined;
      running = msg.job;
      reply({ ok: true, jobId: running.id });
      run(running)
        .catch(async (e) => {
          const error = String(e.message || 'Flow 操作失败').slice(0, 170);
          if (!running.stopped) {
            const pause = /账号|登录|验证/.test(error);
            // If the return channel failed, preserve the actual error for
            // the next heartbeat rather than silently becoming idle.
            failure = { failedJob: running.id, failure: error, pause };
            await post({ action: 'fail', error, pause }).then(() => { failure = undefined; }, () => {});
          }
        })
        .finally(() => {
          running = null;
        });
      return;
    }
    if (msg.action === 'inspect' || msg.action === 'state') {
      const request =
        msg.action === 'inspect' ? inspect() : identity().then((identity) => ({
          identity, project: project(), pageId, running: running?.id, stage: running?.stage, ...failure,
        }));
      request.then(reply, (e) => reply({ error: e.message }));
      return true;
    }
  });
})();
