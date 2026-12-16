import type { GuideOption } from '../types/app';

interface GuideVisualProps {
  guide: GuideOption;
  size?: 'sm' | 'md' | 'lg';
  isSpeaking?: boolean;
}

export function GuideVisual({ guide, size = 'md', isSpeaking = false }: GuideVisualProps) {
  const dim =
    size === 'sm' ? 'w-10 h-10' : size === 'lg' ? 'w-20 h-20' : 'w-14 h-14';

  const ringClass = isSpeaking
    ? 'ring-2 ring-amber-400 dark:ring-amber-300 ring-offset-2 ring-offset-white dark:ring-offset-slate-900 orb-3d god-talking-motion'
    : 'border border-amber-300/80 dark:border-slate-600 widget-3d-tile';

  const symbolGradient =
    guide.tradition === 'hindu'
      ? 'bg-gradient-to-br from-amber-100 via-orange-100 to-rose-100 dark:from-amber-900/60 dark:to-orange-950/60 text-amber-800 dark:text-amber-300'
      : guide.tradition === 'muslim'
        ? 'bg-gradient-to-br from-emerald-100 via-teal-100 to-cyan-100 dark:from-emerald-900/60 dark:to-teal-950/60 text-emerald-800 dark:text-emerald-300'
        : guide.tradition === 'christian'
          ? 'bg-gradient-to-br from-sky-100 via-indigo-100 to-blue-100 dark:from-sky-900/60 dark:to-indigo-950/60 text-indigo-800 dark:text-sky-300'
          : guide.tradition === 'buddhist'
            ? 'bg-gradient-to-br from-yellow-100 via-amber-100 to-orange-100 dark:from-yellow-900/60 dark:to-amber-950/60 text-amber-800 dark:text-yellow-300'
            : guide.tradition === 'sikh'
              ? 'bg-gradient-to-br from-orange-100 via-amber-100 to-yellow-100 dark:from-orange-900/60 dark:to-amber-950/60 text-orange-800 dark:text-orange-300'
              : guide.tradition === 'jain'
                ? 'bg-gradient-to-br from-violet-100 via-purple-100 to-fuchsia-100 dark:from-violet-900/60 dark:to-purple-950/60 text-violet-800 dark:text-violet-300'
                : 'bg-gradient-to-br from-cyan-100 via-teal-100 to-indigo-100 dark:from-cyan-900/60 dark:to-indigo-950/60 text-teal-800 dark:text-cyan-300';

  if (guide.imageDataUrl && !guide.noPortraitAllowed) {
    return (
      <div className={`relative rounded-2xl overflow-hidden shrink-0 bg-gradient-to-br from-amber-100 to-rose-100 dark:bg-slate-800 ${dim} ${ringClass}`}>
        <img
          src={guide.imageDataUrl}
          alt={guide.name}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-top"
        />
        {isSpeaking && (
          <div className="absolute inset-0 bg-gradient-to-t from-amber-500/25 via-transparent to-amber-300/20 pointer-events-none god-aura-ripple" />
        )}
      </div>
    );
  }

  return (
    <div
      className={`relative rounded-2xl shrink-0 flex items-center justify-center ${symbolGradient} ${dim} ${ringClass}`}
      aria-hidden="true"
    >
      {guide.symbolType === 'calligraphy' ? (
        <svg viewBox="0 0 48 48" className="w-7/12 h-7/12" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M24 6 L30 14 L40 14 L34 22 L40 30 L30 30 L24 38 L18 30 L8 30 L14 22 L8 14 L18 14 Z" />
          <circle cx="24" cy="22" r="5" />
          <path d="M12 42 H36" strokeLinecap="round" />
        </svg>
      ) : guide.symbolType === 'flute' ? (
        <svg viewBox="0 0 48 48" className="w-7/12 h-7/12" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M8 34 L38 14" strokeLinecap="round" strokeWidth="2.5" />
          <circle cx="17" cy="28" r="1.4" fill="currentColor" />
          <circle cx="22" cy="24.5" r="1.4" fill="currentColor" />
          <circle cx="27" cy="21" r="1.4" fill="currentColor" />
          <path d="M32 10 C35 8, 39 10, 38 14 C36 17, 32 14, 32 10 Z" />
        </svg>
      ) : guide.symbolType === 'cross' ? (
        <svg viewBox="0 0 48 48" className="w-7/12 h-7/12" fill="none" stroke="currentColor" strokeWidth="2.2">
          <path d="M24 8 V40 M14 18 H34" strokeLinecap="round" />
          <circle cx="24" cy="24" r="17" strokeWidth="1.3" opacity="0.45" />
        </svg>
      ) : guide.symbolType === 'dharma' ? (
        <svg viewBox="0 0 48 48" className="w-7/12 h-7/12" fill="none" stroke="currentColor" strokeWidth="1.8">
          <circle cx="24" cy="24" r="14" />
          <circle cx="24" cy="24" r="4" />
          <path d="M24 6 V20 M24 28 V42 M6 24 H20 M28 24 H42 M11 11 L21 21 M27 27 L37 37 M37 11 L27 21 M21 27 L11 37" strokeLinecap="round" />
        </svg>
      ) : guide.symbolType === 'ik_onkar' ? (
        <svg viewBox="0 0 48 48" className="w-7/12 h-7/12" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="24" cy="24" r="17" opacity="0.4" />
          <path d="M17 18 C17 13, 25 13, 25 18 C25 22, 17 22, 17 27 C17 31, 24 32, 27 28 C29 25, 31 15, 36 14" strokeLinecap="round" />
        </svg>
      ) : guide.symbolType === 'ahimsa' ? (
        <svg viewBox="0 0 48 48" className="w-7/12 h-7/12" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M16 26 V16 A2 2 0 0 1 20 16 V24 V13 A2 2 0 0 1 24 13 V24 V14 A2 2 0 0 1 28 14 V24 V18 A2 2 0 0 1 32 18 V30 C32 35, 28 39, 23 39 C18 39, 16 35, 16 30 Z" />
          <circle cx="24" cy="29" r="3" opacity="0.6" />
        </svg>
      ) : guide.symbolType === 'compass' ? (
        <svg viewBox="0 0 48 48" className="w-7/12 h-7/12" fill="none" stroke="currentColor" strokeWidth="1.8">
          <circle cx="24" cy="24" r="16" />
          <polygon points="24,12 28,24 24,36 20,24" fill="currentColor" opacity="0.25" stroke="currentColor" />
          <circle cx="24" cy="24" r="2.2" fill="currentColor" />
        </svg>
      ) : (
        <svg viewBox="0 0 48 48" className="w-7/12 h-7/12" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M24 10 C29 17, 29 26, 24 33 C19 26, 19 17, 24 10 Z" />
          <path d="M24 33 C16 31, 11 25, 11 18 C17 19, 21 24, 24 33 Z" />
          <path d="M24 33 C32 31, 37 25, 37 18 C31 19, 27 24, 24 33 Z" />
          <path d="M12 37 H36" strokeLinecap="round" />
        </svg>
      )}
    </div>
  );
}
