import React, { useRef, useState } from 'react';
import {
  Lock,
  Unlock,
  Mic,
  Camera,
  PenTool,
  Trash2,
  GitCompare,
  HeartHandshake,
  Volume2,
  Shield,
} from 'lucide-react';
import {
  FIELD_LIMITS,
  type DiaryEntry,
  type DiaryMood,
  type LanguageId,
  type ReligionId,
  type UserPath,
  type VoiceName,
} from '../types/app';
import {
  compressUploadedImage,
  decryptDiaryText,
  encryptDiaryText,
  speakGuidanceText,
} from '../utils/cryptoAndAudio';

interface DiaryWorkspaceProps {
  userPath: UserPath;
  religion: ReligionId;
  language: LanguageId;
  voiceName: VoiceName;
  entries: DiaryEntry[];
  onSaveEntry: (entry: Omit<DiaryEntry, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  onDeleteEntry: (entryId: string) => Promise<void>;
  consentMic: boolean;
  consentPhotos: boolean;
  onRequestConsent: (kind: 'mic' | 'photos') => Promise<boolean>;
}

const MOODS: { value: DiaryMood; label: string }[] = [
  { value: 'peaceful', label: 'Peaceful' },
  { value: 'grateful', label: 'Grateful' },
  { value: 'reflective', label: 'Reflective' },
  { value: 'motivated', label: 'Motivated' },
  { value: 'anxious', label: 'Anxious' },
  { value: 'heavy', label: 'Heavy / Sad' },
];

const CRISIS_REGEX = /\b(kill myself|end my life|suicide|self[- ]?harm|hurt myself|want to die|no reason to live)\b/i;

export function DiaryWorkspace({
  userPath,
  religion,
  language,
  voiceName,
  entries,
  onSaveEntry,
  onDeleteEntry,
  consentMic,
  consentPhotos,
  onRequestConsent,
}: DiaryWorkspaceProps) {
  const todayKey = new Date().toISOString().slice(0, 10);
  const [dateKey, setDateKey] = useState(todayKey);
  const [mood, setMood] = useState<DiaryMood>('reflective');
  const [inputMethod, setInputMethod] = useState<'text' | 'voice' | 'handwriting' | 'stylus'>('text');
  const [content, setContent] = useState('');
  const [goodActions, setGoodActions] = useState('');
  const [improvements, setImprovements] = useState('');
  const [encryptEnabled, setEncryptEnabled] = useState(false);
  const [passphrase, setPassphrase] = useState('');
  const [isLocked, setIsLocked] = useState(false);
  const [unlockPass, setUnlockPass] = useState('');
  const [decryptedMap, setDecryptedMap] = useState<Record<string, string>>({});

  const [reflecting, setReflecting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [reflectionOutput, setReflectionOutput] = useState('');
  const [crisisAlert, setCrisisAlert] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isRecording, setIsRecording] = useState(false);

  // Two-date comparison
  const [compareDateA, setCompareDateA] = useState(entries[1]?.dateKey || '');
  const [compareDateB, setCompareDateB] = useState(entries[0]?.dateKey || '');
  const [compareSummary, setCompareSummary] = useState('');
  const [comparing, setComparing] = useState(false);

  // Stylus canvas
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);

  const handleStylusPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    drawingRef.current = true;
    const rect = canvas.getBoundingClientRect();
    ctx.beginPath();
    ctx.moveTo(
      ((e.clientX - rect.left) / rect.width) * canvas.width,
      ((e.clientY - rect.top) / rect.height) * canvas.height
    );
  };

  const handleStylusPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#0f766e';
    ctx.lineTo(
      ((e.clientX - rect.left) / rect.width) * canvas.width,
      ((e.clientY - rect.top) / rect.height) * canvas.height
    );
    ctx.stroke();
  };

  const handleStylusPointerUp = () => {
    drawingRef.current = false;
  };

  const clearStylus = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  };

  const transcribeStylusOrPhoto = async (base64: string, mimeType: string) => {
    setReflecting(true);
    setErrorMsg('');
    try {
      const resp = await fetch('/api/ai/diary-reflect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'single',
          path: userPath,
          religion,
          language,
          mood,
          entryText: content,
          goodActions,
          improvements,
          imageBase64: base64,
          imageMimeType: mimeType,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Could not read handwritten image.');
      if (data.extractedText) {
        setContent((prev) => (prev ? `${prev}\n${data.extractedText}` : data.extractedText));
      }
      if (data.reflection) {
        setReflectionOutput(`${data.reflection}\n\n${data.encouragement || ''}`.trim());
      }
      if (data.crisisDetected) {
        setCrisisAlert(data.crisisHelpMessage);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Handwriting recognition failed.');
    } finally {
      setReflecting(false);
    }
  };

  const handleHandwritingUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!consentPhotos) {
      const ok = await onRequestConsent('photos');
      if (!ok) return;
    }
    setInputMethod('handwriting');
    const compressed = await compressUploadedImage(file, 1024, 0.85);
    await transcribeStylusOrPhoto(compressed.base64, compressed.mimeType);
  };

  const handleReadStylusCanvas = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
    const base64 = dataUrl.split(',')[1] || '';
    if (base64) {
      await transcribeStylusOrPhoto(base64, 'image/jpeg');
    }
  };

  const handleVoiceDiary = async () => {
    if (!consentMic) {
      const ok = await onRequestConsent('mic');
      if (!ok) return;
    }
    setInputMethod('voice');

    const SpeechRecognitionCtor =
      (window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition;

    if (typeof SpeechRecognitionCtor === 'function') {
      const rec = new (SpeechRecognitionCtor as new () => {
        lang: string;
        onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
      })();
      const langMap: Record<LanguageId, string> = {
        en: 'en-US',
        te: 'te-IN',
        hi: 'hi-IN',
        ta: 'ta-IN',
        ur: 'ur-PK',
      };
      rec.lang = langMap[language] || 'en-US';
      rec.onresult = (event) => {
        const text = event.results[0]?.[0]?.transcript || '';
        if (text) {
          setContent((prev) => (prev ? `${prev} ${text}` : text));
        }
        setIsRecording(false);
      };
      rec.onerror = () => setIsRecording(false);
      rec.onend = () => setIsRecording(false);
      setIsRecording(true);
      rec.start();
    } else {
      setErrorMsg('Browser speech dictation is unavailable; please type or upload handwriting.');
    }
  };

  const handleReflectAndSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) {
      setErrorMsg('Please write or dictate a short reflection first.');
      return;
    }
    if (encryptEnabled && passphrase.trim().length < 4) {
      setErrorMsg('Please enter an encryption passphrase (at least 4 characters).');
      return;
    }
    setErrorMsg('');

    if (CRISIS_REGEX.test(content) || CRISIS_REGEX.test(improvements)) {
      setCrisisAlert(
        'You matter and you do not have to carry heavy pain alone. Please reach out to someone you trust or call Tele-MANAS (India): 14416 / 1800-891-4416, Kiran: 1800-599-0019, or 988 (US/Canada) / your local emergency number right away.'
      );
    }

    setSaving(true);
    let aiReflection = reflectionOutput;

    try {
      if (!aiReflection) {
        const resp = await fetch('/api/ai/diary-reflect', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            mode: 'single',
            path: userPath,
            religion,
            language,
            mood,
            entryText: content.slice(0, FIELD_LIMITS.DIARY_CONTENT),
            goodActions: goodActions.slice(0, FIELD_LIMITS.DIARY_ACTIONS),
            improvements: improvements.slice(0, FIELD_LIMITS.DIARY_ACTIONS),
          }),
        });
        if (resp.ok) {
          const data = await resp.json();
          aiReflection = [data.reflection, data.encouragement].filter(Boolean).join('\n\n');
          setReflectionOutput(aiReflection);
          if (data.crisisDetected && data.crisisHelpMessage) {
            setCrisisAlert(data.crisisHelpMessage);
          }
        }
      }

      const finalContent = encryptEnabled
        ? await encryptDiaryText(content.slice(0, FIELD_LIMITS.DIARY_CONTENT), passphrase)
        : content.slice(0, FIELD_LIMITS.DIARY_CONTENT);

      await onSaveEntry({
        dateKey,
        mood,
        content: finalContent.slice(0, FIELD_LIMITS.DIARY_CONTENT),
        goodActions: goodActions.slice(0, FIELD_LIMITS.DIARY_ACTIONS),
        improvements: improvements.slice(0, FIELD_LIMITS.DIARY_ACTIONS),
        isEncrypted: encryptEnabled,
        inputMethod,
        aiReflection: aiReflection.slice(0, FIELD_LIMITS.DIARY_REFLECTION),
      });

      setContent('');
      setGoodActions('');
      setImprovements('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save diary entry.');
    } finally {
      setSaving(false);
    }
  };

  const handleCompareDates = async () => {
    const entryA = entries.find((x) => x.dateKey === compareDateA);
    const entryB = entries.find((x) => x.dateKey === compareDateB);
    if (!entryA || !entryB) {
      setErrorMsg('Select two saved diary dates to compare.');
      return;
    }
    setComparing(true);
    setErrorMsg('');
    try {
      const textA = entryA.isEncrypted ? decryptedMap[entryA.id] || '[Encrypted Entry]' : entryA.content;
      const textB = entryB.isEncrypted ? decryptedMap[entryB.id] || '[Encrypted Entry]' : entryB.content;

      const resp = await fetch('/api/ai/diary-reflect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'compare',
          path: userPath,
          religion,
          language,
          compareA: { ...entryA, content: textA },
          compareB: { ...entryB, content: textB },
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Comparison failed.');
      setCompareSummary([data.reflection, data.encouragement].filter(Boolean).join('\n\n'));
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Comparison failed.');
    } finally {
      setComparing(false);
    }
  };

  const handleUnlockEntry = async (entry: DiaryEntry) => {
    const pass = window.prompt('Enter your encryption passphrase to unlock this entry:');
    if (!pass) return;
    try {
      const plain = await decryptDiaryText(entry.content, pass);
      setDecryptedMap((prev) => ({ ...prev, [entry.id]: plain }));
    } catch {
      setErrorMsg('Incorrect passphrase for this encrypted entry.');
    }
  };

  if (isLocked) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-xl p-8 max-w-md mx-auto text-center space-y-4">
        <Lock className="w-8 h-8 mx-auto text-teal-700 dark:text-teal-300" />
        <h2 className="text-xl font-semibold text-stone-900 dark:text-slate-100">
          Diary Locked
        </h2>
        <p className="text-sm text-stone-600 dark:text-slate-400">
          Enter your diary lock code (or leave blank if no lock code was set) to resume.
        </p>
        <input
          type="password"
          value={unlockPass}
          onChange={(e) => setUnlockPass(e.target.value)}
          placeholder="Lock code"
          className="w-full px-3 py-2 text-sm rounded-lg border border-stone-200 dark:border-slate-700 bg-stone-50 dark:bg-slate-800 text-stone-900 dark:text-slate-100"
        />
        <button
          type="button"
          onClick={() => {
            if (!passphrase || unlockPass === passphrase) {
              setIsLocked(false);
              setUnlockPass('');
            } else {
              setErrorMsg('Incorrect lock code.');
            }
          }}
          className="w-full px-4 py-2 text-sm font-medium rounded-lg bg-teal-700 text-white hover:bg-teal-800"
        >
          Unlock Diary
        </button>
        {errorMsg && <p className="text-xs text-red-600">{errorMsg}</p>}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {crisisAlert && (
        <div className="p-5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-800 flex items-start gap-3">
          <HeartHandshake className="w-5 h-5 text-rose-700 dark:text-rose-300 shrink-0 mt-0.5" />
          <div className="space-y-1 text-sm text-rose-900 dark:text-rose-100">
            <p className="font-semibold">Support &amp; Immediate Care Resources</p>
            <p>{crisisAlert}</p>
          </div>
        </div>
      )}

      {/* Compose Diary Entry */}
      <section className="widget-3d bg-gradient-to-br from-white via-rose-50/55 to-amber-50/45 dark:from-slate-900 dark:via-slate-900 dark:to-rose-950/25 border border-rose-200/80 dark:border-slate-700 rounded-2xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold text-stone-900 dark:text-slate-100">
              Private Daily Diary
            </h1>
            <p className="text-xs text-stone-600 dark:text-slate-400">
              Private by default · Gentle, non-shaming reflection · Optional AES-GCM encryption
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsLocked(true)}
              className="btn-3d inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl border border-rose-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-rose-800 dark:text-slate-200 whitespace-nowrap"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Lock Screen</span>
            </button>
          </div>
        </div>

        {/* Input Mode Selector */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setInputMethod('text')}
            className={`btn-3d px-3.5 py-1.5 text-xs font-semibold rounded-xl border transition-all ${
              inputMethod === 'text'
                ? 'bg-gradient-to-r from-rose-600 to-pink-600 text-white border-rose-600'
                : 'bg-white dark:bg-slate-800 text-stone-700 dark:text-slate-300 border-rose-200 dark:border-slate-700'
            }`}
          >
            Type
          </button>
          <button
            type="button"
            onClick={handleVoiceDiary}
            className={`btn-3d inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-xl border transition-all ${
              isRecording
                ? 'bg-gradient-to-r from-red-600 to-rose-600 text-white border-red-600'
                : 'bg-white dark:bg-slate-800 text-stone-700 dark:text-slate-300 border-rose-200 dark:border-slate-700'
            }`}
          >
            <Mic className="w-3.5 h-3.5" />
            <span>{isRecording ? 'Listening...' : 'Voice Dictate'}</span>
          </button>
          <button
            type="button"
            onClick={() => setInputMethod('stylus')}
            className={`btn-3d inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-xl border transition-all ${
              inputMethod === 'stylus'
                ? 'bg-gradient-to-r from-rose-600 to-pink-600 text-white border-rose-600'
                : 'bg-white dark:bg-slate-800 text-stone-700 dark:text-slate-300 border-rose-200 dark:border-slate-700'
            }`}
          >
            <PenTool className="w-3.5 h-3.5" />
            <span>Stylus Pad</span>
          </button>
          <label className="btn-3d inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-xl border bg-white dark:bg-slate-800 text-stone-700 dark:text-slate-300 border-rose-200 dark:border-slate-700 cursor-pointer">
            <Camera className="w-3.5 h-3.5" />
            <span>Upload Handwriting Photo</span>
            <input type="file" accept="image/*" onChange={handleHandwritingUpload} className="hidden" />
          </label>
        </div>

        {inputMethod === 'stylus' && (
          <div className="space-y-2 p-3 rounded-lg border border-stone-200 dark:border-slate-700 bg-stone-50 dark:bg-slate-800/50">
            <p className="text-xs text-stone-600 dark:text-slate-400">
              Write with mouse, touch, or stylus below, then extract text into your entry.
            </p>
            <canvas
              ref={canvasRef}
              width={640}
              height={180}
              onPointerDown={handleStylusPointerDown}
              onPointerMove={handleStylusPointerMove}
              onPointerUp={handleStylusPointerUp}
              onPointerLeave={handleStylusPointerUp}
              className="w-full h-44 bg-white rounded-lg border border-stone-200 touch-none cursor-crosshair"
            />
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleReadStylusCanvas}
                disabled={reflecting}
                className="px-3 py-1.5 text-xs font-medium rounded-lg bg-teal-700 text-white hover:bg-teal-800 disabled:opacity-50"
              >
                {reflecting ? 'Reading Handwriting...' : 'Convert Handwriting to Text'}
              </button>
              <button
                type="button"
                onClick={clearStylus}
                className="px-3 py-1.5 text-xs font-medium rounded-lg border border-stone-200 dark:border-slate-700 text-stone-700 dark:text-slate-300"
              >
                Clear Pad
              </button>
            </div>
          </div>
        )}

        <form onSubmit={handleReflectAndSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-stone-700 dark:text-slate-300 mb-1">
                Entry Date
              </label>
              <input
                type="date"
                value={dateKey}
                onChange={(e) => setDateKey(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-stone-200 dark:border-slate-700 bg-stone-50 dark:bg-slate-800 text-stone-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-700 dark:text-slate-300 mb-1">
                Mood Today
              </label>
              <select
                value={mood}
                onChange={(e) => setMood(e.target.value as DiaryMood)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-stone-200 dark:border-slate-700 bg-stone-50 dark:bg-slate-800 text-stone-900 dark:text-slate-100"
              >
                {MOODS.map((m) => (
                  <option key={m.value} value={m.value}>
                    {m.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-stone-700 dark:text-slate-300 mb-1">
              Your Thoughts &amp; Experiences
            </label>
            <textarea
              rows={4}
              maxLength={FIELD_LIMITS.DIARY_CONTENT}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write freely without fear of judgment. What happened today, and how did it feel?"
              className="w-full px-3 py-2.5 text-sm rounded-lg border border-stone-200 dark:border-slate-700 bg-stone-50 dark:bg-slate-800 text-stone-900 dark:text-slate-100"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-stone-700 dark:text-slate-300 mb-1">
                Good Actions Today
              </label>
              <input
                type="text"
                maxLength={FIELD_LIMITS.DIARY_ACTIONS}
                value={goodActions}
                onChange={(e) => setGoodActions(e.target.value)}
                placeholder="Helped a colleague, listened patiently, practiced breathwork..."
                className="w-full px-3 py-2 text-sm rounded-lg border border-stone-200 dark:border-slate-700 bg-stone-50 dark:bg-slate-800 text-stone-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-700 dark:text-slate-300 mb-1">
                Gentle Area to Nurture Tomorrow
              </label>
              <input
                type="text"
                maxLength={FIELD_LIMITS.DIARY_ACTIONS}
                value={improvements}
                onChange={(e) => setImprovements(e.target.value)}
                placeholder="Sleep 20 mins earlier, pause before replying when tired..."
                className="w-full px-3 py-2 text-sm rounded-lg border border-stone-200 dark:border-slate-700 bg-stone-50 dark:bg-slate-800 text-stone-900 dark:text-slate-100"
              />
            </div>
          </div>

          {/* Encryption Option */}
          <div className="p-3.5 rounded-lg bg-stone-50 dark:bg-slate-800/60 border border-stone-200 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <label className="flex items-center gap-2 text-xs text-stone-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={encryptEnabled}
                onChange={(e) => setEncryptEnabled(e.target.checked)}
                className="rounded border-stone-300 text-teal-700 focus:ring-teal-600"
              />
              <Shield className="w-4 h-4 text-teal-700 dark:text-teal-300" />
              <span>Encrypt entry locally with AES-256 before cloud save</span>
            </label>
            {encryptEnabled && (
              <input
                type="password"
                value={passphrase}
                onChange={(e) => setPassphrase(e.target.value)}
                placeholder="Passphrase (min 4 chars)"
                className="px-3 py-1.5 text-xs rounded-lg border border-stone-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-stone-900 dark:text-slate-100"
              />
            )}
          </div>

          {errorMsg && <p className="text-xs text-red-600 dark:text-red-400">{errorMsg}</p>}

          <div className="flex items-center justify-end gap-3">
            <button
              type="submit"
              disabled={saving}
              className="btn-3d px-5 py-2.5 text-sm font-semibold rounded-xl bg-gradient-to-r from-rose-600 via-pink-600 to-amber-500 text-white disabled:opacity-50"
            >
              {saving ? 'Reflecting & Saving...' : 'Reflect Gently & Save'}
            </button>
          </div>
        </form>

        {reflectionOutput && (
          <div className="widget-3d-tile p-4 rounded-xl bg-gradient-to-br from-teal-50 to-emerald-50/70 dark:from-teal-950/30 dark:to-slate-900 border border-teal-200 dark:border-teal-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-teal-900 dark:text-teal-200">
                Compassionate Reflection
              </span>
              <button
                type="button"
                onClick={() => speakGuidanceText(reflectionOutput, language, voiceName)}
                className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 dark:text-teal-300 hover:underline"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>Listen</span>
              </button>
            </div>
            <p className="text-sm text-stone-800 dark:text-slate-200 whitespace-pre-line">
              {reflectionOutput}
            </p>
          </div>
        )}
      </section>

      {/* Compare Two Dates */}
      <section className="widget-3d bg-gradient-to-br from-white via-amber-50/45 to-teal-50/45 dark:from-slate-900 dark:to-slate-900 border border-amber-200/80 dark:border-slate-700 rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <GitCompare className="w-5 h-5 text-amber-600 dark:text-amber-400" />
          <h2 className="text-lg font-semibold text-stone-900 dark:text-slate-100">
            Compare Two Diary Dates
          </h2>
        </div>
        <p className="text-xs text-stone-600 dark:text-slate-400">
          Review shifts in mood, good actions, and personal growth across two saved dates.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
          <div>
            <label className="block text-xs text-stone-600 dark:text-slate-400 mb-1">Earlier Date</label>
            <select
              value={compareDateA}
              onChange={(e) => setCompareDateA(e.target.value)}
              className="widget-3d-tile w-full px-3 py-2 text-sm font-mono rounded-xl border border-amber-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-stone-900 dark:text-slate-100"
            >
              <option value="">Select date...</option>
              {entries.map((entry) => (
                <option key={entry.id} value={entry.dateKey}>
                  {entry.dateKey} ({entry.mood})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs text-stone-600 dark:text-slate-400 mb-1">Later Date</label>
            <select
              value={compareDateB}
              onChange={(e) => setCompareDateB(e.target.value)}
              className="widget-3d-tile w-full px-3 py-2 text-sm font-mono rounded-xl border border-amber-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-stone-900 dark:text-slate-100"
            >
              <option value="">Select date...</option>
              {entries.map((entry) => (
                <option key={entry.id} value={entry.dateKey}>
                  {entry.dateKey} ({entry.mood})
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={handleCompareDates}
            disabled={comparing || entries.length < 2}
            className="btn-3d px-4 py-2 text-sm font-semibold rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white disabled:opacity-50"
          >
            {comparing ? 'Comparing...' : 'Compare Progress'}
          </button>
        </div>

        {compareSummary && (
          <div className="widget-3d-tile p-4 rounded-xl bg-stone-50 dark:bg-slate-800/70 border border-stone-200 dark:border-slate-700 text-sm text-stone-800 dark:text-slate-200 whitespace-pre-line">
            {compareSummary}
          </div>
        )}
      </section>

      {/* Saved Entries List */}
      <section className="widget-3d bg-gradient-to-br from-white via-rose-50/30 to-indigo-50/30 dark:from-slate-900 dark:to-slate-900 border border-rose-200/70 dark:border-slate-700 rounded-2xl p-6 space-y-4">
        <h2 className="text-lg font-semibold text-stone-900 dark:text-slate-100">
          Saved Entries ({entries.length})
        </h2>
        {entries.length === 0 ? (
          <p className="text-sm text-stone-500 dark:text-slate-400">
            No diary entries yet. Write your first private reflection above.
          </p>
        ) : (
          <div className="divide-y divide-stone-200 dark:divide-slate-800">
            {entries.map((entry) => {
              const displayContent = entry.isEncrypted
                ? decryptedMap[entry.id] || 'Encrypted entry — click Unlock to decrypt locally.'
                : entry.content;
              return (
                <article key={entry.id} className="py-4 first:pt-0 last:pb-0 space-y-2">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-2 text-xs text-stone-500 dark:text-slate-400">
                      <span className="font-mono font-semibold text-stone-800 dark:text-slate-200 tabular-nums">
                        {entry.dateKey}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="capitalize">{entry.mood}</span>
                      <span aria-hidden="true">·</span>
                      <span>Via {entry.inputMethod}</span>
                      {entry.isEncrypted && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>Encrypted</span>
                        </>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      {entry.isEncrypted && !decryptedMap[entry.id] && (
                        <button
                          type="button"
                          onClick={() => handleUnlockEntry(entry)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 dark:text-teal-300 hover:underline"
                        >
                          <Unlock className="w-3.5 h-3.5" />
                          <span>Unlock</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onDeleteEntry(entry.id)}
                        title="Delete entry"
                        className="p-1.5 text-stone-400 hover:text-red-600 dark:hover:text-red-400"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <p className="text-sm text-stone-800 dark:text-slate-200 whitespace-pre-line">
                    {displayContent}
                  </p>
                  {(entry.goodActions || entry.improvements) && (
                    <div className="text-xs text-stone-600 dark:text-slate-400 space-y-0.5">
                      {entry.goodActions && <p>Good actions: {entry.goodActions}</p>}
                      {entry.improvements && <p>To nurture: {entry.improvements}</p>}
                    </div>
                  )}
                  {entry.aiReflection && (
                    <p className="text-xs text-teal-800 dark:text-teal-300 pt-1">
                      Reflection: {entry.aiReflection}
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
