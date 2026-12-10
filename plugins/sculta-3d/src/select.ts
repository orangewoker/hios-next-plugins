export interface ThemedSelectOption {
  value: string;
  label: string;
  description?: string;
}

export interface ThemedSelectController {
  root: HTMLElement;
  setValue(value: string): void;
  setOptions(options: ThemedSelectOption[], value?: string): void;
  getValue(): string;
  close(): void;
  destroy(): void;
}

const openClosers = new Set<() => void>();

export function createThemedSelect(config: {
  options: ThemedSelectOption[];
  value: string;
  ariaLabel?: string;
  compact?: boolean;
  onChange: (value: string) => void;
}): ThemedSelectController {
  let options = [...config.options];
  let currentValue = config.value;
  let open = false;

  const root = document.createElement('div');
  root.className = `sculta-select${config.compact ? ' is-compact' : ''}`;

  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'sculta-select-trigger';
  if (config.ariaLabel) trigger.setAttribute('aria-label', config.ariaLabel);
  trigger.setAttribute('aria-haspopup', 'listbox');
  trigger.setAttribute('aria-expanded', 'false');

  const labelEl = document.createElement('span');
  labelEl.className = 'sculta-select-label';
  const chevron = document.createElement('span');
  chevron.className = 'sculta-select-chevron';
  chevron.innerHTML = '<svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M3 4.5L6 7.5L9 4.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  trigger.append(labelEl, chevron);
  root.append(trigger);

  const menu = document.createElement('div');
  menu.className = 'sculta-select-menu';
  menu.setAttribute('role', 'listbox');
  menu.hidden = true;

  const renderLabel = () => {
    const matched = options.find((opt) => opt.value === currentValue) || options[0];
    labelEl.textContent = matched ? matched.label : '';
  };

  const renderOptions = () => {
    menu.replaceChildren();
    for (const opt of options) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `sculta-select-option${opt.value === currentValue ? ' is-selected' : ''}`;
      btn.setAttribute('role', 'option');
      btn.setAttribute('aria-selected', opt.value === currentValue ? 'true' : 'false');

      const title = document.createElement('span');
      title.className = 'sculta-select-option-label';
      title.textContent = opt.label;
      btn.append(title);

      if (opt.description) {
        const desc = document.createElement('span');
        desc.className = 'sculta-select-option-desc';
        desc.textContent = opt.description;
        btn.append(desc);
      }

      btn.addEventListener('click', (event) => {
        event.stopPropagation();
        currentValue = opt.value;
        renderLabel();
        renderOptions();
        close();
        config.onChange(opt.value);
      });
      menu.append(btn);
    }
  };

  const positionMenu = () => {
    const zoom = Number.parseFloat(getComputedStyle(document.documentElement).zoom) || 1;
    const rawRect = trigger.getBoundingClientRect();
    const rect = {
      left: rawRect.left / zoom,
      top: rawRect.top / zoom,
      bottom: rawRect.bottom / zoom,
      width: rawRect.width / zoom,
    };
    const vw = window.innerWidth / zoom;
    const vh = window.innerHeight / zoom;
    const spaceBelow = vh - rect.bottom - 10;
    const spaceAbove = rect.top - 10;
    const estimatedHeight = Math.min(280, options.length * 38 + 12);
    const placeAbove = spaceBelow < estimatedHeight && spaceAbove > spaceBelow;
    const maxW = Math.max(120, Math.min(300, vw - 16));
    const minW = Math.min(maxW, Math.max(rect.width, 152));

    menu.style.minWidth = `${Math.round(minW)}px`;
    menu.style.maxWidth = `${Math.round(maxW)}px`;

    // Measure actual rendered width in unzoomed CSS px so menu never overflows viewport
    const measuredW = (menu.getBoundingClientRect().width || 0) / zoom;
    const menuWidth = Math.min(maxW, Math.max(minW, measuredW || minW));
    const left = Math.max(8, Math.min(rect.left, vw - menuWidth - 8));
    menu.style.left = `${Math.round(left)}px`;
    if (placeAbove) {
      menu.style.top = 'auto';
      menu.style.bottom = `${Math.round(vh - rect.top + 6)}px`;
      menu.style.maxHeight = `${Math.max(110, Math.min(280, Math.floor(spaceAbove)))}px`;
    } else {
      menu.style.bottom = 'auto';
      menu.style.top = `${Math.round(rect.bottom + 6)}px`;
      menu.style.maxHeight = `${Math.max(110, Math.min(280, Math.floor(spaceBelow)))}px`;
    }
  };

  const close = () => {
    if (!open) return;
    open = false;
    root.classList.remove('is-open');
    trigger.setAttribute('aria-expanded', 'false');
    menu.hidden = true;
    menu.remove();
    openClosers.delete(close);
    window.removeEventListener('pointerdown', onOutsidePointer, true);
    window.removeEventListener('keydown', onKeyDown, true);
    window.removeEventListener('resize', positionMenu);
    window.removeEventListener('scroll', positionMenu, true);
  };

  const onOutsidePointer = (event: PointerEvent) => {
    const target = event.target as Node | null;
    if (!target || root.contains(target) || menu.contains(target)) return;
    close();
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      event.stopPropagation();
      close();
      trigger.focus();
    }
  };

  const openMenu = () => {
    if (open) {
      close();
      return;
    }
    for (const closer of [...openClosers]) closer();
    open = true;
    renderOptions();
    document.body.appendChild(menu);
    menu.hidden = false;
    positionMenu();
    root.classList.add('is-open');
    trigger.setAttribute('aria-expanded', 'true');
    openClosers.add(close);
    window.addEventListener('pointerdown', onOutsidePointer, true);
    window.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('resize', positionMenu);
    window.addEventListener('scroll', positionMenu, true);
  };

  trigger.addEventListener('click', (event) => {
    event.stopPropagation();
    openMenu();
  });

  renderLabel();

  return {
    root,
    setValue(value: string) {
      currentValue = value;
      renderLabel();
      if (open) renderOptions();
    },
    setOptions(nextOptions: ThemedSelectOption[], value?: string) {
      options = [...nextOptions];
      if (value !== undefined) currentValue = value;
      renderLabel();
      if (open) renderOptions();
    },
    getValue: () => currentValue,
    close,
    destroy() {
      close();
      root.remove();
    },
  };
}
