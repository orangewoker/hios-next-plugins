// Shared content-script runtime. Only the extension worker assigns a bound
// document work. No page messages, cookie access, or provider HTTP APIs.
function installGooglePage(createAdapter) {
  const visible = (e) =>
    !!e?.getClientRects().length &&
    getComputedStyle(e).visibility !== 'hidden' &&
    !e.closest('[aria-hidden=true],[inert]');
  const query = (selector, root = document) => [...root.querySelectorAll(selector)].filter(visible);
  const clean = (s) =>
    String(s || '')
      .replace(/\s+/g, ' ')
      .trim();
  const label = (e) => {
    const explicit = e?.getAttribute('aria-label') || e?.getAttribute('title');
    if (explicit) return clean(explicit);
    if (!e?.querySelector('mat-icon,[aria-hidden=true]')) return clean(e?.innerText);
    const copy = e.cloneNode(true);
    copy.querySelectorAll('mat-icon,[aria-hidden=true]').forEach((n) => n.remove());
    return clean(copy.textContent);
  };
  const enabled = (e) => !!e && !e.matches(':disabled,[aria-disabled=true],[data-disabled=true]');
  const check = (ok, error) => {
    if (!ok) throw Error(error);
  };
  const unique = (list) => (list.length === 1 ? list[0] : null);
  const button = (re, root = document) =>
    unique(
      query('button,[role=button],[role=menuitem],[role=menuitemcheckbox],[role=menuitemradio]', root).filter(
        (e) => !e.closest('model-response,ms-chat-turn,user-query') && re.test(label(e))
      )
    );
  const click = (e) => {
    check(enabled(e) && visible(e), '网页控件不可用，未操作');
    e.click();
  };
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const pageId = crypto.randomUUID();
  let running, inspecting, completed, failure;
  function live() {
    check(!running?.stopped, '任务已停止');
  }
  async function until(fn, error, ms = 5500, interval = 125) {
    const end = Date.now() + ms;
    do {
      live();
      const result = await fn();
      if (result) return result;
      await sleep(interval);
    } while (Date.now() < end);
    throw Error(typeof error === 'function' ? error() : error);
  }
  const escape = async (el) => {
    (el || document.activeElement).dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Escape',
        code: 'Escape',
        keyCode: 27,
        which: 27,
        bubbles: true,
        cancelable: true,
      })
    );
    await sleep(260);
  };
  // Gemini exposes its profile as an accounts.google.com link, Studio as a
  // button. The accessible name can span several elements, not one attribute.
  // Only read account controls. Never open the switcher or scan chat text.
  function accountInfo() {
    const emails = new Set();
    const ignore = 'model-response,ms-chat-turn,user-query,[contenteditable=true],rich-textarea,ms-prompt-input';
    const marker = /google\s*(?:account|账号|帐号|帐户|账户|アカウント|계정)|(?:账号|帐号|账户|帐户)\s*google/i;
    const labels = '[aria-label],[title],[alt],[data-tooltip],[aria-labelledby],[aria-describedby]';
    let controls = 0;
    const roots = [document];
    for (const root of roots) {
      for (const host of root.querySelectorAll('*')) {
        if (host.shadowRoot && !host.closest(ignore)) roots.push(host.shadowRoot);
      }
      for (const el of root.querySelectorAll(
        'a[href],button,[role=button],[role=link],[aria-label*="Google" i],[title*="Google" i]'
      )) {
        if (el.closest(ignore) || !el.getClientRects().length || getComputedStyle(el).visibility !== 'visible')
          continue;
        const accountLink =
          el.matches('a[href]') && /^https:\/\/accounts\.google\.com\/SignOutOptions(?:[/?#]|$)/i.test(el.href);
        const parts = [];
        function add(node) {
          for (const attr of ['aria-label', 'title', 'alt', 'data-tooltip']) {
            const value = node.getAttribute(attr);
            if (value) parts.push(value);
          }
          for (const attr of ['aria-labelledby', 'aria-describedby']) {
            const ids = node.getAttribute(attr);
            if (!ids) continue;
            for (const id of ids.split(/\s+/)) {
              const ref = root.getElementById(id);
              if (ref && !ref.closest(ignore)) parts.push(ref.textContent);
            }
          }
        }
        add(el);
        if (
          !accountLink &&
          !marker.test(parts.join(' ')) &&
          !el.querySelector('[aria-label*="Google" i],[alt*="Google" i],[title*="Google" i]')
        )
          continue;
        for (const child of el.querySelectorAll(labels)) add(child);
        if (!accountLink && !marker.test(parts.join(' '))) continue;
        controls++;
        parts.push(el.textContent);
        for (const part of parts) {
          const value = clean(part)
            .toLowerCase()
            .replace(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, '');
          for (const email of value.match(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/g) || []) emails.add(email);
        }
      }
    }
    const name = site === 'studio' ? 'AI Studio' : 'Gemini';
    const error =
      emails.size > 1
        ? name + '：检测到多个账号，请关闭账号菜单后重试'
        : controls
          ? name + '：已找到账号入口，但未读到邮箱，请展开侧栏并刷新网页'
          : name + '：未找到账号入口，请确认已登录并展开侧栏，刷新后再试';
    return { emails, error };
  }
  async function identity({ emails } = accountInfo()) {
    if (emails.size !== 1) return '';
    const bytes = await crypto.subtle.digest(
      'SHA-256',
      new TextEncoder().encode('hios-flow:' + Array.from(emails)[0])
    );
    return [...new Uint8Array(bytes)].map((n) => n.toString(16).padStart(2, '0')).join('');
  }
  const adapter = createAdapter({
    query,
    unique,
    clean,
    button,
    label,
    enabled,
    click,
    until,
    sleep,
    check,
    escape,
  });
  const { project, site } = adapter;
  let startPath;
  // Studio assigns a persisted prompt ID asynchronously, often after HIOS
  // has received the result. Never accept a different saved conversation.
  function sameConversation() {
    if (location.href === completed.url) return true;
    if (site !== 'studio') return false;
    const before = new URL(completed.url);
    const after = new URL(location.href);
    const base = startPath.slice(0, -'new_chat'.length);
    return before.pathname.replace(/\/$/, '') === startPath &&
      after.pathname.startsWith(base) &&
      /^[\w-]+\/?$/.test(after.pathname.slice(base.length)) &&
      after.pathname.replace(/\/$/, '') !== startPath &&
      after.searchParams.get('authuser') === before.searchParams.get('authuser') &&
      completed.user && completed.reply &&
      completed.user === adapter.user() && completed.reply === adapter.reply(completed.kind) &&
      clean(completed.user.innerText) === completed.userText;
  }
  // Only a prepared image job can use a provider's dedicated image composer.
  // Pairing and initial job acceptance still require the blank start page.
  const fresh = (prepared) =>
    location.pathname.replace(/^\/u\/\d+/, '').replace(/\/$/, '') === new URL(project).pathname ||
    (prepared?.kind === 'image' && adapter.imageComposer?.());
  const read = (field) => clean(field?.value ?? field?.innerText);
  const busy = () => button(/^(stop( generating| generation| response| running)?|停止(回答|生成|运行)?)$/i);
  const attachments = () =>
    query(adapter.attachments).filter((e) => !e.closest('user-query,model-response,ms-chat-turn'));
  function checkEditor(prepared) {
    if (!fresh(prepared) && adapter.imagePage?.())
      return { error: '当前是 Gemini 生图页。新配对或重新接单请先回到 New chat。' };
    if (!fresh(prepared) || adapter.turns().length)
      return { error: running ? '专用页不是空白对话，未提交。请检查原网页。' : '当前是已有对话，不能直接配对。原对话会保留。' };
    if (busy()) return { error: '网页正在生成，请等待结束或另开空白对话。' };
    const field = adapter.editor();
    if (!field) return { error: '未识别到唯一输入框。请关闭页面弹窗，等网页加载完成后重新检测。', retry: true };
    if (read(field)) return { error: '输入框中有未发送的草稿，已保留。请另开空白对话。' };
    if (attachments().length) return { error: '输入框中有附件，已保留。请另开空白对话。' };
    return { ok: true };
  }
  function blank(prepared) {
    const result = checkEditor(prepared);
    check(result.ok, result.error);
    adapter.guard();
  }
  const message = async (payload) => {
    const response = await chrome.runtime.sendMessage({ ...payload, pageId });
    check(response && !response.error, response?.error || '未收到 HIOS 确认');
    return response;
  };
  async function inspect() {
    check(!running && !inspecting, '专用网页正在工作');
    inspecting = true;
    try {
      const user = await until(
        () => {
          const info = accountInfo();
          check(info.emails.size < 2, info.error);
          return identity(info);
        },
        () => accountInfo().error,
        8000,
        300
      );
      blank();
      const models = await adapter.discover();
      blank();
      check(models.length && user === (await identity()), '无法确认账号或可用模型，请核对网页');
      return { identity: user, caps: { models: [...new Set(models)] } };
    } finally {
      inspecting = false;
    }
  }
  async function readImage(img, resolution, localOnly = false) {
    const url = new URL(img.currentSrc || img.src, location.href);
    if (localOnly) check(url.protocol === 'blob:' || url.protocol === 'data:', '仅校验本页已加载的图片');
    const remote = url.protocol === 'https:' && url.hostname.endsWith('.googleusercontent.com');
    check(
      remote || url.protocol === 'blob:' || url.protocol === 'data:' || url.origin === location.origin,
      '图片来源不支持，请在原网页核对'
    );
    const expected = Number.parseInt(resolution, 10);
    if (expected)
      check(
        Math.max(img.naturalWidth, img.naturalHeight) >= expected * 960,
        '网页只返回低分辨率预览，请在原网页下载完整尺寸，不会重复生成'
      );
    let blob;
    try {
      const res = await fetch(url.href, {
        credentials: 'omit',
        redirect: 'error',
        signal: AbortSignal.timeout(45000),
      });
      if (!res.ok) throw Error();
      blob = await res.blob();
    } catch {
      check(remote && !localOnly, '无法读取网页图片，请查看原网页');
      return { remoteUrl: url.href };
    }
    check(
      /^image\/(png|jpeg|webp)\b/.test(blob.type) && blob.size > 0 && blob.size <= 120 * 1024 * 1024,
      '网页图片格式无效或超过 120 MB'
    );
    return { blob };
  }
  async function sendImage(job, img, post) {
    job.stage = '正在回传网页结果';
    const { blob, remoteUrl } = await readImage(img, job.settings.resolution);
    if (remoteUrl) return post('media', { url: remoteUrl, index: 0 });
    const step = 768 * 1024;
    for (let pos = 0; pos < blob.size; pos += step) {
      const bytes = new Uint8Array(await blob.slice(pos, pos + step).arrayBuffer());
      let raw = '';
      for (let i = 0; i < bytes.length; i += 16384) raw += String.fromCharCode(...bytes.subarray(i, i + 16384));
      await post('chunk', { index: 0, offset: (pos / 3) * 4, data: btoa(raw), end: pos + step >= blob.size });
    }
  }
  async function execute(job) {
    const post = (action, data = {}) => {
      live();
      return message({ action, jobId: job.id, identity: job.identity, ...data });
    };
    const verify = async () => {
      live();
      check((await identity()) === job.identity, 'Google 账号已变化，任务停止');
      live();
    };
    let committed = false;
    try {
      await verify();
      blank();
      const nativeOriginal = job.kind === 'image' && !!adapter.downloadOriginal;
      check(!nativeOriginal || job.nativeOriginal, '请重启已更新的 HIOS 开发版后台以接收 Gemini 原图，未提交生成');
      check((await post('accept', { nativeOriginal })).ok, '未确认接单');
      await adapter.prepare(job);
      blank(job);
      const names = [];
      for (let index = 0; index < job.refs; index++) {
        job.stage = '上传参考素材 ' + (index + 1) + '/' + job.refs;
        const { ref } = await post('ref', { index });
        const blob = await (await fetch(ref)).blob();
        await verify();
        adapter.guard();
        const files = new DataTransfer();
        const name = 'hios-' + index + '.' + blob.type.split('/')[1];
        names.push(name);
        files.items.add(new File([blob], name, { type: blob.type }));
        const field = adapter.editor();
        const before = attachments().length;
        field.focus();
        field.dispatchEvent(
          new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData: files })
        );
        await until(
          () => adapter.refsReady ? adapter.refsReady(names) :
            attachments().length > before &&
            !query('[aria-busy=true],mat-progress-spinner,[role=progressbar]').length,
          '未确认参考图 ' + (index + 1) + '/' + job.refs + '（' + name + '）处理完成，未提交，请检查专用页',
          45000
        );
      }
      await verify();
      adapter.guard();
      const field = adapter.editor();
      check(fresh(job) && field && !read(field) && !adapter.turns().length && !busy(), '网页已有草稿或对话，未提交');
      job.stage = '填写并核对提示词';
      field.focus();
      if (field instanceof HTMLTextAreaElement) {
        Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(field, job.prompt);
        field.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText', data: job.prompt }));
      } else {
        document.execCommand('insertText', false, job.prompt);
      }
      const ready = () =>
        fresh(job) &&
        !busy() &&
        !adapter.turns().length &&
        adapter.editor() === field &&
        read(field) === clean(job.prompt) &&
        (adapter.refsReady && job.refs ? adapter.refsReady(names) : attachments().length >= job.refs) &&
        adapter.selected(job) &&
        enabled(adapter.send());
      await until(ready, '网页未确认提示词、模型或发送按钮，未提交', 12000);
      await verify();
      adapter.guard();
      check((await post('commit')).ok, '未收到提交许可');
      committed = true;
      await verify();
      adapter.guard();
      check(ready(), '提交条件发生变化，已停止');
      click(adapter.send());
      await until(
        () => busy() || adapter.turns().length,
        '未确认网页受理，请检查专用页；不会重复发送',
        25000,
        350
      );
      job.stage = '网页 生成中';
      let last = '',
        since = 0;
      const matchesPrompt = () =>
        adapter.user()?.textContent && clean(adapter.user().innerText).includes(clean(job.prompt));
      const result = await until(
        async () => {
          const error = adapter.error();
          check(!error, error);
          if (busy()) {
            last = '';
            return;
          }
          const reply = adapter.reply(job.kind);
          if (!reply || !matchesPrompt()) return;
          const answer = job.kind === 'chat' ? adapter.text(reply) : adapter.image(reply);
          const signature =
            typeof answer === 'string'
              ? answer
              : answer?.complete && answer.naturalWidth && (answer.currentSrc || answer.src);
          if (!signature || signature !== last) {
            last = signature;
            since = Date.now();
            return;
          }
          if (Date.now() - since >= 2300) return answer;
        },
        '未找到完整回复，请在原网页核对，不会重复发送',
        600000,
        550
      );
      await verify();
      check(matchesPrompt(), '原对话已变化，未回传其他会话的内容');
      job.stage = '正在核对网页结果';
      if (job.kind === 'chat') await post('text', { text: result });
      else {
        if (adapter.downloadOriginal) {
          job.stage = '正在查找高清图片';
          await adapter.downloadOriginal(result, post, verify);
          await verify();
          check(matchesPrompt(), '原对话已变化，未使用本次下载');
        } else await sendImage(job, result, post);
        await post('complete');
      }
      completed = { url: location.href, turns: adapter.turns().length, identity: job.identity };
      if (site === 'studio') {
        const user = adapter.user();
        Object.assign(completed, { user, userText: clean(user?.innerText), kind: job.kind, reply: adapter.reply(job.kind) });
      }
    } catch (e) {
      const error = e.message || '网页执行失败';
      failure = { failure: error, failedJob: job.id, pause: committed };
      await message({ action: 'fail', jobId: job.id, error, pause: committed }).catch(() => {});
    } finally {
      running = null;
    }
  }
  async function handle(msg) {
    // A manual, read-only check on an existing single-turn Studio page.
    // Neither prompt nor response bytes leave the document.
    if (msg.action === 'resultCheck' && site === 'studio') {
      check(!running && !inspecting && !busy(), '请等本次生成结束后再核对');
      check(msg.pageId === pageId && msg.identity && msg.identity === await identity(), '网页或账号已变化');
      const imageTurn = adapter.reply('image');
      let summary, bytes;
      if (imageTurn) {
        const img = adapter.image(imageTurn);
        check(img?.complete, '未找到唯一的完整图片');
        const { blob } = await readImage(img, undefined, true);
        summary = blob.type + ' · ' + img.naturalWidth + ' × ' + img.naturalHeight + ' · ' + blob.size + ' 字节';
        bytes = await blob.arrayBuffer();
      } else {
        const reply = adapter.reply('chat');
        check(reply, '请在只有一轮问答且结果唯一的 AI Studio 页核对');
        bytes = new TextEncoder().encode(adapter.text(reply));
        summary = '文本 · UTF-8 · ' + bytes.length + ' 字节';
      }
      const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
      return { summary, sha256: [...digest].map((b) => b.toString(16).padStart(2, '0')).join('') };
    }
    if (msg.action === 'preflight') {
      check(!running && !inspecting, '专用网页正在工作');
      return checkEditor();
    }
    if (msg.action === 'accountCheck') {
      const info = accountInfo();
      return info.emails.size === 1 ? { ok: true } : { error: info.error };
    }
    if (msg.action === 'inspect') return inspect();
    if (msg.action === 'probe') return message({ action: 'probe', identity: await identity() });
    if (msg.action === 'state') {
      // Reloading a saved Studio conversation loses the in-memory completion
      // record. Ask for a reset BEFORE the host assigns any queued job.
      const occupied = site === 'studio' && !running && !inspecting &&
        (!fresh() || adapter.turns().length > 0 || attachments().length > 0);
      // Chrome can finish navigation before Playground mounts the composer.
      // Keep reporting any in-flight work or failure, but don't offer an
      // unready new document to the host.
      if (site === 'studio' && !running && !completed && !failure && !occupied && !adapter.editor())
        return { project, pageId, identity: '' };
      return {
        project,
        identity: inspecting ? '' : await identity(),
        pageId,
        running: running?.id,
        stage: running?.stage,
        reset: !running && (!!completed || occupied),
        ...failure,
      };
    }
    if (msg.action === 'reset' && msg.pageId === pageId && !running && !inspecting) {
      if (!completed) {
        check(site === 'studio' && (!fresh() || adapter.turns().length || attachments().length), '页面状态已变化');
        return { newTab: true };
      }
      if (
        (await identity()) !== completed.identity ||
        !sameConversation() ||
        adapter.turns().length !== completed.turns ||
        !adapter.editor() ||
        read(adapter.editor()) ||
        attachments().length ||
        busy()
      ) {
        // A re-render can replace the previous turn elements. Never overwrite
        // that page or let a second poll dispatch into the old conversation.
        if (site === 'studio') return { newTab: true };
        completed = null;
        return { error: '专用页已被修改，未清空草稿' };
      }
      check(/^\/(?:u\/\d+\/)?(?:app|prompts\/new_chat)$/.test(startPath), '请重新连接空白专用页');
      location.assign(startPath);
      return { ok: true };
    }
    if (msg.action === 'stop' && running?.id === msg.id) {
      running.stopped = true;
      return { ok: true };
    }
    if (msg.action === 'run') {
      const job = msg.job;
      check(
        !inspecting &&
          !running &&
          !completed &&
          job.pageId === pageId &&
          job.site === site &&
          job.project === project,
        '专用页已变化或正在运行，未提交'
      );
      startPath = location.pathname.replace(/\/$/, '');
      running = job;
      failure = null;
      void execute(job);
      return { ok: true };
    }
    throw Error('页面请求无效');
  }
  chrome.runtime.onMessage.addListener((msg, sender, reply) => {
    if (sender.id !== chrome.runtime.id) return;
    handle(msg).then(reply, (e) => reply({ error: e.message }));
    return true;
  });
}
