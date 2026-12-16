import { useEffect, useMemo, useState } from 'react';
import {
  Wind,
  AlertCircle,
  Play,
  Pause,
  RotateCcw,
  Search,
  Sparkles,
  CheckCircle2,
  ShieldAlert,
  Loader2,
} from 'lucide-react';
import { YOGA_ASANAS, type YogaAsanaItem } from '../data/catalog';
import type { LanguageId, UserPath, VoiceName } from '../types/app';
import { playSoftBell } from '../utils/cryptoAndAudio';
import { YogaVideoPlayer } from './YogaVideoPlayer';

interface WellnessWorkspaceProps {
  userPath: UserPath;
  language?: LanguageId;
  voiceName?: VoiceName;
}

type CategoryFilter = 'All' | YogaAsanaItem['category'];

const CATEGORIES: CategoryFilter[] = [
  'All',
  'Standing',
  'Seated & Meditation',
  'Floor & Backbend',
  'Flow',
];

export function WellnessWorkspace({
  userPath,
  language = 'en',
  voiceName = 'Kore',
}: WellnessWorkspaceProps) {
  const [customPoses, setCustomPoses] = useState<YogaAsanaItem[]>([]);
  const [selectedPose, setSelectedPose] = useState<YogaAsanaItem>(YOGA_ASANAS[0]);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('All');
  const [searchingAi, setSearchingAi] = useState(false);
  const [searchNotice, setSearchNotice] = useState('');

  // Guided meditation timer
  const [meditationMinutes, setMeditationMinutes] = useState(5);
  const [secondsLeft, setSecondsLeft] = useState(5 * 60);
  const [running, setRunning] = useState(false);
  const [breathPhase, setBreathPhase] = useState<'Inhale (4s)' | 'Hold (2s)' | 'Exhale (6s)'>(
    'Inhale (4s)'
  );

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          playSoftBell(true, 'bowl');
          return 0;
        }
        const elapsed = meditationMinutes * 60 - prev;
        const cycle = elapsed % 12;
        if (cycle < 4) setBreathPhase('Inhale (4s)');
        else if (cycle < 6) setBreathPhase('Hold (2s)');
        else setBreathPhase('Exhale (6s)');
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, meditationMinutes]);

  const allPoses = useMemo(() => [...customPoses, ...YOGA_ASANAS], [customPoses]);

  const filteredPoses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allPoses.filter((pose) => {
      if (categoryFilter !== 'All' && pose.category !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        pose.name,
        pose.sanskritName,
        pose.category,
        ...pose.keywords,
        ...pose.benefits,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [allPoses, searchQuery, categoryFilter]);

  const handleSearchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    setSearchNotice('');

    // 1. Check exact/partial match in local + custom pose library first
    const lower = q.toLowerCase();
    const exactMatch = allPoses.find(
      (p) =>
        p.name.toLowerCase() === lower ||
        p.sanskritName.toLowerCase() === lower ||
        p.name.toLowerCase().includes(lower) ||
        p.sanskritName.toLowerCase().includes(lower) ||
        p.keywords.some((k) => k.toLowerCase() === lower || lower.includes(k.toLowerCase()))
    );

    if (exactMatch) {
      setSelectedPose(exactMatch);
      setCategoryFilter('All');
      setSearchNotice(`Loaded animated video for "${exactMatch.name}".`);
      return;
    }

    // 2. Otherwise request AI-generated keyframe animation for any custom yoga/meditation search
    await generateCustomAnimatedPose(q);
  };

  const generateCustomAnimatedPose = async (queryText: string) => {
    const clean = queryText.trim();
    if (!clean || searchingAi) return;
    setSearchingAi(true);
    setSearchNotice('');
    try {
      const resp = await fetch('/api/ai/yoga-pose', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: clean }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || 'Could not generate animated pose.');
      }

      const validCategory: YogaAsanaItem['category'] =
        data.category === 'Standing' ||
        data.category === 'Seated & Meditation' ||
        data.category === 'Floor & Backbend' ||
        data.category === 'Flow'
          ? data.category
          : 'Flow';

      const newPose: YogaAsanaItem = {
        id: `custom-pose-${Date.now()}`,
        name: String(data.name || clean),
        sanskritName: String(data.sanskritName || 'Custom Asana'),
        category: validCategory,
        duration: String(data.duration || '30–60 sec'),
        difficulty: data.difficulty === 'Moderate' ? 'Moderate' : 'Gentle',
        keywords: [clean.toLowerCase()],
        poseKey: 'custom',
        benefits: Array.isArray(data.benefits) ? data.benefits : ['Supports gentle mobility & focus'],
        steps: Array.isArray(data.steps) ? data.steps : ['Move slowly with steady breathing.'],
        mistakes: Array.isArray(data.mistakes) ? data.mistakes : ['Forcing range of motion'],
        avoidIf: String(
          data.avoidIf || 'Move gently within comfort and consult a qualified doctor if needed.'
        ),
        keyframes: Array.isArray(data.keyframes) ? data.keyframes : YOGA_ASANAS[0].keyframes,
      };

      setCustomPoses((prev) => [newPose, ...prev]);
      setSelectedPose(newPose);
      setCategoryFilter('All');
      setSearchNotice(`Created animated video guide for "${newPose.name}".`);
    } catch (err) {
      setSearchNotice(
        err instanceof Error ? err.message : 'Unable to animate that search right now.'
      );
    } finally {
      setSearchingAi(false);
    }
  };

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;

  return (
    <div className="space-y-6">
      {/* Safety Note Banner */}
      <div className="widget-3d-tile p-4 rounded-2xl bg-gradient-to-r from-amber-100/80 via-orange-50 to-rose-100/70 dark:from-amber-950/40 dark:via-orange-950/30 dark:to-rose-950/30 border border-amber-300 dark:border-amber-800 flex items-start gap-3 text-xs text-amber-950 dark:text-amber-200">
        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
        <p>
          General wellness, gentle yoga movement, and mindfulness guidance only — not medical treatment or diagnosis. Always consult a qualified doctor before starting new physical or Ayurvedic practices.
        </p>
      </div>

      {/* Guided Breathing & Meditation Timer Hero */}
      <section className="widget-3d bg-gradient-to-br from-teal-600 via-emerald-600 to-indigo-700 text-white rounded-2xl p-6 border border-teal-400/50">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="flex items-center gap-2 text-xs text-amber-200 font-semibold">
              <Wind className="w-4 h-4" />
              <span>Guided Paced Breathing (4-2-6 Rhythm)</span>
            </div>
            <h1 className="text-2xl font-semibold text-white">
              {userPath === 'atheist'
                ? 'Mindfulness, Stress Regulation & Animated Movement'
                : 'Yoga Asanas, Animated Guide & Meditation'}
            </h1>
            <p className="text-sm text-teal-50/90">
              Search any yoga asana or meditation posture below to watch an animated step-by-step demonstration, or begin a calm breathing timer.
            </p>
            <div className="flex items-center gap-2 pt-2">
              {[3, 5, 10].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    setRunning(false);
                    setMeditationMinutes(m);
                    setSecondsLeft(m * 60);
                  }}
                  className={`btn-3d px-3.5 py-1.5 text-xs font-mono rounded-xl border transition-all ${
                    meditationMinutes === m
                      ? 'bg-gradient-to-r from-amber-400 to-orange-400 text-slate-950 border-amber-300 font-semibold'
                      : 'bg-white/15 text-white border-white/30 hover:bg-white/25'
                  }`}
                >
                  {m} min
                </button>
              ))}
            </div>
          </div>

          <div className="widget-3d-tile flex items-center gap-5 bg-white/15 backdrop-blur-md border border-white/30 rounded-2xl p-5 shrink-0">
            <div className="text-center">
              <p className="font-mono text-3xl font-semibold text-white tabular-nums">
                {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
              </p>
              <p className="text-xs font-medium text-amber-200 mt-1">
                {running ? breathPhase : 'Ready'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setRunning((r) => !r)}
                className="btn-3d px-4 py-2 text-xs font-semibold rounded-xl bg-gradient-to-r from-amber-400 to-orange-400 text-slate-950 inline-flex items-center gap-1.5"
              >
                {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{running ? 'Pause' : 'Start'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setRunning(false);
                  setSecondsLeft(meditationMinutes * 60);
                }}
                className="btn-3d p-2 rounded-xl border border-white/35 bg-white/10 text-white"
                title="Reset timer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Yoga & Meditation Search + Animated Video Player */}
      <section className="widget-3d bg-gradient-to-br from-white via-emerald-50/45 to-cyan-50/55 dark:from-slate-900 dark:via-slate-900 dark:to-emerald-950/25 border border-emerald-200/80 dark:border-slate-700 rounded-2xl p-6 space-y-6">
        <div className="space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
                Search Yoga Asanas &amp; Watch Animated Video
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Type any pose, stretch, or meditation need (e.g., Cobra, Warrior II, Surya Namaskar, Back Pain, Sleep) for an animated step-by-step video.
              </p>
            </div>
          </div>

          {/* Search Bar */}
          <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-teal-600 dark:text-teal-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search any yoga asana or meditation posture (e.g., Cobra, Bridge, Warrior, Back Pain, Sleep)..."
                className="widget-3d-tile w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-teal-200 dark:border-slate-700 bg-white/95 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
            <button
              type="submit"
              disabled={searchingAi}
              className="btn-3d inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 text-white disabled:opacity-60 shrink-0"
            >
              {searchingAi ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
              <span>{searchingAi ? 'Creating Video...' : 'Find & Animate'}</span>
            </button>
          </form>

          {searchNotice && (
            <p className="text-xs font-medium text-teal-700 dark:text-teal-300">{searchNotice}</p>
          )}

          {/* Category Filter + Matching Pose Selector */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`btn-3d px-3.5 py-1.5 text-xs font-semibold rounded-xl border transition-all ${
                    categoryFilter === cat
                      ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white border-indigo-600'
                      : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-indigo-100 dark:border-slate-700'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {filteredPoses.length === 0 ? (
              <div className="widget-3d-tile p-4 rounded-xl bg-amber-50 dark:bg-slate-800/70 border border-amber-200 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-xs text-amber-900 dark:text-amber-200">
                  No built-in preset directly matches &ldquo;{searchQuery}&rdquo;. Click to generate a custom animated yoga video for it.
                </p>
                <button
                  type="button"
                  onClick={() => generateCustomAnimatedPose(searchQuery)}
                  disabled={searchingAi}
                  className="btn-3d px-3.5 py-2 text-xs font-semibold rounded-xl bg-gradient-to-r from-teal-600 to-emerald-600 text-white shrink-0"
                >
                  {searchingAi ? 'Animating...' : `Animate "${searchQuery}"`}
                </button>
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {filteredPoses.map((pose) => {
                  const active = selectedPose.id === pose.id;
                  return (
                    <button
                      key={pose.id}
                      type="button"
                      onClick={() => {
                        setSelectedPose(pose);
                        setSearchNotice('');
                      }}
                      className={`widget-3d-tile px-3.5 py-2 text-xs font-semibold rounded-xl border transition-all ${
                        active
                          ? 'bg-gradient-to-r from-teal-600 via-emerald-600 to-cyan-600 text-white border-teal-600'
                          : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-teal-100 dark:border-slate-700'
                      }`}
                    >
                      <span>{pose.name}</span>
                      <span className={`ml-1.5 opacity-80 ${active ? 'text-amber-100' : 'text-slate-400'}`}>
                        · {pose.sanskritName}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Main Video Stage + Step Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7">
            <YogaVideoPlayer pose={selectedPose} language={language} voiceName={voiceName} />
          </div>

          <div className="lg:col-span-5 space-y-4 text-sm">
            <div className="widget-3d-tile p-4 rounded-2xl bg-gradient-to-br from-indigo-50 via-sky-50 to-teal-50 dark:from-slate-800 dark:to-slate-800 border border-indigo-200 dark:border-slate-700">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  {selectedPose.name}
                </h3>
                <span className="text-xs font-mono text-indigo-700 dark:text-indigo-300">
                  {selectedPose.duration} · {selectedPose.difficulty}
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 mb-3">
                Sanskrit: <span className="font-semibold text-slate-800 dark:text-slate-200">{selectedPose.sanskritName}</span> · Category: {selectedPose.category}
              </p>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-teal-800 dark:text-teal-300 mb-2">
                Step-by-Step Alignment
              </h4>
              <ol className="list-decimal pl-5 space-y-1.5 text-slate-700 dark:text-slate-300 text-xs leading-relaxed">
                {selectedPose.steps.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ol>
            </div>

            <div className="widget-3d-tile p-4 rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50/60 dark:from-emerald-950/30 dark:to-slate-900 border border-emerald-200 dark:border-emerald-900/50 space-y-1.5">
              <h4 className="text-xs font-semibold text-emerald-900 dark:text-emerald-300 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Benefits</span>
              </h4>
              <ul className="list-disc pl-5 space-y-1 text-xs text-emerald-950 dark:text-emerald-200">
                {selectedPose.benefits.map((b, i) => (
                  <li key={i}>{b}</li>
                ))}
              </ul>
            </div>

            <div className="widget-3d-tile p-4 rounded-2xl bg-gradient-to-br from-rose-50 to-amber-50/60 dark:from-rose-950/30 dark:to-slate-900 border border-rose-200 dark:border-rose-900/50 space-y-2">
              <h4 className="text-xs font-semibold text-rose-900 dark:text-rose-300 flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>Common Mistakes &amp; Safety</span>
              </h4>
              <ul className="list-disc pl-5 space-y-1 text-xs text-rose-950 dark:text-rose-200">
                {selectedPose.mistakes.map((m, i) => (
                  <li key={i}>{m}</li>
                ))}
              </ul>
              <p className="text-xs font-medium text-amber-900 dark:text-amber-300 pt-1">
                Avoid or modify if: {selectedPose.avoidIf}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* General Wellness / Psychology & Ayurveda Tips */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="widget-3d-tile bg-gradient-to-br from-amber-100/75 via-orange-50 to-white dark:from-slate-900 dark:to-slate-900 border border-amber-300/75 dark:border-slate-700 rounded-2xl p-5 space-y-2">
          <h3 className="text-base font-semibold text-amber-950 dark:text-amber-200">
            {userPath === 'atheist'
              ? 'Cognitive Stress Reset (CBT Tool)'
              : 'Gentle Daily Routine (Dinacharya Wellness)'}
          </h3>
          <p className="text-xs leading-relaxed text-amber-900/90 dark:text-slate-300">
            {userPath === 'atheist'
              ? 'Write down one worry, separate what is within your direct control from what is outside it, and choose one 10-minute action.'
              : 'Consistent wake times, warm water hydration, a calm unhurried meal without screens, and 10 minutes of evening quiet support everyday balance. Consult a doctor for personal health needs.'}
          </p>
        </div>
        <div className="widget-3d-tile bg-gradient-to-br from-sky-100/75 via-indigo-50 to-white dark:from-slate-900 dark:to-slate-900 border border-sky-300/75 dark:border-slate-700 rounded-2xl p-5 space-y-2">
          <h3 className="text-base font-semibold text-indigo-950 dark:text-sky-200">
            Healthy Digital &amp; Sleep Hygiene
          </h3>
          <p className="text-xs leading-relaxed text-indigo-900/90 dark:text-slate-300">
            Dim screens 45 minutes before sleep, keep notifications silent during reflection or prayer, and take short daylight walks to support steady mood and focus.
          </p>
        </div>
      </section>
    </div>
  );
}
