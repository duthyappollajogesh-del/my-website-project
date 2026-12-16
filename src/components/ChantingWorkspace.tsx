import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  RotateCcw,
  CheckCircle2,
  Play,
  Pause,
  Headphones,
  Search,
  X,
  Sparkles,
  Hand,
  Repeat,
  Minus,
  Plus,
  Bell,
} from 'lucide-react';
import {
  ALL_COUNT_SOUNDS,
  ALL_SOFT_TONES,
  CHANTING_BY_RELIGION,
  COUNT_SOUNDS_BY_RELIGION,
  SOFT_TONES_BY_RELIGION,
  type ChantingPreset,
  type CountSoundId,
  type CountSoundOption,
  type SoftToneOption,
} from '../data/catalog';
import {
  RELIGION_LABELS,
  type ChantSession,
  type LanguageId,
  type ReligionId,
  type UserPath,
  type VoiceName,
} from '../types/app';
import {
  playCountSound,
  setAmbientVolume,
  speakGuidanceText,
  speakQuickAnnouncement,
  startAmbientSoundscape,
  stopAllVoicePlayback,
  stopAmbientSoundscape,
} from '../utils/cryptoAndAudio';

interface ChantingWorkspaceProps {
  userPath: UserPath;
  religion: ReligionId;
  language: LanguageId;
  voiceName: VoiceName;
  totalChantsLifetime: number;
  sessions: ChantSession[];
  consentMic: boolean;
  onRequestConsent: (kind: 'mic') => Promise<boolean>;
  onSaveSession: (session: {
    mantraOrFocus: string;
    count: number;
    targetCount: number;
    durationSeconds: number;
    method: 'voice' | 'tap';
  }) => Promise<void>;
}

type CountingMode = 'manual' | 'voice' | 'auto';

export function ChantingWorkspace({
  userPath,
  religion,
  language,
  voiceName,
  totalChantsLifetime,
  sessions,
  consentMic,
  onRequestConsent,
  onSaveSession,
}: ChantingWorkspaceProps) {
  const effectiveReligion: ReligionId = userPath === 'atheist' ? 'none' : religion;
  const config = CHANTING_BY_RELIGION[effectiveReligion] || CHANTING_BY_RELIGION.other;
  const traditionTones = SOFT_TONES_BY_RELIGION[effectiveReligion] || SOFT_TONES_BY_RELIGION.other;
  const traditionCountSounds =
    COUNT_SOUNDS_BY_RELIGION[effectiveReligion] || COUNT_SOUNDS_BY_RELIGION.other;
  const initialPreset = config.presets[0];
  const initialTone = traditionTones[0];
  const initialCountSound = traditionCountSounds[0];

  const [selectedPresetId, setSelectedPresetId] = useState(initialPreset.id);
  const [phrase, setPhrase] = useState(initialPreset.phrase);
  const [targetCount, setTargetCount] = useState(
    initialPreset.recommendedTarget || config.defaultTarget
  );
  const [count, setCount] = useState(0);
  const [secondsElapsed, setSecondsElapsed] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);

  // Background soft tones
  const [ambientOn, setAmbientOn] = useState(false);
  const [selectedToneId, setSelectedToneId] = useState(initialTone.id);
  const [toneVolume, setToneVolume] = useState(0.55);
  const [showAllTones, setShowAllTones] = useState(false);

  // Religion-specific counting tap sounds
  const [selectedCountSoundId, setSelectedCountSoundId] = useState<CountSoundId>(
    initialCountSound.id
  );
  const [countSoundVolume, setCountSoundVolume] = useState(0.82);
  const [showAllCountSounds, setShowAllCountSounds] = useState(false);

  // Counting modes: manual tap, voice auto-count (mic), auto-chant rhythm
  const [countingMode, setCountingMode] = useState<CountingMode>('manual');
  const [lastCountMethod, setLastCountMethod] = useState<'tap' | 'voice'>('tap');
  const [autoChantActive, setAutoChantActive] = useState(false);
  const [autoChantPaceMs, setAutoChantPaceMs] = useState(2500);
  const [autoChantSpeakPhrase, setAutoChantSpeakPhrase] = useState(true);
  const [announceTaskCompleted, setAnnounceTaskCompleted] = useState(true);
  const [taskCompleted, setTaskCompleted] = useState(false);
  const [selectedMantraCategory, setSelectedMantraCategory] = useState<string>('All');
  const [showAllTraditionMantras, setShowAllTraditionMantras] = useState(false);

  // Search & TTS preview
  const [searchQuery, setSearchQuery] = useState('');
  const [speakingPhrase, setSpeakingPhrase] = useState(false);

  // Voice calibration (3 samples with consent) + voice chant counter
  const [samplesRecorded, setSamplesRecorded] = useState(0);
  const [voiceThreshold, setVoiceThreshold] = useState(0.04);
  const [voiceCounterActive, setVoiceCounterActive] = useState(false);
  const [micLevel, setMicLevel] = useState(0);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  const streamRef = useRef<MediaStream | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const micAudioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastTriggerRef = useRef<number>(0);

  // Refs for synchronous access in timers, RAF voice loops & effects
  const countRef = useRef(0);
  const targetCountRef = useRef(targetCount);
  const completedAnnouncedRef = useRef(false);
  const selectedPreset = config.presets.find((p) => p.id === selectedPresetId);
  const isTasbihCycleRef = useRef(Boolean(selectedPreset?.isTasbihCycle));
  const countSoundIdRef = useRef<CountSoundId>(selectedCountSoundId);
  const countSoundVolumeRef = useRef(countSoundVolume);
  const voiceThresholdRef = useRef(voiceThreshold);
  const ambientOnRef = useRef(ambientOn);
  const toneVolumeRef = useRef(toneVolume);
  const phraseRef = useRef(phrase);
  const languageRef = useRef(language);
  const autoChantSpeakRef = useRef(autoChantSpeakPhrase);
  const announceCompletedRef = useRef(announceTaskCompleted);

  useEffect(() => {
    targetCountRef.current = targetCount;
  }, [targetCount]);
  useEffect(() => {
    isTasbihCycleRef.current = Boolean(selectedPreset?.isTasbihCycle);
  }, [selectedPreset]);
  useEffect(() => {
    countSoundIdRef.current = selectedCountSoundId;
  }, [selectedCountSoundId]);
  useEffect(() => {
    countSoundVolumeRef.current = countSoundVolume;
  }, [countSoundVolume]);
  useEffect(() => {
    voiceThresholdRef.current = voiceThreshold;
  }, [voiceThreshold]);
  useEffect(() => {
    ambientOnRef.current = ambientOn;
  }, [ambientOn]);
  useEffect(() => {
    toneVolumeRef.current = toneVolume;
  }, [toneVolume]);
  useEffect(() => {
    phraseRef.current = phrase;
  }, [phrase]);
  useEffect(() => {
    languageRef.current = language;
  }, [language]);
  useEffect(() => {
    autoChantSpeakRef.current = autoChantSpeakPhrase;
  }, [autoChantSpeakPhrase]);
  useEffect(() => {
    announceCompletedRef.current = announceTaskCompleted;
  }, [announceTaskCompleted]);

  const selectedTone: SoftToneOption =
    ALL_SOFT_TONES.find((t) => t.id === selectedToneId) || traditionTones[0];

  const selectedCountSound: CountSoundOption =
    ALL_COUNT_SOUNDS.find((s) => s.id === selectedCountSoundId) || traditionCountSounds[0];

  const setCountImmediate = useCallback((nextValue: number) => {
    const safe = Math.max(0, nextValue);
    countRef.current = safe;
    setCount(safe);
    if (safe < targetCountRef.current) {
      completedAnnouncedRef.current = false;
      setTaskCompleted(false);
    }
  }, []);

  const stopVoiceCounter = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    analyserRef.current = null;
    if (micAudioCtxRef.current) {
      micAudioCtxRef.current.close().catch(() => {});
      micAudioCtxRef.current = null;
    }
    setVoiceCounterActive(false);
    setMicLevel(0);
  }, []);

  const stopAutoChant = useCallback(() => {
    setAutoChantActive(false);
  }, []);

  const triggerSingleCount = useCallback(
    (source: 'tap' | 'voice') => {
      const next = countRef.current + 1;
      countRef.current = next;
      setCount(next);
      setTimerRunning(true);
      setLastCountMethod(source);

      const milestone =
        next === targetCountRef.current ||
        (isTasbihCycleRef.current && (next === 33 || next === 66));

      playCountSound(countSoundIdRef.current, milestone, countSoundVolumeRef.current);
      return next;
    },
    []
  );

  // Detect goal completion cleanly and announce "Task completed" aloud + visually
  useEffect(() => {
    if (targetCount > 0 && count >= targetCount && !completedAnnouncedRef.current) {
      completedAnnouncedRef.current = true;
      setTaskCompleted(true);
      setTimerRunning(false);
      setAutoChantActive(false);
      stopVoiceCounter();
      setStatusMessage(`Task completed! All ${targetCount} ${config.unitName.toLowerCase()} finished.`);

      if (announceCompletedRef.current) {
        const timerId = window.setTimeout(() => {
          speakQuickAnnouncement('Task completed', languageRef.current, false);
        }, 280);
        return () => window.clearTimeout(timerId);
      }
    }
  }, [count, targetCount, config.unitName, stopVoiceCounter]);

  // Auto-Chant & Count rhythmic timer loop
  useEffect(() => {
    if (!autoChantActive) return;

    const runBeat = () => {
      if (countRef.current >= targetCountRef.current) {
        setAutoChantActive(false);
        return;
      }
      const nextCount = triggerSingleCount('voice');
      if (autoChantSpeakRef.current && nextCount < targetCountRef.current) {
        const spokenPhrase = (phraseRef.current || config.presets[0].phrase).trim();
        if (spokenPhrase) {
          speakQuickAnnouncement(spokenPhrase, languageRef.current, true);
        }
      }
    };

    // Start first count shortly after activating so the user gets immediate feedback
    const initialBeat = window.setTimeout(runBeat, 350);
    const interval = window.setInterval(runBeat, autoChantPaceMs);

    return () => {
      window.clearTimeout(initialBeat);
      window.clearInterval(interval);
    };
  }, [autoChantActive, autoChantPaceMs, triggerSingleCount, config.presets]);

  // Synchronize chanting presets, soft tone, counting sound, and state whenever religion/path changes
  useEffect(() => {
    const nextConfig = CHANTING_BY_RELIGION[effectiveReligion] || CHANTING_BY_RELIGION.other;
    const nextTones = SOFT_TONES_BY_RELIGION[effectiveReligion] || SOFT_TONES_BY_RELIGION.other;
    const nextSounds =
      COUNT_SOUNDS_BY_RELIGION[effectiveReligion] || COUNT_SOUNDS_BY_RELIGION.other;
    const first = nextConfig.presets[0];
    const firstTone = nextTones[0];
    const firstSound = nextSounds[0];

    setSelectedPresetId(first.id);
    setPhrase(first.phrase);
    setTargetCount(first.recommendedTarget || nextConfig.defaultTarget);
    setSelectedToneId(firstTone.id);
    setSelectedCountSoundId(firstSound.id);
    setShowAllTones(false);
    setShowAllCountSounds(false);
    setSelectedMantraCategory('All');
    setShowAllTraditionMantras(false);
    if (ambientOnRef.current) {
      startAmbientSoundscape(firstTone.synthesis, toneVolumeRef.current);
    }
    countRef.current = 0;
    completedAnnouncedRef.current = false;
    setCount(0);
    setTaskCompleted(false);
    setSecondsElapsed(0);
    setTimerRunning(false);
    setStatusMessage('');
    setAutoChantActive(false);
    stopVoiceCounter();
    stopAllVoicePlayback();
    setSpeakingPhrase(false);
  }, [effectiveReligion, stopVoiceCounter]);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setSecondsElapsed((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  useEffect(() => {
    return () => {
      stopVoiceCounter();
      stopAmbientSoundscape();
      stopAllVoicePlayback();
    };
  }, [stopVoiceCounter]);

  const handleSelectPreset = (preset: ChantingPreset) => {
    setSelectedPresetId(preset.id);
    setPhrase(preset.phrase);
    setTargetCount(preset.recommendedTarget);
    setCountImmediate(0);
    setSecondsElapsed(0);
    setTimerRunning(false);
    setAutoChantActive(false);
    stopVoiceCounter();
    setStatusMessage('');
  };

  const handleListenPhrase = async () => {
    if (speakingPhrase) {
      stopAllVoicePlayback();
      setSpeakingPhrase(false);
      return;
    }
    const textToSpeak = phrase.trim() || config.presets[0].phrase;
    await speakGuidanceText(
      textToSpeak,
      language,
      voiceName,
      () => setSpeakingPhrase(true),
      () => setSpeakingPhrase(false)
    );
  };

  const handleRecordSample = async () => {
    if (!consentMic) {
      const ok = await onRequestConsent('mic');
      if (!ok) return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const ctx = new AudioContext();
      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      src.connect(analyser);
      const data = new Float32Array(analyser.fftSize);
      let peak = 0;

      const start = Date.now();
      const poll = () => {
        analyser.getFloatTimeDomainData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i++) sum += data[i] * data[i];
        const rms = Math.sqrt(sum / data.length);
        if (rms > peak) peak = rms;
        if (Date.now() - start < 1400) {
          requestAnimationFrame(poll);
        } else {
          stream.getTracks().forEach((t) => t.stop());
          ctx.close().catch(() => {});
          setVoiceThreshold(Math.max(0.02, Math.min(0.14, peak * 0.42)));
          setSamplesRecorded((n) => Math.min(3, n + 1));
          setStatusMessage('Voice sample calibrated for your chanting volume.');
        }
      };
      setStatusMessage('Speak your chant, prayer, or breath phrase clearly for 1.5 seconds...');
      poll();
    } catch {
      setStatusMessage('Microphone permission denied or unavailable.');
    }
  };

  const toggleVoiceCounter = async () => {
    if (voiceCounterActive) {
      stopVoiceCounter();
      return;
    }
    if (autoChantActive) {
      stopAutoChant();
    }
    setCountingMode('voice');
    if (countRef.current >= targetCountRef.current) {
      setCountImmediate(0);
      setSecondsElapsed(0);
    }
    if (!consentMic) {
      const ok = await onRequestConsent('mic');
      if (!ok) return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const ctx = new AudioContext();
      micAudioCtxRef.current = ctx;
      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      src.connect(analyser);
      analyserRef.current = analyser;
      const buf = new Float32Array(analyser.fftSize);
      setVoiceCounterActive(true);
      setTimerRunning(true);
      setStatusMessage('Listening to your chanting — each spoken phrase counts automatically.');

      const loop = () => {
        if (!analyserRef.current) return;
        analyserRef.current.getFloatTimeDomainData(buf);
        let sum = 0;
        for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i];
        const rms = Math.sqrt(sum / buf.length);
        setMicLevel(Math.min(1, rms * 8));

        const now = Date.now();
        if (rms > voiceThresholdRef.current && now - lastTriggerRef.current > 1050) {
          lastTriggerRef.current = now;
          triggerSingleCount('voice');
        }
        rafRef.current = requestAnimationFrame(loop);
      };
      rafRef.current = requestAnimationFrame(loop);
    } catch {
      setStatusMessage(
        `Microphone unavailable; use Manual Tap or Auto-Chant Rhythm mode instead.`
      );
    }
  };

  const handleToggleAutoChant = () => {
    if (autoChantActive) {
      stopAutoChant();
      return;
    }
    if (voiceCounterActive) {
      stopVoiceCounter();
    }
    setCountingMode('auto');
    if (countRef.current >= targetCountRef.current) {
      setCountImmediate(0);
      setSecondsElapsed(0);
    }
    setStatusMessage('Automatic chanting & counting running...');
    setAutoChantActive(true);
  };

  const handleManualTap = () => {
    if (autoChantActive) stopAutoChant();
    setCountingMode('manual');
    if (countRef.current >= targetCountRef.current && taskCompleted) {
      // Allow starting a fresh round if user taps after finishing
      setCountImmediate(0);
      setSecondsElapsed(0);
      triggerSingleCount('tap');
      setStatusMessage('Started a new manual round.');
      return;
    }
    triggerSingleCount('tap');
  };

  const handleUndoOne = () => {
    if (countRef.current <= 0) return;
    setCountImmediate(countRef.current - 1);
  };

  const handleResetSession = () => {
    stopAutoChant();
    stopVoiceCounter();
    stopAllVoicePlayback();
    setCountImmediate(0);
    setSecondsElapsed(0);
    setTimerRunning(false);
    setStatusMessage('');
  };

  const handleToggleAmbient = () => {
    if (ambientOn) {
      stopAmbientSoundscape();
      setAmbientOn(false);
    } else {
      startAmbientSoundscape(selectedTone.synthesis, toneVolume);
      setAmbientOn(true);
    }
  };

  const handleSelectTone = (tone: SoftToneOption) => {
    if (selectedToneId === tone.id && ambientOn) {
      stopAmbientSoundscape();
      setAmbientOn(false);
      return;
    }
    setSelectedToneId(tone.id);
    startAmbientSoundscape(tone.synthesis, toneVolume);
    setAmbientOn(true);
  };

  const handleVolumeChange = (nextVolume: number) => {
    setToneVolume(nextVolume);
    if (ambientOn) {
      setAmbientVolume(nextVolume);
    }
  };

  const handleSelectCountSound = (sound: CountSoundOption) => {
    setSelectedCountSoundId(sound.id);
    playCountSound(sound.id, false, countSoundVolume);
  };

  const handleFinishSession = async () => {
    if (count < 1) return;
    setSaving(true);
    try {
      stopAutoChant();
      stopVoiceCounter();
      const safePhrase = (phrase.trim() || config.presets[0].phrase).slice(0, 120);
      await onSaveSession({
        mantraOrFocus: safePhrase,
        count,
        targetCount,
        durationSeconds: secondsElapsed,
        method: lastCountMethod,
      });
      setStatusMessage(`Task completed & saved (${count} rounds) — +10 Growth Coins awarded.`);
      if (announceTaskCompleted) {
        speakQuickAnnouncement('Task completed', language, false);
      }
      setCountImmediate(0);
      setSecondsElapsed(0);
      setTimerRunning(false);
    } finally {
      setSaving(false);
    }
  };

  const formatDuration = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const getTasbihPhaseLabel = (currentCount: number): string | null => {
    if (!selectedPreset?.isTasbihCycle) return null;
    if (currentCount < 33) return 'Current Phase: SubhanAllah (1–33)';
    if (currentCount < 66) return 'Current Phase: Alhamdulillah (34–66)';
    if (currentCount < 100) return 'Current Phase: Allahu Akbar (67–100)';
    return 'Tasbih Fatimah Cycle Complete (100)';
  };

  const tasbihPhaseLabel = getTasbihPhaseLabel(count);
  const progressFraction = Math.min(1, count / Math.max(1, targetCount));
  const traditionDisplayName =
    effectiveReligion === 'none' ? 'Atheist Mindfulness & Focus' : RELIGION_LABELS[effectiveReligion];

  const targetOptions = config.targets.some((t) => t.value === targetCount)
    ? config.targets
    : [...config.targets, { value: targetCount, label: `${targetCount} Rounds` }].sort(
        (a, b) => a.value - b.value
      );

  const availableMantraCategories = useMemo(() => {
    const sourcePresets =
      showAllTraditionMantras && userPath !== 'atheist'
        ? (Object.keys(CHANTING_BY_RELIGION) as ReligionId[])
            .filter((k) => k !== 'none')
            .flatMap((k) => CHANTING_BY_RELIGION[k].presets)
        : config.presets;
    const cats = Array.from(
      new Set(sourcePresets.map((p) => p.category).filter((c): c is string => Boolean(c)))
    );
    return ['All', ...cats];
  }, [config.presets, showAllTraditionMantras, userPath]);

  const filteredPresets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const allTraditionKeys = (Object.keys(CHANTING_BY_RELIGION) as ReligionId[]).filter((k) =>
      userPath === 'atheist' ? k === 'none' : true
    );
    const useAllKeys = Boolean(q) || (showAllTraditionMantras && userPath !== 'atheist');

    if (!useAllKeys) {
      return config.presets
        .filter((p) => selectedMantraCategory === 'All' || p.category === selectedMantraCategory)
        .map((p) => ({ preset: p, traditionLabel: '' }));
    }

    const matches: { preset: ChantingPreset; traditionLabel: string }[] = [];
    const orderedKeys = [
      effectiveReligion,
      ...allTraditionKeys.filter((k) => k !== effectiveReligion && (userPath === 'atheist' || k !== 'none')),
    ];
    for (const key of orderedKeys) {
      const cfg = CHANTING_BY_RELIGION[key];
      if (!cfg) continue;
      for (const p of cfg.presets) {
        if (selectedMantraCategory !== 'All' && p.category !== selectedMantraCategory) {
          continue;
        }
        const tradName = key === 'none' ? 'Atheist' : RELIGION_LABELS[key];
        const hay = `${p.phrase} ${p.meaning} ${p.category || ''} ${cfg.modeTitle} ${tradName}`.toLowerCase();
        if (!q || hay.includes(q)) {
          matches.push({
            preset: p,
            traditionLabel: key === effectiveReligion ? '' : tradName,
          });
        }
      }
    }
    return matches;
  }, [searchQuery, config.presets, effectiveReligion, selectedMantraCategory, showAllTraditionMantras, userPath]);

  const filteredTones = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const base = showAllTones || q ? ALL_SOFT_TONES : traditionTones;
    if (!q) return base;
    return base.filter((t) => {
      const tradName = t.tradition === 'none' ? 'Atheist' : RELIGION_LABELS[t.tradition];
      return `${t.label} ${t.description} ${tradName}`.toLowerCase().includes(q);
    });
  }, [searchQuery, showAllTones, traditionTones]);

  const filteredCountSounds = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const base = showAllCountSounds || q ? ALL_COUNT_SOUNDS : traditionCountSounds;
    if (!q) return base;
    return base.filter((s) => {
      const tradName = s.tradition === 'none' ? 'Atheist' : RELIGION_LABELS[s.tradition];
      return `${s.label} ${s.description} ${tradName}`.toLowerCase().includes(q);
    });
  }, [searchQuery, showAllCountSounds, traditionCountSounds]);

  return (
    <div className="space-y-6">
      <section className="widget-3d bg-gradient-to-br from-white via-violet-50/65 to-amber-50/55 dark:from-slate-900 dark:via-slate-900 dark:to-violet-950/35 border border-violet-300/75 dark:border-slate-700 rounded-2xl p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
          <div>
            <h1 className="text-2xl font-semibold text-stone-900 dark:text-slate-100">
              {config.modeTitle}
            </h1>
            <p className="text-xs text-stone-600 dark:text-slate-400 mt-1">
              {traditionDisplayName} · {config.helperNote} · Lifetime rounds:{' '}
              <span className="font-mono tabular-nums font-semibold text-violet-700 dark:text-violet-300">
                {totalChantsLifetime}
              </span>{' '}
              · Counts repetitions only; does not claim to measure inner peace
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleToggleAmbient}
              className={`btn-3d inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl border transition-all ${
                ambientOn
                  ? 'bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600 text-white border-violet-600'
                  : 'bg-gradient-to-r from-white to-violet-50 dark:from-slate-800 dark:to-slate-800 text-violet-800 dark:text-violet-200 border-violet-300 dark:border-slate-700'
              }`}
            >
              {ambientOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              <span>{ambientOn ? `Soft Tone: ${selectedTone.label}` : 'Play Soft Tone'}</span>
            </button>
          </div>
        </div>

        {/* Search Bar for Chants, Prayers, Counting Sounds & Soft Tones */}
        <div className="relative mb-6">
          <Search className="w-4 h-4 text-violet-600 dark:text-violet-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search any mantra, prayer, dhikr, counting bell/bead, or soft tone..."
            aria-label="Search chants, prayers, counting sounds, and soft tones"
            className="widget-3d-tile w-full pl-10 pr-10 py-2.5 text-sm rounded-xl border border-violet-200 dark:border-slate-700 bg-white/95 dark:bg-slate-800 text-stone-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-500"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear chant and prayer search"
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-md text-stone-400 hover:text-stone-700 dark:hover:text-slate-200"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Tradition-Specific Chanting / Prayer Presets & Mantra Categories */}
        <div className="mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-violet-800 dark:text-violet-300">
              {searchQuery.trim()
                ? `Matching Mantras & Prayers (${filteredPresets.length})`
                : showAllTraditionMantras && userPath !== 'atheist'
                  ? `All World Traditions Mantras & Prayers (${filteredPresets.length})`
                  : `${traditionDisplayName} Presets (${filteredPresets.length} · ${config.unitName})`}
            </h2>
            {userPath !== 'atheist' && (
              <button
                type="button"
                onClick={() => setShowAllTraditionMantras((v) => !v)}
                className="text-xs font-semibold text-violet-700 dark:text-violet-300 hover:underline self-start sm:self-auto"
              >
                {showAllTraditionMantras
                  ? `Only ${traditionDisplayName}`
                  : 'Explore All Traditions Mantras'}
              </button>
            )}
          </div>

          {availableMantraCategories.length > 1 && (
            <div className="flex flex-wrap gap-1.5 mb-3">
              {availableMantraCategories.map((cat) => {
                const active = selectedMantraCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedMantraCategory(cat)}
                    className={`btn-3d px-3 py-1 text-[11px] font-semibold rounded-xl border transition-all ${
                      active
                        ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white border-violet-600'
                        : 'bg-white dark:bg-slate-800 text-stone-700 dark:text-slate-300 border-violet-200 dark:border-slate-700'
                    }`}
                  >
                    {cat === 'All' ? 'All Types' : cat}
                  </button>
                );
              })}
            </div>
          )}

          {filteredPresets.length === 0 ? (
            <div className="widget-3d-tile p-4 rounded-xl bg-gradient-to-r from-violet-50 via-fuchsia-50/50 to-amber-50/50 dark:bg-slate-800/70 border border-violet-200 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs text-stone-700 dark:text-slate-300">
                {searchQuery.trim()
                  ? `No preset matched "${searchQuery}". You can still set it as your active chant or prayer right away.`
                  : 'No mantra matched this type filter. Try switching to All Types.'}
              </p>
              {searchQuery.trim() && (
                <button
                  type="button"
                  onClick={() => {
                    setPhrase(searchQuery.trim().slice(0, 120));
                    setSearchQuery('');
                    setStatusMessage(`Loaded "${searchQuery.trim()}" into your active counter.`);
                  }}
                  className="btn-3d px-3.5 py-2 text-xs font-semibold rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shrink-0"
                >
                  Use &ldquo;{searchQuery.trim()}&rdquo; Now
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[360px] overflow-y-auto pr-1">
              {filteredPresets.map(({ preset, traditionLabel }) => {
                const isSelected = preset.id === selectedPresetId;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSelectPreset(preset)}
                    className={`widget-3d-tile text-left p-3.5 rounded-xl border ${
                      isSelected
                        ? 'bg-gradient-to-br from-violet-100 via-fuchsia-50 to-amber-100/80 dark:from-violet-950/60 dark:to-indigo-950/50 border-violet-500 dark:border-violet-400'
                        : 'bg-gradient-to-br from-white to-violet-50/50 dark:from-slate-800/80 dark:to-slate-800/50 border-violet-200/80 dark:border-slate-700'
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="text-sm font-semibold text-stone-900 dark:text-slate-100 leading-snug">
                        {preset.phrase}
                      </p>
                      <span className="text-xs font-mono font-semibold text-violet-700 dark:text-violet-300 shrink-0 tabular-nums">
                        {preset.recommendedTarget}
                      </span>
                    </div>
                    <p className="text-xs text-stone-600 dark:text-slate-400 mt-1 leading-relaxed">
                      {[traditionLabel, preset.category, preset.meaning].filter(Boolean).join(' · ')}
                    </p>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Religion-Specific Counting Tap Sounds Selector */}
        <div className="widget-3d-tile mb-6 p-4 rounded-2xl bg-gradient-to-br from-amber-50/80 via-white to-rose-50/65 dark:from-slate-800/70 dark:to-slate-900/70 border border-amber-200/85 dark:border-slate-700">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
                <Bell className="w-3.5 h-3.5" />
                <span>
                  {searchQuery.trim()
                    ? `Matching Counting Sounds (${filteredCountSounds.length})`
                    : showAllCountSounds
                      ? `All Traditions Counting Sounds (${ALL_COUNT_SOUNDS.length})`
                      : `${traditionDisplayName} Counting Sounds (${traditionCountSounds.length})`}
                </span>
              </h2>
              <p className="text-xs text-stone-600 dark:text-slate-400 mt-0.5">
                Pick the bell, bead, chime, or pulse played each time a repetition is counted (clicking previews the sound).
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-2 text-xs text-stone-700 dark:text-slate-300 font-medium">
                <span>Tap Sound Vol</span>
                <input
                  type="range"
                  min={0.2}
                  max={1.1}
                  step={0.05}
                  value={countSoundVolume}
                  onChange={(e) => setCountSoundVolume(Number(e.target.value))}
                  className="w-20 accent-amber-600"
                  aria-label="Counting sound volume"
                />
                <span className="font-mono tabular-nums w-9 text-right">
                  {Math.round(countSoundVolume * 100)}%
                </span>
              </label>
              <button
                type="button"
                onClick={() => playCountSound(selectedCountSound.id, true, countSoundVolume)}
                className="btn-3d px-2.5 py-1 text-xs font-semibold rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 text-white"
              >
                Test Goal Chime
              </button>
              <button
                type="button"
                onClick={() => setShowAllCountSounds((v) => !v)}
                className="text-xs font-semibold text-amber-800 dark:text-amber-300 hover:underline whitespace-nowrap"
              >
                {showAllCountSounds ? `Only ${traditionDisplayName}` : 'Explore All Traditions'}
              </button>
            </div>
          </div>

          {filteredCountSounds.length === 0 ? (
            <p className="text-xs text-stone-500 dark:text-slate-400">
              No counting sound matched &ldquo;{searchQuery}&rdquo;.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {filteredCountSounds.map((snd) => {
                const active = snd.id === selectedCountSound.id;
                return (
                  <button
                    key={snd.id}
                    type="button"
                    onClick={() => handleSelectCountSound(snd)}
                    className={`widget-3d-tile text-left p-3 rounded-xl border transition-all ${
                      active
                        ? 'bg-gradient-to-br from-amber-500 via-orange-500 to-rose-500 text-white border-amber-600'
                        : 'bg-white dark:bg-slate-900 border-amber-200/80 dark:border-slate-700 text-stone-900 dark:text-slate-100 hover:border-amber-400'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold leading-snug">{snd.label}</span>
                      <Bell className={`w-3.5 h-3.5 shrink-0 ${active ? 'opacity-100' : 'opacity-50'}`} />
                    </div>
                    <p
                      className={`text-[11px] mt-1 leading-relaxed ${
                        active ? 'text-amber-50' : 'text-stone-600 dark:text-slate-400'
                      }`}
                    >
                      {showAllCountSounds || searchQuery.trim()
                        ? `${snd.tradition === 'none' ? 'Atheist' : RELIGION_LABELS[snd.tradition]} · ${snd.description}`
                        : snd.description}
                    </p>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Soft Tones by Tradition Selector */}
        <div className="widget-3d-tile mb-6 p-4 rounded-2xl bg-gradient-to-br from-violet-50/80 via-white to-cyan-50/75 dark:from-slate-800/60 dark:to-slate-800/60 border border-violet-200/80 dark:border-slate-700">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-violet-900 dark:text-violet-300">
                {searchQuery.trim()
                  ? `Matching Soft Tones (${filteredTones.length})`
                  : showAllTones
                    ? `All Traditions Soft Tones (${ALL_SOFT_TONES.length})`
                    : `${traditionDisplayName} Soft Tones (${traditionTones.length})`}
              </h2>
              <p className="text-xs text-stone-600 dark:text-slate-400">
                Select any soft background tone for your session; clicking again pauses playback.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <label className="inline-flex items-center gap-2 text-xs text-stone-700 dark:text-slate-300 font-medium">
                <span>Soft Volume</span>
                <input
                  type="range"
                  min={0.15}
                  max={1}
                  step={0.05}
                  value={toneVolume}
                  onChange={(e) => handleVolumeChange(Number(e.target.value))}
                  className="w-24 accent-violet-600"
                  aria-label="Soft tone volume"
                />
                <span className="font-mono tabular-nums w-8 text-right">
                  {Math.round(toneVolume * 100)}%
                </span>
              </label>
              <button
                type="button"
                onClick={() => setShowAllTones((v) => !v)}
                className="text-xs font-semibold text-violet-700 dark:text-violet-300 hover:underline whitespace-nowrap"
              >
                {showAllTones ? `Only ${traditionDisplayName}` : 'Explore All Traditions'}
              </button>
            </div>
          </div>

          {filteredTones.length === 0 ? (
            <p className="text-xs text-stone-500 dark:text-slate-400">
              No soft tone name matched &ldquo;{searchQuery}&rdquo;. Clear search to see all {traditionDisplayName} tones.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {filteredTones.map((tone) => {
                const active = tone.id === selectedTone.id;
                const playing = active && ambientOn;
                return (
                  <button
                    key={tone.id}
                    type="button"
                    onClick={() => handleSelectTone(tone)}
                    className={`widget-3d-tile text-left p-3 rounded-xl border transition-all ${
                      playing
                        ? 'bg-gradient-to-br from-violet-600 via-purple-600 to-indigo-600 text-white border-violet-600'
                        : active
                          ? 'bg-gradient-to-br from-teal-100/80 to-cyan-50 dark:from-teal-950/50 dark:to-slate-900 border-teal-500 dark:border-teal-400 text-stone-900 dark:text-slate-100'
                          : 'bg-white dark:bg-slate-900 border-violet-100 dark:border-slate-700 text-stone-900 dark:text-slate-100 hover:border-violet-400'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold leading-snug">{tone.label}</span>
                      {playing ? (
                        <Volume2 className="w-3.5 h-3.5 shrink-0" />
                      ) : (
                        <Play className="w-3 h-3 shrink-0 opacity-60" />
                      )}
                    </div>
                    <p
                      className={`text-[11px] mt-1 leading-relaxed ${
                        playing ? 'text-violet-100' : 'text-stone-600 dark:text-slate-400'
                      }`}
                    >
                      {showAllTones || searchQuery.trim()
                        ? `${tone.tradition === 'none' ? 'Atheist' : RELIGION_LABELS[tone.tradition]} · ${tone.description}`
                        : tone.description}
                    </p>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Task Completed Banner */}
        {taskCompleted && (
          <div
            role="status"
            aria-live="polite"
            className="widget-3d-tile mb-6 p-4 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-600 text-white border border-emerald-400 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3">
              <Sparkles className="w-6 h-6 text-amber-200 shrink-0" />
              <div>
                <p className="text-base font-bold">
                  Task Completed! ({count} / {targetCount} {config.unitName})
                </p>
                <p className="text-xs text-emerald-50">
                  Your {traditionDisplayName} goal is finished. Save your session to claim +10 Growth Coins.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleFinishSession}
                disabled={saving}
                className="btn-3d px-4 py-2 text-xs font-bold rounded-xl bg-white text-emerald-800 hover:bg-emerald-50"
              >
                {saving ? 'Saving...' : 'Save Completed Task (+10 Coins)'}
              </button>
              <button
                type="button"
                onClick={handleResetSession}
                className="btn-3d px-3 py-2 text-xs font-semibold rounded-xl bg-emerald-700/70 text-white border border-emerald-300/40"
              >
                New Round
              </button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Interactive 3D Sculpted Bead / Cycle Orb */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center py-4">
            <button
              type="button"
              onClick={handleManualTap}
              className={`orb-3d relative w-64 h-64 rounded-full flex items-center justify-center border-2 focus:outline-none focus:ring-2 focus:ring-violet-600 ${
                taskCompleted
                  ? 'bg-gradient-to-br from-emerald-50 via-teal-50 to-amber-50 dark:from-emerald-950/60 dark:to-slate-900 border-emerald-400'
                  : 'bg-gradient-to-br from-white via-violet-50 to-amber-50 dark:from-slate-800 dark:via-indigo-950/70 dark:to-slate-900 border-violet-300/80 dark:border-violet-600/60'
              }`}
              aria-label={config.tapLabel}
            >
              <svg viewBox="0 0 200 200" className="absolute inset-0 w-full h-full -rotate-90">
                <circle
                  cx="100"
                  cy="100"
                  r="86"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="6"
                  className="text-stone-200 dark:text-slate-700"
                />
                <circle
                  cx="100"
                  cy="100"
                  r="86"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={2 * Math.PI * 86}
                  strokeDashoffset={2 * Math.PI * 86 * (1 - progressFraction)}
                  className={
                    taskCompleted
                      ? 'text-emerald-500 transition-all duration-150'
                      : 'text-teal-700 dark:text-teal-400 transition-all duration-150'
                  }
                />
              </svg>
              <div className="relative text-center space-y-1 px-6">
                <p className="font-mono text-5xl font-semibold text-stone-900 dark:text-slate-100 tabular-nums">
                  {count}
                </p>
                <p className="text-xs font-mono text-stone-500 dark:text-slate-400 tabular-nums">
                  / {targetCount} {config.unitName}
                </p>
                <p className="text-xs font-semibold text-teal-700 dark:text-teal-300 pt-1">
                  {taskCompleted ? 'Task Completed!' : config.tapLabel}
                </p>
              </div>
            </button>

            {/* Quick Manual +/- Controls */}
            <div className="mt-4 flex items-center gap-2">
              <button
                type="button"
                onClick={handleUndoOne}
                disabled={count < 1}
                className="btn-3d inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-xl border border-stone-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-stone-700 dark:text-slate-200 disabled:opacity-40"
              >
                <Minus className="w-3.5 h-3.5" />
                <span>-1</span>
              </button>
              <button
                type="button"
                onClick={handleManualTap}
                className="btn-3d inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold rounded-xl bg-gradient-to-r from-violet-600 to-teal-600 text-white"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Manual +1 Count</span>
              </button>
            </div>

            {tasbihPhaseLabel && (
              <p className="mt-3 text-xs font-semibold text-teal-700 dark:text-teal-300 text-center">
                {tasbihPhaseLabel}
              </p>
            )}

            <div className="mt-4 flex items-center gap-4 text-xs font-mono text-stone-600 dark:text-slate-400 tabular-nums">
              <span>Focus Timer: {formatDuration(secondsElapsed)}</span>
              <button
                type="button"
                onClick={() => setTimerRunning((r) => !r)}
                className="inline-flex items-center gap-1 text-teal-700 dark:text-teal-300 hover:underline"
              >
                {timerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{timerRunning ? 'Pause' : 'Start'}</span>
              </button>
              <button
                type="button"
                onClick={handleResetSession}
                className="inline-flex items-center gap-1 text-stone-500 hover:text-stone-800 dark:hover:text-slate-200"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>
          </div>

          {/* Counting Modes (Manual + Voice Auto-Count + Auto-Chant Rhythm) */}
          <div className="lg:col-span-7 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
              <div className="sm:col-span-7">
                <label className="block text-xs font-medium text-stone-700 dark:text-slate-300 mb-1">
                  Active Chant, Prayer, or Focus Phrase
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    maxLength={120}
                    value={phrase}
                    onChange={(e) => setPhrase(e.target.value)}
                    className="widget-3d-tile w-full px-3 py-2 text-sm rounded-xl border border-stone-200 dark:border-slate-700 bg-stone-50 dark:bg-slate-800 text-stone-900 dark:text-slate-100"
                  />
                  <button
                    type="button"
                    onClick={handleListenPhrase}
                    title="Listen to phrase pronunciation"
                    className={`btn-3d inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border shrink-0 transition-colors ${
                      speakingPhrase
                        ? 'bg-gradient-to-r from-teal-600 to-emerald-600 text-white border-teal-600'
                        : 'bg-white dark:bg-slate-800 text-stone-700 dark:text-slate-200 border-stone-200 dark:border-slate-700'
                    }`}
                  >
                    <Headphones className="w-3.5 h-3.5" />
                    <span>{speakingPhrase ? 'Stop' : 'Listen'}</span>
                  </button>
                </div>
              </div>
              <div className="sm:col-span-5">
                <label className="block text-xs font-medium text-stone-700 dark:text-slate-300 mb-1">
                  {config.unitName} Target
                </label>
                <select
                  value={targetCount}
                  onChange={(e) => {
                    const nextTarget = Number(e.target.value);
                    setTargetCount(nextTarget);
                    if (countRef.current < nextTarget) {
                      completedAnnouncedRef.current = false;
                      setTaskCompleted(false);
                    }
                  }}
                  className="widget-3d-tile w-full px-3 py-2 text-sm font-mono rounded-xl border border-stone-200 dark:border-slate-700 bg-stone-50 dark:bg-slate-800 text-stone-900 dark:text-slate-100"
                >
                  {targetOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* 3-Way Counting Mode Panel */}
            <div className="widget-3d-tile p-4 rounded-2xl bg-gradient-to-br from-indigo-50/75 via-white to-teal-50/75 dark:from-slate-800/70 dark:to-slate-800/50 border border-indigo-200/80 dark:border-slate-700 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-indigo-800 dark:text-indigo-300">
                  Choose Counting Method
                </span>
                <label className="inline-flex items-center gap-2 text-xs font-medium text-stone-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={announceTaskCompleted}
                    onChange={(e) => setAnnounceTaskCompleted(e.target.checked)}
                    className="rounded accent-teal-600"
                  />
                  <span>Say &ldquo;Task completed&rdquo; when target finishes</span>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    stopAutoChant();
                    stopVoiceCounter();
                    setCountingMode('manual');
                  }}
                  className={`widget-3d-tile p-3 rounded-xl border text-left ${
                    countingMode === 'manual' && !voiceCounterActive && !autoChantActive
                      ? 'bg-gradient-to-br from-violet-600 to-indigo-600 text-white border-violet-600'
                      : 'bg-white dark:bg-slate-900 border-stone-200 dark:border-slate-700 text-stone-800 dark:text-slate-100'
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-xs font-semibold">
                    <Hand className="w-4 h-4 shrink-0" />
                    <span>Manual Tap</span>
                  </div>
                  <p
                    className={`text-[11px] mt-1 ${
                      countingMode === 'manual' && !voiceCounterActive && !autoChantActive
                        ? 'text-violet-100'
                        : 'text-stone-500 dark:text-slate-400'
                    }`}
                  >
                    Tap the 3D orb or +1 button for every repetition.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={toggleVoiceCounter}
                  className={`widget-3d-tile p-3 rounded-xl border text-left ${
                    voiceCounterActive
                      ? 'bg-gradient-to-br from-rose-600 to-red-600 text-white border-rose-600'
                      : countingMode === 'voice'
                        ? 'bg-gradient-to-br from-teal-600 to-emerald-600 text-white border-teal-600'
                        : 'bg-white dark:bg-slate-900 border-stone-200 dark:border-slate-700 text-stone-800 dark:text-slate-100'
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-xs font-semibold">
                    {voiceCounterActive ? (
                      <MicOff className="w-4 h-4 shrink-0" />
                    ) : (
                      <Mic className="w-4 h-4 shrink-0" />
                    )}
                    <span>{voiceCounterActive ? 'Stop Mic Counting' : 'Auto by Voice (Mic)'}</span>
                  </div>
                  <p
                    className={`text-[11px] mt-1 ${
                      voiceCounterActive || countingMode === 'voice'
                        ? 'text-teal-50'
                        : 'text-stone-500 dark:text-slate-400'
                    }`}
                  >
                    Chant out loud; each phrase counts automatically.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={handleToggleAutoChant}
                  className={`widget-3d-tile p-3 rounded-xl border text-left ${
                    autoChantActive
                      ? 'bg-gradient-to-br from-amber-500 to-orange-600 text-white border-amber-600'
                      : countingMode === 'auto'
                        ? 'bg-gradient-to-br from-amber-100 to-orange-100 dark:from-amber-950/60 dark:to-slate-900 border-amber-400 text-stone-900 dark:text-slate-100'
                        : 'bg-white dark:bg-slate-900 border-stone-200 dark:border-slate-700 text-stone-800 dark:text-slate-100'
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-xs font-semibold">
                    <Repeat className="w-4 h-4 shrink-0" />
                    <span>{autoChantActive ? 'Pause Auto-Chant' : 'Auto-Chant & Count'}</span>
                  </div>
                  <p
                    className={`text-[11px] mt-1 ${
                      autoChantActive ? 'text-amber-50' : 'text-stone-500 dark:text-slate-400'
                    }`}
                  >
                    App chants &amp; counts automatically step by step.
                  </p>
                </button>
              </div>

              {/* Voice Mic Calibration & Sensitivity */}
              <div className="p-3 rounded-xl bg-white/85 dark:bg-slate-900/60 border border-stone-200/80 dark:border-slate-700 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-stone-800 dark:text-slate-200">
                    Voice Detection ({samplesRecorded}/3 samples calibrated)
                  </p>
                  <div className="flex items-center gap-3">
                    <label className="inline-flex items-center gap-1.5 text-xs text-stone-600 dark:text-slate-300">
                      <span>Sensitivity</span>
                      <input
                        type="range"
                        min={0.015}
                        max={0.12}
                        step={0.005}
                        value={voiceThreshold}
                        onChange={(e) => setVoiceThreshold(Number(e.target.value))}
                        className="w-20 accent-teal-600"
                        aria-label="Voice detection threshold"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={handleRecordSample}
                      className="btn-3d px-2.5 py-1 text-xs font-medium rounded-lg border border-stone-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-stone-800 dark:text-slate-100"
                    >
                      Calibrate Voice
                    </button>
                  </div>
                </div>
                {voiceCounterActive && (
                  <div className="h-2.5 rounded-full bg-stone-200 dark:bg-slate-700 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-teal-500 to-emerald-500 transition-all duration-75"
                      style={{ width: `${Math.round(micLevel * 100)}%` }}
                    />
                  </div>
                )}
              </div>

              {/* Auto-Chant Pace & Spoken Recitation Settings */}
              <div className="p-3 rounded-xl bg-white/85 dark:bg-slate-900/60 border border-stone-200/80 dark:border-slate-700 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3">
                  <label className="inline-flex items-center gap-2 text-xs font-medium text-stone-700 dark:text-slate-200">
                    <span>Auto-Chant Pace</span>
                    <select
                      value={autoChantPaceMs}
                      onChange={(e) => setAutoChantPaceMs(Number(e.target.value))}
                      className="px-2 py-1 text-xs rounded-lg border border-stone-200 dark:border-slate-600 bg-stone-50 dark:bg-slate-800"
                    >
                      <option value={1500}>Brisk (1.5s)</option>
                      <option value={2500}>Balanced (2.5s)</option>
                      <option value={4000}>Calm Slow (4s)</option>
                    </select>
                  </label>
                  <label className="inline-flex items-center gap-1.5 text-xs text-stone-700 dark:text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={autoChantSpeakPhrase}
                      onChange={(e) => setAutoChantSpeakPhrase(e.target.checked)}
                      className="rounded accent-amber-600"
                    />
                    <span>Recite active phrase aloud each count</span>
                  </label>
                </div>
                <button
                  type="button"
                  onClick={handleToggleAutoChant}
                  className={`btn-3d inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-xl ${
                    autoChantActive
                      ? 'bg-gradient-to-r from-rose-600 to-red-600 text-white'
                      : 'bg-gradient-to-r from-amber-500 to-orange-500 text-white'
                  }`}
                >
                  {autoChantActive ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>{autoChantActive ? 'Stop Auto-Chant' : 'Start Auto-Chant'}</span>
                </button>
              </div>
            </div>

            {statusMessage && (
              <p className="text-xs font-semibold text-teal-700 dark:text-teal-300">
                {statusMessage}
              </p>
            )}

            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleFinishSession}
                disabled={count < 1 || saving}
                className="btn-3d inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-xl bg-gradient-to-r from-violet-600 via-purple-600 to-teal-600 text-white disabled:opacity-50"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{saving ? 'Saving...' : 'Complete & Save Session (+10 Coins)'}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Recent Sessions */}
      <section className="widget-3d bg-gradient-to-br from-white via-violet-50/30 to-sky-50/30 dark:from-slate-900 dark:to-slate-900 border border-violet-200/70 dark:border-slate-700 rounded-2xl p-6 space-y-3">
        <h2 className="text-lg font-semibold text-stone-900 dark:text-slate-100">
          Recent Sessions
        </h2>
        {sessions.length === 0 ? (
          <p className="text-sm text-stone-500 dark:text-slate-400">
            Completed chanting, prayer, dhikr, or breath-focus sessions will appear here.
          </p>
        ) : (
          <div className="divide-y divide-stone-200 dark:divide-slate-800">
            {sessions.slice(0, 8).map((s) => (
              <div key={s.id} className="py-2.5 flex items-center justify-between gap-4 text-sm">
                <div>
                  <p className="font-medium text-stone-900 dark:text-slate-100">
                    {s.mantraOrFocus}
                  </p>
                  <p className="text-xs text-stone-500 dark:text-slate-400">
                    Method: {s.method} · Duration: {formatDuration(s.durationSeconds)}
                  </p>
                </div>
                <span className="font-mono text-sm font-semibold text-teal-700 dark:text-teal-300 tabular-nums">
                  {s.count} / {s.targetCount}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
