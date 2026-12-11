import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

// Keep generated MP4 files in memory (bounded LRU) for low-latency Range streaming and download
interface StoredVideo {
  id: string;
  buffer: Buffer;
  mimeType: string;
  filename: string;
  createdAt: number;
}

const videoStore = new Map<string, StoredVideo>();
const MAX_STORED_VIDEOS = 20;

function saveVideoToStore(buffer: Buffer, mimeType: string, label: string): StoredVideo {
  const id = crypto.randomUUID();
  const safeSlug = label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 32) || 'kinoframe-video';
  const ext = mimeType.includes('webm') ? 'webm' : 'mp4';
  const filename = `${safeSlug}-${id.slice(0, 8)}.${ext}`;

  if (videoStore.size >= MAX_STORED_VIDEOS) {
    const oldestKey = videoStore.keys().next().value;
    if (oldestKey) {
      videoStore.delete(oldestKey);
    }
  }

  const entry: StoredVideo = {
    id,
    buffer,
    mimeType,
    filename,
    createdAt: Date.now(),
  };
  videoStore.set(id, entry);
  return entry;
}

function getGenAIClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in environment secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function extractApiError(err: unknown): { status: number; message: string; needsPaidKey: boolean } {
  const raw = err instanceof Error ? err.message : String(err);
  let status = 500;
  let needsPaidKey = false;

  if (typeof err === 'object' && err !== null && 'status' in err) {
    const candidate = Number((err as { status?: unknown }).status);
    if (!Number.isNaN(candidate) && candidate >= 400 && candidate < 600) {
      status = candidate;
    }
  }

  const lower = raw.toLowerCase();
  if (lower.includes('429') || lower.includes('resource_exhausted') || lower.includes('quota')) {
    status = 429;
    needsPaidKey = true;
  } else if (lower.includes('403') || lower.includes('permission_denied') || lower.includes('billing')) {
    status = 403;
    needsPaidKey = true;
  } else if (lower.includes('api_key_invalid') || lower.includes('not configured')) {
    status = 400;
    needsPaidKey = true;
  } else if (lower.includes('404') || lower.includes('not_found')) {
    status = 404;
  }

  return {
    status,
    message: raw,
    needsPaidKey,
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '25mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  // Enhance or translate user-pasted prompt into a 4K cinematic director prompt using gemini-4-hydrogen
  app.post('/api/prompts/enhance', async (req: Request, res: Response) => {
    try {
      const {
        rawPrompt,
        styleLabel,
        styleDescription,
        colorName,
        colorHex,
        themeLabel,
        cameraMove,
        aspectRatio,
        resolution,
      } = req.body ?? {};

      if (!rawPrompt || typeof rawPrompt !== 'string' || !rawPrompt.trim()) {
        res.status(400).json({ error: 'กรุณาวางหรือพิมพ์ Prompt ก่อนปรับแต่ง' });
        return;
      }

      const ai = getGenAIClient();
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Transform and enrich the following user video idea into a highly detailed, film-grade 4K AI video generation prompt.

User Original Prompt: ${rawPrompt.trim()}
Visual Style: ${styleLabel || 'Cinematic Film'} (${styleDescription || ''})
Color Palette / Grading: ${colorName || 'Natural'} (Primary color accent: ${colorHex || '#E11D48'})
Scene Theme: ${themeLabel || 'General'}
Camera Motion: ${cameraMove || 'Smooth cinema tracking shot'}
Target Format: ${resolution || '4k'} UHD, aspect ratio ${aspectRatio || '16:9'}

Write a vivid, cohesive single-paragraph English prompt ready for video synthesis (describing subject motion, atmospheric lighting, lens depth, surface textures, and exact color grading) while strictly preserving the user's core concept. Also provide a brief Thai summary and concise camera/lighting notes.`,
        config: {
          systemInstruction:
            'You are a world-class director of photography and AI video prompt architect. Output clean, production-ready JSON.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              enhancedPrompt: {
                type: Type.STRING,
                description: 'Detailed English video generation prompt ready for 4K synthesis.',
              },
              thaiSummary: {
                type: Type.STRING,
                description: 'Concise 1-2 sentence Thai summary of the visual direction.',
              },
              lightingNotes: {
                type: Type.STRING,
                description: 'Brief lighting and color grading specification.',
              },
              cameraDirection: {
                type: Type.STRING,
                description: 'Brief camera lens and movement specification.',
              },
            },
            required: ['enhancedPrompt', 'thaiSummary', 'lightingNotes', 'cameraDirection'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json(parsed);
    } catch (err) {
      const info = extractApiError(err);
      res.status(info.status).json({
        error: info.message,
        needsPaidKey: info.needsPaidKey,
      });
    }
  });

  // Generate 4K (or 1080p/720p/360p) video using gemini-omni-1.2-flash via Gemini Interactions API
  app.post('/api/videos/generate', async (req: Request, res: Response) => {
    try {
      const {
        prompt,
        composedPrompt,
        resolution = '4k',
        aspectRatio = '16:9',
        duration = '10s',
        referenceImageBase64,
        referenceImageMimeType,
        previousInteractionId,
        mode = 'generate',
      } = req.body ?? {};

      const finalPrompt = (composedPrompt || prompt || '').trim();
      if (!finalPrompt) {
        res.status(400).json({ error: 'กรุณาระบุ Prompt สำหรับสร้างวิดีโอ' });
        return;
      }

      const validResolutions = ['360p', '720p', '1080p', '4k'];
      const targetRes = validResolutions.includes(resolution) ? resolution : '4k';
      const targetAspect = aspectRatio === '9:16' ? '9:16' : '16:9';

      const numericDuration = parseInt(String(duration).replace('s', ''), 10);
      const clampedDuration = Number.isNaN(numericDuration)
        ? 10
        : mode === 'extend'
          ? Math.min(10, Math.max(3, numericDuration))
          : Math.min(15, Math.max(3, numericDuration));
      const targetDuration = `${clampedDuration}s`;

      const ai = getGenAIClient();

      let inputPayload:
        | string
        | Array<{ type: 'image'; mime_type: string; data: string } | { type: 'text'; text: string }> =
        finalPrompt;

      if (referenceImageBase64 && typeof referenceImageBase64 === 'string') {
        const cleanBase64 = referenceImageBase64.replace(/^data:[^;]+;base64,/, '');
        inputPayload = [
          {
            type: 'image',
            mime_type: referenceImageMimeType || 'image/png',
            data: cleanBase64,
          },
          {
            type: 'text',
            text: finalPrompt,
          },
        ];
      }

      const interaction = await ai.interactions.create(
        {
          model: 'gemini-omni-1.2-flash',
          ...(previousInteractionId ? { previous_interaction_id: previousInteractionId } : {}),
          input: inputPayload,
          background: false,
          store: true,
          stream: false,
          response_format: {
            type: 'video',
            aspect_ratio: targetAspect,
            duration: targetDuration,
            resolution: targetRes,
          },
        },
        { timeout: 300000 }
      );

      const videoPart = interaction.output_video;
      if (!videoPart) {
        res.status(502).json({
          error: 'โมเดลไม่ได้ส่งคืนข้อมูลวิดีโอ กรุณาลองปรับ Prompt แล้วสร้างใหม่อีกครั้ง',
        });
        return;
      }

      let videoBuffer: Buffer | null = null;
      const mimeType = videoPart.mime_type || 'video/mp4';

      if (videoPart.data) {
        videoBuffer = Buffer.from(videoPart.data, 'base64');
      } else if (videoPart.uri) {
        const apiKey = process.env.GEMINI_API_KEY || '';
        const fetchRes = await fetch(videoPart.uri, {
          headers: { 'x-goog-api-key': apiKey },
        });
        if (!fetchRes.ok) {
          throw new Error(`Failed to fetch generated video asset (${fetchRes.status})`);
        }
        const arrayBuf = await fetchRes.arrayBuffer();
        videoBuffer = Buffer.from(arrayBuf);
      }

      if (!videoBuffer) {
        res.status(502).json({
          error: 'ไม่พบข้อมูลไฟล์วิดีโอจากการประมวลผล',
        });
        return;
      }

      const stored = saveVideoToStore(videoBuffer, mimeType, finalPrompt);

      res.json({
        id: stored.id,
        interactionId: interaction.id,
        videoUrl: `/api/videos/file/${stored.id}`,
        downloadUrl: `/api/videos/file/${stored.id}?download=1`,
        filename: stored.filename,
        mimeType: stored.mimeType,
        sizeBytes: stored.buffer.byteLength,
        resolution: targetRes,
        aspectRatio: targetAspect,
        duration: targetDuration,
      });
    } catch (err) {
      const info = extractApiError(err);
      res.status(info.status).json({
        error: info.message,
        needsPaidKey: info.needsPaidKey,
      });
    }
  });

  // Stream or download generated MP4 video with HTTP Range support
  app.get('/api/videos/file/:id', (req: Request, res: Response) => {
    const id = String(req.params.id || '');
    const stored = videoStore.get(id);

    if (!stored) {
      res.status(404).json({ error: 'Video file not found or expired from session cache.' });
      return;
    }

    const totalSize = stored.buffer.byteLength;
    const isDownload = req.query.download === '1';

    res.setHeader('Content-Type', stored.mimeType);
    res.setHeader('Accept-Ranges', 'bytes');
    if (isDownload) {
      res.setHeader('Content-Disposition', `attachment; filename="${stored.filename}"`);
    }

    const range = req.headers.range;
    if (range && !isDownload) {
      const parts = range.replace(/bytes=/, '').split('-');
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : totalSize - 1;

      if (Number.isNaN(start) || start >= totalSize || end >= totalSize) {
        res.status(416).setHeader('Content-Range', `bytes */${totalSize}`).end();
        return;
      }

      const chunkSize = end - start + 1;
      res.status(206);
      res.setHeader('Content-Range', `bytes ${start}-${end}/${totalSize}`);
      res.setHeader('Content-Length', chunkSize);
      res.end(stored.buffer.subarray(start, end + 1));
      return;
    }

    res.setHeader('Content-Length', totalSize);
    res.end(stored.buffer);
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`KinoFrame 4K Studio server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
