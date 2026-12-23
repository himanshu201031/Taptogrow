'use client';

import { Check } from 'lucide-react';
import {
  SMART_HUB_THEME_LABELS,
  SMART_HUB_THEME_PRESETS,
  type SmartHubThemePreset,
} from '../../lib/validation/qr.ts';
import { THEME_SWATCHES } from '../../lib/hubThemes.ts';

function shortLabel(label: string): string {
  return label.replace(/\s*\([^)]*\)\s*$/, '');
}

export function ThemePresetPicker({
  value,
  onChange,
}: {
  value: SmartHubThemePreset;
  onChange: (preset: SmartHubThemePreset) => void;
}) {
  return (
    <div
      role="radiogroup"
      aria-label="Smart Hub theme preset"
      className="grid grid-cols-2 gap-2.5"
    >
      {SMART_HUB_THEME_PRESETS.map((preset) => {
        const swatch = THEME_SWATCHES[preset];
        const selected = preset === value;
        return (
          <button
            key={preset}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(preset)}
            className={`group relative rounded-xl border p-2 text-left transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#68EF3F] ${
              selected
                ? 'border-[#68EF3F] bg-[#0D0D10]'
                : 'border-white/[0.14] bg-[#141418] hover:border-white/30'
            }`}
          >
            <span aria-hidden="true" className="block rounded-lg p-2" style={{ backgroundColor: swatch.bg }}>
              <span className="block rounded-md p-1.5" style={{ backgroundColor: swatch.card }}>
                <span
                  className="mb-1 block h-1.5 w-10 rounded-full"
                  style={{ backgroundColor: swatch.accent }}
                />
                <span
                  className="mb-1 block h-1 w-14 rounded-full"
                  style={{ backgroundColor: swatch.text, opacity: 0.85 }}
                />
                <span
                  className="block h-1 w-9 rounded-full"
                  style={{ backgroundColor: swatch.text, opacity: 0.35 }}
                />
              </span>
            </span>
            <span className="mt-1.5 flex items-center justify-between gap-1 px-0.5">
              <span className="truncate text-[11px] font-medium text-white/85">
                {shortLabel(SMART_HUB_THEME_LABELS[preset])}
              </span>
              {selected && <Check className="w-3.5 h-3.5 shrink-0 text-[#68EF3F]" aria-hidden="true" />}
            </span>
          </button>
        );
      })}
    </div>
  );
}
