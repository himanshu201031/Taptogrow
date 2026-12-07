'use client';

import { CircleHelp, Trash2 } from 'lucide-react';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';

export interface ConfirmOptions {
  title: string;
  message?: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  // "danger" is for deleting things: bin icon, and Cancel is the focused button.
  tone?: 'default' | 'danger';
}

type ConfirmFn = (options: ConfirmOptions) => Promise<boolean>;

const ConfirmContext = createContext<ConfirmFn | null>(null);

// In-app replacement for window.confirm: `if (!(await confirm({ title: ... }))) return;`
export function useConfirm(): ConfirmFn {
  const confirm = useContext(ConfirmContext);
  if (!confirm) throw new Error('useConfirm must be used inside <ConfirmProvider>.');
  return confirm;
}

export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [options, setOptions] = useState<ConfirmOptions | null>(null);
  const resolverRef = useRef<((value: boolean) => void) | null>(null);

  const confirm = useCallback<ConfirmFn>((next) => {
    // A second question while one is open answers the first with "no".
    resolverRef.current?.(false);
    setOptions(next);
    return new Promise<boolean>((resolve) => {
      resolverRef.current = resolve;
    });
  }, []);

  const settle = useCallback((value: boolean) => {
    resolverRef.current?.(value);
    resolverRef.current = null;
    setOptions(null);
  }, []);

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      {options && <ConfirmDialog options={options} onSettle={settle} />}
    </ConfirmContext.Provider>
  );
}

function ConfirmDialog(props: { options: ConfirmOptions; onSettle: (value: boolean) => void }) {
  const { options, onSettle } = props;
  const danger = options.tone === 'danger';
  const titleId = useId();
  const messageId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    (danger ? cancelRef : confirmRef).current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onSettle(false);
        return;
      }
      if (event.key !== 'Tab') return;
      // Keep focus on the two buttons while the dialog is open
      const buttons = [cancelRef.current, confirmRef.current].filter(Boolean) as HTMLElement[];
      const index = buttons.indexOf(document.activeElement as HTMLElement);
      event.preventDefault();
      buttons[(index + (event.shiftKey ? buttons.length - 1 : 1)) % buttons.length]?.focus();
    };
    document.addEventListener('keydown', onKeyDown);

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus?.();
    };
  }, [danger, onSettle]);

  const Icon = danger ? Trash2 : CircleHelp;

  return createPortal(
    <div
      className="folio-confirm-backdrop fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (!panelRef.current?.contains(event.target as Node)) onSettle(false);
      }}
    >
      <div
        ref={panelRef}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={options.message ? messageId : undefined}
        className="folio-confirm-panel w-full max-w-sm rounded-[28px] bg-[#0D0D10] border border-white/[0.14] shadow-2xl px-6 pt-7 pb-6 text-center"
      >
        <div
          className="folio-confirm-icon mx-auto grid size-14 place-items-center rounded-full bg-[#68EF3F]/15 text-[#68EF3F]"
        >
          <Icon className="size-6" aria-hidden="true" />
        </div>

        <h2 id={titleId} className="mt-4 text-base font-semibold text-white text-balance">
          {options.title}
        </h2>
        {options.message && (
          <p id={messageId} className="mt-2 text-sm leading-relaxed text-white/65 text-pretty">
            {options.message}
          </p>
        )}

        <div className="mt-6 grid grid-cols-2 gap-2.5">
          <button
            ref={cancelRef}
            type="button"
            onClick={() => onSettle(false)}
            className="px-4 py-2.5 text-sm font-medium text-white bg-white/[0.07] border border-white/[0.14] hover:bg-white/[0.12] rounded-2xl transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
          >
            {options.cancelLabel ?? 'Cancel'}
          </button>
          <button
            ref={confirmRef}
            type="button"
            onClick={() => onSettle(true)}
            className="px-4 py-2.5 text-sm font-semibold rounded-2xl transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D0D10] text-[#0B0B0C] bg-[#68EF3F] hover:bg-[#56DC2E] focus-visible:ring-[#68EF3F]"
          >
            {options.confirmLabel ?? 'OK'}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
