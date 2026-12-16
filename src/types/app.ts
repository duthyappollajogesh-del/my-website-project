export type UserPath = 'theist' | 'atheist';
export type ReligionId =
  | 'hindu'
  | 'muslim'
  | 'christian'
  | 'buddhist'
  | 'sikh'
  | 'jain'
  | 'other'
  | 'none';
export type LanguageId = 'en' | 'te' | 'hi' | 'ta' | 'ur';
export type VoiceName = 'Kore' | 'Puck' | 'Charon' | 'Fenrir' | 'Zephyr';

export type NavSection =
  | 'guide'
  | 'diary'
  | 'chanting'
  | 'songs'
  | 'wallpapers'
  | 'compare'
  | 'wellness'
  | 'places'
  | 'library'
  | 'privacy';

export interface UserProfile {
  uid: string;
  displayName: string;
  path: UserPath;
  religion: ReligionId;
  language: LanguageId;
  selectedGuideId: string;
  coins: number;
  chantTotal: number;
  theme: 'light' | 'dark';
  consentLocation: boolean;
  consentMic: boolean;
  consentPhotos: boolean;
  dpdpAccepted: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface GuideOption {
  id: string;
  name: string;
  tradition: ReligionId;
  traditionLabel: string;
  regionTag: string;
  voiceName: VoiceName;
  description: string;
  noPortraitAllowed?: boolean;
  symbolType:
    | 'lotus'
    | 'flute'
    | 'om'
    | 'calligraphy'
    | 'cross'
    | 'dharma'
    | 'ik_onkar'
    | 'ahimsa'
    | 'compass'
    | 'custom';
  imageDataUrl?: string;
  isCustom?: boolean;
}

export type DiaryMood =
  | 'peaceful'
  | 'grateful'
  | 'anxious'
  | 'heavy'
  | 'motivated'
  | 'reflective';

export interface DiaryEntry {
  id: string;
  ownerId: string;
  dateKey: string;
  mood: DiaryMood;
  content: string;
  goodActions: string;
  improvements: string;
  isEncrypted: boolean;
  inputMethod: 'text' | 'voice' | 'handwriting' | 'stylus';
  aiReflection: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface GrowthTask {
  id: string;
  ownerId: string;
  title: string;
  category: 'kindness' | 'mindfulness' | 'study' | 'wellness' | 'service';
  dateKey: string;
  completed: boolean;
  coinsReward: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ChantSession {
  id: string;
  ownerId: string;
  mantraOrFocus: string;
  count: number;
  targetCount: number;
  durationSeconds: number;
  method: 'voice' | 'tap';
  createdAt?: unknown;
}

export interface SavedWallpaper {
  id: string;
  ownerId: string;
  wallpaperId: string;
  title: string;
  tradition: string;
  imageUrl: string;
  createdAt?: unknown;
}

export interface WallpaperCatalogItem {
  id: string;
  title: string;
  deityOrSubject: string;
  tradition: ReligionId;
  categoryLabel: string;
  aspect: '3:4' | '16:9';
  imageUrl?: string;
  palette?: {
    bgTop: string;
    bgBottom: string;
    accent: string;
    text: string;
  };
  motif?: 'trishul' | 'lotus' | 'lamp' | 'gada' | 'cross' | 'ik_onkar' | 'ahimsa' | 'compass';
  caption: string;
  licenseNote: string;
}

export const FIELD_LIMITS = {
  DISPLAY_NAME: 100,
  GUIDE_NAME: 80,
  GUIDE_TRADITION: 40,
  GUIDE_DESC: 300,
  DIARY_CONTENT: 8000,
  DIARY_ACTIONS: 1000,
  DIARY_REFLECTION: 2000,
  TASK_TITLE: 120,
  MANTRA_NAME: 120,
  REPORT_REASON: 500,
} as const;

export const RELIGION_LABELS: Record<ReligionId, string> = {
  hindu: 'Hindu',
  muslim: 'Muslim',
  christian: 'Christian',
  buddhist: 'Buddhist',
  sikh: 'Sikh',
  jain: 'Jain',
  other: 'Interfaith / Other',
  none: 'Atheist / Non-Religious',
};

export const LANGUAGE_LABELS: Record<LanguageId, string> = {
  en: 'English',
  te: 'Telugu (తెలుగు)',
  hi: 'Hindi (हिन्दी)',
  ta: 'Tamil (தமிழ்)',
  ur: 'Urdu (اردو)',
};
