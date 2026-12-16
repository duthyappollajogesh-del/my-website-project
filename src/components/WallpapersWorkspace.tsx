import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  Download,
  Maximize2,
  Plus,
  Upload,
  X,
  Check,
  Image as ImageIcon,
  Search,
} from 'lucide-react';
import { WALLPAPER_CATALOG } from '../data/catalog';
import { RELIGION_LABELS, type ReligionId, type SavedWallpaper, type WallpaperCatalogItem } from '../types/app';
import { compressUploadedImage } from '../utils/cryptoAndAudio';

interface WallpapersWorkspaceProps {
  religion: ReligionId;
  savedWallpapers: SavedWallpaper[];
  onToggleSaveWallpaper: (item: {
    wallpaperId: string;
    title: string;
    tradition: string;
    imageUrl: string;
  }) => Promise<void>;
  consentPhotos: boolean;
  onRequestPhotoConsent: () => Promise<boolean>;
}

function MotifSvg({
  motif,
  color,
}: {
  motif: WallpaperCatalogItem['motif'];
  color: string;
}) {
  return (
    <svg
      viewBox="0 0 120 120"
      className="w-28 h-28"
      fill="none"
      stroke={color}
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="60" cy="60" r="52" opacity="0.28" strokeWidth="1.2" />
      <circle cx="60" cy="60" r="44" opacity="0.18" strokeWidth="1" />
      {motif === 'trishul' && (
        <g>
          <path d="M60 20 V98" strokeWidth="3" />
          <path d="M40 34 C40 50, 50 56, 60 56 C70 56, 80 50, 80 34" />
          <path d="M40 34 L36 42 M40 34 L44 42 M80 34 L76 42 M80 34 L84 42 M60 20 L55 30 M60 20 L65 30" />
          <rect x="52" y="64" width="16" height="8" rx="2" />
        </g>
      )}
      {motif === 'lotus' && (
        <g>
          <path d="M60 28 C70 42, 70 60, 60 76 C50 60, 50 42, 60 28 Z" />
          <path d="M60 76 C44 72, 34 58, 34 42 C46 44, 54 56, 60 76 Z" />
          <path d="M60 76 C76 72, 86 58, 86 42 C74 44, 66 56, 60 76 Z" />
          <path d="M36 86 H84" />
        </g>
      )}
      {motif === 'lamp' && (
        <g>
          <path d="M60 24 C66 33, 66 42, 60 48 C54 42, 54 33, 60 24 Z" fill={color} opacity="0.3" />
          <path d="M40 58 H80 L72 72 H48 Z" />
          <path d="M60 72 V88 M44 88 H76" />
        </g>
      )}
      {motif === 'gada' && (
        <g>
          <path d="M60 22 V60" strokeWidth="3" />
          <circle cx="60" cy="76" r="16" />
          <path d="M48 76 H72 M60 60 V92" opacity="0.6" />
          <path d="M52 24 H68" />
        </g>
      )}
      {motif === 'cross' && (
        <g>
          <path d="M60 24 V96 M40 44 H80" strokeWidth="3" />
          <path d="M46 82 C54 74, 66 74, 74 82" opacity="0.6" />
        </g>
      )}
      {motif === 'ik_onkar' && (
        <g>
          <path d="M44 46 C44 36, 58 36, 58 46 C58 55, 44 56, 44 68 C44 78, 60 80, 66 70 C72 60, 74 42, 84 38" strokeWidth="3" />
        </g>
      )}
      {motif === 'ahimsa' && (
        <g>
          <path d="M44 64 V44 A4 4 0 0 1 52 44 V60 V38 A4 4 0 0 1 60 38 V60 V40 A4 4 0 0 1 68 40 V60 V48 A4 4 0 0 1 76 48 V70 C76 82, 68 90, 58 90 C48 90, 44 82, 44 70 Z" />
          <circle cx="60" cy="70" r="6" opacity="0.5" />
        </g>
      )}
      {(!motif || motif === 'compass') && (
        <g>
          <polygon points="60,26 69,60 60,94 51,60" fill={color} opacity="0.25" />
          <circle cx="60" cy="60" r="4" fill={color} />
        </g>
      )}
    </svg>
  );
}

async function renderVectorWallpaperPng(item: WallpaperCatalogItem): Promise<string> {
  const width = 1080;
  const height = 1440;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const palette = item.palette || {
    bgTop: '#1E293B',
    bgBottom: '#0F172A',
    accent: '#F59E0B',
    text: '#F8FAFC',
  };

  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, palette.bgTop);
  grad.addColorStop(1, palette.bgBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Radial gentle aura
  const aura = ctx.createRadialGradient(width / 2, height * 0.42, 40, width / 2, height * 0.42, 460);
  aura.addColorStop(0, `${palette.accent}33`);
  aura.addColorStop(1, 'transparent');
  ctx.fillStyle = aura;
  ctx.fillRect(0, 0, width, height);

  // Double frame border
  ctx.strokeStyle = `${palette.accent}66`;
  ctx.lineWidth = 3;
  ctx.strokeRect(48, 48, width - 96, height - 96);
  ctx.strokeStyle = `${palette.accent}33`;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(64, 64, width - 128, height - 128);

  // Sacred center rings
  const cx = width / 2;
  const cy = height * 0.42;
  ctx.strokeStyle = `${palette.accent}88`;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, 175, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = `${palette.accent}44`;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(cx, cy, 205, 0, Math.PI * 2);
  ctx.stroke();

  // Draw emblem
  ctx.strokeStyle = palette.accent;
  ctx.fillStyle = `${palette.accent}33`;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (item.motif === 'trishul') {
    ctx.beginPath();
    ctx.moveTo(cx, cy - 110);
    ctx.lineTo(cx, cy + 110);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 65, cy - 60);
    ctx.quadraticCurveTo(cx - 65, cy + 10, cx, cy + 10);
    ctx.quadraticCurveTo(cx + 65, cy + 10, cx + 65, cy - 60);
    ctx.stroke();
  } else if (item.motif === 'cross') {
    ctx.beginPath();
    ctx.moveTo(cx, cy - 100);
    ctx.lineTo(cx, cy + 100);
    ctx.moveTo(cx - 60, cy - 30);
    ctx.lineTo(cx + 60, cy - 30);
    ctx.stroke();
  } else {
    // Lotus / Sacred Flame
    ctx.beginPath();
    ctx.moveTo(cx, cy - 95);
    ctx.quadraticCurveTo(cx + 45, cy - 15, cx, cy + 65);
    ctx.quadraticCurveTo(cx - 45, cy - 15, cx, cy - 95);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx, cy + 65);
    ctx.quadraticCurveTo(cx - 85, cy + 45, cx - 90, cy - 30);
    ctx.quadraticCurveTo(cx - 35, cy - 15, cx, cy + 65);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx, cy + 65);
    ctx.quadraticCurveTo(cx + 85, cy + 45, cx + 90, cy - 30);
    ctx.quadraticCurveTo(cx + 35, cy - 15, cx, cy + 65);
    ctx.stroke();
  }

  // Title & Caption
  ctx.fillStyle = palette.text;
  ctx.textAlign = 'center';
  ctx.font = '600 46px Georgia, serif';
  ctx.fillText(item.deityOrSubject, cx, height * 0.68);

  ctx.fillStyle = `${palette.text}CC`;
  ctx.font = '400 26px sans-serif';
  ctx.fillText(item.categoryLabel, cx, height * 0.725);

  ctx.fillStyle = `${palette.text}99`;
  ctx.font = '400 24px Georgia, serif';
  const words = item.caption.split(' ');
  let line = '';
  let y = height * 0.80;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > width - 220) {
      ctx.fillText(line, cx, y);
      line = w;
      y += 38;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, cx, y);

  return canvas.toDataURL('image/png');
}

export function WallpapersWorkspace({
  religion,
  savedWallpapers,
  onToggleSaveWallpaper,
  consentPhotos,
  onRequestPhotoConsent,
}: WallpapersWorkspaceProps) {
  const [filter, setFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [previewItem, setPreviewItem] = useState<WallpaperCatalogItem | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState('');

  // Upload custom deity wallpaper modal
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [customTitle, setCustomTitle] = useState('');
  const [customTradition, setCustomTradition] = useState('Regional Devotional');
  const [customDataUrl, setCustomDataUrl] = useState('');
  const [uploading, setUploading] = useState(false);

  const savedIds = useMemo(
    () => new Set(savedWallpapers.map((s) => s.wallpaperId)),
    [savedWallpapers]
  );

  // Merge custom saved wallpapers (those not in catalog) into gallery display
  const customSavedItems: WallpaperCatalogItem[] = useMemo(() => {
    const catalogIds = new Set(WALLPAPER_CATALOG.map((w) => w.id));
    return savedWallpapers
      .filter((sw) => !catalogIds.has(sw.wallpaperId) && sw.imageUrl)
      .map((sw) => ({
        id: sw.wallpaperId,
        title: sw.title,
        deityOrSubject: sw.title,
        tradition: 'other',
        categoryLabel: `${sw.tradition} · Custom Saved`,
        aspect: '3:4',
        imageUrl: sw.imageUrl,
        caption: 'Your uploaded devotional or peaceful wallpaper.',
        licenseNote: 'User-Uploaded Personal Wallpaper',
      }));
  }, [savedWallpapers]);

  const allItems = useMemo(
    () => [...customSavedItems, ...WALLPAPER_CATALOG],
    [customSavedItems]
  );

  const filteredItems = useMemo(() => {
    let base = allItems;
    if (filter === 'saved') {
      base = allItems.filter((item) => savedIds.has(item.id));
    } else if (filter === 'sikh-jain') {
      base = allItems.filter((i) => i.tradition === 'sikh' || i.tradition === 'jain');
    } else if (filter !== 'all') {
      base = allItems.filter((i) => i.tradition === filter);
    }

    const q = searchQuery.trim().toLowerCase();
    if (!q) return base;
    return base.filter((item) => {
      const tradLabel = RELIGION_LABELS[item.tradition] || item.tradition;
      const haystack = [
        item.title,
        item.deityOrSubject,
        item.categoryLabel,
        item.caption,
        tradLabel,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [allItems, filter, savedIds, searchQuery]);

  const handleDownload = async (item: WallpaperCatalogItem) => {
    setDownloadingId(item.id);
    setStatusMessage('');
    try {
      const slug = item.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      if (item.imageUrl) {
        const resp = await fetch(item.imageUrl);
        const blob = await resp.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${slug || 'wallpaper'}.jpg`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
      } else {
        const pngDataUrl = await renderVectorWallpaperPng(item);
        const a = document.createElement('a');
        a.href = pngDataUrl;
        a.download = `${slug || 'wallpaper'}.png`;
        document.body.appendChild(a);
        a.click();
        a.remove();
      }
      setStatusMessage(`Downloaded "${item.title}" to your device.`);
    } catch {
      setStatusMessage('Download failed. Try opening the preview and saving directly.');
    } finally {
      setDownloadingId(null);
    }
  };

  const handleSave = async (item: WallpaperCatalogItem) => {
    setStatusMessage('');
    let urlToStore = item.imageUrl || '';
    if (!urlToStore) {
      // Store compact reference token for vector wallpapers so it easily stays under Firestore limits
      urlToStore = '';
    }
    await onToggleSaveWallpaper({
      wallpaperId: item.id,
      title: item.title.slice(0, 120),
      tradition: item.categoryLabel.slice(0, 60),
      imageUrl: urlToStore,
    });
    const isNowSaved = !savedIds.has(item.id);
    setStatusMessage(
      isNowSaved
        ? `Saved "${item.title}" to your collection.`
        : `Removed "${item.title}" from saved wallpapers.`
    );
  };

  const handleCustomPhotoPick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!consentPhotos) {
      const ok = await onRequestPhotoConsent();
      if (!ok) return;
    }
    const compressed = await compressUploadedImage(file, 720, 0.82);
    if (compressed.dataUrl.length > 115000) {
      const smaller = await compressUploadedImage(file, 480, 0.72);
      setCustomDataUrl(smaller.dataUrl);
    } else {
      setCustomDataUrl(compressed.dataUrl);
    }
  };

  const handleSaveCustomWallpaper = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTitle.trim() || !customDataUrl) return;
    setUploading(true);
    try {
      const id = `wp-custom-${Date.now()}`;
      await onToggleSaveWallpaper({
        wallpaperId: id,
        title: customTitle.trim().slice(0, 120),
        tradition: customTradition.trim().slice(0, 60) || 'Regional',
        imageUrl: customDataUrl,
      });
      setCustomTitle('');
      setCustomDataUrl('');
      setShowUploadModal(false);
      setFilter('saved');
      setStatusMessage('Your custom wallpaper was saved and is ready to download.');
    } finally {
      setUploading(false);
    }
  };

  const filters = [
    { id: 'all', label: 'All Wallpapers' },
    { id: 'saved', label: `Saved (${savedWallpapers.length})` },
    { id: 'hindu', label: 'Hindu & Regional' },
    { id: 'buddhist', label: 'Buddhist' },
    { id: 'muslim', label: 'Islam (Calligraphy)' },
    { id: 'christian', label: 'Christian' },
    { id: 'sikh-jain', label: 'Sikh & Jain' },
    { id: 'none', label: 'Atheist' },
  ];

  return (
    <div className="space-y-6">
      <section className="widget-3d bg-gradient-to-br from-white via-cyan-50/65 to-amber-50/55 dark:from-slate-900 dark:via-slate-900 dark:to-cyan-950/35 border border-cyan-300/75 dark:border-slate-700 rounded-2xl p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-2xl font-semibold text-stone-900 dark:text-slate-100">
              Sacred &amp; Peaceful Wallpapers
            </h1>
            <p className="text-sm text-stone-600 dark:text-slate-400">
              Original devotional, regional, architectural, and serene wallpapers ready to save to your collection or download for desktop and phone.
            </p>
          </div>
          {religion !== 'muslim' && (
            <button
              type="button"
              onClick={() => setShowUploadModal(true)}
              className="btn-3d inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-xl bg-gradient-to-r from-cyan-600 via-teal-600 to-emerald-600 text-white whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Upload Deity Wallpaper</span>
            </button>
          )}
        </div>

        {/* Wallpaper Search Bar */}
        <div className="relative">
          <Search className="w-4 h-4 text-cyan-600 dark:text-cyan-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search wallpapers by deity, tradition, temple, or mood (e.g., Krishna, Mallanna, Shiva, Buddha, Sai, Mosque)..."
            aria-label="Search wallpapers"
            className="widget-3d-tile w-full pl-10 pr-10 py-2.5 text-sm rounded-xl border border-cyan-200 dark:border-slate-700 bg-white/95 dark:bg-slate-800 text-stone-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear wallpaper search"
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-md text-stone-400 hover:text-stone-700 dark:hover:text-slate-200"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {filters.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`btn-3d px-3.5 py-1.5 text-xs font-semibold rounded-xl border transition-all whitespace-nowrap ${
                filter === f.id
                  ? 'bg-gradient-to-r from-cyan-600 to-teal-600 text-white border-cyan-600'
                  : 'bg-white dark:bg-slate-800 text-stone-700 dark:text-slate-300 border-cyan-200 dark:border-slate-700'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {statusMessage && (
          <p className="text-xs font-medium text-teal-700 dark:text-teal-300">{statusMessage}</p>
        )}
      </section>

      {/* Gallery Grid */}
      {filteredItems.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-cyan-100 dark:border-slate-800 rounded-2xl p-10 text-center space-y-3">
          <ImageIcon className="w-8 h-8 mx-auto text-cyan-500" />
          <p className="text-sm text-stone-600 dark:text-slate-400">
            {searchQuery.trim()
              ? `No wallpapers matched "${searchQuery}".`
              : 'No wallpapers saved yet. Click Save on any wallpaper to keep it in your personal collection.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setFilter('all');
              setSearchQuery('');
            }}
            className="px-4 py-2 text-xs font-semibold rounded-xl bg-cyan-600 text-white hover:bg-cyan-700"
          >
            Browse All Wallpapers
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredItems.map((item) => {
            const isSaved = savedIds.has(item.id);
            const isBusy = downloadingId === item.id;
            return (
              <article
                key={item.id}
                className="widget-3d-tile bg-gradient-to-br from-white via-cyan-50/30 to-amber-50/30 dark:from-slate-900 dark:to-slate-900 border border-cyan-200/80 dark:border-slate-700 rounded-2xl overflow-hidden flex flex-col"
              >
                {/* Artwork / Sacred Poster Preview */}
                <button
                  type="button"
                  onClick={() => setPreviewItem(item)}
                  className="relative group w-full aspect-[3/4] bg-stone-100 dark:bg-slate-800 overflow-hidden text-left focus:outline-none"
                >
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                    />
                  ) : (
                    <div
                      className="w-full h-full flex flex-col items-center justify-center p-6 text-center relative"
                      style={{
                        background: `linear-gradient(180deg, ${item.palette?.bgTop || '#1E293B'}, ${item.palette?.bgBottom || '#0F172A'})`,
                      }}
                    >
                      <div
                        className="absolute inset-4 rounded-lg border pointer-events-none"
                        style={{ borderColor: `${item.palette?.accent || '#F59E0B'}55` }}
                      />
                      <MotifSvg
                        motif={item.motif}
                        color={item.palette?.accent || '#F59E0B'}
                      />
                      <p
                        className="font-display text-lg font-semibold mt-5"
                        style={{ color: item.palette?.text || '#F8FAFC' }}
                      >
                        {item.deityOrSubject}
                      </p>
                      <p
                        className="text-xs mt-1 opacity-80"
                        style={{ color: item.palette?.text || '#F8FAFC' }}
                      >
                        {item.categoryLabel}
                      </p>
                    </div>
                  )}

                  <span className="absolute top-3 right-3 p-2 rounded-lg bg-black/50 text-white opacity-0 group-hover:opacity-100 transition-opacity">
                    <Maximize2 className="w-4 h-4" />
                  </span>
                </button>

                {/* Metadata & Actions */}
                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div className="space-y-1">
                    <p className="text-[11px] font-medium text-cyan-800/80 dark:text-cyan-300/80">
                      {item.categoryLabel} · {item.licenseNote}
                    </p>
                    <h2 className="text-sm font-semibold text-stone-900 dark:text-slate-100">
                      {item.title}
                    </h2>
                    <p className="text-xs text-stone-600 dark:text-slate-300">
                      {item.caption}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-cyan-100 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => handleSave(item)}
                      className={`btn-3d flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border transition-all ${
                        isSaved
                          ? 'bg-gradient-to-r from-amber-400 to-orange-400 text-slate-950 border-amber-500'
                          : 'bg-white dark:bg-slate-800 text-stone-700 dark:text-slate-200 border-cyan-200 dark:border-slate-700'
                      }`}
                    >
                      {isSaved ? <Check className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
                      <span>{isSaved ? 'Saved' : 'Save'}</span>
                    </button>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleDownload(item)}
                      className="btn-3d flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl bg-gradient-to-r from-cyan-600 to-teal-600 text-white disabled:opacity-50"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>{isBusy ? 'Preparing...' : 'Download'}</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Fullscreen Lightbox Preview */}
      {previewItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="max-w-2xl w-full bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-stone-200 dark:border-slate-800">
              <div>
                <h3 className="text-sm font-semibold text-stone-900 dark:text-slate-100">
                  {previewItem.title}
                </h3>
                <p className="text-xs text-stone-500 dark:text-slate-400">
                  {previewItem.categoryLabel}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                className="p-1.5 rounded-lg text-stone-500 hover:text-stone-900 dark:hover:text-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="max-h-[68vh] bg-stone-950 flex items-center justify-center overflow-hidden">
              {previewItem.imageUrl ? (
                <img
                  src={previewItem.imageUrl}
                  alt={previewItem.title}
                  referrerPolicy="no-referrer"
                  className="max-h-[68vh] w-auto object-contain"
                />
              ) : (
                <div
                  className="w-full h-[55vh] flex flex-col items-center justify-center p-8 text-center"
                  style={{
                    background: `linear-gradient(180deg, ${previewItem.palette?.bgTop || '#1E293B'}, ${previewItem.palette?.bgBottom || '#0F172A'})`,
                  }}
                >
                  <MotifSvg
                    motif={previewItem.motif}
                    color={previewItem.palette?.accent || '#F59E0B'}
                  />
                  <p
                    className="font-display text-2xl font-semibold mt-5"
                    style={{ color: previewItem.palette?.text || '#F8FAFC' }}
                  >
                    {previewItem.deityOrSubject}
                  </p>
                  <p
                    className="text-sm mt-2 max-w-md opacity-85"
                    style={{ color: previewItem.palette?.text || '#F8FAFC' }}
                  >
                    {previewItem.caption}
                  </p>
                </div>
              )}
            </div>

            <div className="px-5 py-4 flex items-center justify-end gap-3 border-t border-stone-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => handleSave(previewItem)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg border border-stone-200 dark:border-slate-700 text-stone-800 dark:text-slate-200"
              >
                <Bookmark className="w-3.5 h-3.5" />
                <span>{savedIds.has(previewItem.id) ? 'Saved in Collection' : 'Save to Collection'}</span>
              </button>
              <button
                type="button"
                onClick={() => handleDownload(previewItem)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg bg-teal-700 text-white hover:bg-teal-800"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Wallpaper</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Upload Custom Deity Wallpaper Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-w-md w-full bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-stone-900 dark:text-slate-100">
                Save Your Own Deity or Sacred Wallpaper
              </h3>
              <button
                type="button"
                onClick={() => setShowUploadModal(false)}
                className="text-xs text-stone-500 hover:text-stone-800 dark:hover:text-slate-200"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleSaveCustomWallpaper} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-stone-700 dark:text-slate-300 mb-1">
                  Wallpaper Name / Deity
                </label>
                <input
                  type="text"
                  required
                  maxLength={120}
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  placeholder="e.g., Komuravelli Mallanna, Maa Durga"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-stone-200 dark:border-slate-700 bg-stone-50 dark:bg-slate-800 text-stone-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 dark:text-slate-300 mb-1">
                  Tradition / Region
                </label>
                <input
                  type="text"
                  maxLength={60}
                  value={customTradition}
                  onChange={(e) => setCustomTradition(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-stone-200 dark:border-slate-700 bg-stone-50 dark:bg-slate-800 text-stone-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 dark:text-slate-300 mb-1">
                  Choose Image File
                </label>
                <div className="flex items-center gap-3">
                  <label className="inline-flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-lg border border-stone-200 dark:border-slate-700 bg-stone-50 dark:bg-slate-800 text-stone-800 dark:text-slate-200 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Select Photo</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleCustomPhotoPick}
                      className="hidden"
                    />
                  </label>
                  {customDataUrl && (
                    <img
                      src={customDataUrl}
                      alt="Preview"
                      referrerPolicy="no-referrer"
                      className="w-12 h-16 rounded-lg object-cover border border-stone-200 dark:border-slate-700"
                    />
                  )}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="px-4 py-2 text-xs font-medium rounded-lg border border-stone-200 dark:border-slate-700 text-stone-700 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploading || !customTitle.trim() || !customDataUrl}
                  className="px-4 py-2 text-xs font-medium rounded-lg bg-teal-700 text-white hover:bg-teal-800 disabled:opacity-50"
                >
                  {uploading ? 'Saving...' : 'Save Wallpaper'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
