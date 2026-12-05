'use client';

import { Check, ChevronDown } from 'lucide-react';
import {
  Children,
  Fragment,
  isValidElement,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';

interface SelectOption {
  value: string;
  label: string;
  disabled: boolean;
}

interface SelectProps {
  value: string | number;
  // Same shape as the native <select> change event, so handlers read `e.target.value` as before.
  onChange: (event: { target: { value: string } }) => void;
  // <option> elements, exactly as a native <select> takes them.
  children: ReactNode;
  id?: string;
  className?: string;
  disabled?: boolean;
  'aria-label'?: string;
}

const GAP = 6;
const VIEWPORT_MARGIN = 8;
const MAX_LIST_HEIGHT = 288;
const TYPEAHEAD_RESET_MS = 600;

function textOf(node: ReactNode): string {
  return Children.toArray(node)
    .map((child) => {
      if (typeof child === 'string' || typeof child === 'number') return String(child);
      return isValidElement<{ children?: ReactNode }>(child) ? textOf(child.props.children) : '';
    })
    .join('');
}

function readOptions(children: ReactNode): SelectOption[] {
  return Children.toArray(children).flatMap((child) => {
    if (!isValidElement<{ value?: string | number; disabled?: boolean; children?: ReactNode }>(child)) return [];
    if (child.type === Fragment) return readOptions(child.props.children);
    if (child.type !== 'option') return [];
    const label = textOf(child.props.children);
    return [{ value: String(child.props.value ?? label), label, disabled: Boolean(child.props.disabled) }];
  });
}

export function Select({
  value,
  onChange,
  children,
  id,
  className = '',
  disabled = false,
  'aria-label': ariaLabel,
}: SelectProps) {
  const options = readOptions(children);
  // Like a native select, an unmatched value falls back to showing the first option.
  const selectedIndex = Math.max(
    0,
    options.findIndex((option) => option.value === String(value))
  );
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(selectedIndex);
  const [position, setPosition] = useState<CSSProperties | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const typeahead = useRef({ text: '', at: 0 });
  const listId = useId();

  // The list is portaled to <body> with fixed coordinates so modals, tables and other
  // scroll containers cannot clip it; it flips above the trigger when space below is short.
  const place = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const below = window.innerHeight - rect.bottom;
    const openUp = below < 200 && rect.top > below;
    const styles = getComputedStyle(trigger);
    setPosition({
      left: Math.max(VIEWPORT_MARGIN, rect.left),
      minWidth: rect.width,
      maxWidth: window.innerWidth - VIEWPORT_MARGIN * 2,
      maxHeight: Math.min(MAX_LIST_HEIGHT, (openUp ? rect.top : below) - GAP - VIEWPORT_MARGIN),
      ...(openUp ? { bottom: window.innerHeight - rect.top + GAP } : { top: rect.bottom + GAP }),
      fontSize: styles.fontSize,
      fontFamily: styles.fontFamily,
    });
  }, []);

  useLayoutEffect(() => {
    if (!open) return;
    place();
    const onScroll = (event: Event) => {
      if (event.target !== listRef.current) place();
    };
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!triggerRef.current?.contains(target) && !listRef.current?.contains(target)) setOpen(false);
    };
    window.addEventListener('resize', place);
    window.addEventListener('scroll', onScroll, true);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('resize', place);
      window.removeEventListener('scroll', onScroll, true);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [open, place]);

  // A list wider than its trigger is pulled back inside the right edge of the viewport.
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!open || !list || !position) return;
    const overflow = list.getBoundingClientRect().right - (window.innerWidth - VIEWPORT_MARGIN);
    if (overflow > 0.5) {
      setPosition({ ...position, left: Math.max(VIEWPORT_MARGIN, Number(position.left) - overflow) });
    }
  }, [open, position]);

  useEffect(() => {
    if (open) listRef.current?.children[activeIndex]?.scrollIntoView({ block: 'nearest' });
  }, [open, activeIndex, position]);

  const openList = () => {
    setActiveIndex(selectedIndex);
    setOpen(true);
  };

  const choose = (index: number) => {
    const option = options[index];
    if (!option || option.disabled) return;
    setOpen(false);
    if (option.value !== String(value)) onChange({ target: { value: option.value } });
  };

  const step = (from: number, delta: 1 | -1): number => {
    for (let i = from + delta; i >= 0 && i < options.length; i += delta) {
      if (!options[i].disabled) return i;
    }
    return from;
  };

  // Enter and Space arrive here as keyboard-initiated clicks (detail === 0).
  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (!open) openList();
    else if (event.detail === 0) choose(activeIndex);
    else setOpen(false);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp':
        event.preventDefault();
        if (!open) openList();
        else setActiveIndex(step(activeIndex, event.key === 'ArrowDown' ? 1 : -1));
        return;
      case 'Home':
      case 'End':
        if (!open) return;
        event.preventDefault();
        setActiveIndex(event.key === 'Home' ? step(-1, 1) : step(options.length, -1));
        return;
      case 'Escape':
        if (!open) return;
        event.preventDefault();
        event.stopPropagation();
        setOpen(false);
        return;
      case 'Tab':
        setOpen(false);
        return;
    }

    // Type-ahead: letters jump to the next option starting with what was typed.
    if (event.key.length !== 1 || event.key === ' ' || event.ctrlKey || event.metaKey || event.altKey) return;
    const now = Date.now();
    const buffer = typeahead.current;
    buffer.text = (now - buffer.at > TYPEAHEAD_RESET_MS ? '' : buffer.text) + event.key.toLowerCase();
    buffer.at = now;
    const current = open ? activeIndex : selectedIndex;
    const start = buffer.text.length === 1 ? current + 1 : current;
    for (let offset = 0; offset < options.length; offset++) {
      const index = (start + offset) % options.length;
      const option = options[index];
      if (!option.disabled && option.label.toLowerCase().startsWith(buffer.text)) {
        if (open) setActiveIndex(index);
        else choose(index);
        return;
      }
    }
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        id={id}
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open ? `${listId}-${activeIndex}` : undefined}
        aria-label={ariaLabel}
        disabled={disabled}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        className={`inline-flex cursor-pointer items-center justify-between gap-2 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#68EF3F] aria-expanded:border-[#68EF3F] disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
      >
        <span className="truncate">{options[selectedIndex]?.label || '\u00A0'}</span>
        <ChevronDown
          aria-hidden="true"
          className={`size-[1.15em] shrink-0 text-white/55 transition-transform duration-150 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open &&
        position &&
        createPortal(
          <ul
            ref={listRef}
            id={listId}
            role="listbox"
            aria-label={ariaLabel}
            style={position}
            onMouseDown={(event) => event.preventDefault()}
            className="folio-select-pop fixed z-[200] overflow-y-auto overscroll-contain rounded-xl border border-white/[0.16] bg-[#141418] p-1 text-white shadow-[0_18px_48px_rgba(0,0,0,0.7)]"
          >
            {options.map((option, index) => {
              const isSelected = index === selectedIndex;
              return (
                <li
                  key={`${option.value}-${index}`}
                  id={`${listId}-${index}`}
                  role="option"
                  aria-selected={isSelected}
                  aria-disabled={option.disabled || undefined}
                  onPointerMove={() => {
                    if (!option.disabled && index !== activeIndex) setActiveIndex(index);
                  }}
                  onClick={() => choose(index)}
                  className={`flex items-center justify-between gap-3 rounded-lg px-2.5 py-[0.55em] ${
                    option.disabled ? 'cursor-not-allowed opacity-45' : 'cursor-pointer'
                  } ${index === activeIndex ? 'bg-white/[0.09]' : ''} ${
                    isSelected ? 'font-medium text-[#68EF3F]' : 'text-white/85'
                  }`}
                >
                  <span className="truncate">{option.label}</span>
                  {isSelected && <Check aria-hidden="true" className="size-[1.05em] shrink-0" />}
                </li>
              );
            })}
          </ul>,
          document.body
        )}
    </>
  );
}
