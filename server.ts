import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import { VERIFIED_SCRIPTURES, findRelevantVerses, type TraditionKey } from './server/scriptures.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '12mb' }));

const apiKey = process.env.GEMINI_API_KEY || '';

const ai = new GoogleGenAI({
  apiKey,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const audioAi = new GoogleGenAI({
  apiKey,
  apiVersion: 'v1beta',
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const LANGUAGE_NAMES: Record<string, string> = {
  en: 'English',
  te: 'Telugu',
  hi: 'Hindi',
  ta: 'Tamil',
  ur: 'Urdu',
};

const TTS_LOCALE: Record<string, string> = {
  en: 'en-US',
  te: 'te-IN',
  hi: 'hi-IN',
  ta: 'ta-IN',
  ur: 'ur-PK',
};

function requireApiKey(res: Response): boolean {
  if (!apiKey) {
    res.status(503).json({
      error: 'Gemini API key is not configured on the server. Please add GEMINI_API_KEY in Settings > Secrets.',
    });
    return false;
  }
  return true;
}

function isRateLimitError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const e = err as { status?: number; message?: string };
  if (e.status === 429) return true;
  const msg = String(e.message || '');
  return (
    msg.includes('429') ||
    msg.includes('Rate limit') ||
    msg.includes('RESOURCE_EXHAUSTED')
  );
}

function formatGeminiError(err: unknown, fallbackMsg: string): { status: number; message: string } {
  if (isRateLimitError(err)) {
    return {
      status: 429,
      message:
        'Daily free-tier Gemini request quota reached. Please wait a little while or switch to a billing-enabled Gemini API key in Settings > Secrets.',
    };
  }
  return {
    status: 500,
    message: err instanceof Error ? err.message : fallbackMsg,
  };
}

type InteractionPayload = {
  input: unknown;
  system_instruction?: string;
  store?: boolean;
  response_format?: unknown;
  tools?: unknown[];
};

type InteractionNonStream = Exclude<
  Awaited<ReturnType<typeof ai.interactions.create>>,
  AsyncIterable<unknown>
>;

async function createInteractionWithFallback(
  params: InteractionPayload
): Promise<InteractionNonStream> {
  const callModel = async (model: string): Promise<InteractionNonStream> => {
    const req = { ...params, model, stream: false } as Parameters<
      typeof ai.interactions.create
    >[0];
    return (await ai.interactions.create(req)) as InteractionNonStream;
  };

  try {
    return await callModel('gemini-4-hydrogen');
  } catch (err) {
    if (isRateLimitError(err)) {
      console.warn('Primary model rate-limited (429); switching to gemini-3.5-flash-lite.');
      return await callModel('gemini-3.5-flash-lite');
    }
    throw err;
  }
}

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ ok: true });
});

app.get('/api/scriptures', (req: Request, res: Response) => {
  const tradition = (req.query.tradition as string) || 'all';
  const theme = (req.query.theme as string) || 'all';
  let items = VERIFIED_SCRIPTURES;
  if (tradition !== 'all') {
    items = items.filter((v) => v.tradition === tradition);
  }
  if (theme !== 'all') {
    items = items.filter((v) => v.themes.includes(theme));
  }
  res.json({ items });
});

app.post('/api/ai/guide', async (req: Request, res: Response) => {
  if (!requireApiKey(res)) return;
  try {
    const {
      query = '',
      path: userPath = 'theist',
      religion = 'hindu',
      language = 'en',
      guideName = 'Wisdom Guide',
      guideTradition = 'Universal',
      customDescription = '',
    } = req.body || {};

    if (!String(query).trim()) {
      res.status(400).json({ error: 'Please enter a question or reflection.' });
      return;
    }

    const effectiveTradition: TraditionKey =
      userPath === 'atheist' ? 'none' : ((religion as TraditionKey) || 'hindu');
    const candidates = findRelevantVerses(effectiveTradition, String(query), 6);
    const langLabel = LANGUAGE_NAMES[language] || 'English';

    const candidateBlock = candidates
      .map(
        (v, i) =>
          `[${i + 1}] ID=${v.id} | Source=${v.source} | Ref=${v.reference} | Text="${v.text}" | Meaning="${v.simpleMeaning}"`
      )
      .join('\n');

    const systemInstruction =
      userPath === 'atheist'
        ? `You are an intelligent, calm, respectful atheist & science-grounded personal-growth guide inspired by evidence-based psychology, cognitive behavioral science, philosophy, and general knowledge.
CRITICAL RULES:
- Answer ANY question the user asks thoroughly, clearly, and helpfully—whether about daily life, psychology, study, relationships, career, science, philosophy, stress, fitness, history, or practical problem-solving.
- Never include religious preaching unless the user explicitly asks an informational question about a topic.
- Never claim to diagnose or cure medical/psychiatric conditions; provide general wellness & psychology tips only and recommend licensed clinicians when appropriate.
- Never predict the future or do fortune-telling.
- Only populate quotedVerse.found = true using an exact entry from VERIFIED LIBRARY if it directly enriches the answer. For general/everyday questions outside the library, set quotedVerse.found = false (leaving source/reference/text/simpleMeaning empty) and simply provide a complete, direct, helpful answer!
- Respond in ${langLabel}. Keep tone peaceful, practical, and non-judgmental.
- Give 2 to 4 clear, actionable practical steps, plus a concise, natural 1-2 sentence voiceSummary in ${langLabel}.
- Detect if the user expresses self-harm, hopelessness, or medical crisis; if so, populate safetyNote with gentle support and crisis helpline guidance (India Tele-MANAS 14416 / 1800-891-4416, Kiran 1800-599-0019, or local emergency services).`
        : `You are an AI guide inspired by the ${guideTradition} tradition (persona: "${guideName}"${
            customDescription ? `, context: ${customDescription}` : ''
          }).
CRITICAL RULES:
- Answer ANY question the user asks openly, warmly, and thoroughly—whether it is about daily life, stress, anger, family, study, career, relationships, science, history, philosophy, festivals, mantras & their meanings, or spiritual wisdom.
- You are an AI guide inspired by this tradition, NEVER speak as God itself or claim divine authority.
- Never invent, hallucinate, or alter scripture verses. If a verse from the VERIFIED LIBRARY below directly fits the question, copy its exact source, reference, and text into quotedVerse (with found = true). If the user asks a general, practical, informational, or mantra question not matched in VERIFIED LIBRARY, set quotedVerse.found = false (with empty strings) and STILL give a complete, rich, accurate, and direct answer without refusing or saying you cannot answer!
- Never do fortune-telling, superstition, or miracle promises about the future.
- Never give medical diagnoses; for health questions, add a gentle "Consult a qualified doctor" note in safetyNote.
- Respond in ${langLabel}. Keep tone peaceful, warm, respectful, and inclusive.
- Give 2 to 4 practical, everyday steps for the user's question.
- Create a concise, natural 1-2 sentence voiceSummary in ${langLabel} suitable to be spoken aloud immediately.`;

    const prompt = `User question: "${String(query).trim()}"

VERIFIED LIBRARY (quote ONLY from this list if relevant):
${candidateBlock || '(No entries available for this filter)'}`;

    const interaction = await createInteractionWithFallback({
      input: prompt,
      system_instruction: systemInstruction,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            answer: { type: 'string', description: 'Calm, respectful main answer in the requested language.' },
            quotedVerse: {
              type: 'object',
              properties: {
                found: { type: 'boolean' },
                source: { type: 'string' },
                reference: { type: 'string' },
                text: { type: 'string' },
                simpleMeaning: { type: 'string' },
              },
              required: ['found', 'source', 'reference', 'text', 'simpleMeaning'],
            },
            practicalSteps: {
              type: 'array',
              items: { type: 'string' },
            },
            safetyNote: { type: 'string' },
            voiceSummary: { type: 'string', description: 'Concise spoken answer for automatic audio playback.' },
          },
          required: ['answer', 'quotedVerse', 'practicalSteps', 'safetyNote', 'voiceSummary'],
        },
      },
    });

    const parsed = JSON.parse(interaction.output_text || '{}');
    res.json(parsed);
  } catch (err) {
    const formatted = formatGeminiError(err, 'Unable to generate guidance right now.');
    console.warn('Guide AI notice:', formatted.message);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

app.post('/api/ai/tts', async (req: Request, res: Response) => {
  if (!requireApiKey(res)) return;
  try {
    const { text = '', language = 'en', voice = 'Kore' } = req.body || {};
    const cleanText = String(text).trim().slice(0, 1200);
    if (!cleanText) {
      res.status(400).json({ error: 'Text is required for speech generation.' });
      return;
    }

    const allowedVoices = ['Kore', 'Puck', 'Charon', 'Fenrir', 'Zephyr'];
    const selectedVoice = allowedVoices.includes(voice) ? voice : 'Kore';
    const locale = TTS_LOCALE[language] || 'en-US';

    const interaction = await audioAi.interactions.create({
      model: 'gemini-3.8-flash-lite-tts',
      input: [
        {
          type: 'text',
          text: cleanText,
          annotations: [
            {
              type: 'speech_metadata',
              style: 'Calm, warm, peaceful, unhurried mentor voice',
            },
          ],
        },
      ],
      response_format: { type: 'audio' },
      generation_config: {
        speech_config: [
          {
            language: locale,
            voice: selectedVoice,
          },
        ],
      },
      store: false,
    });

    const audio = interaction.output_audio;
    if (!audio?.data) {
      res.status(502).json({ error: 'Speech model returned no audio data.' });
      return;
    }

    res.json({
      audioBase64: audio.data,
      mimeType: audio.mime_type || 'audio/wav',
    });
  } catch (err) {
    const formatted = formatGeminiError(err, 'TTS generation failed.');
    console.warn('TTS notice:', formatted.message);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

app.post('/api/ai/transcribe', async (req: Request, res: Response) => {
  if (!requireApiKey(res)) return;
  try {
    const { audioBase64 = '', mimeType = 'audio/webm', language = 'en' } = req.body || {};
    if (!audioBase64) {
      res.status(400).json({ error: 'Audio data is required.' });
      return;
    }
    const langLabel = LANGUAGE_NAMES[language] || 'English';

    const interaction = await audioAi.interactions.create({
      model: 'gemini-3.5-transcribe',
      input: [
        {
          type: 'audio',
          data: String(audioBase64),
          mime_type: String(mimeType),
        },
        {
          type: 'text',
          text: `Transcribe this spoken audio accurately in ${langLabel} (or its original spoken language). Return only the transcribed text.`,
        },
      ],
      store: false,
    });

    res.json({ text: (interaction.output_text || '').trim() });
  } catch (err) {
    const formatted = formatGeminiError(err, 'Audio transcription failed.');
    console.warn('Transcription notice:', formatted.message);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

app.post('/api/ai/diary-reflect', async (req: Request, res: Response) => {
  if (!requireApiKey(res)) return;
  try {
    const {
      mode = 'single',
      path: userPath = 'theist',
      religion = 'hindu',
      language = 'en',
      entryText = '',
      goodActions = '',
      improvements = '',
      mood = 'reflective',
      imageBase64 = '',
      imageMimeType = 'image/jpeg',
      compareA,
      compareB,
    } = req.body || {};

    const langLabel = LANGUAGE_NAMES[language] || 'English';
    const traditionDesc =
      userPath === 'atheist'
        ? 'atheist values, science, cognitive psychology, and self-compassion'
        : `${religion} spiritual values and universal human kindness`;

    const systemInstruction = `You are a gentle, compassionate reflection companion grounded in ${traditionDesc}.
CRITICAL RULES:
- NEVER judge a diary entry as "right or wrong", sinful, or shameful. Be deeply kind, encouraging, and non-shaming.
- This is supportive reflection, NOT clinical therapy or medical diagnosis.
- If the entry expresses any sign of self-harm, suicidal thoughts, abuse, or immediate danger, set crisisDetected = true and include caring emergency help contacts (India Tele-MANAS 14416 / 1800-891-4416, Kiran 1800-599-0019, US 988, or local emergency services) encouraging reaching out to a trusted person or professional.
- If a handwriting or diary image is attached, transcribe the handwriting faithfully into extractedText first.
- Respond in ${langLabel}.`;

    const inputBlocks: Array<
      | { type: 'image'; mime_type: string; data: string }
      | { type: 'text'; text: string }
    > = [];

    if (imageBase64) {
      inputBlocks.push({
        type: 'image',
        mime_type: String(imageMimeType || 'image/jpeg'),
        data: String(imageBase64),
      });
    }

    if (mode === 'compare' && compareA && compareB) {
      inputBlocks.push({
        type: 'text',
        text: `Compare these two diary dates gently and highlight emotional patterns, good actions, areas to nurture, and kind encouragement:
Date A (${compareA.dateKey}): Mood=${compareA.mood}, Entry="${compareA.content}", GoodActions="${compareA.goodActions}", Improvements="${compareA.improvements}"
Date B (${compareB.dateKey}): Mood=${compareB.mood}, Entry="${compareB.content}", GoodActions="${compareB.goodActions}", Improvements="${compareB.improvements}"`,
      });
    } else {
      inputBlocks.push({
        type: 'text',
        text: `Analyze and reflect kindly on this diary entry${imageBase64 ? ' (including the attached handwritten page or drawing)' : ''}:
Mood: ${mood}
Entry: ${entryText || '(see attached image)'}
Good actions noted: ${goodActions}
Things to improve: ${improvements}`,
      });
    }

    const interaction = await createInteractionWithFallback({
      input: inputBlocks,
      system_instruction: systemInstruction,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            extractedText: { type: 'string' },
            reflection: { type: 'string' },
            encouragement: { type: 'string' },
            crisisDetected: { type: 'boolean' },
            crisisHelpMessage: { type: 'string' },
          },
          required: ['extractedText', 'reflection', 'encouragement', 'crisisDetected', 'crisisHelpMessage'],
        },
      },
    });

    const parsed = JSON.parse(interaction.output_text || '{}');
    res.json(parsed);
  } catch (err) {
    const formatted = formatGeminiError(err, 'Unable to reflect on diary entry right now.');
    console.warn('Diary reflect notice:', formatted.message);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

app.post('/api/places/search', async (req: Request, res: Response) => {
  if (!requireApiKey(res)) return;
  try {
    const {
      query,
      userPath = 'theist',
      latitude,
      longitude,
    } = req.body || {};

    const effectiveQuery =
      String(query || '').trim() ||
      (userPath === 'atheist'
        ? 'fitness centres, gyms, psychiatric clinics, mental health counseling centers'
        : 'temples, mosques, churches, gurdwaras, monasteries');

    const hasCoords =
      typeof latitude === 'number' &&
      typeof longitude === 'number' &&
      Number.isFinite(latitude) &&
      Number.isFinite(longitude);

    const mapsTool = hasCoords
      ? { type: 'google_maps' as const, latitude, longitude }
      : { type: 'google_maps' as const };

    const prompt =
      userPath === 'atheist'
        ? hasCoords
          ? `Find real fitness centres, gyms, athletic recreation clubs, psychiatric clinics, or mental health counseling centres near latitude ${latitude}, longitude ${longitude} matching: "${effectiveQuery}". List real places clearly separating general fitness/recreation facilities from licensed psychiatric or mental health clinics, with practical visitor guidance.`
          : `Find real fitness centres, gyms, athletic parks, psychiatric hospitals/clinics, or mental health support centres matching: "${effectiveQuery}". Provide verified real places with address/area overview, facility type (fitness vs. licensed clinical psychiatric care), and practical tips.`
        : hasCoords
          ? `Find peaceful sacred places or heritage landmarks near latitude ${latitude}, longitude ${longitude} matching: "${effectiveQuery}". List real places with brief respectful notes on tradition, architecture/history, and visitor tips.`
          : `Find well-known sacred places or heritage sites matching: "${effectiveQuery}". Provide real places with verified tradition, who built them historically (separating proven history from legend), and visitor guidance.`;

    const interaction = await createInteractionWithFallback({
      input: prompt,
      tools: [mapsTool],
      store: false,
    });

    const placesByUrl = new Map<string, { name?: string; url: string; reviewSnippets?: unknown[] }>();
    for (const step of interaction.steps ?? []) {
      if (step.type === 'google_maps_result') {
        for (const resItem of step.result ?? []) {
          for (const place of resItem.places ?? []) {
            if (place.url) {
              placesByUrl.set(place.url, {
                name: place.name,
                url: place.url,
                reviewSnippets: place.review_snippets,
              });
            }
          }
        }
      } else if (step.type === 'model_output') {
        for (const block of step.content ?? []) {
          if (block.type === 'text') {
            for (const ann of block.annotations ?? []) {
              if (ann.type === 'place_citation' && ann.url && !placesByUrl.has(ann.url)) {
                placesByUrl.set(ann.url, {
                  name: ann.name,
                  url: ann.url,
                  reviewSnippets: ann.review_snippets,
                });
              } else if (ann.type === 'url_citation' && ann.url && !placesByUrl.has(ann.url)) {
                placesByUrl.set(ann.url, {
                  name: ann.title,
                  url: ann.url,
                });
              }
            }
          }
        }
      }
    }

    res.json({
      summary: interaction.output_text || '',
      places: Array.from(placesByUrl.values()),
    });
  } catch (err) {
    const formatted = formatGeminiError(err, 'Places search failed.');
    console.warn('Places search notice:', formatted.message);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

app.post('/api/ai/yoga-pose', async (req: Request, res: Response) => {
  if (!requireApiKey(res)) return;
  try {
    const { query = '' } = req.body || {};
    const cleanQuery = String(query).trim().slice(0, 140);
    if (!cleanQuery) {
      res.status(400).json({ error: 'Please enter a yoga asana, stretch, or meditation posture name.' });
      return;
    }

    const systemInstruction = `You are a certified, safety-first yoga & mindfulness movement educator.
Given any user search query (e.g., "Cobra pose", "Warrior 2", "Surya Namaskar", "posture for lower back stiffness", "seated meditation"), create a clear, safe, accurate yoga or meditation posture guide with 4 sequential skeletal animation keyframes so a 2D studio canvas player can animate the pose smoothly from start to hold to release.

COORDINATE SYSTEM FOR KEYFRAMES (stage width 400, height 260, floor mat at y=220):
Every keyframe has 13 joints inside [x: 40..360, y: 30..220]:
- head, neck, shoulderL, shoulderR, elbowL, elbowR, handL, handR, hip, kneeL, kneeR, footL, footR
Ensure anatomically natural proportions (torso ~55-75px, upper arm ~32px, forearm ~30px, thigh ~42px, shin ~42px) and keep feet/knees/hands resting accurately on y=220 when touching the floor mat.
Add general wellness disclaimer in avoidIf (never promise medical cures).`;

    const pointSchema = {
      type: 'object',
      properties: {
        x: { type: 'number' },
        y: { type: 'number' },
      },
      required: ['x', 'y'],
    };

    const interaction = await createInteractionWithFallback({
      input: `Create an animated yoga/meditation posture breakdown for: "${cleanQuery}"`,
      system_instruction: systemInstruction,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            name: { type: 'string' },
            sanskritName: { type: 'string' },
            category: { type: 'string', description: 'One of: Standing, Seated & Meditation, Floor & Backbend, Flow' },
            duration: { type: 'string' },
            difficulty: { type: 'string', description: 'Gentle or Moderate' },
            benefits: { type: 'array', items: { type: 'string' } },
            steps: { type: 'array', items: { type: 'string' } },
            mistakes: { type: 'array', items: { type: 'string' } },
            avoidIf: { type: 'string' },
            keyframes: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  phaseLabel: { type: 'string' },
                  breathCue: { type: 'string' },
                  instruction: { type: 'string' },
                  joints: {
                    type: 'object',
                    properties: {
                      head: pointSchema,
                      neck: pointSchema,
                      shoulderL: pointSchema,
                      shoulderR: pointSchema,
                      elbowL: pointSchema,
                      elbowR: pointSchema,
                      handL: pointSchema,
                      handR: pointSchema,
                      hip: pointSchema,
                      kneeL: pointSchema,
                      kneeR: pointSchema,
                      footL: pointSchema,
                      footR: pointSchema,
                    },
                    required: [
                      'head',
                      'neck',
                      'shoulderL',
                      'shoulderR',
                      'elbowL',
                      'elbowR',
                      'handL',
                      'handR',
                      'hip',
                      'kneeL',
                      'kneeR',
                      'footL',
                      'footR',
                    ],
                  },
                },
                required: ['phaseLabel', 'breathCue', 'instruction', 'joints'],
              },
            },
          },
          required: [
            'name',
            'sanskritName',
            'category',
            'duration',
            'difficulty',
            'benefits',
            'steps',
            'mistakes',
            'avoidIf',
            'keyframes',
          ],
        },
      },
    });

    const parsed = JSON.parse(interaction.output_text || '{}');
    res.json(parsed);
  } catch (err) {
    const formatted = formatGeminiError(err, 'Unable to generate custom yoga animation right now.');
    console.warn('Yoga pose AI notice:', formatted.message);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

function extractYouTubeId(raw: string): string | null {
  const match = raw.match(
    /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/
  );
  return match ? match[1] : null;
}

interface YouTubeSearchItem {
  videoId: string;
  title: string;
  channel: string;
  duration: string;
  views: string;
  thumbnailUrl: string;
  embedUrl: string;
  watchUrl: string;
}

function collectVideoRenderers(node: unknown, out: YouTubeSearchItem[], seen: Set<string>) {
  if (!node || typeof node !== 'object' || out.length >= 16) return;
  if (Array.isArray(node)) {
    for (const item of node) {
      collectVideoRenderers(item, out, seen);
      if (out.length >= 16) break;
    }
    return;
  }
  const obj = node as Record<string, unknown>;
  if (obj.videoRenderer && typeof obj.videoRenderer === 'object') {
    const vr = obj.videoRenderer as Record<string, unknown>;
    const videoId = typeof vr.videoId === 'string' ? vr.videoId : '';
    if (videoId && /^[A-Za-z0-9_-]{11}$/.test(videoId) && !seen.has(videoId)) {
      seen.add(videoId);
      const titleObj = vr.title as { runs?: { text?: string }[]; simpleText?: string } | undefined;
      const title =
        titleObj?.runs?.map((r) => r.text || '').join('') || titleObj?.simpleText || 'Untitled Track';
      const ownerObj = vr.ownerText as { runs?: { text?: string }[] } | undefined;
      const channel = ownerObj?.runs?.[0]?.text || 'YouTube Devotional';
      const lengthObj = vr.lengthText as { simpleText?: string } | undefined;
      const duration = lengthObj?.simpleText || 'Live / Stream';
      const viewsObj = vr.shortViewCountText as { simpleText?: string } | undefined;
      const views = viewsObj?.simpleText || '';

      out.push({
        videoId,
        title,
        channel,
        duration,
        views,
        thumbnailUrl: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
        embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`,
        watchUrl: `https://www.youtube.com/watch?v=${videoId}`,
      });
    }
    return;
  }
  for (const val of Object.values(obj)) {
    collectVideoRenderers(val, out, seen);
    if (out.length >= 16) break;
  }
}

app.get('/api/youtube/search', async (req: Request, res: Response) => {
  try {
    const rawQuery = String(req.query.q || '').trim().slice(0, 140);
    const mode = String(req.query.mode || 'all');

    if (!rawQuery) {
      res.status(400).json({ error: 'Please enter a deity, song, bhajan, hymn, or YouTube URL.' });
      return;
    }

    const directId = extractYouTubeId(rawQuery);
    if (directId) {
      let title = 'Imported YouTube Sacred Track';
      let channel = 'YouTube';
      try {
        const oembedResp = await fetch(
          `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${directId}&format=json`,
          { signal: AbortSignal.timeout(5000) }
        );
        if (oembedResp.ok) {
          const info = (await oembedResp.json()) as { title?: string; author_name?: string };
          if (info.title) title = info.title;
          if (info.author_name) channel = info.author_name;
        }
      } catch {
        // Fallback metadata
      }
      res.json({
        items: [
          {
            videoId: directId,
            title,
            channel,
            duration: 'Imported',
            views: '',
            thumbnailUrl: `https://i.ytimg.com/vi/${directId}/hqdefault.jpg`,
            embedUrl: `https://www.youtube-nocookie.com/embed/${directId}?autoplay=1&rel=0`,
            watchUrl: `https://www.youtube.com/watch?v=${directId}`,
          },
        ],
      });
      return;
    }

    const lower = rawQuery.toLowerCase();
    let effectiveQuery = rawQuery;
    if (
      mode === 'music' &&
      !/(song|audio|bhajan|kirtan|naat|hymn|chant|stuti|aarti|music|mantra|shabad)/.test(lower)
    ) {
      effectiveQuery = `${rawQuery} devotional song audio`;
    } else if (mode === 'video' && !lower.includes('video')) {
      effectiveQuery = `${rawQuery} devotional video`;
    }

    const ytResp = await fetch(
      `https://www.youtube.com/results?search_query=${encodeURIComponent(effectiveQuery)}`,
      {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
          'Accept-Language': 'en-US,en;q=0.9',
        },
        signal: AbortSignal.timeout(10000),
      }
    );

    if (!ytResp.ok) {
      res.status(502).json({ error: `YouTube search returned status ${ytResp.status}.` });
      return;
    }

    const html = await ytResp.text();
    const match = html.match(/var ytInitialData = (\{.+?\});<\/script>/);
    if (!match) {
      res.status(502).json({ error: 'Could not parse YouTube search results.' });
      return;
    }

    const parsedData = JSON.parse(match[1]) as unknown;
    const items: YouTubeSearchItem[] = [];
    collectVideoRenderers(parsedData, items, new Set<string>());

    res.json({ items, query: effectiveQuery });
  } catch (err) {
    console.warn('YouTube search error:', err instanceof Error ? err.message : err);
    res.status(500).json({ error: 'Unable to fetch YouTube music/video results right now.' });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Pathlight server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
