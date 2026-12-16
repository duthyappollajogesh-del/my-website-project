import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  X,
  Volume2,
  VolumeX,
  Mic,
  MicOff,
  Send,
  BookOpen,
  AlertTriangle,
  Sparkles,
  Loader2,
} from 'lucide-react';
import type { GuideOption } from '../types/app';
import type { GuideMessage } from './GuideWorkspace';
import { GuideVisual } from './GuideVisual';
import { TalkingAvatarCanvas } from './TalkingAvatarCanvas';

interface FullscreenGuideStageProps {
  open: boolean;
  onClose: () => void;
  selectedGuide: GuideOption;
  guides: GuideOption[];
  onSelectGuide: (guideId: string) => void;
  latestQuestion: string;
  latestMessage: GuideMessage | null;
  loading: boolean;
  isSpeaking: boolean;
  isRecording: boolean;
  errorMsg: string;
  onReplayVoice: () => void;
  onStopVoice: () => void;
  onToggleMic: () => void;
  onAskSubmit: (query: string) => void;
}

const FLOATING_MOTE_POSITIONS = [
  { left: '12%', delay: '0s', size: 6 },
  { left: '24%', delay: '0.7s', size: 5 },
  { left: '38%', delay: '1.3s', size: 7 },
  { left: '54%', delay: '0.4s', size: 5 },
  { left: '68%', delay: '1.8s', size: 6 },
  { left: '82%', delay: '0.9s', size: 7 },
  { left: '90%', delay: '1.5s', size: 5 },
];

export function FullscreenGuideStage({
  open,
  onClose,
  selectedGuide,
  guides,
  onSelectGuide,
  latestQuestion,
  latestMessage,
  loading,
  isSpeaking,
  isRecording,
  errorMsg,
  onReplayVoice,
  onStopVoice,
  onToggleMic,
  onAskSubmit,
}: FullscreenGuideStageProps) {
  const [followUpText, setFollowUpText] = useState('');
  const [speechEnergy, setSpeechEnergy] = useState(0);
  const [activeWordIdx, setActiveWordIdx] = useState<number>(-1);
  const rafRef = useRef<number | null>(null);

  const answerWords = useMemo(() => {
    const text = latestMessage?.text?.trim() || '';
    return text ? text.split(/\s+/) : [];
  }, [latestMessage?.text]);

  // Close cleanly on Escape key
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  // 60fps speech-cadence energy oscillator driving TalkingAvatarCanvas & aura rings
  useEffect(() => {
    if (!open) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setSpeechEnergy(isSpeaking ? 0.5 : 0);
      return;
    }

    const start = performance.now();
    const tick = (now: number) => {
      const t = (now - start) / 1000;
      if (isSpeaking) {
        const syllable =
          Math.abs(Math.sin(t * 9.2) * 0.65 + Math.sin(t * 14.7) * 0.35) *
          (0.65 + 0.35 * Math.sin(t * 2.4));
        setSpeechEnergy(Math.min(1, syllable));
      } else {
        const breath = (Math.sin(t * 1.2) + 1) * 0.5;
        setSpeechEnergy(loading ? 0.18 + breath * 0.15 : 0);
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [open, isSpeaking, loading]);

  // Side-by-side live word progression synced cleanly while speaking
  useEffect(() => {
    if (!open || !isSpeaking || answerWords.length === 0) {
      setActiveWordIdx(-1);
      return;
    }
    setActiveWordIdx(0);
    const intervalId = window.setInterval(() => {
      setActiveWordIdx((prev) => {
        if (prev >= answerWords.length - 1) return prev;
        return prev + 1;
      });
    }, 340);
    return () => window.clearInterval(intervalId);
  }, [open, isSpeaking, answerWords]);

  if (!open) return null;

  const handleFollowUp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!followUpText.trim() || loading) return;
    onAskSubmit(followUpText.trim());
    setFollowUpText('');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${selectedGuide.name} Fullscreen Answer Stage`}
      className="fixed inset-0 z-50 flex flex-col bg-gradient-to-br from-slate-950 via-indigo-950 to-amber-950 text-white overflow-hidden"
    >
      {/* Top Bar */}
      <header className="relative z-20 flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3 border-b border-white/15 bg-black/35 backdrop-blur-md">
        <div className="flex items-center gap-3 min-w-0">
          <GuideVisual guide={selectedGuide} size="sm" isSpeaking={isSpeaking} />
          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-bold text-amber-200 truncate">
              {selectedGuide.name}
            </h2>
            <p className="text-[11px] text-amber-100/75 truncate">
              {selectedGuide.traditionLabel} · {selectedGuide.regionTag} · Voice: {selectedGuide.voiceName}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedGuide.id}
            onChange={(e) => onSelectGuide(e.target.value)}
            aria-label="Switch active God or Wisdom Guide"
            className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 focus:outline-none"
          >
            {guides.map((g) => (
              <option key={g.id} value={g.id} className="text-slate-900">
                {g.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={isSpeaking ? onStopVoice : onReplayVoice}
            disabled={!latestMessage && !isSpeaking}
            className={`btn-3d inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-xl border ${
              isSpeaking
                ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 border-amber-300'
                : 'bg-white/15 hover:bg-white/25 text-white border-white/20'
            } disabled:opacity-40`}
          >
            {isSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            <span>{isSpeaking ? 'Stop Voice' : 'Speak Answer'}</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Exit fullscreen answer view"
            className="btn-3d inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-xl bg-rose-600/90 hover:bg-rose-500 text-white border border-rose-400/50"
          >
            <X className="w-4 h-4" />
            <span>Close</span>
          </button>
        </div>
      </header>

      {/* Main Side-by-Side Fullscreen Stage: AI Talking Portrait on Left + Text Answer on Right */}
      <div className="relative z-10 flex-1 grid grid-cols-1 md:grid-cols-12 gap-5 p-4 sm:p-6 overflow-y-auto items-center">
        {/* Left: AI Talking Portrait Animator */}
        <div className="md:col-span-5 flex flex-col items-center justify-center relative">
          <div
            className="relative w-full max-w-[370px] aspect-[3/4] rounded-3xl flex items-center justify-center p-2"
            style={{
              boxShadow: isSpeaking
                ? `0 0 ${38 + speechEnergy * 42}px rgba(251, 191, 36, ${0.45 + speechEnergy * 0.4}), inset 0 0 24px rgba(255,255,255,0.25)`
                : '0 0 28px rgba(245, 158, 11, 0.25)',
            }}
          >
            <div
              className="absolute -inset-3 rounded-[2rem] border border-amber-300/40 pointer-events-none transition-transform duration-150"
              style={{
                transform: `scale(${1 + speechEnergy * 0.045})`,
                opacity: isSpeaking ? 0.55 + speechEnergy * 0.45 : 0.25,
              }}
            />
            <div
              className="absolute -inset-6 rounded-[2.4rem] border border-orange-300/25 pointer-events-none transition-transform duration-200"
              style={{
                transform: `scale(${1.02 + speechEnergy * 0.08})`,
                opacity: isSpeaking ? 0.35 + speechEnergy * 0.35 : 0.12,
              }}
            />

            <div className="absolute inset-0 overflow-hidden rounded-3xl pointer-events-none z-20">
              {FLOATING_MOTE_POSITIONS.map((m, idx) => (
                <span
                  key={idx}
                  className="absolute bottom-3 rounded-full bg-amber-200/75 blur-[1px] animate-bounce"
                  style={{
                    left: m.left,
                    width: m.size,
                    height: m.size,
                    animationDelay: m.delay,
                    animationDuration: isSpeaking ? '2.2s' : '4.5s',
                    opacity: isSpeaking ? 0.8 : 0.35,
                  }}
                />
              ))}
            </div>

            <div className="relative w-full h-full rounded-[1.35rem] overflow-hidden border-2 border-amber-300/80 bg-gradient-to-b from-amber-900/60 via-slate-900 to-indigo-950 shadow-2xl">
              <TalkingAvatarCanvas
                guide={selectedGuide}
                isSpeaking={isSpeaking}
                isLoading={loading}
                speechEnergy={speechEnergy}
              />

              {/* Bottom Caption & Live Voice Spectrum */}
              <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/90 via-black/60 to-transparent z-30 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {loading
                        ? 'Listening & reflecting...'
                        : isSpeaking
                          ? `${selectedGuide.name} is speaking to you...`
                          : selectedGuide.name}
                    </span>
                  </p>
                </div>

                <div className="flex items-end gap-1 h-6 shrink-0" aria-hidden="true">
                  {[0.45, 0.85, 1, 0.72, 0.92, 0.55].map((weight, i) => {
                    const heightPct = isSpeaking
                      ? Math.max(20, Math.round((0.25 + speechEnergy * weight) * 100))
                      : loading
                        ? 35
                        : 18;
                    return (
                      <span
                        key={i}
                        className="w-1 rounded-full bg-gradient-to-t from-amber-400 to-yellow-200 transition-all duration-75"
                        style={{ height: `${heightPct}%` }}
                      />
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Side-by-Side Live Synchronized Text Answer */}
        <div className="md:col-span-7 flex flex-col justify-center space-y-4 max-w-3xl mx-auto w-full">
          {latestQuestion && (
            <div className="px-4 py-3 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-md">
              <p className="text-[11px] uppercase tracking-wider font-semibold text-amber-300">
                Your Question
              </p>
              <p className="text-sm sm:text-base font-medium text-white mt-0.5">
                &ldquo;{latestQuestion}&rdquo;
              </p>
            </div>
          )}

          {loading ? (
            <div className="p-8 rounded-3xl bg-white/10 border border-amber-300/30 backdrop-blur-md flex flex-col items-center justify-center text-center gap-3 min-h-[260px]">
              <Loader2 className="w-9 h-9 text-amber-300 animate-spin" />
              <p className="text-lg font-display font-semibold text-amber-100">
                {selectedGuide.name} is preparing calm wisdom...
              </p>
              <p className="text-xs text-amber-100/75">
                Searching verified scriptures &amp; preparing spoken guidance
              </p>
            </div>
          ) : errorMsg ? (
            <div className="p-6 rounded-2xl bg-rose-950/70 border border-rose-400/50 text-rose-100 text-sm">
              {errorMsg}
            </div>
          ) : latestMessage ? (
            <div className="p-6 rounded-3xl bg-white/10 border border-white/20 backdrop-blur-md space-y-4 shadow-2xl">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
                  {latestMessage.guideName || selectedGuide.name} · Spoken &amp; Text Answer
                </span>
                <button
                  type="button"
                  onClick={isSpeaking ? onStopVoice : onReplayVoice}
                  className="btn-3d inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl bg-amber-400 text-slate-950"
                >
                  {isSpeaking ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                  <span>{isSpeaking ? 'Pause Speech' : 'Speak Again'}</span>
                </button>
              </div>

              {/* Word-by-word highlighted text synced alongside speaking */}
              <p className="text-base sm:text-lg leading-relaxed text-white font-normal">
                {answerWords.map((word, idx) => {
                  const highlighted = isSpeaking && idx <= activeWordIdx;
                  const isCurrent = isSpeaking && idx === activeWordIdx;
                  return (
                    <span
                      key={`${word}-${idx}`}
                      className={
                        isCurrent
                          ? 'text-amber-200 font-semibold underline decoration-amber-400/80 underline-offset-4 transition-colors duration-150'
                          : highlighted
                            ? 'text-amber-50 transition-colors duration-150'
                            : 'text-white/90 transition-colors duration-150'
                      }
                    >
                      {word}{' '}
                    </span>
                  );
                })}
              </p>

              {latestMessage.quotedVerse?.found && (
                <div className="p-4 rounded-2xl bg-black/35 border border-amber-300/30 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-amber-200">
                    <BookOpen className="w-4 h-4 text-amber-300" />
                    <span className="font-semibold">{latestMessage.quotedVerse.source}</span>
                    <span>·</span>
                    <span className="font-mono">{latestMessage.quotedVerse.reference}</span>
                  </div>
                  <p className="font-display text-base sm:text-lg text-amber-50">
                    &ldquo;{latestMessage.quotedVerse.text}&rdquo;
                  </p>
                  <p className="text-xs text-amber-100/80">
                    {latestMessage.quotedVerse.simpleMeaning}
                  </p>
                </div>
              )}

              {latestMessage.practicalSteps && latestMessage.practicalSteps.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                    Practical Steps for Today
                  </p>
                  <ul className="space-y-1.5 text-sm text-emerald-50 list-disc pl-5">
                    {latestMessage.practicalSteps.map((step, idx) => (
                      <li key={idx}>{step}</li>
                    ))}
                  </ul>
                </div>
              )}

              {latestMessage.safetyNote && (
                <div className="p-3.5 rounded-xl bg-amber-500/20 border border-amber-300/40 flex items-start gap-2.5 text-xs text-amber-100">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-300" />
                  <span>{latestMessage.safetyNote}</span>
                </div>
              )}
            </div>
          ) : null}
        </div>
      </div>

      {/* Bottom Follow-Up Ask & Voice Input Dock */}
      <footer className="relative z-20 px-4 sm:px-6 py-3 border-t border-white/15 bg-black/40 backdrop-blur-md">
        <form onSubmit={handleFollowUp} className="max-w-5xl mx-auto flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={followUpText}
            onChange={(e) => setFollowUpText(e.target.value)}
            placeholder={`Ask ${selectedGuide.name} anything...`}
            className="flex-1 px-4 py-2.5 text-sm rounded-xl bg-white/15 border border-white/25 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-amber-400"
          />
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleMic}
              className={`btn-3d inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold rounded-xl border ${
                isRecording
                  ? 'bg-rose-600 text-white border-rose-400'
                  : 'bg-white/15 hover:bg-white/25 text-white border-white/25'
              }`}
            >
              {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              <span>{isRecording ? 'Stop Mic' : 'Voice Ask'}</span>
            </button>
            <button
              type="submit"
              disabled={loading || !followUpText.trim()}
              className="btn-3d inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-bold rounded-xl bg-gradient-to-r from-amber-400 via-orange-400 to-rose-400 text-slate-950 disabled:opacity-45"
            >
              <Send className="w-4 h-4" />
              <span>Ask</span>
            </button>
          </div>
        </form>
      </footer>
    </div>
  );
}
