import { useState } from 'react';
import { Pipette, Check } from 'lucide-react';
import { FULL_SPECTRUM_COLORS, type ColorPreset } from '../data/studioCatalog';

interface ColorSpectrumStudioProps {
  selectedColor: ColorPreset;
  customHex: string;
  useCustomColor: boolean;
  onSelectPreset: (preset: ColorPreset) => void;
  onSelectCustomHex: (hex: string) => void;
}

function hslToHex(h: number, s: number, l: number): string {
  const sNorm = s / 100;
  const lNorm = l / 100;
  const a = sNorm * Math.min(lNorm, 1 - lNorm);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const color = lNorm - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color)
      .toString(16)
      .padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`.toUpperCase();
}

export function ColorSpectrumStudio({
  selectedColor,
  customHex,
  useCustomColor,
  onSelectPreset,
  onSelectCustomHex,
}: ColorSpectrumStudioProps) {
  const [hue, setHue] = useState(345);
  const [saturation, setSaturation] = useState(82);
  const [lightness, setLightness] = useState(52);

  const activeHex = useCustomColor ? customHex : selectedColor.hex;

  const handleSliderChange = (nextHue: number, nextSat: number, nextLight: number) => {
    setHue(nextHue);
    setSaturation(nextSat);
    setLightness(nextLight);
    onSelectCustomHex(hslToHex(nextHue, nextSat, nextLight));
  };

  return (
    <div
      className="rounded-xl border p-6"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
        <div>
          <h3 className="font-display text-xl font-semibold tracking-tight" style={{ color: 'var(--text-primary)' }}>
            โทนสีและเกรดสีวิดีโอ (ครบทุกเฉดสี)
          </h3>
          <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
            เลือกจากชุดสีภาพยนตร์ 18 แบบ หรือปรับจูนสีเฉพาะจากสเปกตรัม HSL / Hex ได้อิสระ
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span
            className="h-9 w-9 rounded-lg border shrink-0"
            style={{
              backgroundColor: activeHex,
              borderColor: 'var(--border-strong)',
            }}
            aria-hidden="true"
          />
          <div className="text-right">
            <div className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
              {useCustomColor ? 'Custom Spectrum Color' : selectedColor.thaiName}
            </div>
            <div className="font-mono-tabular text-xs" style={{ color: 'var(--text-muted)' }}>
              {activeHex.toUpperCase()}
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Full-Spectrum Hue + Saturation + Picker */}
      <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        <div className="lg:col-span-8 space-y-3">
          <div>
            <div className="flex items-center justify-between text-xs mb-1.5" style={{ color: 'var(--text-secondary)' }}>
              <span>Full Hue Spectrum (0° – 360°)</span>
              <span className="font-mono-tabular">{hue}°</span>
            </div>
            <input
              type="range"
              min={0}
              max={360}
              value={hue}
              onChange={(e) => handleSliderChange(Number(e.target.value), saturation, lightness)}
              aria-label="Color Hue Spectrum"
              className="w-full h-3 rounded-lg appearance-none cursor-pointer"
              style={{
                background:
                  'linear-gradient(to right, #ef4444 0%, #f59e0b 17%, #84cc16 33%, #10b981 50%, #06b6d4 67%, #3b82f6 78%, #8b5cf6 88%, #ec4899 100%)',
              }}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="flex items-center justify-between text-xs mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                <span>ความอิ่มสี (Saturation)</span>
                <span className="font-mono-tabular">{saturation}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={saturation}
                onChange={(e) => handleSliderChange(hue, Number(e.target.value), lightness)}
                aria-label="Color Saturation"
                className="w-full h-2 rounded-lg cursor-pointer accent-current"
                style={{ color: 'var(--accent)' }}
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                <span>ความสว่าง (Luminance)</span>
                <span className="font-mono-tabular">{lightness}%</span>
              </div>
              <input
                type="range"
                min={10}
                max={92}
                value={lightness}
                onChange={(e) => handleSliderChange(hue, saturation, Number(e.target.value))}
                aria-label="Color Lightness"
                className="w-full h-2 rounded-lg cursor-pointer accent-current"
                style={{ color: 'var(--accent)' }}
              />
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 flex items-center gap-3">
          <label
            className="flex-1 flex items-center justify-between gap-3 px-4 py-2.5 rounded-lg border cursor-pointer transition-colors"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: useCustomColor ? 'var(--accent)' : 'var(--border-subtle)',
            }}
          >
            <span className="flex items-center gap-2 text-xs font-medium whitespace-nowrap" style={{ color: 'var(--text-primary)' }}>
              <Pipette className="w-4 h-4" />
              เลือกสีอิสระ
            </span>
            <input
              type="color"
              value={activeHex}
              onChange={(e) => onSelectCustomHex(e.target.value.toUpperCase())}
              className="w-7 h-7 rounded border-0 bg-transparent cursor-pointer"
              aria-label="Custom Hex Color Picker"
            />
          </label>
        </div>
      </div>

      {/* 18 Curated Film Color Grading Swatches */}
      <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
        {FULL_SPECTRUM_COLORS.map((preset) => {
          const isSelected = !useCustomColor && selectedColor.id === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onSelectPreset(preset)}
              className="group text-left rounded-lg border p-2.5 transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2"
              style={{
                backgroundColor: isSelected ? 'var(--bg-elevated)' : 'transparent',
                borderColor: isSelected ? 'var(--accent)' : 'var(--border-subtle)',
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <div
                  className="h-5 w-full rounded"
                  style={{
                    background:
                      preset.id === 'spectrum'
                        ? 'linear-gradient(90deg, #ef4444, #f59e0b, #10b981, #3b82f6, #8b5cf6, #ec4899)'
                        : `linear-gradient(135deg, ${preset.hex} 0%, ${preset.secondaryHex} 100%)`,
                  }}
                />
                {isSelected && <Check className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--accent)' }} />}
              </div>
              <div className="mt-2 text-xs font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                {preset.thaiName}
              </div>
              <div className="text-[11px] truncate" style={{ color: 'var(--text-muted)' }}>
                {preset.name}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
