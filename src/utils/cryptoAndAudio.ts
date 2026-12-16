import type { CountSoundId, SoftToneSynthesis } from '../data/catalog';
import type { LanguageId, VoiceName } from '../types/app';

const ENC_PREFIX = 'ENC_V1:';

async function deriveAesKey(passphrase: string, salt: Uint8Array): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const baseKey = await window.crypto.subtle.importKey(
    'raw',
    enc.encode(passphrase),
    'PBKDF2',
    false,
    ['deriveKey']
  );
  return window.crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: salt.buffer as ArrayBuffer,
      iterations: 100000,
      hash: 'SHA-256',
    },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

export async function encryptDiaryText(plainText: string, passphrase: string): Promise<string> {
  if (!plainText) return '';
  const salt = window.crypto.getRandomValues(new Uint8Array(16));
  const iv = window.crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveAesKey(passphrase, salt);
  const encoded = new TextEncoder().encode(plainText);
  const cipherBuffer = await window.crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    encoded
  );
  const combined = new Uint8Array(salt.length + iv.length + cipherBuffer.byteLength);
  combined.set(salt, 0);
  combined.set(iv, salt.length);
  combined.set(new Uint8Array(cipherBuffer), salt.length + iv.length);
  let binary = '';
  for (let i = 0; i < combined.length; i++) {
    binary += String.fromCharCode(combined[i]);
  }
  return ENC_PREFIX + btoa(binary);
}

export async function decryptDiaryText(payload: string, passphrase: string): Promise<string> {
  if (!payload.startsWith(ENC_PREFIX)) return payload;
  const b64 = payload.slice(ENC_PREFIX.length);
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const salt = bytes.slice(0, 16);
  const iv = bytes.slice(16, 28);
  const data = bytes.slice(28);
  const key = await deriveAesKey(passphrase, salt);
  const decrypted = await window.crypto.subtle.decrypt(
    { name: 'AES-GCM', iv },
    key,
    data
  );
  return new TextDecoder().decode(decrypted);
}

export function compressUploadedImage(
  file: File,
  maxDimension = 256,
  quality = 0.78
): Promise<{ dataUrl: string; base64: string; mimeType: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read selected file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        const base64 = dataUrl.split(',')[1] || '';
        resolve({ dataUrl, base64, mimeType: 'image/jpeg' });
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

let activeAudioElement: HTMLAudioElement | null = null;

export function stopAllVoicePlayback() {
  if (activeAudioElement) {
    activeAudioElement.pause();
    activeAudioElement.currentTime = 0;
    activeAudioElement = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

const SPEECH_LANG_MAP: Record<LanguageId, string> = {
  en: 'en-US',
  te: 'te-IN',
  hi: 'hi-IN',
  ta: 'ta-IN',
  ur: 'ur-PK',
};

export async function speakGuidanceText(
  text: string,
  language: LanguageId,
  voice: VoiceName,
  onStart?: () => void,
  onEnd?: () => void
): Promise<'gemini-tts' | 'browser-tts'> {
  stopAllVoicePlayback();
  const clean = text.trim();
  if (!clean) {
    onEnd?.();
    return 'browser-tts';
  }

  onStart?.();
  try {
    const resp = await fetch('/api/ai/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: clean.slice(0, 900), language, voice }),
    });
    if (resp.ok) {
      const data = (await resp.json()) as { audioBase64?: string; mimeType?: string };
      if (data.audioBase64) {
        const audio = new Audio(`data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`);
        activeAudioElement = audio;
        audio.onended = () => {
          activeAudioElement = null;
          onEnd?.();
        };
        audio.onerror = () => {
          activeAudioElement = null;
          onEnd?.();
        };
        await audio.play();
        return 'gemini-tts';
      }
    }
  } catch {
    // Fall back gracefully to browser speech synthesis
  }

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    const utterance = new SpeechSynthesisUtterance(clean);
    utterance.lang = SPEECH_LANG_MAP[language] || 'en-US';
    utterance.rate = 0.94;
    utterance.onend = () => onEnd?.();
    utterance.onerror = () => onEnd?.();
    window.speechSynthesis.speak(utterance);
    return 'browser-tts';
  }

  onEnd?.();
  return 'browser-tts';
}

export function speakQuickAnnouncement(
  text: string,
  language: LanguageId = 'en',
  interrupt = false
) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  const clean = text.trim();
  if (!clean) return;
  if (interrupt) {
    window.speechSynthesis.cancel();
  }
  const utterance = new SpeechSynthesisUtterance(clean);
  utterance.lang = SPEECH_LANG_MAP[language] || 'en-US';
  utterance.rate = 0.96;
  utterance.volume = 1;
  window.speechSynthesis.speak(utterance);
}

let audioCtx: AudioContext | null = null;
let droneGain: GainNode | null = null;
let droneStoppers: Array<() => void> = [];
let droneIntervals: number[] = [];

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (Ctx) {
      audioCtx = new Ctx();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

let cachedNoiseClickBuffer: AudioBuffer | null = null;
function getShortNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (cachedNoiseClickBuffer && cachedNoiseClickBuffer.sampleRate === ctx.sampleRate) {
    return cachedNoiseClickBuffer;
  }
  const length = Math.floor(ctx.sampleRate * 0.06);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (length * 0.18));
  }
  cachedNoiseClickBuffer = buffer;
  return buffer;
}

export function playSoftBell(
  resonant = false,
  tapStyle: 'bowl' | 'bead' | 'harp' | 'pure' = 'bowl'
) {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  if (tapStyle === 'bead') {
    // Muted stone/wood tasbih click + ultra-gentle pure breath harmonic (no temple bell)
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(resonant ? 324 : 260, now);
    osc.frequency.exponentialRampToValueAtTime(resonant ? 216 : 165, now + (resonant ? 0.45 : 0.14));
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(resonant ? 0.14 : 0.1, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + (resonant ? 0.9 : 0.18));
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + (resonant ? 0.95 : 0.2));
    return;
  }

  if (tapStyle === 'harp') {
    const base = resonant ? 392 : 329.63;
    [base, base * 1.5].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1200, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime((resonant ? 0.12 : 0.08) / (idx + 1), now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + (resonant ? 2.0 : 0.9));
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + (resonant ? 2.1 : 1.0));
    });
    return;
  }

  if (tapStyle === 'pure') {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(resonant ? 432 : 360, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(resonant ? 0.13 : 0.08, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + (resonant ? 1.5 : 0.45));
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + (resonant ? 1.6 : 0.5));
    return;
  }

  // Default 'bowl': gentle bronze singing-bowl / chime resonance
  const baseFreq = resonant ? 528 : 432;
  const partials = resonant ? [1, 1.5, 2.01] : [1, 2.0];
  partials.forEach((mult, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq * mult, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime((resonant ? 0.14 : 0.1) / (idx + 1), now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + (resonant ? 2.3 : 1.0));
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + (resonant ? 2.4 : 1.1));
  });
}

export function playCountSound(
  soundId: CountSoundId,
  milestone = false,
  volume = 0.8
) {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const vol = Math.max(0.15, Math.min(1.2, volume)) * (milestone ? 1.35 : 1);

  const playTransient = (filterFreq: number, q: number, level: number, duration = 0.04) => {
    const src = ctx.createBufferSource();
    src.buffer = getShortNoiseBuffer(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(filterFreq, now);
    bp.Q.setValueAtTime(q, now);
    const g = ctx.createGain();
    g.gain.setValueAtTime(level * vol, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    src.connect(bp);
    bp.connect(g);
    g.connect(ctx.destination);
    src.start(now);
    src.stop(now + duration + 0.01);
  };

  const playPartials = (
    baseFreq: number,
    partials: { mult: number; amp: number; decay: number; type?: OscillatorType }[],
    delayOffset = 0
  ) => {
    const startAt = now + delayOffset;
    partials.forEach((p) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = p.type || 'sine';
      osc.frequency.setValueAtTime(baseFreq * p.mult, startAt);
      g.gain.setValueAtTime(0.0005, startAt);
      g.gain.exponentialRampToValueAtTime(p.amp * vol, startAt + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, startAt + p.decay);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(startAt);
      osc.stop(startAt + p.decay + 0.05);
    });
  };

  switch (soundId) {
    // --- Wooden / Stone / Bamboo / Pebble Bead Taps ---
    case 'hindu-rudraksha':
    case 'muslim-wood-tasbih':
    case 'christian-olive-rosary':
    case 'sikh-simran-bead':
    case 'jain-sandalwood-bead':
    case 'other-wood-bead': {
      const pitchShift =
        soundId === 'hindu-rudraksha'
          ? 340
          : soundId === 'jain-sandalwood-bead'
            ? 390
            : soundId === 'sikh-simran-bead'
              ? 315
              : 295;
      playTransient(1650, 2.4, 0.16, 0.035);
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(milestone ? pitchShift * 1.2 : pitchShift, now);
      osc.frequency.exponentialRampToValueAtTime(125, now + 0.085);
      g.gain.setValueAtTime(0.001, now);
      g.gain.exponentialRampToValueAtTime(0.18 * vol, now + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, now + (milestone ? 0.24 : 0.11));
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + (milestone ? 0.26 : 0.12));

      if (milestone) {
        // Gentle double-bead / Guru-bead tap (zero harsh bell for Muslim mode)
        const osc2 = ctx.createOscillator();
        const g2 = ctx.createGain();
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(pitchShift * 1.45, now + 0.11);
        osc2.frequency.exponentialRampToValueAtTime(190, now + 0.28);
        g2.gain.setValueAtTime(0.001, now + 0.11);
        g2.gain.exponentialRampToValueAtTime(0.15 * vol, now + 0.12);
        g2.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);
        osc2.connect(g2);
        g2.connect(ctx.destination);
        osc2.start(now + 0.11);
        osc2.stop(now + 0.36);
      }
      return;
    }

    case 'muslim-stone-misbahah':
    case 'none-zen-pebble': {
      const startFreq = soundId === 'muslim-stone-misbahah' ? 980 : 820;
      playTransient(2800, 4.5, 0.15, 0.025);
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(milestone ? startFreq * 1.25 : startFreq, now);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.055);
      g.gain.setValueAtTime(0.001, now);
      g.gain.exponentialRampToValueAtTime(0.16 * vol, now + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.085);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.1);
      if (milestone) {
        playPartials(640, [{ mult: 1, amp: 0.12, decay: 0.35 }], 0.09);
      }
      return;
    }

    case 'muslim-water-drop':
    case 'none-bamboo-drop': {
      const base = soundId === 'muslim-water-drop' ? 540 : 470;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(base, now);
      osc.frequency.exponentialRampToValueAtTime(base * 2.15, now + 0.075);
      g.gain.setValueAtTime(0.001, now);
      g.gain.exponentialRampToValueAtTime(0.18 * vol, now + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, now + (milestone ? 0.28 : 0.14));
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.3);
      if (milestone) {
        const osc2 = ctx.createOscillator();
        const g2 = ctx.createGain();
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(base * 1.35, now + 0.1);
        osc2.frequency.exponentialRampToValueAtTime(base * 2.8, now + 0.19);
        g2.gain.setValueAtTime(0.001, now + 0.1);
        g2.gain.exponentialRampToValueAtTime(0.14 * vol, now + 0.11);
        g2.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);
        osc2.connect(g2);
        g2.connect(ctx.destination);
        osc2.start(now + 0.1);
        osc2.stop(now + 0.36);
      }
      return;
    }

    case 'muslim-breath-tap':
    case 'none-lofi-click': {
      playTransient(soundId === 'none-lofi-click' ? 2400 : 850, 1.8, 0.12, 0.03);
      playPartials(
        soundId === 'muslim-breath-tap' ? 220 : 320,
        [{ mult: 1, amp: 0.13, decay: milestone ? 0.45 : 0.14 }],
        0
      );
      if (milestone) {
        playPartials(330, [{ mult: 1, amp: 0.1, decay: 0.4 }], 0.12);
      }
      return;
    }

    // --- Hollow Wood Block (Mokugyo) & Bamboo ---
    case 'buddhist-mokugyo':
    case 'buddhist-bamboo-chime': {
      const f = soundId === 'buddhist-mokugyo' ? 480 : 620;
      playTransient(f * 2.1, 3.2, 0.16, 0.035);
      playPartials(
        f,
        [
          { mult: 1, amp: 0.2, decay: milestone ? 0.45 : 0.18, type: 'sine' },
          { mult: 1.48, amp: 0.09, decay: 0.11, type: 'triangle' },
        ],
        0
      );
      if (milestone) {
        playPartials(f * 1.25, [{ mult: 1, amp: 0.16, decay: 0.45 }], 0.14);
      }
      return;
    }

    // --- Cymbal Pairs (Manjira / Tingsha) ---
    case 'hindu-manjira':
    case 'buddhist-tingsha': {
      const f = soundId === 'hindu-manjira' ? 1480 : 1240;
      playPartials(
        f,
        [
          { mult: 1, amp: 0.11, decay: milestone ? 1.8 : 0.85 },
          { mult: 1.47, amp: 0.08, decay: milestone ? 1.5 : 0.65 },
          { mult: 2.09, amp: 0.05, decay: milestone ? 1.2 : 0.5 },
        ],
        0
      );
      if (milestone) {
        playPartials(f * 1.12, [{ mult: 1, amp: 0.09, decay: 1.9 }, { mult: 1.5, amp: 0.06, decay: 1.5 }], 0.14);
      }
      return;
    }

    // --- Plucked Strings & Reeds (Harp / Tanpura / Harmonium) ---
    case 'christian-harp-pluck':
    case 'sikh-tanpura-pluck':
    case 'other-harp-drop': {
      const f = soundId === 'sikh-tanpura-pluck' ? 293.66 : 329.63;
      [f, f * 1.5, ...(milestone ? [f * 2] : [])].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const lp = ctx.createBiquadFilter();
        const g = ctx.createGain();
        osc.type = soundId === 'sikh-tanpura-pluck' ? 'sawtooth' : 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.035);
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(1600, now + idx * 0.035);
        lp.frequency.exponentialRampToValueAtTime(520, now + 0.9);
        g.gain.setValueAtTime(0.001, now + idx * 0.035);
        g.gain.exponentialRampToValueAtTime(0.11 * vol / (idx + 1), now + idx * 0.035 + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, now + (milestone ? 1.9 : 0.95));
        osc.connect(lp);
        lp.connect(g);
        g.connect(ctx.destination);
        osc.start(now + idx * 0.035);
        osc.stop(now + 2.1);
      });
      return;
    }

    case 'sikh-harmonium-note': {
      [261.63, 392.0, ...(milestone ? [523.25] : [])].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const lp = ctx.createBiquadFilter();
        const g = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, now);
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(980, now);
        g.gain.setValueAtTime(0.001, now);
        g.gain.exponentialRampToValueAtTime((0.085 * vol) / (idx + 1), now + 0.045);
        g.gain.exponentialRampToValueAtTime(0.0001, now + (milestone ? 1.2 : 0.45));
        osc.connect(lp);
        lp.connect(g);
        g.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 1.3);
      });
      return;
    }

    // --- Conch / Om Warm Hum ---
    case 'hindu-shankh':
    case 'jain-om-resonance': {
      const f = soundId === 'hindu-shankh' ? 136.1 : 172.06;
      playPartials(
        f,
        [
          { mult: 1, amp: 0.2, decay: milestone ? 1.6 : 0.7 },
          { mult: 2, amp: 0.1, decay: milestone ? 1.3 : 0.55 },
          { mult: 3, amp: 0.05, decay: milestone ? 1.0 : 0.4 },
        ],
        0
      );
      if (milestone) {
        playPartials(f * 2, [{ mult: 1.5, amp: 0.1, decay: 1.4 }], 0.12);
      }
      return;
    }

    // --- Singing Bowls, Bells, Crystal & Sanctuary Chimes ---
    case 'hindu-ghanta':
    case 'buddhist-singing-bowl':
    case 'christian-sanctuary-chime':
    case 'christian-chapel-bell':
    case 'sikh-chime-tap':
    case 'jain-crystal-chime':
    case 'jain-derasar-bell':
    case 'other-warm-chime':
    case 'none-alpha-chime':
    default: {
      const baseMap: Record<string, number> = {
        'hindu-ghanta': 587.33,
        'buddhist-singing-bowl': 432,
        'christian-sanctuary-chime': 659.25,
        'christian-chapel-bell': 392,
        'sikh-chime-tap': 528,
        'jain-crystal-chime': 783.99,
        'jain-derasar-bell': 622.25,
        'other-warm-chime': 493.88,
        'none-alpha-chime': 432,
      };
      const baseFreq = baseMap[soundId] || 432;
      const decay = milestone ? 2.1 : 0.95;
      playPartials(
        baseFreq,
        [
          { mult: 1, amp: 0.15, decay },
          { mult: 1.5, amp: 0.07, decay: decay * 0.75 },
          { mult: 2.02, amp: 0.045, decay: decay * 0.6 },
        ],
        0
      );
      if (milestone) {
        playPartials(
          baseFreq * 1.25,
          [
            { mult: 1, amp: 0.12, decay: 1.8 },
            { mult: 1.5, amp: 0.06, decay: 1.4 },
          ],
          0.16
        );
      }
    }
  }
}

function createPinkNoiseBuffer(ctx: AudioContext, seconds = 4): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = sampleRate * seconds;
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const output = buffer.getChannelData(0);
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  let b3 = 0;
  let b4 = 0;
  let b5 = 0;
  let b6 = 0;
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    b0 = 0.99886 * b0 + white * 0.0555179;
    b1 = 0.99332 * b1 + white * 0.0750759;
    b2 = 0.96900 * b2 + white * 0.1538520;
    b3 = 0.86650 * b3 + white * 0.3104856;
    b4 = 0.55000 * b4 + white * 0.5329522;
    b5 = -0.7616 * b5 - white * 0.0168980;
    output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.06;
    b6 = white * 0.115926;
  }
  return buffer;
}

function cleanupSoundscapeImmediate() {
  droneIntervals.forEach((id) => window.clearInterval(id));
  droneIntervals = [];
  const stoppers = droneStoppers;
  droneStoppers = [];
  stoppers.forEach((fn) => {
    try {
      fn();
    } catch {
      // ignore
    }
  });
  if (droneGain) {
    try {
      droneGain.disconnect();
    } catch {
      // ignore
    }
    droneGain = null;
  }
}

export function setAmbientVolume(volume: number) {
  if (!droneGain || !audioCtx) return;
  const clamped = Math.max(0.01, Math.min(1, volume)) * 0.09;
  droneGain.gain.linearRampToValueAtTime(clamped, audioCtx.currentTime + 0.25);
}

export function startAmbientSoundscape(
  synthesis: SoftToneSynthesis = 'warm-hum',
  volume = 0.55
) {
  const ctx = getAudioContext();
  if (!ctx) return;

  cleanupSoundscapeImmediate();

  const master = ctx.createGain();
  const targetGain = Math.max(0.01, Math.min(1, volume)) * 0.09;
  master.gain.setValueAtTime(0.0001, ctx.currentTime);
  master.gain.linearRampToValueAtTime(targetGain, ctx.currentTime + 1.0);
  master.connect(ctx.destination);
  droneGain = master;

  const addOsc = (
    freq: number,
    type: OscillatorType = 'sine',
    relGain = 0.35,
    lowpassHz?: number
  ) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    g.gain.setValueAtTime(relGain, ctx.currentTime);
    if (lowpassHz) {
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(lowpassHz, ctx.currentTime);
      osc.connect(filter);
      filter.connect(g);
    } else {
      osc.connect(g);
    }
    g.connect(master);
    osc.start();
    droneStoppers.push(() => {
      osc.stop();
      osc.disconnect();
      g.disconnect();
    });
    return { osc, gain: g };
  };

  const addNoiseWash = (filterType: BiquadFilterType, cutoffHz: number, q = 0.7, relGain = 0.5) => {
    const source = ctx.createBufferSource();
    source.buffer = createPinkNoiseBuffer(ctx, 4);
    source.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(cutoffHz, ctx.currentTime);
    filter.Q.setValueAtTime(q, ctx.currentTime);
    const g = ctx.createGain();
    g.gain.setValueAtTime(relGain, ctx.currentTime);

    // Slow natural breath swell LFO on noise gain
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(0.09, ctx.currentTime);
    lfoGain.gain.setValueAtTime(relGain * 0.22, ctx.currentTime);
    lfo.connect(lfoGain);
    lfoGain.connect(g.gain);

    source.connect(filter);
    filter.connect(g);
    g.connect(master);
    source.start();
    lfo.start();
    droneStoppers.push(() => {
      source.stop();
      lfo.stop();
      source.disconnect();
      lfo.disconnect();
      lfoGain.disconnect();
      filter.disconnect();
      g.disconnect();
    });
  };

  switch (synthesis) {
    case 'tanpura': {
      addOsc(136.1, 'triangle', 0.3, 420);
      addOsc(204.15, 'sine', 0.28);
      addOsc(272.2, 'sine', 0.24);
      addOsc(273.0, 'sine', 0.14); // Subtle Tanpura jawari shimmer
      break;
    }
    case 'temple-chime': {
      addOsc(174, 'sine', 0.28);
      addOsc(261, 'sine', 0.2);
      addNoiseWash('lowpass', 420, 0.8, 0.22);
      const id = window.setInterval(() => {
        if (droneGain && audioCtx) {
          const now = audioCtx.currentTime;
          const chime = audioCtx.createOscillator();
          const cg = audioCtx.createGain();
          chime.type = 'sine';
          chime.frequency.setValueAtTime(522, now);
          cg.gain.setValueAtTime(0.0001, now);
          cg.gain.exponentialRampToValueAtTime(0.22, now + 0.08);
          cg.gain.exponentialRampToValueAtTime(0.0001, now + 3.6);
          chime.connect(cg);
          cg.connect(droneGain);
          chime.start(now);
          chime.stop(now + 3.7);
        }
      }, 7000);
      droneIntervals.push(id);
      break;
    }
    case 'flute-breeze': {
      addNoiseWash('bandpass', 540, 1.1, 0.42);
      const { osc } = addOsc(293.66, 'sine', 0.2);
      addOsc(440, 'sine', 0.12);
      const vib = ctx.createOscillator();
      const vibGain = ctx.createGain();
      vib.frequency.setValueAtTime(3.2, ctx.currentTime);
      vibGain.gain.setValueAtTime(1.8, ctx.currentTime);
      vib.connect(vibGain);
      vibGain.connect(osc.frequency);
      vib.start();
      droneStoppers.push(() => {
        vib.stop();
        vib.disconnect();
        vibGain.disconnect();
      });
      break;
    }
    case 'courtyard-breeze': {
      // Gentle night air and soft courtyard fountain wash — zero musical instruments
      addNoiseWash('lowpass', 380, 0.6, 0.58);
      addNoiseWash('bandpass', 880, 1.4, 0.18);
      break;
    }
    case 'night-stillness': {
      addOsc(108, 'sine', 0.35);
      addOsc(162, 'sine', 0.18);
      addNoiseWash('lowpass', 240, 0.7, 0.15);
      break;
    }
    case 'cathedral-pad': {
      addOsc(196, 'triangle', 0.24, 520);
      addOsc(293.66, 'sine', 0.24);
      addOsc(392, 'sine', 0.16);
      addOsc(493.88, 'sine', 0.08);
      break;
    }
    case 'evening-vespers': {
      addOsc(164.81, 'sine', 0.24);
      addOsc(246.94, 'sine', 0.2);
      const id = window.setInterval(() => {
        if (droneGain && audioCtx) {
          const now = audioCtx.currentTime;
          [329.63, 493.88].forEach((freq, i) => {
            const o = audioCtx!.createOscillator();
            const f = audioCtx!.createBiquadFilter();
            const g = audioCtx!.createGain();
            o.type = 'triangle';
            o.frequency.setValueAtTime(freq, now + i * 0.22);
            f.type = 'lowpass';
            f.frequency.setValueAtTime(950, now);
            g.gain.setValueAtTime(0.0001, now + i * 0.22);
            g.gain.exponentialRampToValueAtTime(0.18, now + i * 0.22 + 0.04);
            g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.22 + 2.5);
            o.connect(f);
            f.connect(g);
            g.connect(droneGain!);
            o.start(now + i * 0.22);
            o.stop(now + i * 0.22 + 2.6);
          });
        }
      }, 6200);
      droneIntervals.push(id);
      break;
    }
    case 'singing-bowl': {
      addOsc(174, 'sine', 0.3);
      addOsc(175.1, 'sine', 0.16); // Slow meditative bowl beating
      addOsc(348, 'sine', 0.15);
      addOsc(522, 'sine', 0.07);
      break;
    }
    case 'monastery-rain': {
      addNoiseWash('lowpass', 950, 0.5, 0.55);
      addOsc(174, 'sine', 0.14);
      const id = window.setInterval(() => {
        if (droneGain && audioCtx) {
          const now = audioCtx.currentTime;
          const o = audioCtx.createOscillator();
          const g = audioCtx.createGain();
          o.type = 'sine';
          o.frequency.setValueAtTime(396, now);
          g.gain.setValueAtTime(0.0001, now);
          g.gain.exponentialRampToValueAtTime(0.2, now + 0.12);
          g.gain.exponentialRampToValueAtTime(0.0001, now + 4.0);
          o.connect(g);
          g.connect(droneGain);
          o.start(now);
          o.stop(now + 4.1);
        }
      }, 8500);
      droneIntervals.push(id);
      break;
    }
    case 'kirtan-harmonium': {
      addOsc(146.83, 'triangle', 0.24, 480);
      addOsc(220, 'triangle', 0.2, 620);
      addOsc(293.66, 'sine', 0.18);
      break;
    }
    case 'samayik-silence': {
      addOsc(216, 'sine', 0.22);
      addOsc(324, 'sine', 0.14);
      break;
    }
    case 'binaural-focus': {
      addOsc(216, 'sine', 0.26);
      addOsc(222, 'sine', 0.24); // 6 Hz calm theta/alpha beat
      addOsc(432, 'sine', 0.1);
      break;
    }
    case 'soft-rain': {
      addNoiseWash('lowpass', 1100, 0.5, 0.65);
      addNoiseWash('bandpass', 420, 0.8, 0.3);
      break;
    }
    case 'warm-hum':
    default: {
      addOsc(136.1, 'sine', 0.34);
      addOsc(204.15, 'sine', 0.24);
      addOsc(272.2, 'sine', 0.16);
      break;
    }
  }
}

export function stopAmbientSoundscape() {
  if (droneGain && audioCtx) {
    droneGain.gain.linearRampToValueAtTime(0.0001, audioCtx.currentTime + 0.25);
    setTimeout(() => {
      cleanupSoundscapeImmediate();
    }, 280);
  } else {
    cleanupSoundscapeImmediate();
  }
}
