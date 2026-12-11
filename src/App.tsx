import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ClipboardPaste,
  Eraser,
  Film,
  ImagePlus,
  Sparkles,
  X,
} from 'lucide-react';
import {
  CAMERA_MOTIONS,
  CONTENT_THEMES,
  FULL_SPECTRUM_COLORS,
  RESOLUTION_OPTIONS,
  SAMPLE_PROMPTS,
  STUDIO_UI_THEMES,
  VIDEO_STYLES,
  type ColorPreset,
  type ContentThemeOption,
  type StudioUiTheme,
  type VideoStyleOption,
} from './data/studioCatalog';
import {
  deleteClipFromDb,
  loadClipsFromDb,
  saveClipToDb,
  type SavedVideoClip,
} from './lib/clipStorage';
import { ColorSpectrumStudio } from './components/ColorSpectrumStudio';
import { StyleAndThemeGallery } from './components/StyleAndThemeGallery';
import { VideoLibrary } from './components/VideoLibrary';
import { VideoMonitor } from './components/VideoMonitor';

type ResolutionId = (typeof RESOLUTION_OPTIONS)[number]['id'];

export default function App() {
  // Studio UI Theme state
  const [uiTheme, setUiTheme] = useState<StudioUiTheme>(() => {
    const saved = typeof window !== 'undefined' ? localStorage.getItem('kinoframe_ui_theme') : null;
    return STUDIO_UI_THEMES.find((t) => t.id === saved) ?? STUDIO_UI_THEMES[0];
  });

  // Video composition state
  const [rawPrompt, setRawPrompt] = useState('');
  const [enhancedPrompt, setEnhancedPrompt] = useState('');
  const [directorNotes, setDirectorNotes] = useState<{
    thaiSummary?: string;
    lightingNotes?: string;
    cameraDirection?: string;
  } | null>(null);
  const [composeWithControls, setComposeWithControls] = useState(true);

  const [selectedStyle, setSelectedStyle] = useState<VideoStyleOption>(VIDEO_STYLES[0]);
  const [selectedColor, setSelectedColor] = useState<ColorPreset>(FULL_SPECTRUM_COLORS[5]);
  const [customHex, setCustomHex] = useState('#E11D48');
  const [useCustomColor, setUseCustomColor] = useState(false);
  const [selectedTheme, setSelectedTheme] = useState<ContentThemeOption>(CONTENT_THEMES[0]);
  const [cameraMotion, setCameraMotion] = useState<string>(CAMERA_MOTIONS[0].label);
  const [resolution, setResolution] = useState<ResolutionId>('4k');
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '9:16'>('16:9');
  const [durationSeconds, setDurationSeconds] = useState<number>(10);

  // Reference image (optional Image-to-Video)
  const [refImage, setRefImage] = useState<{ dataUrl: string; mimeType: string; name: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Generation & library state
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatingLabel, setGeneratingLabel] = useState('กำลังสร้างวิดีโอระดับ 4K...');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [needsPaidKey, setNeedsPaidKey] = useState(false);

  const [clips, setClips] = useState<SavedVideoClip[]>([]);
  const [activeClip, setActiveClip] = useState<SavedVideoClip | null>(null);

  // Sync UI theme to <html>
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.studioTheme = uiTheme.id;
    if (uiTheme.isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('kinoframe_ui_theme', uiTheme.id);
  }, [uiTheme]);

  // Load persisted video clips from IndexedDB on mount
  useEffect(() => {
    loadClipsFromDb()
      .then((loaded) => {
        setClips(loaded);
        if (loaded.length > 0) {
          setActiveClip(loaded[0]);
        }
      })
      .catch(() => {
        // Ignore IndexedDB unavailability
      });
  }, []);

  const activeColorHex = useCustomColor ? customHex : selectedColor.hex;
  const activeColorName = useCustomColor ? `Custom (${customHex})` : selectedColor.thaiName;
  const colorDirective = useCustomColor
    ? `Dominant color grading anchored in hex ${customHex}, balanced highlights and rich cinematic contrast`
    : selectedColor.gradingDirective;

  const composedPrompt = useMemo(() => {
    const base = (enhancedPrompt || rawPrompt).trim();
    if (!base) return '';
    if (!composeWithControls) return base;

    return `${base}. Visual style: ${selectedStyle.promptDirective}. Theme & setting: ${selectedTheme.directive}. Color palette: ${colorDirective}. Camera movement: ${cameraMotion}. Mastered in ultra-sharp ${resolution.toUpperCase()} resolution.`;
  }, [
    enhancedPrompt,
    rawPrompt,
    composeWithControls,
    selectedStyle,
    selectedTheme,
    colorDirective,
    cameraMotion,
    resolution,
  ]);

  const handlePasteClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setRawPrompt(text);
        setEnhancedPrompt('');
        setDirectorNotes(null);
      }
    } catch {
      setErrorMessage('ไม่สามารถอ่าน Clipboard อัตโนมัติได้ กรุณากดวาง (Ctrl+V / Cmd+V) ลงในช่อง Prompt โดยตรง');
    }
  };

  const handleResetProject = () => {
    setRawPrompt('');
    setEnhancedPrompt('');
    setDirectorNotes(null);
    setRefImage(null);
    setActiveClip(null);
    setErrorMessage(null);
    setNeedsPaidKey(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRefImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setRefImage({
          dataUrl: reader.result,
          mimeType: file.type || 'image/png',
          name: file.name,
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleEnhancePrompt = async () => {
    if (!rawPrompt.trim() || isEnhancing) return;
    setIsEnhancing(true);
    setErrorMessage(null);
    setNeedsPaidKey(false);

    try {
      const res = await fetch('/api/prompts/enhance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rawPrompt: rawPrompt.trim(),
          styleLabel: selectedStyle.label,
          styleDescription: selectedStyle.description,
          colorName: activeColorName,
          colorHex: activeColorHex,
          themeLabel: selectedTheme.label,
          cameraMove: cameraMotion,
          aspectRatio,
          resolution,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMessage(data.error || 'ไม่สามารถปรับแต่ง Prompt ได้');
        setNeedsPaidKey(Boolean(data.needsPaidKey));
        return;
      }
      if (data.enhancedPrompt) {
        setEnhancedPrompt(data.enhancedPrompt);
        setDirectorNotes({
          thaiSummary: data.thaiSummary,
          lightingNotes: data.lightingNotes,
          cameraDirection: data.cameraDirection,
        });
      }
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'เกิดข้อผิดพลาดในการเชื่อมต่อ');
    } finally {
      setIsEnhancing(false);
    }
  };

  const runVideoSynthesis = async (opts: {
    promptText: string;
    composedText: string;
    durationStr: string;
    previousInteractionId?: string;
    mode?: 'generate' | 'extend';
    label: string;
  }) => {
    setIsGenerating(true);
    setGeneratingLabel(opts.label);
    setErrorMessage(null);
    setNeedsPaidKey(false);

    try {
      const res = await fetch('/api/videos/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: opts.promptText,
          composedPrompt: opts.composedText,
          resolution,
          aspectRatio,
          duration: opts.durationStr,
          referenceImageBase64: opts.mode === 'extend' ? undefined : refImage?.dataUrl,
          referenceImageMimeType: opts.mode === 'extend' ? undefined : refImage?.mimeType,
          previousInteractionId: opts.previousInteractionId,
          mode: opts.mode ?? 'generate',
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMessage(data.error || 'การสร้างวิดีโอล้มเหลว');
        setNeedsPaidKey(Boolean(data.needsPaidKey));
        return;
      }

      const fileResponse = await fetch(data.videoUrl);
      if (!fileResponse.ok) {
        throw new Error('ไม่สามารถดาวน์โหลดข้อมูลวิดีโอจากเซิร์ฟเวอร์ได้');
      }
      const blob = await fileResponse.blob();

      const newClip: SavedVideoClip = {
        id: data.id,
        interactionId: data.interactionId || data.id,
        prompt: opts.promptText,
        composedPrompt: opts.composedText,
        styleLabel: selectedStyle.thaiLabel,
        colorName: activeColorName,
        colorHex: activeColorHex,
        themeLabel: selectedTheme.thaiLabel,
        resolution: data.resolution || resolution,
        aspectRatio: data.aspectRatio || aspectRatio,
        duration: data.duration || opts.durationStr,
        filename: data.filename || `kinoframe-${resolution}-${Date.now()}.mp4`,
        mimeType: data.mimeType || 'video/mp4',
        sizeBytes: blob.size || data.sizeBytes || 0,
        createdAt: Date.now(),
        blob,
      };

      await saveClipToDb(newClip).catch(() => {});
      setClips((prev) => [newClip, ...prev]);
      setActiveClip(newClip);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'เกิดข้อผิดพลาดในการสร้างวิดีโอ');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerate = () => {
    if (!rawPrompt.trim() && !enhancedPrompt.trim()) {
      setErrorMessage('กรุณาวางหรือพิมพ์ Prompt ก่อนเริ่มสร้างวิดีโอ');
      return;
    }
    const baseText = (rawPrompt || enhancedPrompt).trim();
    runVideoSynthesis({
      promptText: baseText,
      composedText: composedPrompt || baseText,
      durationStr: `${durationSeconds}s`,
      mode: 'generate',
      label: `กำลังเรนเดอร์วิดีโอระดับ ${resolution.toUpperCase()} (${durationSeconds} วินาที)...`,
    });
  };

  const handleExtendClip = (clip: SavedVideoClip, extraSeconds: number) => {
    runVideoSynthesis({
      promptText: `${clip.prompt} (ต่อความยาว +${extraSeconds}s)`,
      composedText: `Continue the scene seamlessly: ${clip.composedPrompt}`,
      durationStr: `${extraSeconds}s`,
      previousInteractionId: clip.interactionId,
      mode: 'extend',
      label: `กำลังขยายความยาววิดีโอต่ออีก ${extraSeconds} วินาที...`,
    });
  };

  const handleEditClipPrompt = (clip: SavedVideoClip, instruction: string) => {
    runVideoSynthesis({
      promptText: `${clip.prompt} — ${instruction}`,
      composedText: instruction,
      durationStr: clip.duration,
      previousInteractionId: clip.interactionId,
      mode: 'generate',
      label: 'กำลังปรับปรุงวิดีโอตามคำสั่งใหม่...',
    });
  };

  const handleDownloadClip = (clip: SavedVideoClip) => {
    const objectUrl = URL.createObjectURL(clip.blob);
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = clip.filename || `kinoframe-${clip.resolution}.mp4`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
  };

  const handleDeleteClip = async (id: string) => {
    await deleteClipFromDb(id).catch(() => {});
    setClips((prev) => {
      const next = prev.filter((item) => item.id !== id);
      if (activeClip?.id === id) {
        setActiveClip(next[0] ?? null);
      }
      return next;
    });
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Strict 3-Zone Top Bar Contract */}
      <header
        className="border-b px-6 py-4"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-8">
          <a
            href="#studio"
            className="font-display text-lg font-bold tracking-tight whitespace-nowrap shrink-0"
            style={{ color: 'var(--text-primary)' }}
          >
            KinoFrame
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
            <a href="#studio" className="hover:underline whitespace-nowrap shrink-0">
              Studio
            </a>
            <a href="#styles" className="hover:underline whitespace-nowrap shrink-0">
              Styles
            </a>
            <a href="#colors" className="hover:underline whitespace-nowrap shrink-0">
              Colors &amp; Themes
            </a>
            <a href="#library" className="hover:underline whitespace-nowrap shrink-0">
              Downloads
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleResetProject}
              className="px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              style={{
                backgroundColor: 'var(--accent)',
                color: 'var(--accent-fg)',
              }}
            >
              โปรเจกต์ใหม่
            </button>
          </div>
        </div>
      </header>

      {/* Workspace Theme Switcher & Active Spec Strip */}
      <div
        className="border-b px-6 py-3"
        style={{
          backgroundColor: 'var(--bg-canvas)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
            <span className="font-medium" style={{ color: 'var(--text-primary)' }}>
              สตูดิโอสร้างวิดีโอ 4K
            </span>
            <span aria-hidden="true">·</span>
            <span>{selectedStyle.thaiLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm inline-block" style={{ backgroundColor: activeColorHex }} />
              {activeColorName}
            </span>
            <span aria-hidden="true">·</span>
            <span>{selectedTheme.thaiLabel}</span>
          </div>

          {/* 6 Studio UI Themes */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs mr-1" style={{ color: 'var(--text-muted)' }}>
              ธีมเว็บ:
            </span>
            {STUDIO_UI_THEMES.map((theme) => {
              const active = uiTheme.id === theme.id;
              return (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => setUiTheme(theme)}
                  title={theme.thaiName}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  style={{
                    backgroundColor: active ? 'var(--bg-elevated)' : 'transparent',
                    borderColor: active ? 'var(--accent)' : 'var(--border-subtle)',
                    color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
                  }}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full border"
                    style={{
                      backgroundColor: theme.swatchBg,
                      borderColor: theme.swatchAccent,
                    }}
                  />
                  {theme.name}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Content Container */}
      <main className="flex-1 w-full max-w-[1440px] mx-auto px-6 py-8 space-y-14">
        {/* Hero Studio Split: Prompt Composer (Left) + 4K Screening Monitor (Right) */}
        <section id="studio" className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left Column: Prompt Input & Output Controls */}
          <div
            className="lg:col-span-5 rounded-xl border p-6 flex flex-col justify-between gap-5"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <div className="space-y-4">
              <div>
                <h1
                  className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-balance"
                  style={{ color: 'var(--text-primary)' }}
                >
                  สร้างวิดีโอระดับ 4K จาก Prompt ของคุณ
                </h1>
                <p className="mt-1.5 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  วาง Prompt ที่คุณเตรียมไว้ เลือกสไตล์ภาพยนตร์ สี และธีมได้ครบทุกแบบ พร้อมดาวน์โหลดเป็นไฟล์ MP4
                </p>
              </div>

              {/* Prompt Textarea */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label htmlFor="video-prompt" className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
                    Prompt สำหรับสร้างวิดีโอ
                  </label>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handlePasteClipboard}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      style={{
                        borderColor: 'var(--border-subtle)',
                        backgroundColor: 'var(--bg-elevated)',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      <ClipboardPaste className="w-3.5 h-3.5" />
                      วาง Prompt
                    </button>
                    {rawPrompt && (
                      <button
                        type="button"
                        onClick={() => {
                          setRawPrompt('');
                          setEnhancedPrompt('');
                          setDirectorNotes(null);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap shrink-0"
                        style={{
                          borderColor: 'var(--border-subtle)',
                          color: 'var(--text-muted)',
                        }}
                      >
                        <Eraser className="w-3.5 h-3.5" />
                        ล้าง
                      </button>
                    )}
                  </div>
                </div>

                <textarea
                  id="video-prompt"
                  rows={5}
                  value={rawPrompt}
                  onChange={(e) => {
                    setRawPrompt(e.target.value);
                    if (enhancedPrompt) {
                      setEnhancedPrompt('');
                      setDirectorNotes(null);
                    }
                  }}
                  placeholder="วาง Prompt ที่คุณสร้างขึ้นมาที่นี่ (รองรับทั้งภาษาไทยและภาษาอังกฤษ) เช่น โดรนบินผ่านน้ำตกกลางป่าลึกในแสงยามเช้า..."
                  className="w-full rounded-lg border p-3.5 text-sm leading-relaxed outline-none resize-y transition-colors"
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                />

                {/* Sample Prompt Loaders */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    ตัวอย่าง:
                  </span>
                  {SAMPLE_PROMPTS.map((sample) => (
                    <button
                      key={sample.title}
                      type="button"
                      onClick={() => {
                        setRawPrompt(sample.prompt);
                        setEnhancedPrompt('');
                        setDirectorNotes(null);
                      }}
                      className="text-[11px] px-2 py-1 rounded border transition-colors cursor-pointer whitespace-nowrap"
                      style={{
                        borderColor: 'var(--border-subtle)',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      {sample.title}
                    </button>
                  ))}
                </div>
              </div>

              {/* AI Director Enhance & Optional Image Reference */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  disabled={!rawPrompt.trim() || isEnhancing}
                  onClick={handleEnhancePrompt}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer disabled:opacity-45 whitespace-nowrap shrink-0"
                  style={{
                    borderColor: 'var(--border-strong)',
                    backgroundColor: 'var(--bg-elevated)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <Sparkles className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
                  {isEnhancing ? 'กำลังขยาย Prompt...' : 'ขยายรายละเอียด Prompt (AI Director)'}
                </button>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleRefImageUpload}
                  className="hidden"
                />
                {refImage ? (
                  <div
                    className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-xs"
                    style={{
                      borderColor: 'var(--accent)',
                      backgroundColor: 'var(--bg-elevated)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    <span className="truncate max-w-[140px]">{refImage.name}</span>
                    <button
                      type="button"
                      onClick={() => setRefImage(null)}
                      aria-label="Remove reference image"
                      className="cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    style={{
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    <ImagePlus className="w-3.5 h-3.5" />
                    แนบภาพอ้างอิง
                  </button>
                )}
              </div>

              {/* Director Enhanced Output Preview (if used) */}
              {enhancedPrompt && (
                <div
                  className="rounded-lg border p-3.5 space-y-2"
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                      Prompt ระดับผู้กำกับ (แก้ไขได้)
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setEnhancedPrompt('');
                        setDirectorNotes(null);
                      }}
                      className="text-[11px] cursor-pointer hover:underline"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      ใช้ข้อความเดิม
                    </button>
                  </div>
                  <textarea
                    rows={3}
                    value={enhancedPrompt}
                    onChange={(e) => setEnhancedPrompt(e.target.value)}
                    className="w-full bg-transparent text-xs leading-relaxed outline-none resize-none"
                    style={{ color: 'var(--text-secondary)' }}
                  />
                  {directorNotes?.thaiSummary && (
                    <p className="text-[11px] pt-1 border-t" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}>
                      {directorNotes.thaiSummary}
                    </p>
                  )}
                </div>
              )}

              {/* Resolution, Aspect Ratio, Duration, Camera Controls */}
              <div className="pt-2 space-y-4 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                {/* Resolution Selector */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium" style={{ color: 'var(--text-primary)' }}>
                      ความละเอียดเอาต์พุต
                    </span>
                    <span className="font-mono-tabular" style={{ color: 'var(--text-muted)' }}>
                      {RESOLUTION_OPTIONS.find((r) => r.id === resolution)?.spec}
                    </span>
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {RESOLUTION_OPTIONS.map((opt) => {
                      const active = resolution === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setResolution(opt.id)}
                          className="py-2 px-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap"
                          style={{
                            backgroundColor: active ? 'var(--accent)' : 'var(--bg-elevated)',
                            borderColor: active ? 'var(--accent)' : 'var(--border-subtle)',
                            color: active ? 'var(--accent-fg)' : 'var(--text-secondary)',
                          }}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Aspect Ratio & Duration */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <span className="text-xs font-medium block" style={{ color: 'var(--text-primary)' }}>
                      สัดส่วนภาพ (Aspect Ratio)
                    </span>
                    <div className="grid grid-cols-2 gap-1.5">
                      {(['16:9', '9:16'] as const).map((ratio) => {
                        const active = aspectRatio === ratio;
                        return (
                          <button
                            key={ratio}
                            type="button"
                            onClick={() => setAspectRatio(ratio)}
                            className="py-2 px-3 rounded-lg text-xs font-medium border transition-colors cursor-pointer font-mono-tabular whitespace-nowrap"
                            style={{
                              backgroundColor: active ? 'var(--bg-subtle)' : 'var(--bg-elevated)',
                              borderColor: active ? 'var(--accent)' : 'var(--border-subtle)',
                              color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
                            }}
                          >
                            {ratio === '16:9' ? '16:9 Cinema' : '9:16 Reels'}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium" style={{ color: 'var(--text-primary)' }}>
                        ความยาวคลิป
                      </span>
                      <span className="font-mono-tabular font-semibold" style={{ color: 'var(--text-primary)' }}>
                        {durationSeconds}s
                      </span>
                    </div>
                    <input
                      type="range"
                      min={3}
                      max={15}
                      step={1}
                      value={durationSeconds}
                      onChange={(e) => setDurationSeconds(Number(e.target.value))}
                      aria-label="Video Duration in Seconds"
                      className="w-full h-2 mt-2.5 rounded-lg cursor-pointer accent-current"
                      style={{ color: 'var(--accent)' }}
                    />
                  </div>
                </div>

                {/* Camera Movement & Compose Mode */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                  <div>
                    <label htmlFor="camera-motion" className="text-xs font-medium block mb-1" style={{ color: 'var(--text-primary)' }}>
                      การเคลื่อนกล้อง
                    </label>
                    <select
                      id="camera-motion"
                      value={cameraMotion}
                      onChange={(e) => setCameraMotion(e.target.value)}
                      className="w-full rounded-lg border px-3 py-2 text-xs outline-none cursor-pointer"
                      style={{
                        backgroundColor: 'var(--bg-elevated)',
                        borderColor: 'var(--border-subtle)',
                        color: 'var(--text-primary)',
                      }}
                    >
                      {CAMERA_MOTIONS.map((cam) => (
                        <option key={cam.id} value={cam.label}>
                          {cam.thaiLabel} ({cam.label})
                        </option>
                      ))}
                    </select>
                  </div>

                  <label className="flex items-center gap-2.5 pt-4 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={composeWithControls}
                      onChange={(e) => setComposeWithControls(e.target.checked)}
                      className="w-4 h-4 rounded accent-current cursor-pointer"
                      style={{ color: 'var(--accent)' }}
                    />
                    <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                      ผสานสไตล์ สี และธีมเข้ากับ Prompt อัตโนมัติ
                    </span>
                  </label>
                </div>
              </div>
            </div>

            {/* Dominant Primary Generate CTA */}
            <button
              type="button"
              disabled={isGenerating}
              onClick={handleGenerate}
              className="w-full py-3.5 px-6 rounded-xl text-sm font-semibold transition-all cursor-pointer disabled:opacity-55 flex items-center justify-center gap-2 whitespace-nowrap"
              style={{
                backgroundColor: 'var(--accent)',
                color: 'var(--accent-fg)',
              }}
            >
              <Film className="w-4 h-4" />
              {isGenerating
                ? 'กำลังสร้างวิดีโอ...'
                : `สร้างวิดีโอระดับ ${resolution.toUpperCase()} (${durationSeconds} วินาที)`}
            </button>
          </div>

          {/* Right Column: 4K Screening Monitor & Download */}
          <div className="lg:col-span-7">
            <VideoMonitor
              activeClip={activeClip}
              isGenerating={isGenerating}
              generatingLabel={generatingLabel}
              errorMessage={errorMessage}
              needsPaidKey={needsPaidKey}
              composedPromptPreview={composedPrompt}
              previewImage={selectedStyle.previewImage}
              aspectRatio={aspectRatio}
              resolution={resolution}
              duration={`${durationSeconds}s`}
              styleLabel={selectedStyle.thaiLabel}
              colorHex={activeColorHex}
              colorName={activeColorName}
              themeLabel={selectedTheme.thaiLabel}
              onDownload={handleDownloadClip}
              onExtendClip={handleExtendClip}
              onEditClipPrompt={handleEditClipPrompt}
            />
          </div>
        </section>

        {/* Styles & Content Themes Galleries */}
        <StyleAndThemeGallery
          selectedStyle={selectedStyle}
          selectedTheme={selectedTheme}
          onSelectStyle={setSelectedStyle}
          onSelectTheme={setSelectedTheme}
        />

        {/* Full-Spectrum Color Studio */}
        <section id="colors">
          <ColorSpectrumStudio
            selectedColor={selectedColor}
            customHex={customHex}
            useCustomColor={useCustomColor}
            onSelectPreset={(preset) => {
              setSelectedColor(preset);
              setUseCustomColor(false);
            }}
            onSelectCustomHex={(hex) => {
              setCustomHex(hex);
              setUseCustomColor(true);
            }}
          />
        </section>

        {/* Saved Video Library & Downloads */}
        <VideoLibrary
          clips={clips}
          activeClipId={activeClip?.id ?? null}
          onSelectClip={(clip) => {
            setActiveClip(clip);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onDownloadClip={handleDownloadClip}
          onDeleteClip={handleDeleteClip}
        />
      </main>

      {/* Clean Minimal Footer */}
      <footer
        className="border-t px-6 py-6 mt-8"
        style={{
          borderColor: 'var(--border-subtle)',
          backgroundColor: 'var(--bg-surface)',
        }}
      >
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-4 text-xs" style={{ color: 'var(--text-muted)' }}>
          <span>KinoFrame 4K Studio · Text-to-Video Production</span>
          <span>4K UHD · 1080p · 720p · MP4 Direct Download</span>
        </div>
      </footer>
    </div>
  );
}
