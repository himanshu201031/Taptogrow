import { Check } from 'lucide-react';
import type { ChangeEvent } from 'react';

export function Checkbox(props: {
  checked: boolean;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  disabled?: boolean;
  id?: string;
  className?: string;
  'aria-label'?: string;
}) {
  const { checked, onChange, disabled, id, className } = props;
  return (
    <span className={`relative inline-flex h-4.5 w-4.5 shrink-0 items-center justify-center ${className ?? ''}`}>
      <input
        type="checkbox"
        id={id}
        aria-label={props['aria-label']}
        checked={checked}
        onChange={onChange}
        disabled={disabled}
        className="peer h-full w-full appearance-none rounded-md border border-white/[0.18] bg-[#0D0D10] cursor-pointer transition-colors hover:border-white/40 checked:border-[#68EF3F] checked:bg-[#68EF3F] checked:hover:bg-[#56DC2E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#68EF3F]/50 disabled:cursor-not-allowed disabled:opacity-40"
      />
      <Check
        strokeWidth={3.5}
        className="pointer-events-none absolute h-3 w-3 text-[#0B0B0C] opacity-0 transition-opacity peer-checked:opacity-100"
      />
    </span>
  );
}
