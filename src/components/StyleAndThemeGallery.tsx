import { useState } from 'react';
import { Check, Film } from 'lucide-react';
import {
  VIDEO_STYLES,
  CONTENT_THEMES,
  type VideoStyleOption,
  type ContentThemeOption,
} from '../data/studioCatalog';

interface StyleAndThemeGalleryProps {
  selectedStyle: VideoStyleOption;
  selectedTheme: ContentThemeOption;
  onSelectStyle: (style: VideoStyleOption) => void;
  onSelectTheme: (theme: ContentThemeOption) => void;
}

type CategoryFilter = 'all' | 'film' | 'animation' | 'commercial' | 'experimental';

const CATEGORY_TABS: { id: CategoryFilter; label: string }[] = [
  { id: 'all', label: 'ทั้งหมด (12)' },
  { id: 'film', label: 'ภาพยนตร์และสารคดี' },
  { id: 'animation', label: 'อนิเมะและสต็อปโมชัน' },
  { id: 'commercial', label: '3D และโฆษณา' },
  { id: 'experimental', label: 'ศิลปะและเอฟเฟกต์' },
];

export function StyleAndThemeGallery({
  selectedStyle,
  selectedTheme,
  onSelectStyle,
  onSelectTheme,
}: StyleAndThemeGalleryProps) {
  const [filter, setFilter] = useState<CategoryFilter>('all');

  const filteredStyles =
    filter === 'all' ? VIDEO_STYLES : VIDEO_STYLES.filter((s) => s.category === filter);

  return (
    <div className="space-y-12">
      {/* Styles Section */}
      <section id="styles" className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-semibold tracking-tight text-balance" style={{ color: 'var(--text-primary)' }}>
              คลังสไตล์วิดีโอ (Video Styles)
            </h2>
            <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
              เลือกสไตล์การถ่ายทำและเทคนิคภาพยนตร์ที่ต้องการใช้กับ Prompt ของคุณ
            </p>
          </div>

          <div
            className="flex flex-wrap items-center gap-1 p-1 rounded-lg border"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            {CATEGORY_TABS.map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className="px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  style={{
                    backgroundColor: active ? 'var(--accent)' : 'transparent',
                    color: active ? 'var(--accent-fg)' : 'var(--text-secondary)',
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {filteredStyles.map((style) => {
            const isSelected = selectedStyle.id === style.id;
            return (
              <button
                key={style.id}
                type="button"
                onClick={() => onSelectStyle(style)}
                className="group text-left rounded-xl border overflow-hidden transition-all cursor-pointer flex flex-col justify-between focus-visible:outline-2 focus-visible:outline-offset-2"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: isSelected ? 'var(--accent)' : 'var(--border-subtle)',
                }}
              >
                {style.previewImage ? (
                  <div
                    className="relative aspect-video w-full overflow-hidden"
                    style={{ backgroundColor: 'var(--bg-elevated)' }}
                  >
                    <img
                      src={style.previewImage}
                      alt={style.label}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                    <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-white truncate">
                        {style.label}
                      </span>
                      {isSelected && (
                        <span
                          className="w-5 h-5 rounded-full flex items-center justify-center shrink-0"
                          style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-fg)' }}
                        >
                          <Check className="w-3 h-3" />
                        </span>
                      )}
                    </div>
                  </div>
                ) : (
                  <div
                    className="px-4 pt-4 pb-2 flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <Film className="w-4 h-4 shrink-0" style={{ color: style.accentTone }} />
                      <span className="text-xs font-medium truncate" style={{ color: 'var(--text-muted)' }}>
                        {style.label}
                      </span>
                    </div>
                    {isSelected && (
                      <Check className="w-4 h-4 shrink-0" style={{ color: 'var(--accent)' }} />
                    )}
                  </div>
                )}

                <div className="p-4 pt-3 space-y-1 flex-1">
                  <div className="font-display text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                    {style.thaiLabel}
                  </div>
                  <p className="text-xs leading-relaxed line-clamp-2" style={{ color: 'var(--text-secondary)' }}>
                    {style.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Content Themes Section */}
      <section id="themes" className="space-y-5">
        <div>
          <h2 className="font-display text-2xl font-semibold tracking-tight text-balance" style={{ color: 'var(--text-primary)' }}>
            ธีมฉากและบรรยากาศ (Scene Themes)
          </h2>
          <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
            กำหนดโลกและบรรยากาศของวิดีโอให้ตรงกับแนวคิดที่คุณต้องการ
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {CONTENT_THEMES.map((theme) => {
            const active = selectedTheme.id === theme.id;
            return (
              <button
                key={theme.id}
                type="button"
                onClick={() => onSelectTheme(theme)}
                className="text-left rounded-xl border p-3.5 transition-colors cursor-pointer flex flex-col justify-between gap-2"
                style={{
                  backgroundColor: active ? 'var(--bg-elevated)' : 'var(--bg-surface)',
                  borderColor: active ? 'var(--accent)' : 'var(--border-subtle)',
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold truncate" style={{ color: 'var(--text-primary)' }}>
                    {theme.thaiLabel}
                  </span>
                  {active && <Check className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--accent)' }} />}
                </div>
                <span className="text-[11px] truncate" style={{ color: 'var(--text-muted)' }}>
                  {theme.label}
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
