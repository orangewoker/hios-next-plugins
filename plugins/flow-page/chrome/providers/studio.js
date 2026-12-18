installGooglePage(({ query, unique, clean, button, label, enabled, click, until, sleep, check, escape }) => {
  const modelId = (e) =>
    (
      e?.id?.split('model-carousel-row-models/')[1] ||
      label(e).match(/\bgemini-[\w.-]+/i)?.[0] ||
      ''
    ).toLowerCase();
  const picker = () =>
    unique(
      query('button,[role=button]').filter(
        (e) =>
          !e.closest('ms-chat-turn,[role=dialog]') &&
          !e.id.startsWith('model-carousel-row-') &&
          /\bgemini-[\w.-]+/i.test(label(e) + ' ' + e.innerText)
      )
    );
  const current = () => modelId(picker()) || clean(picker()?.innerText).match(/\bgemini-[\w.-]+/i)?.[0];
  const dialog = () =>
    unique(
      query('[role=dialog],mat-dialog-container').filter(
        (e) =>
          !e.querySelector('[role=dialog],mat-dialog-container') && e.querySelector('[id^="model-carousel-row-"]')
      )
    );
  const rows = () =>
    query('[id^="model-carousel-row-models/"]').filter(
      (e) => enabled(e) && !/\bpaid\b|deprecated|付费|即将下架/i.test(label(e) + ' ' + e.innerText)
    );
  const category = async (kind) => {
    const box = dialog();
    check(box, '请关闭多余弹窗后再试');
    click(button(kind === 'image' ? /^(Images|图片|图像)$/i : /^Gemini$/i, box));
    await sleep(300);
    return until(
      () => {
        const result = rows().filter((e) =>
          kind === 'image' ? /banana|image/.test(modelId(e)) : /^gemini-4-/.test(modelId(e))
        );
        return result.length && result;
      },
      '未在当前分类识别到可用模型',
      3000
    );
  };
  const open = async () => {
    click(picker());
    await until(dialog, '未识别到 AI Studio 模型列表，请展开 Run settings');
  };
  const close = async () => {
    if (dialog()) {
      const x = button(/^(?:close panel|关闭面板)$/i, dialog());
      if (x) click(x);
      else await escape(dialog());
      await until(() => !dialog(), '关闭模型列表失败');
    }
  };
  const aliases = {
    ratio: /aspect ratio|宽高比|宽高比例|图片比例/i,
    resolution: /resolution|分辨率/i,
    thinking: /thinking level|思考等级|思考级别/i,
  };
  const combo = (key) =>
    unique(
      query('mat-select,[role=combobox]').filter((e) => {
        const ids = (e.getAttribute('aria-labelledby') || '').split(/\s+/);
        return aliases[key].test(
          label(e) +
            ' ' +
            ids.map((id) => document.getElementById(id)?.innerText).join(' ') +
            ' ' +
            e.closest('mat-form-field')?.innerText
        );
      })
    );
  const value = (e) =>
    clean(
      e?.querySelector('.mat-mdc-select-value-text,.mat-select-value-text')?.innerText || e?.innerText
    ).replace(/\s*expand_more$/, '');
  const radio = (target) =>
    unique(
      query('mat-radio-button,[role=radio],label').filter(
        (e) =>
          !e.closest('ms-chat-turn') &&
          clean(e.querySelector('.toggle-label')?.innerText || label(e)) === target &&
          (!e.matches('label') || !e.closest('mat-radio-button,[role=radio]'))
      )
    );
  const checked = (e) =>
    !!e &&
    (e.matches('[aria-checked=true],.mat-mdc-radio-checked') ||
      !!e.querySelector('input:checked,[aria-checked=true]'));
  const toggle = (key) =>
    unique(
      query('[role=switch],mat-slide-toggle button').filter((e) => {
        const title = label(e) || clean(e.closest('mat-slide-toggle')?.innerText);
        return key === 'search'
          ? /^(Grounding with Google Search|Google 搜索增强)$/i.test(title)
          : /^(Image search|图片搜索)$/i.test(title);
      })
    );
  const applied = ([key, target]) => {
    if (key === 'search' || key === 'imageSearch')
      return toggle(key)?.getAttribute('aria-checked') === String(target === 'On');
    return key === 'background' || key === 'output' ? checked(radio(target)) : value(combo(key)) === target;
  };
  const settings = (job) => Object.entries(job.settings);
  async function configure(job) {
    for (const entry of settings(job)) {
      const [key, target] = entry;
      if (applied(entry)) continue;
      if (key === 'search' || key === 'imageSearch') click(toggle(key));
      else if (key === 'background' || key === 'output') click(radio(target));
      else {
        click(combo(key));
        const choice = await until(
          () => unique(query('[role=option],mat-option').filter((e) => clean(e.innerText) === target)),
          '网页没有提供参数 ' + key + ' = ' + target
        );
        click(choice);
      }
      await until(() => applied(entry), '未能确认 AI Studio 参数 ' + key);
    }
  }
  const turns = () => query('ms-chat-turn');
  const isModel = (e) => {
    // Role markers take precedence over the prompt itself ("Model ...").
    if (e.matches('.user-turn,[data-role="user" i]') || e.querySelector('[data-turn-role="user" i]')) return false;
    return e.matches('.agent-turn,.model-turn,[data-role="model" i],[data-role="assistant" i]') ||
      !!e.querySelector('.model-turn,.model-turn-container,[data-turn-role="model" i],ms-model-response,ms-model-turn') ||
      /^(Model|Assistant|模型)(?:\s|$)/i.test(clean(e.innerText));
  };
  const thought = 'ms-thought-chunk,ms-thoughts,.thoughts,.thinking,.thought-activity-host,[data-is-thought=true]';
  const images = (root) =>
    query('ms-image-chunk img,ms-generated-image img,img.generated-image,ms-media-renderer img', root)
      .filter((e) => !e.closest(thought) && e.naturalWidth >= 128 && e.naturalHeight >= 128);
  return {
    site: 'studio',
    project: 'https://aistudio.google.com/prompts/new_chat',
    editor: () =>
      unique(
        query(
          'ms-prompt-input textarea,ms-autosize-textarea textarea,textarea[aria-label*="prompt" i],textarea[aria-label*="提示"],textarea[placeholder*="prompt" i]'
        ).filter((e) => !e.closest('ms-chat-turn,[role=dialog],ms-system-instructions'))
      ),
    attachments:
      'ms-prompt-input ms-file-chunk,ms-prompt-input ms-image-chunk,ms-prompt-input ms-file-chip,ms-prompt-input img,[aria-label^="Remove file" i],[aria-label^="Remove image" i],[aria-label^="Remove media" i],footer img[alt^="hios-"]',
    refsReady(names) {
      const root = this.editor()?.closest('footer,[role=contentinfo]') || this.editor()?.closest('ms-prompt-input');
      if (!root) return false;
      // Studio renders the attachment strip beside the text input. Count cards,
      // not the thumbnail and its remove button as two separate attachments.
      const remove = '[aria-label^="Remove media" i],[aria-label^="Remove file" i],[aria-label^="Remove image" i]';
      const buttons = query(remove, root);
      const busy = '[aria-busy=true],mat-progress-spinner,[role=progressbar]';
      if (buttons.length !== names.length || query(busy, root).length) return false;
      return buttons.every((button, i) => {
        for (let card = button.parentElement; card && card !== root; card = card.parentElement) {
          if (query(remove, card).length !== 1) break;
          const text = clean(card.innerText);
          const named = query('img', card).some(img => label(img) === names[i] || img.alt === names[i]) ||
            text.split(/\s+/).includes(names[i]);
          if (!named) continue;
          if (/[1-9][\d,.\s]*\s*(?:tokens?\b|令牌|词元)/i.test(text)) return true;
          if (!/^Remove media/i.test(label(button))) return true;
        }
        return false;
      });
    },
    send: () =>
      button(/^(?:run|运行)(?:\s*(?:ctrl|⌘|cmd|control).*)?$/i) ||
      unique(query('ms-run-button button,button.run-button')),
    turns,
    user() {
      const all = turns();
      const users = all.filter((e) => !isModel(e));
      if (users.length <= 1) return unique(users);
      // Studio places each reference in its own user-turn before the prompt.
      // Require one contiguous group in one exchange, never the last of several chats.
      const prompt = unique(users.filter(e => e.matches('.text-chunk-host') || e.querySelector('ms-text-chunk')));
      const exchange = prompt?.closest('.chat-turn-exchange');
      if (!exchange || prompt !== users.at(-1) || all.some(e => e.closest('.chat-turn-exchange') !== exchange))
        return null;
      return users.slice(0, -1).every((e, i) => e === all[i] && e.matches('.user-turn')) ? prompt : null;
    },
    reply(kind) {
      // Studio may render separate agent turns for thought, text and image.
      // Only consider output after the prompt in that same exchange.
      const user = this.user();
      if (!user) return null;
      const exchange = user.closest('.chat-turn-exchange');
      const candidates = turns().filter((e) =>
        isModel(e) && e.closest('.chat-turn-exchange') === exchange &&
        (user.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_FOLLOWING)
      );
      return unique(candidates.filter((e) => kind === 'image' ? images(e).length : this.text(e)));
    },
    text: (root) =>
      query('ms-text-chunk,.model-response-text', root)
        .filter((e) => !e.closest(thought) && !e.parentElement.closest('ms-text-chunk,.model-response-text'))
        .map((e) => e.innerText.trim())
        .filter(Boolean)
        .join('\n\n'),
    image: (root) => unique(images(root)),
    error: () =>
      query('mat-snack-bar-container,[role=alert],ms-error').some((e) =>
        /error|failed|limit|quota|paid|billing|denied|失败|付费|额度/i.test(e.innerText)
      )
        ? 'AI Studio 提示权限、额度或生成错误，请查看原网页'
        : '',
    guard() {
      check(
        !!button(/^(No API key selected|未选择 API 密钥|未选择 API key)$/i),
        '未确认「No API key selected」，不会使用已绑定的密钥'
      );
      check(!query('[role=dialog]').length, '请先关闭 AI Studio 弹窗');
    },
    async discover() {
      const initial = /banana|image/.test(current()) ? 'image' : 'chat';
      await open();
      const result = [];
      try {
        for (const kind of [initial === 'chat' ? 'image' : 'chat', initial]) {
          const items = await category(kind).catch(() => []);
          result.push(...items.map(modelId));
        }
      } finally {
        await close();
      }
      return result;
    },
    async prepare(job) {
      if (current() !== job.model) {
        await open();
        try {
          const items = await category(job.kind);
          const chosen = unique(items.filter((e) => modelId(e) === job.model));
          check(chosen, '模型已不可用或需要付费，未提交');
          click(chosen);
          await until(() => current() === job.model && !dialog(), '无法确认所选模型或需要密钥');
        } finally {
          await close();
        }
      }
      this.guard();
      await configure(job);
    },
    selected: (job) => current() === job.model && settings(job).every(applied),
  };
});
