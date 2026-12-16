import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Music,
  Video,
  Search,
  Play,
  SkipBack,
  SkipForward,
  Heart,
  X,
  Disc3,
  Loader2,
  Sparkles,
} from 'lucide-react';
import type { ReligionId, UserPath } from '../types/app';

export interface YouTubeTrack {
  videoId: string;
  title: string;
  channel: string;
  duration: string;
  views: string;
  thumbnailUrl: string;
  embedUrl: string;
  watchUrl: string;
}

interface DeitySongChip {
  id: string;
  label: string;
  tradition: ReligionId;
  query: string;
}

const ALL_GOD_SONG_CHIPS: DeitySongChip[] = [
  // Hindu Gods & Goddesses
  { id: 'chip-shiva', label: 'Lord Shiva (Om Namah Shivaya)', tradition: 'hindu', query: 'Om Namah Shivaya Shiva Bhajan Songs' },
  { id: 'chip-krishna', label: 'Sri Krishna (Flute & Bhajans)', tradition: 'hindu', query: 'Sri Krishna Flute Bhajan Devotional Songs' },
  { id: 'chip-ganesha', label: 'Lord Ganesha (Ganpati Aarti)', tradition: 'hindu', query: 'Ganpati Bappa Aarti Ganesh Devotional Songs' },
  { id: 'chip-venkateswara', label: 'Sri Venkateswara (Suprabhatam)', tradition: 'hindu', query: 'Venkateswara Suprabhatam Govinda Namalu Songs' },
  { id: 'chip-hanuman', label: 'Lord Hanuman (Hanuman Chalisa)', tradition: 'hindu', query: 'Hanuman Chalisa Devotional Song' },
  { id: 'chip-durga', label: 'Maa Durga & Lakshmi Devi', tradition: 'hindu', query: 'Maa Durga Lakshmi Aarti Bhajan Songs' },
  { id: 'chip-rama', label: 'Lord Rama (Sri Ram Bhajans)', tradition: 'hindu', query: 'Sri Ram Bhajan Devotional Songs' },
  { id: 'chip-sai', label: 'Shirdi Sai Baba', tradition: 'hindu', query: 'Shirdi Sai Baba Aarti Bhajan Songs' },
  { id: 'chip-ayyappa', label: 'Lord Ayyappa (Harivarasanam)', tradition: 'hindu', query: 'Harivarasanam Lord Ayyappa Devotional Song' },
  { id: 'chip-mallanna', label: 'Sri Mallanna / Khandoba', tradition: 'hindu', query: 'Mallanna Swamy Devotional Songs' },

  // Muslim
  { id: 'chip-naat', label: 'Peaceful Naat Sharif', tradition: 'muslim', query: 'Peaceful Naat Sharif Nasheed' },
  { id: 'chip-quran', label: 'Surah Ar-Rahman Tilawat', tradition: 'muslim', query: 'Surah Ar Rahman Peaceful Recitation' },
  { id: 'chip-hamd', label: 'Hamd & Sufi Nasheed', tradition: 'muslim', query: 'Peaceful Hamd Nasheed Devotional' },

  // Christian
  { id: 'chip-worship', label: 'Christian Worship & Hymns', tradition: 'christian', query: 'Peaceful Christian Worship Hymns Songs' },
  { id: 'chip-amazing-grace', label: 'Amazing Grace Choir', tradition: 'christian', query: 'Amazing Grace Gospel Choir Hymn Song' },
  { id: 'chip-psalm23', label: 'Psalm 23 & Gospel Peace', tradition: 'christian', query: 'Psalm 23 Peaceful Christian Song' },

  // Buddhist
  { id: 'chip-buddha-mantra', label: 'Om Mani Padme Hum', tradition: 'buddhist', query: 'Om Mani Padme Hum Peaceful Buddhist Chant' },
  { id: 'chip-buddha-bowl', label: 'Tibetan Bowl & Metta', tradition: 'buddhist', query: 'Buddhist Meditation Chant Singing Bowl Music' },

  // Sikh
  { id: 'chip-shabad', label: 'Golden Temple Shabad Kirtan', tradition: 'sikh', query: 'Harmandir Sahib Shabad Kirtan Gurbani' },
  { id: 'chip-waheguru', label: 'Waheguru Simran Kirtan', tradition: 'sikh', query: 'Waheguru Simran Peaceful Gurbani Song' },

  // Jain
  { id: 'chip-navkar', label: 'Navkar Mantra Musical', tradition: 'jain', query: 'Navkar Mantra Jain Stavan Song' },
  { id: 'chip-bhaktamar', label: 'Bhaktamar Stotra', tradition: 'jain', query: 'Bhaktamar Stotra Jain Devotional Song' },

  // Interfaith & Atheist
  { id: 'chip-universal', label: 'Universal Peace Chants', tradition: 'other', query: 'Universal Interfaith Peace Devotional Music' },
  { id: 'chip-secular-flute', label: 'Calm Flute & Nature Music', tradition: 'none', query: 'Peaceful Bansuri Flute Nature Focus Music' },
  { id: 'chip-secular-piano', label: 'Ambient Acoustic & Focus', tradition: 'none', query: 'Calm Acoustic Piano Meditation Music' },
];

const TRADITION_FILTER_OPTIONS: { id: 'all' | ReligionId; label: string }[] = [
  { id: 'all', label: 'All Gods & Religions' },
  { id: 'hindu', label: 'Hindu Gods' },
  { id: 'muslim', label: 'Muslim (Naat / Nasheed)' },
  { id: 'christian', label: 'Christian (Gospel / Hymns)' },
  { id: 'buddhist', label: 'Buddhist Chants' },
  { id: 'sikh', label: 'Sikh (Shabad Kirtan)' },
  { id: 'jain', label: 'Jain (Stavan)' },
  { id: 'other', label: 'Interfaith' },
  { id: 'none', label: 'Atheist Calm Music' },
];

const SAVED_SONGS_KEY = 'pathlight_saved_youtube_songs_v1';

interface SongsWorkspaceProps {
  userPath: UserPath;
  religion: ReligionId;
}

export function SongsWorkspace({ userPath, religion }: SongsWorkspaceProps) {
  const effectiveReligion: ReligionId = userPath === 'atheist' ? 'none' : religion;

  const [traditionFilter, setTraditionFilter] = useState<'all' | ReligionId>(
    effectiveReligion === 'none' ? 'none' : 'all'
  );
  const [searchInput, setSearchInput] = useState('');
  const [mediaMode, setMediaMode] = useState<'all' | 'music' | 'video'>('all');
  const [playerView, setPlayerView] = useState<'video' | 'music'>('video');

  const [tracks, setTracks] = useState<YouTubeTrack[]>([]);
  const [activeTrack, setActiveTrack] = useState<YouTubeTrack | null>(null);
  const [activeQueryLabel, setActiveQueryLabel] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [favorites, setFavorites] = useState<YouTubeTrack[]>(() => {
    try {
      const raw = localStorage.getItem(SAVED_SONGS_KEY);
      return raw ? (JSON.parse(raw) as YouTubeTrack[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_SONGS_KEY, JSON.stringify(favorites.slice(0, 24)));
    } catch {
      // Ignore storage limits
    }
  }, [favorites]);

  const fetchYouTubeTracks = useCallback(
    async (queryText: string, modeOverride?: 'all' | 'music' | 'video', autoPlayFirst = false) => {
      const clean = queryText.trim();
      if (!clean) return;
      const mode = modeOverride ?? mediaMode;
      setLoading(true);
      setErrorMsg('');
      setActiveQueryLabel(clean);

      try {
        const resp = await fetch(
          `/api/youtube/search?q=${encodeURIComponent(clean)}&mode=${encodeURIComponent(mode)}`
        );
        const data = (await resp.json()) as { items?: YouTubeTrack[]; error?: string };
        if (!resp.ok) {
          throw new Error(data.error || 'Could not load YouTube songs.');
        }
        const items = data.items || [];
        setTracks(items);
        if (items.length > 0 && (autoPlayFirst || !activeTrack)) {
          setActiveTrack(items[0]);
        }
      } catch (err) {
        setErrorMsg(
          err instanceof Error ? err.message : 'Unable to connect to YouTube search right now.'
        );
      } finally {
        setLoading(false);
      }
    },
    [mediaMode, activeTrack]
  );

  // Initial load tailored cleanly to user's active path/tradition
  useEffect(() => {
    const matchingChip =
      ALL_GOD_SONG_CHIPS.find((c) => c.tradition === effectiveReligion) || ALL_GOD_SONG_CHIPS[0];
    setTraditionFilter(effectiveReligion === 'none' ? 'none' : 'all');
    fetchYouTubeTracks(matchingChip.query, 'all', true);
    // Only auto-load when effectiveReligion changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [effectiveReligion]);

  const visibleChips = useMemo(() => {
    if (traditionFilter === 'all') return ALL_GOD_SONG_CHIPS;
    return ALL_GOD_SONG_CHIPS.filter((c) => c.tradition === traditionFilter);
  }, [traditionFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchInput.trim()) return;
    fetchYouTubeTracks(searchInput.trim(), mediaMode, true);
  };

  const handleToggleFavorite = (track: YouTubeTrack) => {
    setFavorites((prev) => {
      const exists = prev.some((f) => f.videoId === track.videoId);
      if (exists) return prev.filter((f) => f.videoId !== track.videoId);
      return [track, ...prev];
    });
  };

  const handleStepTrack = (delta: -1 | 1) => {
    if (!activeTrack || tracks.length === 0) return;
    const idx = tracks.findIndex((t) => t.videoId === activeTrack.videoId);
    const nextIdx =
      idx === -1 ? 0 : (idx + delta + tracks.length) % tracks.length;
    setActiveTrack(tracks[nextIdx]);
  };

  const isFavorite = (videoId: string) => favorites.some((f) => f.videoId === videoId);

  return (
    <div className="space-y-6">
      <section className="widget-3d bg-gradient-to-br from-white via-rose-50/60 to-amber-50/65 dark:from-slate-900 dark:via-slate-900 dark:to-rose-950/25 border border-rose-200/80 dark:border-slate-700 rounded-2xl p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-stone-900 dark:text-slate-100 flex items-center gap-2.5">
              <Music className="w-6 h-6 text-rose-600 dark:text-rose-400" />
              <span>All Gods &amp; Sacred Songs — YouTube Music &amp; Video</span>
            </h1>
            <p className="text-xs text-stone-600 dark:text-slate-400 mt-1">
              Search and play devotional songs, bhajans, naats, gospel hymns, shabad kirtan, chants, or paste any YouTube song/video link.
            </p>
          </div>

          {/* Video vs Music Focus Player Switch */}
          <div className="widget-3d-tile inline-flex rounded-xl border border-rose-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-1 shrink-0">
            <button
              type="button"
              onClick={() => setPlayerView('video')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                playerView === 'video'
                  ? 'bg-gradient-to-r from-rose-600 to-orange-500 text-white shadow'
                  : 'text-stone-700 dark:text-slate-300'
              }`}
            >
              <Video className="w-3.5 h-3.5" />
              <span>Video Mode</span>
            </button>
            <button
              type="button"
              onClick={() => setPlayerView('music')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                playerView === 'music'
                  ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow'
                  : 'text-stone-700 dark:text-slate-300'
              }`}
            >
              <Music className="w-3.5 h-3.5" />
              <span>Music Mode</span>
            </button>
          </div>
        </div>

        {/* YouTube Music & Video Search Bar */}
        <form onSubmit={handleSearchSubmit} className="space-y-3">
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-rose-600 dark:text-rose-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search any God song, bhajan, naat, hymn, shabad, or paste a YouTube URL..."
                aria-label="Search YouTube sacred music and videos"
                className="widget-3d-tile w-full pl-10 pr-10 py-2.5 text-sm rounded-xl border border-rose-200 dark:border-slate-700 bg-white/95 dark:bg-slate-800 text-stone-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => setSearchInput('')}
                  aria-label="Clear YouTube search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-md text-stone-400 hover:text-stone-700 dark:hover:text-slate-200"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <select
              value={mediaMode}
              onChange={(e) => {
                const next = e.target.value as 'all' | 'music' | 'video';
                setMediaMode(next);
                if (searchInput.trim()) {
                  fetchYouTubeTracks(searchInput.trim(), next, true);
                }
              }}
              aria-label="Search media type"
              className="widget-3d-tile px-3 py-2.5 text-xs font-semibold rounded-xl border border-rose-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-stone-800 dark:text-slate-100"
            >
              <option value="all">Music &amp; Video (All)</option>
              <option value="music">Music / Audio Focus</option>
              <option value="video">Devotional Videos</option>
            </select>

            <button
              type="submit"
              disabled={loading || !searchInput.trim()}
              className="btn-3d inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-xl bg-gradient-to-r from-rose-600 via-orange-500 to-amber-500 text-white disabled:opacity-50 shrink-0"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
              <span>Search YouTube</span>
            </button>
          </div>
        </form>

        {/* Religion Category Filter */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap gap-2">
            {TRADITION_FILTER_OPTIONS.map((opt) => {
              const active = traditionFilter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setTraditionFilter(opt.id)}
                  className={`btn-3d px-3 py-1.5 text-xs font-semibold rounded-xl border transition-all ${
                    active
                      ? 'bg-gradient-to-r from-rose-600 to-amber-500 text-white border-rose-600'
                      : 'bg-white dark:bg-slate-800 text-stone-700 dark:text-slate-200 border-rose-200/80 dark:border-slate-700'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {/* All Gods & Sacred Quick Chips */}
          <div className="flex flex-wrap gap-2 pt-1">
            {visibleChips.map((chip) => {
              const isSelected = activeQueryLabel === chip.query;
              return (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => {
                    setSearchInput(chip.label);
                    fetchYouTubeTracks(chip.query, mediaMode, true);
                  }}
                  className={`widget-3d-tile px-3 py-1.5 text-xs font-medium rounded-xl border transition-all ${
                    isSelected
                      ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white border-violet-600'
                      : 'bg-gradient-to-br from-white to-amber-50/70 dark:from-slate-800 dark:to-slate-800 text-stone-800 dark:text-slate-200 border-amber-200/80 dark:border-slate-700 hover:border-rose-400'
                  }`}
                >
                  {chip.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Active 3D YouTube Player */}
        {activeTrack && (
          <div className="widget-3d-tile rounded-2xl border-2 border-rose-300/85 dark:border-rose-700/60 bg-gradient-to-br from-slate-950 via-indigo-950 to-rose-950 text-white p-4 space-y-4 overflow-hidden">
            {/* Compact Music Player Header Card when in Music Mode */}
            {playerView === 'music' && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/15">
                <div className="flex items-center gap-4 min-w-0">
                  <div className="relative w-16 h-16 rounded-xl overflow-hidden shrink-0 border border-amber-300/60 shadow-lg">
                    <img
                      src={activeTrack.thumbnailUrl}
                      alt={activeTrack.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/25 flex items-center justify-center">
                      <Disc3 className="w-6 h-6 text-amber-300 animate-spin" style={{ animationDuration: '5s' }} />
                    </div>
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] uppercase tracking-wider font-semibold text-amber-300 flex items-center gap-1">
                      <Sparkles className="w-3 h-3" />
                      <span>Now Playing · YouTube Music Focus</span>
                    </p>
                    <h2 className="text-sm sm:text-base font-bold text-white truncate">
                      {activeTrack.title}
                    </h2>
                    <p className="text-xs text-rose-100/80 truncate">
                      {activeTrack.channel} · {activeTrack.duration}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleStepTrack(-1)}
                    aria-label="Previous song"
                    className="btn-3d p-2 rounded-xl bg-white/15 hover:bg-white/25 text-white"
                  >
                    <SkipBack className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStepTrack(1)}
                    aria-label="Next song"
                    className="btn-3d p-2 rounded-xl bg-white/15 hover:bg-white/25 text-white"
                  >
                    <SkipForward className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleFavorite(activeTrack)}
                    aria-label="Save favorite song"
                    className={`btn-3d p-2 rounded-xl ${
                      isFavorite(activeTrack.videoId)
                        ? 'bg-rose-500 text-white'
                        : 'bg-white/15 text-white'
                    }`}
                  >
                    <Heart className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* Single Persistent YouTube Embed (Full Video in Video Mode, Slim Audio Controls in Music Mode) */}
            <div
              className={
                playerView === 'video'
                  ? 'relative w-full aspect-video rounded-xl overflow-hidden bg-black border border-white/15'
                  : 'relative w-full h-24 rounded-xl overflow-hidden bg-black border border-white/15'
              }
            >
              <iframe
                key={activeTrack.videoId}
                src={activeTrack.embedUrl}
                title={activeTrack.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-full border-0"
              />
            </div>

            {playerView === 'video' && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                <div className="min-w-0">
                  <h2 className="text-base font-bold text-white truncate">{activeTrack.title}</h2>
                  <p className="text-xs text-rose-100/80">
                    {activeTrack.channel} · {activeTrack.duration}
                    {activeTrack.views ? ` · ${activeTrack.views}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleStepTrack(-1)}
                    className="btn-3d inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-xl bg-white/15 hover:bg-white/25 text-white"
                  >
                    <SkipBack className="w-3.5 h-3.5" />
                    <span>Prev</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStepTrack(1)}
                    className="btn-3d inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-xl bg-white/15 hover:bg-white/25 text-white"
                  >
                    <span>Next</span>
                    <SkipForward className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleFavorite(activeTrack)}
                    className={`btn-3d inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-xl ${
                      isFavorite(activeTrack.videoId)
                        ? 'bg-rose-500 text-white'
                        : 'bg-white/15 text-white'
                    }`}
                  >
                    <Heart className="w-3.5 h-3.5" />
                    <span>{isFavorite(activeTrack.videoId) ? 'Saved' : 'Save'}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {errorMsg && (
          <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs font-medium text-rose-700 dark:text-rose-300">
            {errorMsg}
          </div>
        )}

        {/* YouTube Search Results Grid */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-stone-800 dark:text-slate-200">
              {loading
                ? `Searching YouTube for "${activeQueryLabel}"...`
                : `YouTube Results (${tracks.length})${
                    activeQueryLabel ? ` · ${activeQueryLabel}` : ''
                  }`}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {tracks.map((track) => {
              const playing = activeTrack?.videoId === track.videoId;
              const saved = isFavorite(track.videoId);
              return (
                <div
                  key={track.videoId}
                  className={`widget-3d-tile rounded-2xl border overflow-hidden flex flex-col justify-between transition-all ${
                    playing
                      ? 'bg-gradient-to-br from-rose-100 via-amber-50 to-orange-100 dark:from-rose-950/60 dark:to-slate-900 border-rose-500 ring-2 ring-rose-400'
                      : 'bg-white dark:bg-slate-800/80 border-rose-100 dark:border-slate-700'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setActiveTrack(track)}
                    className="text-left group block w-full"
                  >
                    <div className="relative aspect-video bg-slate-900 overflow-hidden">
                      <img
                        src={track.thumbnailUrl}
                        alt={track.title}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <span className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded bg-black/80 text-white text-[10px] font-mono">
                        {track.duration}
                      </span>
                      <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <span className="w-10 h-10 rounded-full bg-rose-600 text-white flex items-center justify-center shadow-lg">
                          <Play className="w-5 h-5 ml-0.5" />
                        </span>
                      </div>
                    </div>
                    <div className="p-3 space-y-1">
                      <h3 className="text-xs font-semibold text-stone-900 dark:text-slate-100 line-clamp-2 leading-snug">
                        {track.title}
                      </h3>
                      <p className="text-[11px] text-stone-500 dark:text-slate-400 truncate">
                        {track.channel}
                      </p>
                    </div>
                  </button>

                  <div className="px-3 pb-3 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveTrack(track)}
                      className={`btn-3d inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded-lg ${
                        playing
                          ? 'bg-rose-600 text-white'
                          : 'bg-gradient-to-r from-rose-500 to-orange-500 text-white'
                      }`}
                    >
                      <Play className="w-3 h-3" />
                      <span>{playing ? 'Playing' : 'Play Now'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleFavorite(track)}
                      aria-label={saved ? 'Remove from saved songs' : 'Save song'}
                      className={`p-1.5 rounded-lg border text-xs ${
                        saved
                          ? 'bg-rose-100 dark:bg-rose-950/60 border-rose-300 text-rose-600 dark:text-rose-300'
                          : 'bg-stone-50 dark:bg-slate-800 border-stone-200 dark:border-slate-700 text-stone-500 dark:text-slate-400'
                      }`}
                    >
                      <Heart className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Saved Favorite Sacred Songs */}
      {favorites.length > 0 && (
        <section className="widget-3d bg-gradient-to-br from-white via-amber-50/40 to-rose-50/40 dark:from-slate-900 dark:to-slate-900 border border-amber-200/80 dark:border-slate-700 rounded-2xl p-6 space-y-3">
          <h2 className="text-lg font-semibold text-stone-900 dark:text-slate-100 flex items-center gap-2">
            <Heart className="w-4 h-4 text-rose-600" />
            <span>Saved Devotional Songs ({favorites.length})</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {favorites.map((fav) => (
              <div
                key={fav.videoId}
                className="widget-3d-tile p-3 rounded-xl border border-amber-200/80 dark:border-slate-700 bg-white dark:bg-slate-800 flex items-center justify-between gap-3"
              >
                <button
                  type="button"
                  onClick={() => setActiveTrack(fav)}
                  className="flex items-center gap-3 min-w-0 text-left flex-1"
                >
                  <img
                    src={fav.thumbnailUrl}
                    alt={fav.title}
                    className="w-14 h-10 rounded-lg object-cover shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-stone-900 dark:text-slate-100 truncate">
                      {fav.title}
                    </p>
                    <p className="text-[11px] text-stone-500 dark:text-slate-400 truncate">
                      {fav.channel}
                    </p>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleFavorite(fav)}
                  aria-label="Remove saved song"
                  className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
