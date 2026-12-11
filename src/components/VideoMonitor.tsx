import { useEffect, useState } from 'react';
import { Download, Film, AlertTriangle, Plus, Wand2, Copy, Check, Maximize2 } from 'lucide-react';
import type { SavedVideoClip } from '../lib/clipStorage';

interface VideoMonitorProps {
  activeClip: SavedVideoClip | null;
  isGenerating: boolean;
  generatingLabel: string;
  errorMessage: string | null;
  needsPaidKey: boolean;
  composedPromptPreview: string;
  previewImage?: string;
  aspectRatio: '16:9' | '9:16';
  resolution: string;
  duration: string;
  styleLabel: string;
  colorHex: string;
  colorName: string;
  themeLabel: string;
  onDownload: (clip: SavedVideoClip) => void;
  onExtendClip: (clip: SavedVideoClip, extraSeconds: number) => void;
  onEditClipPrompt: (clip: SavedVideoClip, editInstruction: string) => void;
}

function formatBytes(bytes: number): string {
  if (!bytes) return '0 MB';
  const mb = bytes / (1024 * 1024);
  return `${mb.toFixed(1)} MB`;
}

export function VideoMonitor({
  activeClip,
  isGenerating,
  generatingLabel,
  errorMessage,
  needsPaidKey,
  composedPromptPreview,
  previewImage,
  aspectRatio,
  resolution,
  duration,
  styleLabel,
  colorHex,
  colorName,
  themeLabel,
  onDownload,
  onExtendClip,
  onEditClipPrompt,
}: VideoMonitorProps) {
  const [videoObjectUrl, setVideoObjectUrl] = useState<string | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [copied, setCopied] = useState(false);
  const [editInstruction, setEditInstruction] = useState('');
  const [showFollowUp, setShowFollowUp] = useState(false);

  useEffect(() => {
    if (!activeClip) {
      setVideoObjectUrl(null);
      return;
    }
    const url = URL.createObjectURL(activeClip.blob);
    setVideoObjectUrl(url);
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [activeClip]);

  useEffect(() => {
    if (!isGenerating) {
      setElapsedSeconds(0);
      return;
    }
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isGenerating]);

  const handleCopyPrompt = async () => {
    const textToCopy = activeClip ? activeClip.composedPrompt : composedPromptPreview;
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked in some iframe contexts
    }
  };

  const displayAspect = activeClip ? activeClip.aspectRatio : aspectRatio;

  return (
    <div
      className="rounded-xl border p-5 flex flex-col justify-between h-full"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      {/* Top Monitor Metadata Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
        <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
          <span className="font-medium" style={{ color: 'var(--text-primary)' }}>
            {activeClip ? 'Master Screening' : 'Stage Preview'}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono-tabular uppercase">{activeClip ? activeClip.resolution : resolution}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono-tabular">{displayAspect}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono-tabular">{activeClip ? activeClip.duration : duration}</span>
          {activeClip && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">{formatBytes(activeClip.sizeBytes)}</span>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={handleCopyPrompt}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap shrink-0"
          style={{
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-secondary)',
            backgroundColor: 'var(--bg-elevated)',
          }}
        >
          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? 'คัดลอกแล้ว' : 'คัดลอก Prompt'}
        </button>
      </div>

      {/* Main Screening Viewport */}
      <div className="my-4 flex-1 flex items-center justify-center">
        <div
          className={`relative w-full overflow-hidden rounded-lg border flex items-center justify-center ${
            displayAspect === '9:16' ? 'max-w-[300px] aspect-[9/16]' : 'aspect-video'
          }`}
          style={{
            backgroundColor: '#050608',
            borderColor: 'var(--border-strong)',
          }}
        >
          {isGenerating ? (
            <div className="p-8 text-center max-w-md space-y-4">
              <div
                className="mx-auto w-12 h-12 rounded-full border-2 border-t-transparent animate-spin"
                style={{ borderColor: 'var(--accent)', borderTopColor: 'transparent' }}
              />
              <div>
                <p className="font-display text-lg font-semibold text-white">
                  {generatingLabel}
                </p>
                <p className="mt-1 text-xs text-zinc-400">
                  กำลังสังเคราะห์เฟรมความละเอียดสูงผ่าน Gemini Omni Flash
                </p>
              </div>
              <div className="font-mono-tabular text-sm text-zinc-300">
                {String(Math.floor(elapsedSeconds / 60)).padStart(2, '0')}:
                {String(elapsedSeconds % 60).padStart(2, '0')}
              </div>
            </div>
          ) : errorMessage ? (
            <div className="p-6 text-center max-w-lg space-y-3">
              <AlertTriangle className="w-9 h-9 mx-auto text-amber-400" />
              <h4 className="font-display text-base font-semibold text-white">
                ไม่สามารถสร้างวิดีโอได้ในขณะนี้
              </h4>
              <p className="text-xs leading-relaxed text-zinc-300 break-words">
                {errorMessage}
              </p>
              {needsPaidKey && (
                <p className="text-xs leading-relaxed text-amber-300 pt-1">
                  โมเดลสร้างวิดีโอ 4K (gemini-omni-1.2-flash) ต้องใช้ Paid API Key ที่มีสิทธิ์ Billing — คุณสามารถตั้งค่าได้ที่ Settings &gt; Secrets ของ AI Studio
                </p>
              )}
            </div>
          ) : activeClip && videoObjectUrl ? (
            <video
              key={activeClip.id}
              src={videoObjectUrl}
              controls
              playsInline
              loop
              autoPlay
              className="w-full h-full object-contain bg-black"
            />
          ) : (
            <div className="relative w-full h-full">
              {previewImage ? (
                <img
                  src={previewImage}
                  alt={styleLabel}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover opacity-55"
                />
              ) : (
                <div
                  className="w-full h-full"
                  style={{
                    background: `radial-gradient(circle at 30% 30%, ${colorHex}33, #090a0f 70%)`,
                  }}
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/25 flex flex-col justify-between p-6">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-zinc-300">
                    {styleLabel} · {themeLabel}
                  </span>
                  <span className="inline-flex items-center gap-2 text-xs text-zinc-300">
                    <span className="w-3 h-3 rounded-sm inline-block" style={{ backgroundColor: colorHex }} />
                    {colorName}
                  </span>
                </div>

                <div className="space-y-2 max-w-xl">
                  <div className="flex items-center gap-2 text-xs text-zinc-400">
                    <Film className="w-4 h-4" />
                    <span>ตัวอย่างองค์ประกอบ Prompt พร้อมสร้างระดับ {resolution.toUpperCase()}</span>
                  </div>
                  <p className="text-sm text-zinc-100 leading-relaxed line-clamp-3">
                    {composedPromptPreview || 'วาง Prompt ของคุณด้านซ้าย เลือกสไตล์ สี และธีมที่ต้องการ จากนั้นกดสร้างวิดีโอระดับ 4K'}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Action & Download Controls */}
      <div className="pt-4 border-t space-y-3" style={{ borderColor: 'var(--border-subtle)' }}>
        {activeClip ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                  {activeClip.prompt}
                </p>
                <p className="text-[11px] truncate mt-0.5" style={{ color: 'var(--text-muted)' }}>
                  {activeClip.styleLabel} · {activeClip.colorName} · {activeClip.themeLabel}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={isGenerating}
                  onClick={() => onExtendClip(activeClip, 5)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
                  style={{
                    borderColor: 'var(--border-strong)',
                    color: 'var(--text-primary)',
                    backgroundColor: 'var(--bg-elevated)',
                  }}
                >
                  <Plus className="w-3.5 h-3.5" />
                  ขยายต่อ +5s
                </button>

                <button
                  type="button"
                  disabled={isGenerating}
                  onClick={() => setShowFollowUp((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
                  style={{
                    borderColor: 'var(--border-strong)',
                    color: 'var(--text-primary)',
                    backgroundColor: 'var(--bg-elevated)',
                  }}
                >
                  <Wand2 className="w-3.5 h-3.5" />
                  แก้ไขคลิปนี้
                </button>

                <button
                  type="button"
                  onClick={() => onDownload(activeClip)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  style={{
                    backgroundColor: 'var(--accent)',
                    color: 'var(--accent-fg)',
                  }}
                >
                  <Download className="w-4 h-4" />
                  ดาวน์โหลด MP4 ({activeClip.resolution.toUpperCase()})
                </button>
              </div>
            </div>

            {showFollowUp && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!editInstruction.trim() || isGenerating) return;
                  onEditClipPrompt(activeClip, editInstruction.trim());
                  setEditInstruction('');
                  setShowFollowUp(false);
                }}
                className="flex items-center gap-2 pt-2"
              >
                <input
                  type="text"
                  value={editInstruction}
                  onChange={(e) => setEditInstruction(e.target.value)}
                  placeholder="ระบุคำสั่งแก้ไขคลิป เช่น เปลี่ยนท้องฟ้าเป็นยามค่ำคืน หรือเพิ่มหิมะตก..."
                  className="flex-1 rounded-lg border px-3 py-2 text-xs outline-none"
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                />
                <button
                  type="submit"
                  disabled={!editInstruction.trim() || isGenerating}
                  className="px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
                  style={{
                    backgroundColor: 'var(--accent)',
                    color: 'var(--accent-fg)',
                  }}
                >
                  ปรับปรุงวิดีโอ
                </button>
              </form>
            )}
          </>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs" style={{ color: 'var(--text-muted)' }}>
            <span>เอาต์พุต MP4 รองรับการดาวน์โหลดไฟล์ต้นฉบับระดับ {resolution.toUpperCase()} ทันทีหลังสร้างเสร็จ</span>
            <span className="inline-flex items-center gap-1 font-mono-tabular">
              <Maximize2 className="w-3.5 h-3.5" />
              {resolution === '4k' ? '3840×2160' : resolution === '1080p' ? '1920×1080' : resolution === '720p' ? '1280×720' : '640×360'}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
