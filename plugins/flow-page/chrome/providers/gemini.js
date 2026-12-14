installGooglePage(({ query, unique, clean, button, label, enabled, click, until, sleep, check, escape }) => {
  const picker = () =>
    button(/open mode picker|current mode|当前模式|打开模式选择器|选择模式|模型选择器/i) ||
    unique(query('[data-test-id="bard-mode-menu-button"],[data-test-id="model-switcher-button"]'));
  const mode = (e) => {
    const name = label(e).match(/\b(?:4\s+)?(Hydrogen|Neon|Carbon)\b/i)?.[1];
    if (name) return 'Gemini 4 ' + name[0].toUpperCase() + name.slice(1).toLowerCase();
    return /(?:\bauto\b|自动)/i.test(label(e)) ? 'Gemini Auto' : '';
  };
  const options = () =>
    query('[role=menuitemradio],[role=option],[role=menuitem]').filter((e) => mode(e) && enabled(e));
  async function modes() {
    click(picker());
    return until(() => options().length && options(), '找不到 Gemini 4 模式，请确认账号权限');
  }
  const tools = () => button(/^(?:upload & tools|tools|上传(?:和|与)工具|工具)$/i);
  const imageTool = () => button(/^(?:create (?:an? )?images?|生成图片|生成图像|制作图片|创建图片)$/i);
  const imagePage = () => /^\/(?:u\/\d+\/)?image\/?$/.test(location.pathname);
  const imageActive = () =>
    query('button,[role=button],[aria-pressed=true]').some(
      (e) =>
        /^(?:(?:deselect|remove|disable) (?:create )?images?|(?:移除|取消选择|停用)(?:生成|创建)?图片)$/i.test(
          label(e)
        ) ||
        (/^(?:create image|生成图片|创建图片)$/i.test(label(e)) && !e.closest('[role=menu]'))
    );
  async function openTools() {
    click(tools());
    return until(
      () =>
        imageTool() ||
        query('[role=menu]').find((e) => e.querySelector('[role=menuitem],[role=menuitemcheckbox]')),
      '没有找到上传和工具菜单'
    );
  }
  async function setSearch(target) {
    const menu = await openTools();
    const search = button(/^(Search Google|Google 搜索|搜索 Google)$/i);
    check(search && search.hasAttribute('aria-checked'), '网页未提供 Google 搜索开关');
    if (search.getAttribute('aria-checked') !== String(target === 'On')) {
      click(search);
      await sleep(300);
    }
    if (!search.isConnected || !search.getClientRects().length) await openTools();
    const active = button(/^(Search Google|Google 搜索|搜索 Google)$/i);
    check(active?.getAttribute('aria-checked') === String(target === 'On'), '未确认 Google 搜索选项');
    await escape(active || menu);
  }
  const responses = () => query('model-response');
  return {
    site: 'gemini',
    // Gemini downloads from a sandboxed frame. The native download is the
    // source of truth even when the WebP preview has the same dimensions.
    async downloadOriginal(img, post, verify) {
      const reply = img.closest('model-response');
      const url = location.href;
      const src = img.currentSrc || img.src;
      const current = () => reply && this.reply() === reply && location.href === url &&
        this.image(reply) === img && (img.currentSrc || img.src) === src;
      const buttonForImage = () => unique(query('button,[role=button]', reply).filter((e) =>
        /^(?:download full[- ]size(?: image)?|下载(?:完整尺寸|原始大小|原始尺寸)(?:的)?(?:图片|图像)?|下载原图)$/i.test(label(e))
      ));
      check(current(), '无法确认原图所属回复');
      await until(() => enabled(buttonForImage()), '未找到完整尺寸下载按钮，未回传预览图', 12000);
      await until(async () => {
        check(current(), 'Gemini 回复已变化，未下载');
        return (await post('originalStart', { width: img.naturalWidth, height: img.naturalHeight })).ok;
      }, '等待其他 Gemini 原图下载超时', 120000, 800);
      await verify();
      check(current(), 'Gemini 回复已变化，未下载');
      const download = buttonForImage();
      click(download);
      // Gemini disables this specific button while preparing the file.
      // Do not accept an unrelated download if the click never took effect.
      await until(() => !enabled(download) || !download.isConnected,
        'Gemini 未确认原图下载，请在网页核对，不会重复点击', 8000);
      await until(async () => {
        check(current(), 'Gemini 回复已变化，未回传其他会话的内容');
        if (!enabled(buttonForImage())) return false;
        return (await post('originalPoll')).ok;
      }, '没有收到完整尺寸文件，请检查 Chrome 是否保存到系统下载目录。未使用预览图，不会重新生成。', 85000, 750);
    },
    project: 'https://gemini.google.com/app',
    imagePage,
    imageComposer: () => imagePage() && imageActive(),
    // Quill's off-screen .ql-clipboard is also contenteditable and has
    // layout rects. Only accept real editors, never pick the first match.
    editor: () =>
      unique(
        query(
          'rich-textarea [role=textbox][contenteditable=true],.ql-editor[contenteditable=true],' +
          '[contenteditable=true][aria-label*="Gemini" i],textarea[aria-label*="Gemini" i]'
        ).filter((e) =>
          !e.closest('.ql-clipboard,user-query,model-response,[role=dialog]') &&
          !e.matches(':disabled,[readonly],[aria-disabled=true],[aria-readonly=true]')
        )
      ),
    attachments:
      '[data-test-id="attachment-preview"],[data-test-id="file-preview"],file-preview,uploaded-file,[aria-label^="Remove file" i],[aria-label^="Remove attachment" i],[aria-label^="移除文件"]',
    send: () =>
      button(/^(?:send(?: message| prompt)?|submit|发送(?:消息|提示)?|提交)$/i) ||
      unique(query('[data-test-id="send-button"],[data-testid="send-button"]')),
    turns: () => query('user-query,model-response'),
    user: () => unique(query('user-query')),
    reply: () => unique(responses()),
    text: (el) =>
      query('.markdown-main-panel,.model-response-text,.markdown', el)
        .find((e) => !e.closest('model-thoughts'))
        ?.innerText?.trim(),
    image: (el) =>
      unique(
        query(
          'generated-image img,.generated-image-container img,[data-test-id="generated-image"] img,[data-testid="generated-image"] img',
          el
        ).filter((e) => e.naturalWidth >= 128 && e.naturalHeight >= 128)
      ),
    error: () =>
      query('[role=alert],.error-message').some((e) =>
        /limit|quota|unavailable|failed|用量|上限|失败|出错/i.test(clean(e.innerText))
      )
        ? 'Gemini 提示错误或额度不足，请查看专用页'
        : '',
    guard() {
      check(
        !button(/^Task$|^任务$/i)?.matches('[aria-pressed=true],[aria-checked=true]'),
        '请切回 Gemini Chat 模式'
      );
    },
    async discover() {
      const rows = await modes();
      const models = rows.map(mode);
      await escape(rows[0]);
      if (options().length) click(picker());
      if (tools()) {
        const menu = await openTools();
        if (enabled(imageTool()) && models.includes('Gemini Auto')) models.push('Gemini · Create image');
        await escape(menu);
        if (imageTool()?.closest('[role=menu]')) click(tools());
      }
      return models;
    },
    async prepare(job) {
      const desired = job.kind === 'chat' ? job.model : 'Gemini Auto';
      if (mode(picker()) !== desired) {
        const items = await modes();
        click(unique(items.filter((e) => mode(e) === desired)));
        await until(() => mode(picker()) === desired, 'Gemini 没有选中指定模式');
      }
      if (job.kind === 'image') {
        if (!imageActive()) {
          await openTools();
          click(await until(imageTool, '当前账号无生图工具'));
          await sleep(350);
          await until(() => imageActive() && this.editor(), '未确认 Gemini 图片模式或输入框，未提交');
        }
      } else {
        check(!imageActive(), '请先退出图片工具再运行对话');
        if (job.settings.search) await setSearch(job.settings.search);
      }
    },
    selected(job) {
      const current = picker();
      // Auto was checked before opening Create image. On /image Gemini
      // replaces the picker with the selected Images chip.
      if (job.kind === 'image')
        return imageActive() && (current ? mode(current) === 'Gemini Auto' : imagePage());
      return !imageActive() && mode(current) === job.model;
    },
  };
});
