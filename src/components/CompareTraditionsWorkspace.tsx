import { useEffect, useMemo, useState } from 'react';
import { Scale, Search, Volume2, X } from 'lucide-react';
import { RELIGION_LABELS, type LanguageId, type ReligionId, type VoiceName } from '../types/app';
import { speakGuidanceText } from '../utils/cryptoAndAudio';

interface VerifiedQuoteItem {
  id: string;
  tradition: ReligionId;
  source: string;
  reference: string;
  text: string;
  simpleMeaning: string;
  themes: string[];
}

interface CompareTraditionsWorkspaceProps {
  language: LanguageId;
  voiceName: VoiceName;
}

const THEMES = [
  { id: 'all', label: 'All Values' },
  { id: 'kindness', label: 'Kindness' },
  { id: 'forgiveness', label: 'Forgiveness' },
  { id: 'duty', label: 'Duty & Integrity' },
  { id: 'charity', label: 'Charity & Service' },
  { id: 'anger', label: 'Managing Anger' },
  { id: 'stress', label: 'Peace in Hardship' },
];

const TRADITION_CARD_ACCENTS: Partial<Record<ReligionId, string>> = {
  hindu: 'border-amber-200 dark:border-amber-900/50 bg-gradient-to-br from-white via-amber-50/40 to-orange-50/30 dark:from-slate-900 dark:to-slate-900',
  muslim: 'border-emerald-200 dark:border-emerald-900/50 bg-gradient-to-br from-white via-emerald-50/40 to-teal-50/30 dark:from-slate-900 dark:to-slate-900',
  christian: 'border-sky-200 dark:border-sky-900/50 bg-gradient-to-br from-white via-sky-50/40 to-indigo-50/30 dark:from-slate-900 dark:to-slate-900',
  buddhist: 'border-yellow-200 dark:border-yellow-900/50 bg-gradient-to-br from-white via-yellow-50/40 to-amber-50/30 dark:from-slate-900 dark:to-slate-900',
  sikh: 'border-orange-200 dark:border-orange-900/50 bg-gradient-to-br from-white via-orange-50/40 to-amber-50/30 dark:from-slate-900 dark:to-slate-900',
  jain: 'border-violet-200 dark:border-violet-900/50 bg-gradient-to-br from-white via-violet-50/40 to-purple-50/30 dark:from-slate-900 dark:to-slate-900',
  none: 'border-cyan-200 dark:border-cyan-900/50 bg-gradient-to-br from-white via-cyan-50/40 to-slate-50 dark:from-slate-900 dark:to-slate-900',
};

export function CompareTraditionsWorkspace({
  language,
  voiceName,
}: CompareTraditionsWorkspaceProps) {
  const [selectedTheme, setSelectedTheme] = useState('kindness');
  const [searchQuery, setSearchQuery] = useState('');
  const [items, setItems] = useState<VerifiedQuoteItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  // When searching by keyword, query across all themes so matching verses are never missed
  const effectiveThemeQuery = searchQuery.trim() ? 'all' : selectedTheme;

  useEffect(() => {
    let active = true;
    setLoading(true);
    setErrorMsg('');
    fetch(`/api/scriptures?theme=${encodeURIComponent(effectiveThemeQuery)}`)
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.error || 'Failed to load verified quotes.');
        return d;
      })
      .then((data) => {
        if (active) setItems(data.items || []);
      })
      .catch((err) => {
        if (active) setErrorMsg(err instanceof Error ? err.message : 'Unable to load quotes.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [effectiveThemeQuery]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) => {
      const traditionName = RELIGION_LABELS[item.tradition] || item.tradition;
      const haystack = [
        traditionName,
        item.source,
        item.reference,
        item.text,
        item.simpleMeaning,
        ...item.themes,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [items, searchQuery]);

  return (
    <div className="space-y-6">
      <section className="widget-3d bg-gradient-to-br from-white via-indigo-50/70 to-sky-50/65 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950/40 border border-indigo-300/75 dark:border-slate-700 rounded-2xl p-6 space-y-4">
        <div className="flex items-start gap-3">
          <span className="btn-3d p-2.5 rounded-xl bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 text-white shrink-0">
            <Scale className="w-5 h-5" />
          </span>
          <div>
            <h1 className="text-2xl font-semibold text-stone-900 dark:text-slate-100">
              Compare Human Values Across Traditions
            </h1>
            <p className="text-sm text-stone-600 dark:text-slate-400">
              Explore verified verses and scientific research side-by-side. Presented respectfully with zero ranking, zero judgment, and zero conversion pressure.
            </p>
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search className="w-4 h-4 text-indigo-600 dark:text-indigo-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by religion, scripture, theme, or keyword (e.g., Gita, Quran, Bible, Buddha, forgiveness, anger)..."
            aria-label="Search scriptures and human values across traditions"
            className="widget-3d-tile w-full pl-10 pr-10 py-2.5 text-sm rounded-xl border border-indigo-200 dark:border-slate-700 bg-white/95 dark:bg-slate-800 text-stone-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear comparison search"
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-md text-stone-400 hover:text-stone-700 dark:hover:text-slate-200"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Theme Filter */}
        <div className="flex flex-wrap items-center gap-2">
          {THEMES.map((t) => {
            const active = !searchQuery.trim() && selectedTheme === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedTheme(t.id);
                }}
                className={`btn-3d px-3.5 py-2 text-xs font-semibold rounded-xl border transition-all whitespace-nowrap ${
                  active
                    ? 'bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 text-white border-indigo-600'
                    : 'bg-white dark:bg-slate-800 text-stone-700 dark:text-slate-300 border-indigo-200 dark:border-slate-700'
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>
      </section>

      {errorMsg && (
        <p className="text-sm text-red-600 dark:text-red-400">{errorMsg}</p>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-44 rounded-xl bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 animate-pulse"
            />
          ))}
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-indigo-100 dark:border-slate-800 rounded-2xl p-8 text-center space-y-3">
          <p className="text-sm text-stone-600 dark:text-slate-400">
            No verified quotes matched &ldquo;{searchQuery}&rdquo;.
          </p>
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="px-4 py-2 text-xs font-semibold rounded-xl bg-indigo-600 text-white hover:bg-indigo-700"
          >
            Reset Search
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredItems.map((item) => {
            const cardStyle =
              TRADITION_CARD_ACCENTS[item.tradition] ||
              'border-stone-200 dark:border-slate-800 bg-white dark:bg-slate-900';
            return (
              <article
                key={item.id}
                className={`widget-3d-tile border rounded-2xl p-5 flex flex-col justify-between gap-4 ${cardStyle}`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs text-stone-500 dark:text-slate-400">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-semibold text-indigo-800 dark:text-indigo-300">
                        {RELIGION_LABELS[item.tradition] || item.tradition}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{item.source}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        speakGuidanceText(
                          `${item.source}, ${item.reference}. ${item.text} ${item.simpleMeaning}`,
                          language,
                          voiceName
                        )
                      }
                      className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 dark:text-teal-300 hover:underline shrink-0"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>Speak</span>
                    </button>
                  </div>

                  <p className="font-mono text-xs text-stone-500 dark:text-slate-400">
                    {item.reference}
                  </p>
                  <p className="font-display text-base text-stone-900 dark:text-slate-100 leading-relaxed">
                    &ldquo;{item.text}&rdquo;
                  </p>
                </div>

                <p className="text-xs text-stone-600 dark:text-slate-300 pt-3 border-t border-stone-200/60 dark:border-slate-800">
                  Simple meaning: {item.simpleMeaning}
                </p>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
