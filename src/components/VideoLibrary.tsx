import { useEffect, useState } from 'react';
import { Download, Play, Trash2, Film } from 'lucide-react';
import type { SavedVideoClip } from '../lib/clipStorage';

interface VideoLibraryProps {
  clips: SavedVideoClip[];
  activeClipId: string | null;
  onSelectClip: (clip: SavedVideoClip) => void;
  onDownloadClip: (clip: SavedVideoClip) => void;
  onDeleteClip: (id: string) => void;
}

function ClipThumbnail({ blob }: { blob: Blob }) {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    const objectUrl = URL.createObjectURL(blob);
    setUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [blob]);

  if (!url) {
    return <div className="w-full h-full bg-black" />;
  }

  return (
    <video
      src={url}
      muted
      playsInline
      preload="metadata"
      className="w-full h-full object-cover bg-black"
    />
  );
}

export function VideoLibrary({
  clips,
  activeClipId,
  onSelectClip,
  onDownloadClip,
  onDeleteClip,
}: VideoLibraryProps) {
  return (
    <section id="library" className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-semibold tracking-tight" style={{ color: 'var(--text-primary)' }}>
            คลังวิดีโอที่สร้างแล้ว (Export &amp; Downloads)
          </h2>
          <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
            วิดีโอทั้งหมดถูกบันทึกไว้ในเบราว์เซอร์ของคุณ สามารถเปิดเล่นซ้ำหรือดาวน์โหลดไฟล์ MP4 ได้ตลอดเวลา
          </p>
        </div>

        <div className="text-xs font-mono-tabular" style={{ color: 'var(--text-muted)' }}>
          {clips.length} {clips.length === 1 ? 'clip saved' : 'clips saved'}
        </div>
      </div>

      {clips.length === 0 ? (
        <div
          className="rounded-xl border p-10 text-center space-y-2"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <Film className="w-8 h-8 mx-auto" style={{ color: 'var(--text-muted)' }} />
          <p className="font-display text-base font-medium" style={{ color: 'var(--text-primary)' }}>
            ยังไม่มีวิดีโอในคลังของคุณ
          </p>
          <p className="text-xs max-w-md mx-auto" style={{ color: 'var(--text-secondary)' }}>
            วาง Prompt ด้านบน เลือกความละเอียด 4K สไตล์ โทนสี และธีม จากนั้นกดสร้างวิดีโอเพื่อบันทึกและดาวน์โหลดที่นี่
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {clips.map((clip) => {
            const isActive = clip.id === activeClipId;
            return (
              <div
                key={clip.id}
                className="rounded-xl border overflow-hidden flex flex-col justify-between transition-colors"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: isActive ? 'var(--accent)' : 'var(--border-subtle)',
                }}
              >
                <div className="relative aspect-video bg-black overflow-hidden">
                  <ClipThumbnail blob={clip.blob} />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" />
                  <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-[11px] text-zinc-200 font-mono-tabular">
                    <span>
                      {clip.resolution.toUpperCase()} · {clip.aspectRatio} · {clip.duration}
                    </span>
                    <span>{(clip.sizeBytes / (1024 * 1024)).toFixed(1)} MB</span>
                  </div>
                </div>

                <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                  <div className="space-y-1">
                    <p className="text-xs font-medium line-clamp-2 leading-relaxed" style={{ color: 'var(--text-primary)' }}>
                      {clip.prompt}
                    </p>
                    <p className="text-[11px] truncate" style={{ color: 'var(--text-muted)' }}>
                      {clip.styleLabel} · {clip.colorName} · {clip.themeLabel}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                    <button
                      type="button"
                      onClick={() => onSelectClip(clip)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      style={{
                        borderColor: 'var(--border-subtle)',
                        backgroundColor: 'var(--bg-elevated)',
                        color: 'var(--text-primary)',
                      }}
                    >
                      <Play className="w-3.5 h-3.5" />
                      เปิดดู
                    </button>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onDownloadClip(clip)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                        style={{
                          backgroundColor: 'var(--accent)',
                          color: 'var(--accent-fg)',
                        }}
                      >
                        <Download className="w-3.5 h-3.5" />
                        MP4
                      </button>

                      <button
                        type="button"
                        onClick={() => onDeleteClip(clip.id)}
                        aria-label="Delete clip"
                        className="p-1.5 rounded-lg border transition-colors cursor-pointer"
                        style={{
                          borderColor: 'var(--border-subtle)',
                          color: 'var(--text-muted)',
                        }}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
