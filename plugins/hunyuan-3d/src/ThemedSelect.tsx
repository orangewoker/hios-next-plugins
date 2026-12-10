import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown } from 'lucide-react';

export type SelectOption = {
  value: string;
  label: string;
  disabled?: boolean;
};

type MenuPlacement = {
  left: number;
  top?: number;
  bottom?: number;
  width: number;
  maxHeight: number;
};

export function ThemedSelect({
  value,
  options,
  ariaLabel,
  disabled = false,
  minMenuWidth = 172,
  onChange,
}: {
  value: string;
  options: SelectOption[];
  ariaLabel: string;
  disabled?: boolean;
  minMenuWidth?: number;
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [placement, setPlacement] = useState<MenuPlacement | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const selected = options.find((item) => item.value === value) || options[0];

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const gap = 6;
    const width = Math.min(Math.max(rect.width, minMenuWidth), Math.max(120, window.innerWidth - 16));
    const preferredLeft = rect.left + width <= window.innerWidth - 8 ? rect.left : rect.right - width;
    const left = Math.max(8, Math.min(preferredLeft, window.innerWidth - width - 8));
    const roomBelow = Math.max(0, window.innerHeight - rect.bottom - 10);
    const roomAbove = Math.max(0, rect.top - 10);
    const estimatedHeight = Math.min(260, options.length * 34 + 12);
    const openAbove = roomBelow < estimatedHeight && roomAbove > roomBelow;
    const maxHeight = Math.max(80, Math.min(260, (openAbove ? roomAbove : roomBelow) - gap));
    setPlacement(
      openAbove
        ? { left, bottom: Math.max(8, window.innerHeight - rect.top + gap), width, maxHeight }
        : { left, top: rect.bottom + gap, width, maxHeight },
    );
  }, [minMenuWidth, options.length]);

  useLayoutEffect(() => {
    if (!open || disabled) {
      setPlacement(null);
      if (disabled) setOpen(false);
      return;
    }
    updatePosition();
  }, [open, disabled, updatePosition]);

  useEffect(() => {
    if (!open || disabled) return;
    let frame = 0;
    let lastBounds = '';
    const track = () => {
      const rect = triggerRef.current?.getBoundingClientRect();
      const signature = rect ? `${rect.left}:${rect.top}:${rect.width}:${rect.height}` : '';
      if (signature !== lastBounds) {
        lastBounds = signature;
        updatePosition();
      }
      frame = requestAnimationFrame(track);
    };
    frame = requestAnimationFrame(track);

    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (target && (triggerRef.current?.contains(target) || menuRef.current?.contains(target))) return;
      setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    const onScroll = (event: Event) => {
      if (!menuRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onViewportChange = () => setOpen(false);

    document.addEventListener('pointerdown', onPointerDown, true);
    document.addEventListener('keydown', onKeyDown);
    window.addEventListener('scroll', onScroll, true);
    window.addEventListener('resize', onViewportChange);
    window.addEventListener('blur', onViewportChange);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('pointerdown', onPointerDown, true);
      document.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('scroll', onScroll, true);
      window.removeEventListener('resize', onViewportChange);
      window.removeEventListener('blur', onViewportChange);
    };
  }, [open, disabled, updatePosition]);

  useEffect(() => {
    if (!open || !placement) return;
    const focusTarget =
      menuRef.current?.querySelector<HTMLButtonElement>('[aria-selected="true"]:not(:disabled)') ||
      menuRef.current?.querySelector<HTMLButtonElement>('[role="option"]:not(:disabled)');
    focusTarget?.focus({ preventScroll: true });
  }, [open, Boolean(placement)]);

  const onMenuKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      setOpen(false);
      triggerRef.current?.focus();
      return;
    }
    if (event.key === 'Tab') {
      setOpen(false);
      return;
    }
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const items = Array.from(menuRef.current?.querySelectorAll<HTMLButtonElement>('[role="option"]:not(:disabled)') || []);
    if (!items.length) return;
    const current = items.indexOf(document.activeElement as HTMLButtonElement);
    const next =
      event.key === 'Home'
        ? 0
        : event.key === 'End'
          ? items.length - 1
          : (current + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
    items[next]?.focus({ preventScroll: true });
    items[next]?.scrollIntoView({ block: 'nearest' });
  };

  return (
    <div className={`hunyuan-select ${open ? 'is-open' : ''}`}>
      <button
        ref={triggerRef}
        type="button"
        role="combobox"
        className="hunyuan-select-trigger"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        title={selected?.label || ''}
        disabled={disabled}
        onKeyDown={(event) => {
          if (['ArrowDown', 'ArrowUp'].includes(event.key) && !disabled) {
            event.preventDefault();
            setOpen(true);
          }
        }}
        onClick={() => {
          if (!disabled) setOpen((current) => !current);
        }}
      >
        <span>{selected?.label || '请选择'}</span>
        <ChevronDown size={14} aria-hidden="true" />
      </button>
      {open && !disabled && placement && typeof document !== 'undefined'
        ? createPortal(
            <div
              ref={menuRef}
              className="hunyuan-select-menu"
              role="listbox"
              aria-label={ariaLabel}
              style={placement}
              onKeyDown={onMenuKeyDown}
            >
              {options.map((option) => {
                const isSelected = option.value === value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    className={`hunyuan-select-option ${isSelected ? 'selected' : ''}`}
                    disabled={option.disabled}
                    title={option.label}
                    onClick={() => {
                      if (option.disabled) return;
                      onChange(option.value);
                      setOpen(false);
                      triggerRef.current?.focus();
                    }}
                  >
                    <span>{option.label}</span>
                    {isSelected && <Check size={13} aria-hidden="true" />}
                  </button>
                );
              })}
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}
