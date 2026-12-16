import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  CheckSquare,
  Plus,
  Coins,
  Volume2,
  VolumeX,
  Award,
  Search,
  X,
  ChevronLeft,
  ChevronRight,
  Download,
} from 'lucide-react';
import { LIBRARY_ITEMS, STORE_PERKS, type LibraryResourceItem } from '../data/catalog';
import {
  FIELD_LIMITS,
  type GrowthTask,
  type LanguageId,
  type ReligionId,
  type UserPath,
  type VoiceName,
} from '../types/app';
import {
  speakGuidanceText,
  speakQuickAnnouncement,
  stopAllVoicePlayback,
} from '../utils/cryptoAndAudio';

interface LibraryTasksWorkspaceProps {
  userPath: UserPath;
  language: LanguageId;
  voiceName: VoiceName;
  coins: number;
  tasks: GrowthTask[];
  onAddTask: (title: string, category: GrowthTask['category']) => Promise<void>;
  onCompleteTask: (task: GrowthTask) => Promise<void>;
  onRedeemPerk: (costCoins: number, perkTitle: string) => Promise<void>;
}

const EBOOK_RELIGION_TABS: { id: 'all' | ReligionId; label: string }[] = [
  { id: 'all', label: 'All Religions' },
  { id: 'hindu', label: 'Hindu' },
  { id: 'muslim', label: 'Muslim' },
  { id: 'christian', label: 'Christian' },
  { id: 'buddhist', label: 'Buddhist' },
  { id: 'sikh', label: 'Sikh' },
  { id: 'jain', label: 'Jain' },
  { id: 'other', label: 'Interfaith & Other' },
  { id: 'none', label: 'Atheist & Philosophy' },
];

const EBOOK_ACCENT_MAP: Record<ReligionId, string> = {
  hindu: 'from-white via-orange-50/75 to-amber-50/70 dark:from-slate-800/80 dark:to-orange-950/30 border-orange-200 dark:border-orange-900/50',
  muslim: 'from-white via-emerald-50/75 to-teal-50/70 dark:from-slate-800/80 dark:to-emerald-950/30 border-emerald-200 dark:border-emerald-900/50',
  christian: 'from-white via-sky-50/75 to-indigo-50/70 dark:from-slate-800/80 dark:to-sky-950/30 border-sky-200 dark:border-sky-900/50',
  buddhist: 'from-white via-amber-50/80 to-yellow-50/70 dark:from-slate-800/80 dark:to-amber-950/30 border-amber-200 dark:border-amber-900/50',
  sikh: 'from-white via-amber-50/75 to-sky-50/70 dark:from-slate-800/80 dark:to-indigo-950/30 border-amber-200 dark:border-indigo-900/50',
  jain: 'from-white via-teal-50/75 to-cyan-50/70 dark:from-slate-800/80 dark:to-teal-950/30 border-teal-200 dark:border-teal-900/50',
  other: 'from-white via-fuchsia-50/70 to-violet-50/70 dark:from-slate-800/80 dark:to-fuchsia-950/30 border-fuchsia-200 dark:border-fuchsia-900/50',
  none: 'from-white via-slate-50/80 to-cyan-50/60 dark:from-slate-800/80 dark:to-slate-900 border-slate-200 dark:border-slate-700',
};

export function LibraryTasksWorkspace({
  userPath,
  language,
  voiceName,
  coins,
  tasks,
  onAddTask,
  onCompleteTask,
  onRedeemPerk,
}: LibraryTasksWorkspaceProps) {
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newCategory, setNewCategory] = useState<GrowthTask['category']>('kindness');
  const [adding, setAdding] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  // E-Book search, religion tabs & interactive reader
  const [ebookSearch, setEbookSearch] = useState('');
  const [ebookReligionFilter, setEbookReligionFilter] = useState<'all' | ReligionId>('all');
  const [activeBook, setActiveBook] = useState<LibraryResourceItem | null>(null);
  const [activeChapterIdx, setActiveChapterIdx] = useState(0);
  const [largeReaderText, setLargeReaderText] = useState(false);
  const [speakingChapter, setSpeakingChapter] = useState(false);

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim() || adding) return;
    setAdding(true);
    try {
      await onAddTask(newTaskTitle.trim().slice(0, FIELD_LIMITS.TASK_TITLE), newCategory);
      setNewTaskTitle('');
    } finally {
      setAdding(false);
    }
  };

  const suggestedTasks =
    userPath === 'atheist'
      ? [
          {
            title: 'Practice 5 minutes of slow exhale breathing before bed',
            category: 'mindfulness' as const,
          },
          {
            title: 'Write one genuine thank-you message to a colleague or friend',
            category: 'kindness' as const,
          },
          { title: 'Read 10 pages without phone distractions', category: 'study' as const },
        ]
      : [
          {
            title: 'Help a family member or neighbor with one practical chore',
            category: 'service' as const,
          },
          {
            title: 'Spend 5 quiet minutes in gratitude or prayer',
            category: 'mindfulness' as const,
          },
          {
            title: 'Speak calmly and patiently during a stressful moment',
            category: 'kindness' as const,
          },
        ];

  const filteredBooks = useMemo(() => {
    const q = ebookSearch.trim().toLowerCase();
    return LIBRARY_ITEMS.filter((book) => {
      if (ebookReligionFilter !== 'all' && book.religionId !== ebookReligionFilter) {
        return false;
      }
      if (!q) return true;
      const chaptersText = book.chapters.map((c) => `${c.heading} ${c.text}`).join(' ');
      const hay = `${book.title} ${book.author} ${book.tradition} ${book.format} ${book.excerpt} ${chaptersText}`.toLowerCase();
      return hay.includes(q);
    });
  }, [ebookSearch, ebookReligionFilter]);

  const handleOpenBook = (book: LibraryResourceItem) => {
    stopAllVoicePlayback();
    setSpeakingChapter(false);
    setActiveBook(book);
    setActiveChapterIdx(0);
  };

  const handleCloseBook = () => {
    stopAllVoicePlayback();
    setSpeakingChapter(false);
    setActiveBook(null);
  };

  const handleReadChapterAloud = async (heading: string, body: string) => {
    if (speakingChapter) {
      stopAllVoicePlayback();
      setSpeakingChapter(false);
      return;
    }
    await speakGuidanceText(
      `${heading}. ${body}`,
      language,
      voiceName,
      () => setSpeakingChapter(true),
      () => setSpeakingChapter(false)
    );
  };

  const handleDownloadBook = (book: LibraryResourceItem) => {
    const content = [
      book.title,
      `Author / Source: ${book.author}`,
      `Tradition: ${book.tradition} · ${book.format}`,
      `License: ${book.license}`,
      '',
      ...book.chapters.flatMap((c) => [c.heading, c.text, '']),
    ].join('\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${book.id}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const currentChapter = activeBook?.chapters[activeChapterIdx];

  return (
    <div className="space-y-6">
      {/* Daily Good-Deed & Self-Growth Tasks */}
      <section className="widget-3d bg-gradient-to-br from-white via-fuchsia-50/55 to-amber-50/50 dark:from-slate-900 dark:via-slate-900 dark:to-fuchsia-950/25 border border-fuchsia-200/80 dark:border-slate-700 rounded-2xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold text-stone-900 dark:text-slate-100">
              Daily Growth Tasks, E-Books Library &amp; Rewards
            </h1>
            <p className="text-xs text-stone-600 dark:text-slate-400">
              Complete everyday good deeds (+15 coins each) and explore world wisdom, philosophy &amp; atheist e-books.
            </p>
          </div>
          <div className="btn-3d inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-400 border border-amber-500 font-mono text-sm font-bold text-slate-950 tabular-nums shrink-0">
            <Coins className="w-4 h-4" />
            <span>{coins} Coins</span>
          </div>
        </div>

        <form onSubmit={handleCreateTask} className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            maxLength={FIELD_LIMITS.TASK_TITLE}
            value={newTaskTitle}
            onChange={(e) => setNewTaskTitle(e.target.value)}
            placeholder="Add a good deed or daily growth commitment..."
            className="widget-3d-tile flex-1 px-3.5 py-2 text-sm rounded-xl border border-fuchsia-200 dark:border-slate-700 bg-white/95 dark:bg-slate-800 text-stone-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-fuchsia-500"
          />
          <select
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value as GrowthTask['category'])}
            className="widget-3d-tile px-3 py-2 text-sm rounded-xl border border-fuchsia-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-stone-900 dark:text-slate-100"
          >
            <option value="kindness">Kindness</option>
            <option value="mindfulness">Mindfulness</option>
            <option value="study">Study</option>
            <option value="wellness">Wellness</option>
            <option value="service">Service</option>
          </select>
          <button
            type="submit"
            disabled={adding || !newTaskTitle.trim()}
            className="btn-3d inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-xl bg-gradient-to-r from-fuchsia-600 via-pink-600 to-amber-500 text-white disabled:opacity-50 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Add Task</span>
          </button>
        </form>

        {tasks.length === 0 && (
          <div className="space-y-2">
            <p className="text-xs font-semibold text-fuchsia-800 dark:text-fuchsia-300">
              Quick starter tasks
            </p>
            <div className="flex flex-wrap gap-2">
              {suggestedTasks.map((st) => (
                <button
                  key={st.title}
                  type="button"
                  onClick={() => onAddTask(st.title, st.category)}
                  className="widget-3d-tile px-3.5 py-2 text-xs font-medium rounded-xl border border-fuchsia-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-stone-700 dark:text-slate-300"
                >
                  + {st.title}
                </button>
              ))}
            </div>
          </div>
        )}

        {tasks.length > 0 && (
          <div className="divide-y divide-stone-200 dark:divide-slate-800">
            {tasks.map((t) => (
              <div key={t.id} className="py-3 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p
                    className={`text-sm font-medium ${
                      t.completed
                        ? 'line-through text-stone-400 dark:text-slate-500'
                        : 'text-stone-900 dark:text-slate-100'
                    }`}
                  >
                    {t.title}
                  </p>
                  <p className="text-xs text-stone-500 dark:text-slate-400">
                    {t.category} · {t.dateKey} · +{t.coinsReward} coins
                  </p>
                </div>
                <button
                  type="button"
                  disabled={t.completed}
                  onClick={async () => {
                    await onCompleteTask(t);
                    setStatusMsg(`Task completed: "${t.title}" (+${t.coinsReward} Coins)`);
                    speakQuickAnnouncement('Task completed', language, true);
                  }}
                  className={`btn-3d inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border shrink-0 ${
                    t.completed
                      ? 'bg-stone-100 dark:bg-slate-800 text-stone-400 border-stone-200 dark:border-slate-700'
                      : 'bg-gradient-to-r from-teal-600 to-emerald-600 text-white border-teal-600'
                  }`}
                >
                  <CheckSquare className="w-3.5 h-3.5" />
                  <span>{t.completed ? 'Completed' : 'Mark Done'}</span>
                </button>
              </div>
            ))}
          </div>
        )}

        {statusMsg && (
          <p className="text-xs font-semibold text-teal-700 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800 rounded-xl px-3.5 py-2">
            {statusMsg}
          </p>
        )}
      </section>

      {/* World Religions & Atheist Philosophy E-Books Library + Search */}
      <section className="widget-3d bg-gradient-to-br from-white via-amber-50/45 to-sky-50/45 dark:from-slate-900 dark:via-slate-900 dark:to-amber-950/20 border border-amber-200/80 dark:border-slate-700 rounded-2xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
            <div>
              <h2 className="text-xl font-semibold text-stone-900 dark:text-slate-100">
                World Religions &amp; Wisdom E-Books ({filteredBooks.length})
              </h2>
              <p className="text-xs text-stone-600 dark:text-slate-400">
                Read multi-chapter public-domain classics, sacred study texts, and mindfulness e-books with audio narration.
              </p>
            </div>
          </div>
        </div>

        {/* E-Books Search Bar */}
        <div className="relative">
          <Search className="w-4 h-4 text-amber-600 dark:text-amber-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={ebookSearch}
            onChange={(e) => setEbookSearch(e.target.value)}
            placeholder="Search e-books by title, religion, author, or topic (e.g., Gita, Quran, Gospels, Dhammapada, Japji, Ahimsa, Stoic)..."
            aria-label="Search e-books across all religions"
            className="widget-3d-tile w-full pl-10 pr-10 py-2.5 text-sm rounded-xl border border-amber-200 dark:border-slate-700 bg-white/95 dark:bg-slate-800 text-stone-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
          {ebookSearch && (
            <button
              type="button"
              onClick={() => setEbookSearch('')}
              aria-label="Clear e-book search"
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-md text-stone-400 hover:text-stone-700 dark:hover:text-slate-200"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Religion Filter Bar */}
        <div className="flex flex-wrap gap-2">
          {EBOOK_RELIGION_TABS.map((tab) => {
            const active = ebookReligionFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setEbookReligionFilter(tab.id)}
                className={`btn-3d px-3 py-1.5 text-xs font-semibold rounded-xl border transition-all ${
                  active
                    ? 'bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 text-white border-amber-600'
                    : 'bg-white dark:bg-slate-800 text-stone-700 dark:text-slate-200 border-amber-200/80 dark:border-slate-700'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Inline Interactive 3D E-Book Reader */}
        {activeBook && currentChapter && (
          <div className="widget-3d-tile p-5 rounded-2xl border-2 border-amber-400 dark:border-amber-500 bg-gradient-to-br from-amber-50/90 via-white to-orange-50/60 dark:from-slate-800 dark:to-slate-900 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-amber-200/70 dark:border-slate-700 pb-3">
              <div>
                <p className="text-xs font-semibold text-amber-800 dark:text-amber-300">
                  {activeBook.tradition} · {activeBook.format} · Chapter {activeChapterIdx + 1} of{' '}
                  {activeBook.chapters.length}
                </p>
                <h3 className="text-lg font-bold text-stone-900 dark:text-slate-100 mt-0.5">
                  {activeBook.title}
                </h3>
                <p className="text-xs text-stone-500 dark:text-slate-400">{activeBook.author}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setLargeReaderText((v) => !v)}
                  className="btn-3d px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-amber-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-stone-700 dark:text-slate-200"
                >
                  {largeReaderText ? 'Standard Text' : 'Larger Text'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleReadChapterAloud(currentChapter.heading, currentChapter.text)
                  }
                  className={`btn-3d inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg ${
                    speakingChapter
                      ? 'bg-rose-600 text-white'
                      : 'bg-gradient-to-r from-teal-600 to-emerald-600 text-white'
                  }`}
                >
                  {speakingChapter ? (
                    <VolumeX className="w-3.5 h-3.5" />
                  ) : (
                    <Volume2 className="w-3.5 h-3.5" />
                  )}
                  <span>{speakingChapter ? 'Stop Audio' : 'Listen Chapter'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDownloadBook(activeBook)}
                  className="btn-3d inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-amber-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-stone-700 dark:text-slate-200"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download</span>
                </button>
                <button
                  type="button"
                  onClick={handleCloseBook}
                  aria-label="Close e-book reader"
                  className="btn-3d p-1.5 rounded-lg border border-stone-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-stone-600 dark:text-slate-300"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Chapter Quick Tabs */}
            <div className="flex flex-wrap gap-1.5">
              {activeBook.chapters.map((ch, idx) => (
                <button
                  key={ch.heading}
                  type="button"
                  onClick={() => {
                    stopAllVoicePlayback();
                    setSpeakingChapter(false);
                    setActiveChapterIdx(idx);
                  }}
                  className={`px-2.5 py-1 text-xs font-medium rounded-lg border ${
                    idx === activeChapterIdx
                      ? 'bg-amber-600 text-white border-amber-600'
                      : 'bg-white dark:bg-slate-800 text-stone-700 dark:text-slate-300 border-amber-200 dark:border-slate-700'
                  }`}
                >
                  Ch {idx + 1}
                </button>
              ))}
            </div>

            <div className="p-4 rounded-xl bg-white/95 dark:bg-slate-900/75 border border-amber-100 dark:border-slate-700 space-y-2.5">
              <h4 className="text-base font-bold text-amber-900 dark:text-amber-300">
                {currentChapter.heading}
              </h4>
              <p
                className={`leading-relaxed text-stone-800 dark:text-slate-200 ${
                  largeReaderText ? 'text-base' : 'text-sm'
                }`}
              >
                {currentChapter.text}
              </p>
            </div>

            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                disabled={activeChapterIdx === 0}
                onClick={() => {
                  stopAllVoicePlayback();
                  setSpeakingChapter(false);
                  setActiveChapterIdx((i) => Math.max(0, i - 1));
                }}
                className="btn-3d inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-xl border border-amber-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-stone-700 dark:text-slate-200 disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous Chapter</span>
              </button>
              <button
                type="button"
                disabled={activeChapterIdx >= activeBook.chapters.length - 1}
                onClick={() => {
                  stopAllVoicePlayback();
                  setSpeakingChapter(false);
                  setActiveChapterIdx((i) =>
                    Math.min(activeBook.chapters.length - 1, i + 1)
                  );
                }}
                className="btn-3d inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white disabled:opacity-40"
              >
                <span>Next Chapter</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {filteredBooks.length === 0 ? (
          <div className="widget-3d-tile p-6 rounded-2xl bg-white/80 dark:bg-slate-800/60 border border-amber-200 dark:border-slate-700 text-center space-y-2">
            <p className="text-sm font-medium text-stone-700 dark:text-slate-200">
              No e-books matched &ldquo;{ebookSearch}&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => {
                setEbookSearch('');
                setEbookReligionFilter('all');
              }}
              className="btn-3d px-3.5 py-1.5 text-xs font-semibold rounded-xl bg-amber-600 text-white"
            >
              Show All Religion E-Books
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredBooks.map((item) => {
              const isOpen = activeBook?.id === item.id;
              return (
                <article
                  key={item.id}
                  className={`widget-3d-tile p-4 rounded-2xl border bg-gradient-to-br flex flex-col justify-between gap-3 ${
                    isOpen
                      ? 'ring-2 ring-amber-500 ' + EBOOK_ACCENT_MAP[item.religionId]
                      : EBOOK_ACCENT_MAP[item.religionId]
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-amber-800 dark:text-amber-300">
                        {item.tradition} · {item.format}
                      </span>
                      <span className="text-[11px] font-mono text-stone-500 dark:text-slate-400">
                        {item.readTime}
                      </span>
                    </div>
                    <h3 className="text-base font-semibold text-stone-900 dark:text-slate-100 leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-xs text-stone-700 dark:text-slate-300 italic leading-relaxed">
                      &ldquo;{item.excerpt}&rdquo;
                    </p>
                    <p className="text-[11px] text-stone-500 dark:text-slate-400">
                      {item.author} · {item.license}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-black/5 dark:border-white/10">
                    <button
                      type="button"
                      onClick={() => handleOpenBook(item)}
                      className="btn-3d inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 text-white"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>{isOpen ? 'Reading Above' : 'Read E-Book'}</span>
                    </button>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          speakGuidanceText(`${item.title}. ${item.excerpt}`, language, voiceName)
                        }
                        className="inline-flex items-center gap-1 text-teal-700 dark:text-teal-300 text-xs font-semibold hover:underline"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>Listen</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDownloadBook(item)}
                        className="inline-flex items-center gap-1 text-stone-600 dark:text-slate-300 text-xs font-medium hover:underline"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Save</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Transparent Perks & Verified Links */}
      <section className="widget-3d bg-gradient-to-br from-white via-teal-50/45 to-indigo-50/45 dark:from-slate-900 dark:to-slate-900 border border-teal-200/80 dark:border-slate-700 rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Award className="w-5 h-5 text-fuchsia-600 dark:text-fuchsia-400" />
          <h2 className="text-lg font-semibold text-stone-900 dark:text-slate-100">
            Growth Coin Perks &amp; Verified Resources
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {STORE_PERKS.map((perk) => (
            <div
              key={perk.id}
              className="widget-3d-tile p-4 rounded-2xl border border-fuchsia-200/75 dark:border-slate-700 bg-gradient-to-br from-white via-fuchsia-50/35 to-amber-50/30 dark:from-slate-800/60 dark:to-slate-900 flex flex-col justify-between gap-3"
            >
              <div className="space-y-1.5">
                <p className="text-xs font-medium text-fuchsia-700 dark:text-fuchsia-300">
                  {perk.category} · {perk.priceLabel}
                </p>
                <h3 className="text-sm font-semibold text-stone-900 dark:text-slate-100">
                  {perk.title}
                </h3>
                <p className="text-xs text-stone-600 dark:text-slate-300">{perk.description}</p>
              </div>
              {perk.costCoins > 0 ? (
                <button
                  type="button"
                  disabled={coins < perk.costCoins}
                  onClick={async () => {
                    await onRedeemPerk(perk.costCoins, perk.title);
                    setStatusMsg(`Unlocked "${perk.title}"!`);
                  }}
                  className="btn-3d px-3 py-2 text-xs font-semibold rounded-xl bg-gradient-to-r from-fuchsia-600 to-purple-600 text-white disabled:opacity-40"
                >
                  Unlock for {perk.costCoins} Coins
                </button>
              ) : (
                <span className="text-xs font-semibold text-teal-700 dark:text-teal-300">
                  Transparent Pricing · No Miracle Claims
                </span>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
