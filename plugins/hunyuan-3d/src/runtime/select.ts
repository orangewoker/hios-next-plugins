type SelectView = { sync: () => void };

const controls = new Map<HTMLSelectElement, SelectView>();
let opened: { button: HTMLButtonElement; menu: HTMLDivElement; close: (focus?: boolean) => void } | null = null;
let listenersBound = false;

function bindGlobalListeners() {
  if (listenersBound) return;
  listenersBound = true;
  document.addEventListener('pointerdown', (event) => {
    const target = event.target as Node | null;
    if (opened && target && !opened.menu.contains(target) && !opened.button.contains(target)) opened.close();
  });
  window.addEventListener('resize', () => opened?.close());
  window.addEventListener('blur', () => opened?.close());
  window.addEventListener('scroll', (event) => {
    if (opened && !opened.menu.contains(event.target as Node)) opened.close();
  }, true);
}

export function syncNodeSelects() {
  for (const view of controls.values()) view.sync();
}

export function enhanceNodeSelects(root: ParentNode = document) {
  bindGlobalListeners();
  root.querySelectorAll('select').forEach((select) => {
    if (controls.has(select)) return;
    const wrap = document.createElement('div');
    wrap.className = 'hunyuan-select';
    select.before(wrap);
    wrap.append(select);
    select.hidden = true;
    select.tabIndex = -1;
    select.setAttribute('aria-hidden', 'true');

    const labelText = select.closest('label')?.childNodes[0]?.textContent?.trim() || '选择';
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'hunyuan-select-trigger';
    button.setAttribute('role', 'combobox');
    button.setAttribute('aria-haspopup', 'listbox');
    button.setAttribute('aria-expanded', 'false');

    const valueSpan = document.createElement('span');
    const chevron = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    chevron.setAttribute('width', '14');
    chevron.setAttribute('height', '14');
    chevron.setAttribute('viewBox', '0 0 24 24');
    chevron.setAttribute('fill', 'none');
    chevron.setAttribute('stroke', 'currentColor');
    chevron.setAttribute('stroke-width', '2');
    chevron.setAttribute('stroke-linecap', 'round');
    chevron.setAttribute('stroke-linejoin', 'round');
    chevron.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', 'm6 9 6 6 6-6');
    chevron.append(path);
    button.append(valueSpan, chevron);

    const menu = document.createElement('div');
    menu.className = 'hunyuan-select-menu';
    menu.id = `hunyuan-list-${select.id || Math.random().toString(36).slice(2, 8)}`;
    menu.setAttribute('role', 'listbox');
    menu.setAttribute('aria-label', labelText);
    menu.hidden = true;
    button.setAttribute('aria-controls', menu.id);

    wrap.append(button);
    document.body.append(menu);

    let cursor = 0;
    let positionFrame = 0;
    const visibleOptions = () => Array.from(select.options).filter((option) => !option.hidden);

    const position = () => {
      cancelAnimationFrame(positionFrame);
      if (menu.hidden) return;
      if (!button.isConnected || button.disabled || !button.getClientRects().length) {
        close();
        return;
      }
      const rect = button.getBoundingClientRect();
      const gap = 6;
      const width = Math.min(Math.max(rect.width, 168), Math.max(120, window.innerWidth - 16));
      const below = Math.max(0, window.innerHeight - rect.bottom - 10);
      const above = Math.max(0, rect.top - 10);
      const menuHeight = Math.min(menu.scrollHeight || 180, 240);
      const up = below < menuHeight && above > below;
      menu.style.width = `${width}px`;
      menu.style.maxHeight = `${Math.max(80, Math.min(240, (up ? above : below) - gap))}px`;
      const left = Math.max(8, Math.min(rect.left, window.innerWidth - width - 8));
      menu.style.left = `${left}px`;
      if (up) {
        menu.style.top = '';
        menu.style.bottom = `${Math.max(8, window.innerHeight - rect.top + gap)}px`;
      } else {
        menu.style.bottom = '';
        menu.style.top = `${rect.bottom + gap}px`;
      }
      positionFrame = requestAnimationFrame(position);
    };

    const paint = () => {
      const items = visibleOptions();
      Array.from(menu.children).forEach((child, index) => {
        const isCurrent = items[index]?.value === select.value;
        child.classList.toggle('selected', isCurrent);
        child.classList.toggle('highlighted', index === cursor);
        child.setAttribute('aria-selected', String(isCurrent));
      });
      (menu.children[cursor] as HTMLElement | undefined)?.scrollIntoView({ block: 'nearest' });
    };

    const close = (focus = false) => {
      cancelAnimationFrame(positionFrame);
      menu.hidden = true;
      wrap.classList.remove('is-open');
      button.setAttribute('aria-expanded', 'false');
      if (opened?.button === button) opened = null;
      if (focus) button.focus();
    };

    const choose = (option: HTMLOptionElement | undefined) => {
      if (!option || option.disabled) return;
      select.value = option.value;
      select.dispatchEvent(new Event('input', { bubbles: true }));
      select.dispatchEvent(new Event('change', { bubbles: true }));
      sync();
      close(true);
    };

    const sync = () => {
      const items = visibleOptions();
      const selected = items.find((option) => option.value === select.value) || select.selectedOptions[0] || items[0];
      valueSpan.textContent = selected?.textContent || '请选择';
      button.title = valueSpan.textContent;
      button.disabled = select.disabled;
      button.setAttribute('aria-label', `${labelText}：${valueSpan.textContent}`);
      menu.replaceChildren(
        ...items.map((option, index) => {
          const item = document.createElement('button');
          item.type = 'button';
          item.className = `hunyuan-select-option${option.value === select.value ? ' selected' : ''}`;
          item.setAttribute('role', 'option');
          item.setAttribute('aria-selected', String(option.value === select.value));
          item.disabled = option.disabled;
          const text = document.createElement('span');
          text.textContent = option.textContent || '';
          item.append(text);
          if (option.value === select.value) {
            const check = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
            check.setAttribute('width', '13');
            check.setAttribute('height', '13');
            check.setAttribute('viewBox', '0 0 24 24');
            check.setAttribute('fill', 'none');
            check.setAttribute('stroke', 'currentColor');
            check.setAttribute('stroke-width', '2.2');
            check.setAttribute('stroke-linecap', 'round');
            check.setAttribute('stroke-linejoin', 'round');
            check.setAttribute('aria-hidden', 'true');
            const tick = document.createElementNS('http://www.w3.org/2000/svg', 'path');
            tick.setAttribute('d', 'M20 6 9 17l-5-5');
            check.append(tick);
            item.append(check);
          }
          item.onpointermove = () => { cursor = index; paint(); };
          item.onpointerdown = (event) => event.preventDefault();
          item.onclick = () => choose(option);
          return item;
        }),
      );
      if (!menu.hidden) {
        position();
        paint();
      }
    };

    const open = () => {
      if (select.disabled) return;
      opened?.close();
      sync();
      const items = visibleOptions();
      cursor = Math.max(0, items.findIndex((option) => option.value === select.value));
      menu.hidden = false;
      wrap.classList.add('is-open');
      button.setAttribute('aria-expanded', 'true');
      opened = { button, menu, close };
      position();
      paint();
    };

    const move = (delta: number) => {
      const items = visibleOptions();
      if (!items.length) return;
      for (let step = 0; step < items.length; step++) {
        cursor = (cursor + delta + items.length) % items.length;
        if (!items[cursor].disabled) break;
      }
      paint();
    };

    button.onclick = () => (menu.hidden ? open() : close());
    button.onkeydown = (event) => {
      if (!['ArrowDown', 'ArrowUp', 'Home', 'End', 'Enter', ' ', 'Escape', 'Tab'].includes(event.key)) return;
      if (event.key === 'Tab') { close(); return; }
      event.preventDefault();
      if (event.key === 'Escape') { close(true); return; }
      if (menu.hidden) { open(); return; }
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') move(event.key === 'ArrowDown' ? 1 : -1);
      else if (event.key === 'Home') { cursor = -1; move(1); }
      else if (event.key === 'End') { cursor = 0; move(-1); }
      else choose(visibleOptions()[cursor]);
    };

    select.addEventListener('change', sync);
    select.addEventListener('input', sync);
    new MutationObserver(sync).observe(select, { childList: true, subtree: true, attributes: true, characterData: true });
    controls.set(select, { sync });
    sync();
  });
}
