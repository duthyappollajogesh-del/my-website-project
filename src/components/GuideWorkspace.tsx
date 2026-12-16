import React, { useEffect, useRef, useState } from 'react';
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Plus,
  Send,
  Upload,
  Trash2,
  Flag,
  BookOpen,
  AlertTriangle,
  Maximize2,
} from 'lucide-react';
import {
  FIELD_LIMITS,
  type GuideOption,
  type LanguageId,
  type NavSection,
  type ReligionId,
  type UserPath,
  type VoiceName,
} from '../types/app';
import { GuideVisual } from './GuideVisual';
import { FullscreenGuideStage } from './FullscreenGuideStage';
import {
  compressUploadedImage,
  speakGuidanceText,
  stopAllVoicePlayback,
} from '../utils/cryptoAndAudio';

export interface GuideMessage {
  id: string;
  role: 'user' | 'guide';
  text: string;
  quotedVerse?: {
    found: boolean;
    source: string;
    reference: string;
    text: string;
    simpleMeaning: string;
  };
  practicalSteps?: string[];
  safetyNote?: string;
  voiceSummary?: string;
  guideName?: string;
}

interface GuideWorkspaceProps {
  userPath: UserPath;
  religion: ReligionId;
  language: LanguageId;
  guides: GuideOption[];
  selectedGuide: GuideOption;
  onSelectGuide: (guideId: string) => void;
  onCreateCustomGuide: (guide: {
    name: string;
    tradition: string;
    description: string;
    voiceName: VoiceName;
    imageDataUrl: string;
  }) => Promise<void>;
  onDeleteCustomGuide: (guideId: string) => Promise<void>;
  consentMic: boolean;
  consentPhotos: boolean;
  onRequestConsent: (kind: 'mic' | 'photos') => Promise<boolean>;
  onVoiceCommandNavigate: (section: NavSection) => void;
  onToggleThemeVoice: (theme: 'light' | 'dark') => void;
  onReportIssue: (reason: string) => Promise<void>;
  pendingExternalQuery: string;
  onClearPendingExternalQuery: () => void;
}

const VOICE_OPTIONS: VoiceName[] = ['Kore', 'Puck', 'Charon', 'Fenrir', 'Zephyr'];

export function GuideWorkspace({
  userPath,
  religion,
  language,
  guides,
  selectedGuide,
  onSelectGuide,
  onCreateCustomGuide,
  onDeleteCustomGuide,
  consentMic,
  consentPhotos,
  onRequestConsent,
  onVoiceCommandNavigate,
  onToggleThemeVoice,
  onReportIssue,
  pendingExternalQuery,
  onClearPendingExternalQuery,
}: GuideWorkspaceProps) {
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState<GuideMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [voiceFeedback, setVoiceFeedback] = useState('');
  const [fullscreenOpen, setFullscreenOpen] = useState(false);
  const [latestAskedQuery, setLatestAskedQuery] = useState('');
  const [focusedGuideMsgId, setFocusedGuideMsgId] = useState<string | null>(null);

  // Custom Guide Creator modal state
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customTradition, setCustomTradition] = useState(
    userPath === 'atheist' ? 'Atheist / Personal' : 'Regional Tradition'
  );
  const [customDesc, setCustomDesc] = useState('');
  const [customVoice, setCustomVoice] = useState<VoiceName>('Kore');
  const [customPhotoUrl, setCustomPhotoUrl] = useState('');
  const [savingCustom, setSavingCustom] = useState(false);

  // Report modal state
  const [reportTargetMsg, setReportTargetMsg] = useState<string | null>(null);
  const [reportText, setReportText] = useState('');

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const speechRecRef = useRef<{ stop: () => void } | null>(null);

  useEffect(() => {
    return () => {
      stopAllVoicePlayback();
    };
  }, []);

  useEffect(() => {
    if (pendingExternalQuery.trim()) {
      const q = pendingExternalQuery.trim();
      onClearPendingExternalQuery();
      handleAsk(q);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingExternalQuery]);

  const handleSpeak = async (text: string) => {
    if (!text) return;
    await speakGuidanceText(
      text,
      language,
      selectedGuide.voiceName,
      () => setIsSpeaking(true),
      () => setIsSpeaking(false)
    );
  };

  const checkVoiceCommand = (spokenText: string): boolean => {
    const lower = spokenText.toLowerCase().trim();
    if (lower.includes('open diary') || lower.includes('go to diary')) {
      onVoiceCommandNavigate('diary');
      return true;
    }
    if (lower.includes('start chanting') || lower.includes('open chanting') || lower.includes('focus counter')) {
      onVoiceCommandNavigate('chanting');
      return true;
    }
    if (
      userPath !== 'atheist' &&
      (lower.includes('compare religion') || lower.includes('compare tradition'))
    ) {
      onVoiceCommandNavigate('compare');
      return true;
    }
    if (
      userPath !== 'atheist' &&
      (lower.includes('god song') || lower.includes('open songs'))
    ) {
      onVoiceCommandNavigate('songs');
      return true;
    }
    if (
      userPath !== 'atheist' &&
      lower.includes('wallpaper')
    ) {
      onVoiceCommandNavigate('wallpapers');
      return true;
    }
    if (lower.includes('open yoga') || lower.includes('open wellness') || lower.includes('meditation')) {
      onVoiceCommandNavigate('wellness');
      return true;
    }
    if (
      lower.includes('nearby temple') ||
      lower.includes('sacred place') ||
      lower.includes('fitness') ||
      lower.includes('gym') ||
      lower.includes('psychiatric') ||
      lower.includes('mental health')
    ) {
      onVoiceCommandNavigate('places');
      return true;
    }
    if (lower.includes('dark mode')) {
      onToggleThemeVoice('dark');
      return true;
    }
    if (lower.includes('light mode')) {
      onToggleThemeVoice('light');
      return true;
    }
    return false;
  };

  const handleAsk = async (overrideQuery?: string) => {
    const q = (overrideQuery ?? question).trim();
    if (!q || loading) return;
    setErrorMsg('');
    setQuestion('');
    setLatestAskedQuery(q);
    setFocusedGuideMsgId(null);
    setFullscreenOpen(true);

    const userMsg: GuideMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: q,
    };
    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);

    try {
      const resp = await fetch('/api/ai/guide', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: q,
          path: userPath,
          religion,
          language,
          guideName: selectedGuide.name,
          guideTradition: selectedGuide.traditionLabel,
          customDescription: selectedGuide.description,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || 'Could not reach the guidance service.');
      }

      const guideMsg: GuideMessage = {
        id: `g-${Date.now()}`,
        role: 'guide',
        text: data.answer || '',
        quotedVerse: data.quotedVerse,
        practicalSteps: Array.isArray(data.practicalSteps) ? data.practicalSteps : [],
        safetyNote: data.safetyNote || '',
        voiceSummary: data.voiceSummary || data.answer || '',
        guideName: selectedGuide.name,
      };
      setMessages((prev) => [...prev, guideMsg]);
      setFocusedGuideMsgId(guideMsg.id);

      if (autoSpeak) {
        const speakPayload = [
          data.voiceSummary || data.answer,
          data.quotedVerse?.found
            ? `${data.quotedVerse.source}, ${data.quotedVerse.reference}: ${data.quotedVerse.simpleMeaning}`
            : '',
        ]
          .filter(Boolean)
          .join('. ');
        handleSpeak(speakPayload);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Guidance request failed.');
    } finally {
      setLoading(false);
    }
  };

  const toggleVoiceInput = async () => {
    if (isRecording) {
      setIsRecording(false);
      speechRecRef.current?.stop();
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      return;
    }

    if (!consentMic) {
      const granted = await onRequestConsent('mic');
      if (!granted) return;
    }

    setVoiceFeedback('Listening...');
    setErrorMsg('');

    const SpeechRecognitionCtor =
      (window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition;

    if (typeof SpeechRecognitionCtor === 'function') {
      try {
        const rec = new (SpeechRecognitionCtor as new () => {
          lang: string;
          interimResults: boolean;
          onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
          onerror: () => void;
          onend: () => void;
          start: () => void;
          stop: () => void;
        })();
        const langMap: Record<LanguageId, string> = {
          en: 'en-US',
          te: 'te-IN',
          hi: 'hi-IN',
          ta: 'ta-IN',
          ur: 'ur-PK',
        };
        rec.lang = langMap[language] || 'en-US';
        rec.interimResults = false;
        rec.onresult = (event) => {
          const transcript = event.results[0]?.[0]?.transcript || '';
          setVoiceFeedback('');
          setIsRecording(false);
          if (transcript) {
            if (checkVoiceCommand(transcript)) {
              setVoiceFeedback(`Voice command executed: "${transcript}"`);
            } else {
              handleAsk(transcript);
            }
          }
        };
        rec.onerror = () => {
          setIsRecording(false);
          setVoiceFeedback('');
        };
        rec.onend = () => {
          setIsRecording(false);
        };
        speechRecRef.current = rec;
        setIsRecording(true);
        rec.start();
        return;
      } catch {
        // Fallback to MediaRecorder + Gemini transcription
      }
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      audioChunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(audioChunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = async () => {
          const dataUrl = String(reader.result || '');
          const base64 = dataUrl.split(',')[1] || '';
          if (!base64) return;
          setVoiceFeedback('Transcribing voice...');
          try {
            const resp = await fetch('/api/ai/transcribe', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                audioBase64: base64,
                mimeType: blob.type || 'audio/webm',
                language,
              }),
            });
            const data = await resp.json();
            setVoiceFeedback('');
            if (resp.ok && data.text) {
              if (checkVoiceCommand(data.text)) {
                setVoiceFeedback(`Voice command executed: "${data.text}"`);
              } else {
                handleAsk(data.text);
              }
            }
          } catch {
            setVoiceFeedback('');
            setErrorMsg('Could not transcribe audio.');
          }
        };
        reader.readAsDataURL(blob);
      };
      mediaRecorderRef.current = recorder;
      setIsRecording(true);
      recorder.start();
    } catch {
      setIsRecording(false);
      setVoiceFeedback('');
      setErrorMsg('Microphone access was blocked or unavailable.');
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!consentPhotos) {
      const granted = await onRequestConsent('photos');
      if (!granted) return;
    }
    try {
      const compressed = await compressUploadedImage(file, 240, 0.8);
      setCustomPhotoUrl(compressed.dataUrl);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to process image.');
    }
  };

  const handleSaveCustom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customName.trim()) return;
    setSavingCustom(true);
    try {
      await onCreateCustomGuide({
        name: customName.trim().slice(0, FIELD_LIMITS.GUIDE_NAME),
        tradition: customTradition.trim().slice(0, FIELD_LIMITS.GUIDE_TRADITION) || 'Regional',
        description: customDesc.trim().slice(0, FIELD_LIMITS.GUIDE_DESC),
        voiceName: customVoice,
        imageDataUrl: religion === 'muslim' ? '' : customPhotoUrl,
      });
      setCustomName('');
      setCustomDesc('');
      setCustomPhotoUrl('');
      setShowCustomModal(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save custom guide.');
    } finally {
      setSavingCustom(false);
    }
  };

  const starterPrompts =
    userPath === 'atheist'
      ? [
          'How do I calm overthinking before an important exam or interview?',
          'Evidence-based steps to manage anger during family disagreements',
          'How do exercise and psychiatric care support daily mental health?',
        ]
      : [
          'How do I stay calm when work or study feels overwhelming?',
          'Explain the meaning and benefits of Gayatri & Maha Mrityunjaya mantras',
          'How can I balance career goals, family harmony, and daily peace?',
        ];

  return (
    <div className="space-y-6">
      {/* Active Guide Header */}
      <section className="widget-3d bg-gradient-to-br from-white via-amber-50/75 to-rose-50/70 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950/40 border border-amber-300/75 dark:border-slate-700 rounded-2xl p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <GuideVisual guide={selectedGuide} size="lg" isSpeaking={isSpeaking} />
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 text-xs text-amber-800/90 dark:text-amber-300/90 font-semibold">
                <span>{selectedGuide.traditionLabel}</span>
                <span aria-hidden="true">·</span>
                <span>{selectedGuide.regionTag}</span>
                <span aria-hidden="true">·</span>
                <span>Voice: {selectedGuide.voiceName}</span>
              </div>
              <h1 className="text-2xl font-semibold text-stone-900 dark:text-slate-100">
                {selectedGuide.name}
              </h1>
              <p className="text-sm text-stone-700 dark:text-slate-300 max-w-2xl">
                {selectedGuide.description}
              </p>
              <p className="text-xs font-semibold text-teal-700 dark:text-teal-300 pt-1">
                {userPath === 'atheist'
                  ? 'AI reflection guide grounded in science & psychology. Not therapy or medical diagnosis.'
                  : 'AI guide inspired by this tradition. It is not God.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => {
                if (isSpeaking) stopAllVoicePlayback();
                setAutoSpeak((v) => !v);
              }}
              className={`btn-3d inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl border transition-all whitespace-nowrap shrink-0 ${
                autoSpeak
                  ? 'bg-gradient-to-r from-teal-600 via-emerald-600 to-cyan-600 text-white border-teal-600'
                  : 'bg-white dark:bg-slate-800 text-stone-700 dark:text-slate-200 border-stone-200 dark:border-slate-700'
              }`}
            >
              {autoSpeak ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              <span>{autoSpeak ? 'Auto-Voice Answers: On' : 'Auto-Voice Answers: Off'}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowCustomModal(true)}
              className="btn-3d inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl border border-amber-400 dark:border-amber-600 bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 text-white transition-all whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>
                {userPath === 'atheist'
                  ? 'Create Custom Guide'
                  : 'Add Regional Deity / Custom Guide'}
              </span>
            </button>
          </div>
        </div>

        {/* Regional & Tradition Guide Selector */}
        <div className="mt-6 pt-5 border-t border-amber-200/70 dark:border-slate-800">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-stone-800 dark:text-slate-200">
              {userPath === 'atheist'
                ? 'Choose Your Reflection Guide'
                : 'Select Regional Deity or Tradition Guide'}
            </h2>
            <span className="text-xs font-semibold text-amber-700 dark:text-amber-300">
              {guides.length} available
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {guides.map((g) => {
              const active = g.id === selectedGuide.id;
              return (
                <div
                  key={g.id}
                  className={`widget-3d-tile flex items-center justify-between gap-2 p-2.5 rounded-xl border ${
                    active
                      ? 'bg-gradient-to-br from-teal-100/80 via-emerald-50 to-amber-100/80 dark:from-teal-950/60 dark:to-indigo-950/50 border-teal-600 dark:border-teal-400'
                      : 'bg-gradient-to-br from-white to-amber-50/50 dark:from-slate-800/80 dark:to-slate-800/50 border-amber-200/80 dark:border-slate-700'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectGuide(g.id)}
                    className="flex items-center gap-2.5 text-left min-w-0 flex-1"
                  >
                    <GuideVisual guide={g} size="sm" />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-stone-900 dark:text-slate-100 truncate">
                        {g.name}
                      </p>
                      <p className="text-[11px] text-stone-600 dark:text-slate-400 truncate">
                        {g.regionTag}
                      </p>
                    </div>
                  </button>
                  {g.isCustom && (
                    <button
                      type="button"
                      onClick={() => onDeleteCustomGuide(g.id)}
                      title="Delete custom guide"
                      className="p-1.5 text-stone-400 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Ask & Voice Command Console */}
      <section className="widget-3d bg-gradient-to-br from-white via-teal-50/45 to-sky-50/55 dark:from-slate-900 dark:via-slate-900 dark:to-teal-950/25 border border-teal-200/80 dark:border-slate-700 rounded-2xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h2 className="text-lg font-semibold text-stone-900 dark:text-slate-100">
            Ask Anything by Text or Voice Command
          </h2>
          <p className="text-xs text-stone-500 dark:text-slate-400">
            {userPath === 'atheist'
              ? 'Voice commands: "Open Diary", "Focus Counter", "Fitness Places", "Dark mode"'
              : 'Voice commands: "Open Diary", "Start Chanting", "Compare traditions", "Dark mode"'}
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleAsk();
          }}
          className="flex flex-col sm:flex-row gap-3"
        >
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder={
              userPath === 'atheist'
                ? 'Ask anything — science, fitness, psychology, career, relationships, study, or life...'
                : 'Ask anything — mantras, life advice, science, relationships, study, or scriptures...'
            }
            className="flex-1 px-4 py-3 text-sm rounded-lg border border-stone-200 dark:border-slate-700 bg-stone-50 dark:bg-slate-800 text-stone-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600"
          />
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleVoiceInput}
              className={`btn-3d inline-flex items-center gap-2 px-4 py-3 text-sm font-semibold rounded-xl border transition-all whitespace-nowrap shrink-0 ${
                isRecording
                  ? 'bg-gradient-to-r from-red-600 to-rose-600 text-white border-red-600'
                  : 'bg-gradient-to-r from-violet-100 to-indigo-100 dark:from-slate-800 dark:to-slate-800 text-indigo-900 dark:text-slate-100 border-indigo-200 dark:border-slate-700'
              }`}
            >
              {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              <span>{isRecording ? 'Stop Listening' : 'Voice Input'}</span>
            </button>

            <button
              type="submit"
              disabled={loading || !question.trim()}
              className="btn-3d inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold rounded-xl bg-gradient-to-r from-teal-600 via-emerald-600 to-cyan-600 text-white disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <Send className="w-4 h-4" />
              <span>{loading ? 'Reflecting...' : 'Ask Guide'}</span>
            </button>
          </div>
        </form>

        {voiceFeedback && (
          <p className="text-xs font-medium text-teal-700 dark:text-teal-300">{voiceFeedback}</p>
        )}
        {errorMsg && (
          <p className="text-xs font-medium text-red-600 dark:text-red-400">{errorMsg}</p>
        )}

        {/* Starter Prompts */}
        {messages.length === 0 && (
          <div className="pt-2 space-y-2">
            <p className="text-xs font-semibold text-teal-800 dark:text-teal-300">Suggested questions</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {starterPrompts.map((p, idx) => {
                const promptColors = [
                  'from-amber-50 via-orange-50/70 to-white border-amber-200/80 dark:from-slate-800/80 dark:to-slate-800/80 dark:border-slate-700',
                  'from-teal-50 via-emerald-50/70 to-white border-teal-200/80 dark:from-slate-800/80 dark:to-slate-800/80 dark:border-slate-700',
                  'from-indigo-50 via-violet-50/70 to-white border-indigo-200/80 dark:from-slate-800/80 dark:to-slate-800/80 dark:border-slate-700',
                ];
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => handleAsk(p)}
                    className={`widget-3d-tile text-left p-3.5 text-xs font-medium text-stone-800 dark:text-slate-200 bg-gradient-to-br ${promptColors[idx % promptColors.length]} border rounded-xl`}
                  >
                    {p}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Conversation Feed */}
        {messages.length > 0 && (
          <div className="space-y-4 pt-3 border-t border-teal-200/60 dark:border-slate-800">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`widget-3d-tile p-5 rounded-2xl border ${
                  msg.role === 'user'
                    ? 'bg-gradient-to-br from-amber-50/80 to-orange-50/60 dark:from-slate-800/80 dark:to-slate-800/60 border-amber-200 dark:border-slate-700'
                    : 'bg-gradient-to-br from-white via-teal-50/35 to-cyan-50/40 dark:from-slate-900 dark:to-slate-900 border-teal-200/80 dark:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between gap-4 mb-2">
                  <span className="text-xs font-semibold text-stone-500 dark:text-slate-400">
                    {msg.role === 'user' ? 'You' : msg.guideName || selectedGuide.name}
                  </span>
                  {msg.role === 'guide' && (
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setFocusedGuideMsgId(msg.id);
                          setFullscreenOpen(true);
                          if (!isSpeaking) {
                            handleSpeak(msg.voiceSummary || msg.text);
                          }
                        }}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 dark:text-amber-300 hover:underline"
                      >
                        <Maximize2 className="w-3.5 h-3.5" />
                        <span>Full Screen</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          isSpeaking
                            ? (stopAllVoicePlayback(), setIsSpeaking(false))
                            : handleSpeak(msg.voiceSummary || msg.text)
                        }
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-700 dark:text-teal-300 hover:underline"
                      >
                        {isSpeaking ? (
                          <>
                            <VolumeX className="w-3.5 h-3.5" />
                            <span>Stop Audio</span>
                          </>
                        ) : (
                          <>
                            <Volume2 className="w-3.5 h-3.5" />
                            <span>Speak Answer</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => setReportTargetMsg(msg.id)}
                        className="inline-flex items-center gap-1 text-xs text-stone-400 hover:text-stone-700 dark:hover:text-slate-200"
                      >
                        <Flag className="w-3 h-3" />
                        <span>Report</span>
                      </button>
                    </div>
                  )}
                </div>

                <p className="text-sm leading-relaxed text-stone-800 dark:text-slate-200 whitespace-pre-line">
                  {msg.text}
                </p>

                {msg.quotedVerse?.found && (
                  <div className="mt-4 p-4 rounded-lg bg-stone-50 dark:bg-slate-800/70 border border-stone-200 dark:border-slate-700 space-y-1.5">
                    <div className="flex items-center gap-2 text-xs text-stone-500 dark:text-slate-400">
                      <BookOpen className="w-3.5 h-3.5 text-teal-700 dark:text-teal-300" />
                      <span className="font-semibold text-stone-800 dark:text-slate-200">
                        {msg.quotedVerse.source}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">{msg.quotedVerse.reference}</span>
                      <span aria-hidden="true">·</span>
                      <span>Verified Library</span>
                    </div>
                    <p className="font-display text-base text-stone-900 dark:text-slate-100">
                      &ldquo;{msg.quotedVerse.text}&rdquo;
                    </p>
                    <p className="text-xs text-stone-600 dark:text-slate-300">
                      Simple meaning: {msg.quotedVerse.simpleMeaning}
                    </p>
                  </div>
                )}

                {msg.practicalSteps && msg.practicalSteps.length > 0 && (
                  <div className="mt-4 space-y-1.5">
                    <p className="text-xs font-semibold text-stone-700 dark:text-slate-300">
                      Practical steps for today
                    </p>
                    <ul className="space-y-1 text-sm text-stone-700 dark:text-slate-300 list-disc pl-5">
                      {msg.practicalSteps.map((step, idx) => (
                        <li key={idx}>{step}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {msg.safetyNote && (
                  <div className="mt-4 p-3 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-200">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{msg.safetyNote}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Custom Regional Deity / Guide Modal */}
      {showCustomModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-w-lg w-full bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-stone-900 dark:text-slate-100">
                {userPath === 'atheist'
                  ? 'Create Custom Reflection Avatar'
                  : 'Add Regional Deity or Custom Guide'}
              </h3>
              <button
                type="button"
                onClick={() => setShowCustomModal(false)}
                className="text-xs text-stone-500 hover:text-stone-800 dark:text-slate-400 dark:hover:text-slate-200"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleSaveCustom} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-stone-700 dark:text-slate-300 mb-1">
                  Deity or Guide Name
                </label>
                <input
                  type="text"
                  required
                  maxLength={FIELD_LIMITS.GUIDE_NAME}
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder="e.g., Sammakka Sarakka, Lord Murugan, Quiet Stoic"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-stone-200 dark:border-slate-700 bg-stone-50 dark:bg-slate-800 text-stone-900 dark:text-slate-100"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-stone-700 dark:text-slate-300 mb-1">
                    Tradition / Region
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={FIELD_LIMITS.GUIDE_TRADITION}
                    value={customTradition}
                    onChange={(e) => setCustomTradition(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-stone-200 dark:border-slate-700 bg-stone-50 dark:bg-slate-800 text-stone-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-700 dark:text-slate-300 mb-1">
                    Voice Style
                  </label>
                  <select
                    value={customVoice}
                    onChange={(e) => setCustomVoice(e.target.value as VoiceName)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-stone-200 dark:border-slate-700 bg-stone-50 dark:bg-slate-800 text-stone-900 dark:text-slate-100"
                  >
                    {VOICE_OPTIONS.map((v) => (
                      <option key={v} value={v}>
                        {v}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 dark:text-slate-300 mb-1">
                  Values &amp; Background Note
                </label>
                <textarea
                  rows={2}
                  maxLength={FIELD_LIMITS.GUIDE_DESC}
                  value={customDesc}
                  onChange={(e) => setCustomDesc(e.target.value)}
                  placeholder="Describe the teachings or personal values this guide reminds you of."
                  className="w-full px-3 py-2 text-sm rounded-lg border border-stone-200 dark:border-slate-700 bg-stone-50 dark:bg-slate-800 text-stone-900 dark:text-slate-100"
                />
              </div>

              {religion === 'muslim' ? (
                <p className="text-xs text-stone-600 dark:text-slate-400">
                  Respecting Islamic tradition, custom guides in Islam mode use geometric calligraphy and voice without portraits.
                </p>
              ) : (
                <div>
                  <label className="block text-xs font-medium text-stone-700 dark:text-slate-300 mb-1">
                    Upload Respectful Photo / Artwork (do not copy real living people)
                  </label>
                  <div className="flex items-center gap-3">
                    <label className="inline-flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-lg border border-stone-200 dark:border-slate-700 bg-stone-50 dark:bg-slate-800 text-stone-800 dark:text-slate-200 cursor-pointer hover:bg-stone-100 dark:hover:bg-slate-700">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Choose Image</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoUpload}
                        className="hidden"
                      />
                    </label>
                    {customPhotoUrl && (
                      <img
                        src={customPhotoUrl}
                        alt="Preview"
                        referrerPolicy="no-referrer"
                        className="w-10 h-10 rounded-lg object-cover border border-stone-200 dark:border-slate-700"
                      />
                    )}
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCustomModal(false)}
                  className="px-4 py-2 text-xs font-medium rounded-lg border border-stone-200 dark:border-slate-700 text-stone-700 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingCustom}
                  className="px-4 py-2 text-xs font-medium rounded-lg bg-teal-700 text-white hover:bg-teal-800 disabled:opacity-50"
                >
                  {savingCustom ? 'Saving...' : 'Save Guide'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Report Issue Modal */}
      {reportTargetMsg && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-w-md w-full bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
            <h3 className="text-base font-semibold text-stone-900 dark:text-slate-100">
              Report Incorrect or Unhelpful Content
            </h3>
            <textarea
              rows={3}
              maxLength={FIELD_LIMITS.REPORT_REASON}
              value={reportText}
              onChange={(e) => setReportText(e.target.value)}
              placeholder="Tell moderators what felt inaccurate or disrespectful..."
              className="w-full px-3 py-2 text-sm rounded-lg border border-stone-200 dark:border-slate-700 bg-stone-50 dark:bg-slate-800 text-stone-900 dark:text-slate-100"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setReportTargetMsg(null);
                  setReportText('');
                }}
                className="px-4 py-2 text-xs font-medium rounded-lg border border-stone-200 dark:border-slate-700 text-stone-700 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  if (reportText.trim().length >= 3) {
                    await onReportIssue(reportText.trim());
                    setReportTargetMsg(null);
                    setReportText('');
                  }
                }}
                className="px-4 py-2 text-xs font-medium rounded-lg bg-teal-700 text-white hover:bg-teal-800"
              >
                Submit Report
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Full-Screen Animated Living God / Guide Stage */}
      <FullscreenGuideStage
        open={fullscreenOpen}
        onClose={() => {
          setFullscreenOpen(false);
          stopAllVoicePlayback();
          setIsSpeaking(false);
        }}
        selectedGuide={selectedGuide}
        guides={guides}
        onSelectGuide={onSelectGuide}
        latestQuestion={latestAskedQuery}
        latestMessage={
          messages.find((m) => m.role === 'guide' && m.id === focusedGuideMsgId) ||
          [...messages].reverse().find((m) => m.role === 'guide') ||
          null
        }
        loading={loading}
        isSpeaking={isSpeaking}
        isRecording={isRecording}
        errorMsg={errorMsg}
        onReplayVoice={() => {
          const targetMsg =
            messages.find((m) => m.role === 'guide' && m.id === focusedGuideMsgId) ||
            [...messages].reverse().find((m) => m.role === 'guide');
          if (targetMsg) {
            handleSpeak(targetMsg.voiceSummary || targetMsg.text);
          }
        }}
        onStopVoice={() => {
          stopAllVoicePlayback();
          setIsSpeaking(false);
        }}
        onToggleMic={toggleVoiceInput}
        onAskSubmit={(q) => handleAsk(q)}
      />
    </div>
  );
}
