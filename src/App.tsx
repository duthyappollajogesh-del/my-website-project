import React, { useEffect, useMemo, useState } from 'react';
import {
  Sparkles,
  BookHeart,
  Flower2,
  Scale,
  HeartPulse,
  MapPin,
  Library,
  ShieldCheck,
  Image as ImageIcon,
  Music,
  Search,
  Sun,
  Moon,
  LogIn,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from './firebase';
import { BUILT_IN_GUIDES } from './data/catalog';
import {
  LANGUAGE_LABELS,
  RELIGION_LABELS,
  type ChantSession,
  type DiaryEntry,
  type GrowthTask,
  type GuideOption,
  type LanguageId,
  type NavSection,
  type ReligionId,
  type SavedWallpaper,
  type UserPath,
  type UserProfile,
  type VoiceName,
} from './types/app';
import { GuideWorkspace } from './components/GuideWorkspace';
import { DiaryWorkspace } from './components/DiaryWorkspace';
import { ChantingWorkspace } from './components/ChantingWorkspace';
import { SongsWorkspace } from './components/SongsWorkspace';
import { WallpapersWorkspace } from './components/WallpapersWorkspace';
import { CompareTraditionsWorkspace } from './components/CompareTraditionsWorkspace';
import { WellnessWorkspace } from './components/WellnessWorkspace';
import { PlacesEventsWorkspace } from './components/PlacesEventsWorkspace';
import { LibraryTasksWorkspace } from './components/LibraryTasksWorkspace';
import { PrivacyWorkspace } from './components/PrivacyWorkspace';
import { ErrorBoundary } from './components/ErrorBoundary';

const DEFAULT_PROFILE: UserProfile = {
  uid: 'local-guest',
  displayName: 'Guest Seeker',
  path: 'theist',
  religion: 'hindu',
  language: 'en',
  selectedGuideId: 'krishna',
  coins: 0,
  chantTotal: 0,
  theme: 'light',
  consentLocation: false,
  consentMic: false,
  consentPhotos: false,
  dpdpAccepted: true,
};

function defaultGuideForReligion(path: UserPath, religion: ReligionId): string {
  if (path === 'atheist') return 'secular-science';
  const match = BUILT_IN_GUIDES.find((g) => g.tradition === religion);
  return match?.id || 'krishna';
}

export default function App() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [customGuides, setCustomGuides] = useState<GuideOption[]>([]);
  const [diaryEntries, setDiaryEntries] = useState<DiaryEntry[]>([]);
  const [tasks, setTasks] = useState<GrowthTask[]>([]);
  const [chantSessions, setChantSessions] = useState<ChantSession[]>([]);
  const [savedWallpapers, setSavedWallpapers] = useState<SavedWallpaper[]>([]);

  const [activeSection, setActiveSection] = useState<NavSection>('guide');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [topSearchInput, setTopSearchInput] = useState('');
  const [pendingExternalQuery, setPendingExternalQuery] = useState('');
  const [authError, setAuthError] = useState('');

  // Consent prompt modal
  const [consentPrompt, setConsentPrompt] = useState<{
    kind: 'mic' | 'location' | 'photos';
    resolve: (allowed: boolean) => void;
  } | null>(null);

  // Sync Tailwind .dark class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', profile.theme === 'dark');
  }, [profile.theme]);

  // Redirect away from religious-only sections when user switches to Atheist path
  useEffect(() => {
    if (
      profile.path === 'atheist' &&
      (activeSection === 'songs' || activeSection === 'wallpapers' || activeSection === 'compare')
    ) {
      setActiveSection('guide');
    }
  }, [profile.path, activeSection]);

  // Subscribe to Firebase Auth state
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);

      if (!firebaseUser) {
        setProfile(DEFAULT_PROFILE);
        setCustomGuides([]);
        setDiaryEntries([]);
        setTasks([]);
        setChantSessions([]);
        setSavedWallpapers([]);
        return;
      }

      const uid = firebaseUser.uid;
      try {
        const userDocRef = doc(db, 'users', uid);
        const snap = await getDoc(userDocRef);
        if (!snap.exists()) {
          const initial: UserProfile = {
            ...DEFAULT_PROFILE,
            uid,
            displayName: (firebaseUser.displayName || 'Seeker').slice(0, 100),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };
          await setDoc(userDocRef, initial);
          setProfile(initial);
        } else {
          setProfile(snap.data() as UserProfile);
        }

        // Load user subcollections (bounded to 50 items each)
        const [guidesSnap, diarySnap, tasksSnap, chantsSnap, wallpapersSnap] = await Promise.all([
          getDocs(query(collection(db, 'users', uid, 'customGuides'), limit(50))),
          getDocs(
            query(
              collection(db, 'users', uid, 'diaryEntries'),
              orderBy('dateKey', 'desc'),
              limit(50)
            )
          ),
          getDocs(
            query(
              collection(db, 'users', uid, 'tasks'),
              orderBy('createdAt', 'desc'),
              limit(50)
            )
          ),
          getDocs(
            query(
              collection(db, 'users', uid, 'chantSessions'),
              orderBy('createdAt', 'desc'),
              limit(50)
            )
          ),
          getDocs(
            query(
              collection(db, 'users', uid, 'savedWallpapers'),
              orderBy('createdAt', 'desc'),
              limit(50)
            )
          ),
        ]);

        setCustomGuides(
          guidesSnap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              name: String(data.name || ''),
              tradition: (data.tradition as ReligionId) || 'other',
              traditionLabel: String(data.tradition || 'Regional'),
              regionTag: 'Personal / Regional Guide',
              voiceName: (data.voiceName as VoiceName) || 'Kore',
              description: String(data.description || ''),
              imageDataUrl: String(data.imageDataUrl || ''),
              symbolType: 'custom',
              isCustom: true,
            };
          })
        );

        setDiaryEntries(
          diarySnap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<DiaryEntry, 'id'>),
          }))
        );

        setTasks(
          tasksSnap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<GrowthTask, 'id'>),
          }))
        );

        setChantSessions(
          chantsSnap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<ChantSession, 'id'>),
          }))
        );

        setSavedWallpapers(
          wallpapersSnap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<SavedWallpaper, 'id'>),
          }))
        );
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, `users/${uid}`);
      }
    });
    return unsub;
  }, []);

  const visibleGuides = useMemo(() => {
    const filteredBuiltIn =
      profile.path === 'atheist'
        ? BUILT_IN_GUIDES.filter((g) => g.tradition === 'none')
        : profile.religion === 'other'
        ? BUILT_IN_GUIDES.filter((g) => g.tradition !== 'none')
        : BUILT_IN_GUIDES.filter(
            (g) => g.tradition === profile.religion || g.tradition === 'other'
          );

    const combined = [...customGuides, ...filteredBuiltIn];
    return combined.length > 0 ? combined : BUILT_IN_GUIDES;
  }, [profile.path, profile.religion, customGuides]);

  const selectedGuide = useMemo(() => {
    return (
      visibleGuides.find((g) => g.id === profile.selectedGuideId) ||
      visibleGuides[0] ||
      BUILT_IN_GUIDES[0]
    );
  }, [visibleGuides, profile.selectedGuideId]);

  const updateProfileFields = async (
    patch: Partial<
      Pick<
        UserProfile,
        | 'path'
        | 'religion'
        | 'language'
        | 'selectedGuideId'
        | 'theme'
        | 'consentLocation'
        | 'consentMic'
        | 'consentPhotos'
        | 'dpdpAccepted'
      >
    >
  ) => {
    setProfile((prev) => ({ ...prev, ...patch }));
    if (!user) return;
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        ...patch,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`);
    }
  };

  const requestConsent = (kind: 'mic' | 'location' | 'photos'): Promise<boolean> => {
    if (
      (kind === 'mic' && profile.consentMic) ||
      (kind === 'location' && profile.consentLocation) ||
      (kind === 'photos' && profile.consentPhotos)
    ) {
      return Promise.resolve(true);
    }
    return new Promise((resolve) => {
      setConsentPrompt({ kind, resolve });
    });
  };

  const handleSignIn = async () => {
    setAuthError('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign-in cancelled.');
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
  };

  const handleCreateCustomGuide = async (guide: {
    name: string;
    tradition: string;
    description: string;
    voiceName: VoiceName;
    imageDataUrl: string;
  }) => {
    const newId = `cg-${Date.now()}`;
    const localOption: GuideOption = {
      id: newId,
      name: guide.name,
      tradition: profile.religion,
      traditionLabel: guide.tradition,
      regionTag: 'Custom Guide',
      voiceName: guide.voiceName,
      description: guide.description || 'Personal reflection guide.',
      imageDataUrl: guide.imageDataUrl,
      symbolType: 'custom',
      isCustom: true,
    };

    if (user) {
      const path = `users/${user.uid}/customGuides/${newId}`;
      try {
        await setDoc(doc(db, 'users', user.uid, 'customGuides', newId), {
          ownerId: user.uid,
          name: guide.name,
          tradition: guide.tradition,
          description: guide.description,
          voiceName: guide.voiceName,
          imageDataUrl: guide.imageDataUrl,
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    }

    setCustomGuides((prev) => [localOption, ...prev]);
    await updateProfileFields({ selectedGuideId: newId });
  };

  const handleDeleteCustomGuide = async (guideId: string) => {
    if (user) {
      try {
        await deleteDoc(doc(db, 'users', user.uid, 'customGuides', guideId));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `users/${user.uid}/customGuides/${guideId}`);
      }
    }
    setCustomGuides((prev) => prev.filter((g) => g.id !== guideId));
    if (profile.selectedGuideId === guideId) {
      await updateProfileFields({
        selectedGuideId: defaultGuideForReligion(profile.path, profile.religion),
      });
    }
  };

  const handleSaveDiaryEntry = async (
    entry: Omit<DiaryEntry, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>
  ) => {
    const id = `d-${Date.now()}`;
    const ownerId = user?.uid || 'local-guest';
    if (user) {
      try {
        await setDoc(doc(db, 'users', user.uid, 'diaryEntries', id), {
          ...entry,
          ownerId: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `users/${user.uid}/diaryEntries/${id}`);
      }
    }
    setDiaryEntries((prev) => [{ id, ownerId, ...entry }, ...prev]);
  };

  const handleDeleteDiaryEntry = async (entryId: string) => {
    if (user) {
      try {
        await deleteDoc(doc(db, 'users', user.uid, 'diaryEntries', entryId));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `users/${user.uid}/diaryEntries/${entryId}`);
      }
    }
    setDiaryEntries((prev) => prev.filter((e) => e.id !== entryId));
  };

  const handleSaveChantSession = async (session: {
    mantraOrFocus: string;
    count: number;
    targetCount: number;
    durationSeconds: number;
    method: 'voice' | 'tap';
  }) => {
    const id = `cs-${Date.now()}`;
    const ownerId = user?.uid || 'local-guest';
    const nextTotal = profile.chantTotal + session.count;
    const nextCoins = profile.coins + 10;

    if (user) {
      try {
        await setDoc(doc(db, 'users', user.uid, 'chantSessions', id), {
          ...session,
          ownerId: user.uid,
          createdAt: serverTimestamp(),
        });
        await updateDoc(doc(db, 'users', user.uid), {
          chantTotal: nextTotal,
          coins: nextCoins,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}/chantSessions/${id}`);
      }
    }

    setChantSessions((prev) => [{ id, ownerId, ...session }, ...prev]);
    setProfile((prev) => ({ ...prev, chantTotal: nextTotal, coins: nextCoins }));
  };

  const handleAddTask = async (title: string, category: GrowthTask['category']) => {
    const id = `t-${Date.now()}`;
    const ownerId = user?.uid || 'local-guest';
    const dateKey = new Date().toISOString().slice(0, 10);
    const newTask: GrowthTask = {
      id,
      ownerId,
      title,
      category,
      dateKey,
      completed: false,
      coinsReward: 15,
    };

    if (user) {
      try {
        await setDoc(doc(db, 'users', user.uid, 'tasks', id), {
          ownerId: user.uid,
          title,
          category,
          dateKey,
          completed: false,
          coinsReward: 15,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `users/${user.uid}/tasks/${id}`);
      }
    }
    setTasks((prev) => [newTask, ...prev]);
  };

  const handleCompleteTask = async (task: GrowthTask) => {
    if (task.completed) return;
    const nextCoins = profile.coins + task.coinsReward;
    if (user) {
      try {
        await updateDoc(doc(db, 'users', user.uid, 'tasks', task.id), {
          completed: true,
          updatedAt: serverTimestamp(),
        });
        await updateDoc(doc(db, 'users', user.uid), {
          coins: nextCoins,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}/tasks/${task.id}`);
      }
    }
    setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, completed: true } : t)));
    setProfile((prev) => ({ ...prev, coins: nextCoins }));
  };

  const handleRedeemPerk = async (costCoins: number) => {
    if (profile.coins < costCoins) return;
    const nextCoins = profile.coins - costCoins;
    if (user) {
      try {
        await updateDoc(doc(db, 'users', user.uid), {
          coins: nextCoins,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`);
      }
    }
    setProfile((prev) => ({ ...prev, coins: nextCoins }));
  };

  const handleSubmitReport = async (reason: string) => {
    if (!user) return;
    const id = `rep-${Date.now()}`;
    try {
      await setDoc(doc(db, 'communityReports', id), {
        reporterId: user.uid,
        targetType: 'guide_response',
        reason: reason.slice(0, 500),
        status: 'open',
        createdAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `communityReports/${id}`);
    }
  };

  const handleToggleSaveWallpaper = async (item: {
    wallpaperId: string;
    title: string;
    tradition: string;
    imageUrl: string;
  }) => {
    const existing = savedWallpapers.find((w) => w.wallpaperId === item.wallpaperId);
    if (existing) {
      if (user) {
        try {
          await deleteDoc(doc(db, 'users', user.uid, 'savedWallpapers', existing.id));
        } catch (err) {
          handleFirestoreError(
            err,
            OperationType.DELETE,
            `users/${user.uid}/savedWallpapers/${existing.id}`
          );
        }
      }
      setSavedWallpapers((prev) => prev.filter((w) => w.wallpaperId !== item.wallpaperId));
      return;
    }

    const docId = item.wallpaperId.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128);
    const ownerId = user?.uid || 'local-guest';
    const newSaved: SavedWallpaper = {
      id: docId,
      ownerId,
      wallpaperId: docId,
      title: item.title.slice(0, 120),
      tradition: item.tradition.slice(0, 60),
      imageUrl: item.imageUrl.slice(0, 120000),
    };

    if (user) {
      try {
        await setDoc(doc(db, 'users', user.uid, 'savedWallpapers', docId), {
          ownerId: user.uid,
          wallpaperId: docId,
          title: newSaved.title,
          tradition: newSaved.tradition,
          imageUrl: newSaved.imageUrl,
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(
          err,
          OperationType.CREATE,
          `users/${user.uid}/savedWallpapers/${docId}`
        );
      }
    }

    setSavedWallpapers((prev) => [newSaved, ...prev]);
  };

  const handleExportData = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      profile,
      customGuides,
      diaryEntries,
      tasks,
      chantSessions,
      savedWallpapers,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pathlight-data-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDeleteAllUserData = async () => {
    if (user) {
      const uid = user.uid;
      try {
        await Promise.all([
          ...customGuides.map((g) => deleteDoc(doc(db, 'users', uid, 'customGuides', g.id))),
          ...diaryEntries.map((d) => deleteDoc(doc(db, 'users', uid, 'diaryEntries', d.id))),
          ...tasks.map((t) => deleteDoc(doc(db, 'users', uid, 'tasks', t.id))),
          ...chantSessions.map((s) => deleteDoc(doc(db, 'users', uid, 'chantSessions', s.id))),
          ...savedWallpapers.map((w) => deleteDoc(doc(db, 'users', uid, 'savedWallpapers', w.id))),
        ]);
        await deleteDoc(doc(db, 'users', uid));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `users/${uid}`);
      }
    }
    setCustomGuides([]);
    setDiaryEntries([]);
    setTasks([]);
    setChantSessions([]);
    setSavedWallpapers([]);
    setProfile(DEFAULT_PROFILE);
  };

  const navItems: {
    id: NavSection;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    iconColor: string;
    activeClass: string;
  }[] = [
    {
      id: 'guide',
      label: 'AI Guide & Voice',
      icon: Sparkles,
      iconColor: 'text-amber-600 dark:text-amber-400',
      activeClass: 'widget-3d-tile bg-gradient-to-r from-amber-500/20 via-orange-500/15 to-rose-500/10 text-amber-950 dark:text-amber-200 border border-amber-400/80 dark:border-amber-600/70',
    },
    {
      id: 'diary',
      label: 'Daily Diary',
      icon: BookHeart,
      iconColor: 'text-rose-600 dark:text-rose-400',
      activeClass: 'widget-3d-tile bg-gradient-to-r from-rose-500/20 via-pink-500/15 to-amber-500/10 text-rose-950 dark:text-rose-200 border border-rose-400/80 dark:border-rose-600/70',
    },
    {
      id: 'chanting',
      label:
        profile.path === 'atheist' || profile.religion === 'none'
          ? 'Focus Counter'
          : profile.religion === 'muslim'
            ? 'Tasbih & Dhikr'
            : profile.religion === 'christian'
              ? 'Rosary & Prayer'
              : profile.religion === 'sikh'
                ? 'Naam Simran'
                : profile.religion === 'jain'
                  ? 'Navkar & Jaap'
                  : 'Chanting Mode',
      icon: Flower2,
      iconColor: 'text-violet-600 dark:text-violet-400',
      activeClass: 'widget-3d-tile bg-gradient-to-r from-violet-500/20 via-purple-500/15 to-fuchsia-500/10 text-violet-950 dark:text-violet-200 border border-violet-400/80 dark:border-violet-600/70',
    },
    {
      id: 'songs',
      label: 'God Songs & YouTube',
      icon: Music,
      iconColor: 'text-rose-600 dark:text-rose-400',
      activeClass: 'widget-3d-tile bg-gradient-to-r from-rose-500/20 via-orange-500/15 to-amber-500/10 text-rose-950 dark:text-rose-200 border border-rose-400/80 dark:border-rose-600/70',
    },
    {
      id: 'wallpapers',
      label: 'Wallpapers & Save',
      icon: ImageIcon,
      iconColor: 'text-cyan-600 dark:text-cyan-400',
      activeClass: 'widget-3d-tile bg-gradient-to-r from-cyan-500/20 via-sky-500/15 to-teal-500/10 text-cyan-950 dark:text-cyan-200 border border-cyan-400/80 dark:border-cyan-600/70',
    },
    {
      id: 'compare',
      label: 'Compare Traditions',
      icon: Scale,
      iconColor: 'text-indigo-600 dark:text-indigo-400',
      activeClass: 'widget-3d-tile bg-gradient-to-r from-indigo-500/20 via-blue-500/15 to-violet-500/10 text-indigo-950 dark:text-indigo-200 border border-indigo-400/80 dark:border-indigo-600/70',
    },
    {
      id: 'wellness',
      label: 'Yoga & Wellness',
      icon: HeartPulse,
      iconColor: 'text-emerald-600 dark:text-emerald-400',
      activeClass: 'widget-3d-tile bg-gradient-to-r from-emerald-500/20 via-teal-500/15 to-cyan-500/10 text-emerald-950 dark:text-emerald-200 border border-emerald-400/80 dark:border-emerald-600/70',
    },
    {
      id: 'places',
      label:
        profile.path === 'atheist'
          ? 'Fitness & Psychiatric Places'
          : 'Sacred Places & Events',
      icon: MapPin,
      iconColor:
        profile.path === 'atheist'
          ? 'text-emerald-600 dark:text-emerald-400'
          : 'text-orange-600 dark:text-orange-400',
      activeClass:
        profile.path === 'atheist'
          ? 'widget-3d-tile bg-gradient-to-r from-emerald-500/20 via-teal-500/15 to-cyan-500/10 text-emerald-950 dark:text-emerald-200 border border-emerald-400/80 dark:border-emerald-600/70'
          : 'widget-3d-tile bg-gradient-to-r from-orange-500/20 via-amber-500/15 to-yellow-500/10 text-orange-950 dark:text-orange-200 border border-orange-400/80 dark:border-orange-600/70',
    },
    {
      id: 'library',
      label: 'E-Books, Tasks & Coins',
      icon: Library,
      iconColor: 'text-fuchsia-600 dark:text-fuchsia-400',
      activeClass: 'widget-3d-tile bg-gradient-to-r from-fuchsia-500/20 via-rose-500/15 to-amber-500/10 text-fuchsia-950 dark:text-fuchsia-200 border border-fuchsia-400/80 dark:border-fuchsia-600/70',
    },
    {
      id: 'privacy',
      label: 'Privacy & DPDP',
      icon: ShieldCheck,
      iconColor: 'text-teal-600 dark:text-teal-400',
      activeClass: 'widget-3d-tile bg-gradient-to-r from-teal-500/20 via-emerald-500/15 to-sky-500/10 text-teal-950 dark:text-teal-200 border border-teal-400/80 dark:border-teal-600/70',
    },
  ];

  const visibleNavItems =
    profile.path === 'atheist'
      ? navItems.filter(
          (item) =>
            item.id !== 'songs' && item.id !== 'wallpapers' && item.id !== 'compare'
        )
      : navItems;

  const handleTopSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topSearchInput.trim()) return;
    setPendingExternalQuery(topSearchInput.trim());
    setTopSearchInput('');
    setActiveSection('guide');
  };

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-gradient-to-br from-amber-100/70 via-rose-100/45 via-50% to-cyan-100/70 dark:from-slate-950 dark:via-indigo-950/45 dark:to-teal-950/35 text-stone-900 dark:text-slate-100 flex flex-col">
        {/* Radiant Sunlit 3-Zone Top Header */}
        <header className="sticky top-0 z-30 h-16 px-4 lg:px-6 bg-gradient-to-r from-white/95 via-amber-50/90 to-cyan-50/90 dark:from-slate-900/95 dark:via-indigo-950/85 dark:to-slate-900/95 backdrop-blur-md border-b border-amber-300/70 dark:border-indigo-800/70 flex items-center justify-between gap-6 shadow-md">
          {/* Zone 1: Brand Wordmark */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen((v) => !v)}
              className="lg:hidden btn-3d p-2 rounded-xl border border-amber-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-stone-700 dark:text-slate-200"
              aria-label="Toggle navigation"
            >
              {mobileNavOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
            <div className="flex items-center gap-2.5 shrink-0">
              <span className="btn-3d w-8 h-8 rounded-xl bg-gradient-to-br from-amber-500 via-rose-500 to-teal-600 flex items-center justify-center text-white">
                <Sparkles className="w-4 h-4" />
              </span>
              <span className="font-display text-xl font-bold tracking-tight bg-gradient-to-r from-amber-700 via-rose-600 to-teal-700 dark:from-amber-300 dark:via-rose-300 dark:to-teal-300 bg-clip-text text-transparent whitespace-nowrap shrink-0">
                Pathlight
              </span>
            </div>
          </div>

          {/* Zone 2: Global AI Search Bar */}
          <form onSubmit={handleTopSearchSubmit} className="flex-1 max-w-xl hidden sm:flex items-center">
            <div className="relative w-full">
              <Search className="w-4 h-4 text-teal-600 dark:text-teal-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={topSearchInput}
                onChange={(e) => setTopSearchInput(e.target.value)}
                placeholder={
                  profile.path === 'atheist'
                    ? 'Ask anything — science, fitness, psychology, life, or study...'
                    : 'Ask anything — mantras, life, scriptures, study, or voice...'
                }
                className="widget-3d-tile w-full pl-10 pr-4 py-2 text-sm rounded-xl border border-amber-300/80 dark:border-slate-700 bg-white/95 dark:bg-slate-800 text-stone-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
          </form>

          {/* Zone 3: Single Primary Account Action */}
          <div className="flex items-center gap-3 shrink-0">
            {authReady && user ? (
              <button
                type="button"
                onClick={handleSignOut}
                className="btn-3d inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-xl border border-amber-300 dark:border-amber-700/70 bg-gradient-to-r from-amber-100 via-orange-50 to-rose-50 dark:from-slate-800 dark:to-slate-800 text-stone-800 dark:text-slate-100 whitespace-nowrap shrink-0"
              >
                <span className="font-mono tabular-nums font-bold text-amber-700 dark:text-amber-300">{profile.coins}c</span>
                <span aria-hidden="true">·</span>
                <span className="max-w-[110px] truncate">{profile.displayName}</span>
                <LogOut className="w-3.5 h-3.5 text-stone-500" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSignIn}
                className="btn-3d inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl bg-gradient-to-r from-teal-600 via-emerald-600 to-cyan-600 text-white whitespace-nowrap shrink-0"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign In with Google</span>
              </button>
            )}
          </div>
        </header>

        {authError && (
          <div className="px-6 py-2 bg-red-50 dark:bg-red-950/40 border-b border-red-200 dark:border-red-800 text-xs text-red-700 dark:text-red-300">
            {authError}
          </div>
        )}

        <div className="flex-1 flex">
          {/* Left Desktop Navigation Sidebar + Path/Language/Theme Controls */}
          <aside
            className={`${
              mobileNavOpen ? 'fixed inset-y-16 left-0 z-40 block' : 'hidden'
            } lg:static lg:block w-64 shrink-0 bg-gradient-to-b from-white/90 via-amber-50/40 to-teal-50/40 dark:from-slate-900/95 dark:via-slate-900/95 dark:to-indigo-950/40 backdrop-blur-md border-r border-amber-200/70 dark:border-slate-800 p-4 flex flex-col justify-between overflow-y-auto shadow-sm`}
          >
            <div className="space-y-6">
              <nav className="space-y-1" aria-label="Main sections">
                {visibleNavItems.map((item) => {
                  const Icon = item.icon;
                  const active = activeSection === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveSection(item.id);
                        setMobileNavOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-xl transition-all text-left whitespace-nowrap ${
                        active
                          ? item.activeClass
                          : 'text-stone-700 dark:text-slate-300 hover:bg-amber-50/70 dark:hover:bg-slate-800 border border-transparent'
                      }`}
                    >
                      <Icon className={`w-4 h-4 shrink-0 ${item.iconColor}`} />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </nav>

              {/* Path, Religion, Language & Theme Switcher */}
              <div className="pt-4 border-t border-amber-200/70 dark:border-slate-800 space-y-4">
                <div>
                  <label className="block text-[11px] font-semibold text-stone-600 dark:text-slate-400 mb-1.5">
                    Personal Path
                  </label>
                  <div className="widget-3d-tile grid grid-cols-2 gap-1 p-1 rounded-xl bg-gradient-to-r from-amber-100/80 to-teal-100/80 dark:from-slate-800 dark:to-slate-800 border border-amber-200/70 dark:border-slate-700">
                    <button
                      type="button"
                      onClick={() => {
                        const nextRel: ReligionId =
                          profile.religion === 'none' ? 'hindu' : profile.religion;
                        updateProfileFields({
                          path: 'theist',
                          religion: nextRel,
                          selectedGuideId: defaultGuideForReligion('theist', nextRel),
                        });
                      }}
                      className={`py-1.5 text-xs font-semibold rounded-lg transition-all ${
                        profile.path === 'theist'
                          ? 'btn-3d bg-gradient-to-r from-amber-500 to-orange-500 text-white'
                          : 'text-stone-700 dark:text-slate-400'
                      }`}
                    >
                      Theist
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateProfileFields({
                          path: 'atheist',
                          religion: 'none',
                          selectedGuideId: 'secular-science',
                        })
                      }
                      className={`py-1.5 text-xs font-semibold rounded-lg transition-all ${
                        profile.path === 'atheist'
                          ? 'btn-3d bg-gradient-to-r from-teal-600 to-cyan-600 text-white'
                          : 'text-stone-700 dark:text-slate-400'
                      }`}
                    >
                      Atheist
                    </button>
                  </div>
                </div>

                {profile.path === 'theist' && (
                  <div>
                    <label className="block text-[11px] font-semibold text-stone-600 dark:text-slate-400 mb-1.5">
                      Tradition
                    </label>
                    <select
                      value={profile.religion}
                      onChange={(e) => {
                        const rel = e.target.value as ReligionId;
                        updateProfileFields({
                          religion: rel,
                          selectedGuideId: defaultGuideForReligion('theist', rel),
                        });
                      }}
                      className="widget-3d-tile w-full px-3 py-2 text-xs font-medium rounded-xl border border-amber-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-stone-900 dark:text-slate-100"
                    >
                      {(Object.keys(RELIGION_LABELS) as ReligionId[])
                        .filter((r) => r !== 'none')
                        .map((rel) => (
                          <option key={rel} value={rel}>
                            {RELIGION_LABELS[rel]}
                          </option>
                        ))}
                    </select>
                  </div>
                )}

                <div>
                  <label className="block text-[11px] font-semibold text-stone-600 dark:text-slate-400 mb-1.5">
                    Language
                  </label>
                  <select
                    value={profile.language}
                    onChange={(e) => updateProfileFields({ language: e.target.value as LanguageId })}
                    className="widget-3d-tile w-full px-3 py-2 text-xs font-medium rounded-xl border border-amber-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-stone-900 dark:text-slate-100"
                  >
                    {(Object.keys(LANGUAGE_LABELS) as LanguageId[]).map((lang) => (
                      <option key={lang} value={lang}>
                        {LANGUAGE_LABELS[lang]}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    updateProfileFields({
                      theme: profile.theme === 'dark' ? 'light' : 'dark',
                    })
                  }
                  className="btn-3d w-full flex items-center justify-between px-3.5 py-2 text-xs font-semibold rounded-xl border border-indigo-200 dark:border-slate-700 bg-gradient-to-r from-indigo-50 via-white to-amber-50 dark:from-slate-800 dark:to-slate-800 text-stone-800 dark:text-slate-200"
                >
                  <span>{profile.theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
                  {profile.theme === 'dark' ? (
                    <Sun className="w-4 h-4 text-amber-400" />
                  ) : (
                    <Moon className="w-4 h-4 text-indigo-600" />
                  )}
                </button>
              </div>
            </div>
          </aside>

          {/* Main Workspace Viewport */}
          <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto w-full">
            {activeSection === 'guide' && (
              <GuideWorkspace
                userPath={profile.path}
                religion={profile.religion}
                language={profile.language}
                guides={visibleGuides}
                selectedGuide={selectedGuide}
                onSelectGuide={(id) => updateProfileFields({ selectedGuideId: id })}
                onCreateCustomGuide={handleCreateCustomGuide}
                onDeleteCustomGuide={handleDeleteCustomGuide}
                consentMic={profile.consentMic}
                consentPhotos={profile.consentPhotos}
                onRequestConsent={(kind) => requestConsent(kind)}
                onVoiceCommandNavigate={(sec) => setActiveSection(sec)}
                onToggleThemeVoice={(th) => updateProfileFields({ theme: th })}
                onReportIssue={handleSubmitReport}
                pendingExternalQuery={pendingExternalQuery}
                onClearPendingExternalQuery={() => setPendingExternalQuery('')}
              />
            )}

            {activeSection === 'diary' && (
              <DiaryWorkspace
                userPath={profile.path}
                religion={profile.religion}
                language={profile.language}
                voiceName={selectedGuide.voiceName}
                entries={diaryEntries}
                onSaveEntry={handleSaveDiaryEntry}
                onDeleteEntry={handleDeleteDiaryEntry}
                consentMic={profile.consentMic}
                consentPhotos={profile.consentPhotos}
                onRequestConsent={(kind) => requestConsent(kind)}
              />
            )}

            {activeSection === 'chanting' && (
              <ChantingWorkspace
                userPath={profile.path}
                religion={profile.religion}
                language={profile.language}
                voiceName={selectedGuide.voiceName}
                totalChantsLifetime={profile.chantTotal}
                sessions={chantSessions}
                consentMic={profile.consentMic}
                onRequestConsent={() => requestConsent('mic')}
                onSaveSession={handleSaveChantSession}
              />
            )}

            {activeSection === 'songs' && profile.path !== 'atheist' && (
              <SongsWorkspace
                userPath={profile.path}
                religion={profile.religion}
              />
            )}

            {activeSection === 'wallpapers' && profile.path !== 'atheist' && (
              <WallpapersWorkspace
                religion={profile.religion}
                savedWallpapers={savedWallpapers}
                onToggleSaveWallpaper={handleToggleSaveWallpaper}
                consentPhotos={profile.consentPhotos}
                onRequestPhotoConsent={() => requestConsent('photos')}
              />
            )}

            {activeSection === 'compare' && profile.path !== 'atheist' && (
              <CompareTraditionsWorkspace
                language={profile.language}
                voiceName={selectedGuide.voiceName}
              />
            )}

            {activeSection === 'wellness' && (
              <WellnessWorkspace
                userPath={profile.path}
                language={profile.language}
                voiceName={selectedGuide.voiceName}
              />
            )}

            {activeSection === 'places' && (
              <PlacesEventsWorkspace
                userPath={profile.path}
                consentLocation={profile.consentLocation}
                onRequestLocationConsent={() => requestConsent('location')}
              />
            )}

            {activeSection === 'library' && (
              <LibraryTasksWorkspace
                userPath={profile.path}
                language={profile.language}
                voiceName={selectedGuide.voiceName}
                coins={profile.coins}
                tasks={tasks}
                onAddTask={handleAddTask}
                onCompleteTask={handleCompleteTask}
                onRedeemPerk={handleRedeemPerk}
              />
            )}

            {activeSection === 'privacy' && (
              <PrivacyWorkspace
                profile={profile}
                isSignedIn={Boolean(user)}
                onUpdateConsents={updateProfileFields}
                onExportData={handleExportData}
                onDeleteAllUserData={handleDeleteAllUserData}
                onSubmitReport={handleSubmitReport}
              />
            )}
          </main>
        </div>

        {/* Granular DPDP Consent Dialog */}
        {consentPrompt && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="max-w-md w-full bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
              <h3 className="text-lg font-semibold text-stone-900 dark:text-slate-100">
                Permission Request:{' '}
                {consentPrompt.kind === 'mic'
                  ? 'Microphone Access'
                  : consentPrompt.kind === 'location'
                  ? 'Location Access'
                  : 'Photo Upload'}
              </h3>
              <p className="text-sm text-stone-600 dark:text-slate-300">
                {consentPrompt.kind === 'mic'
                  ? 'Used only while you actively record voice questions, diary dictation, or voice chant counting. We never record in the background.'
                  : consentPrompt.kind === 'location'
                  ? 'Used once to search nearby sacred places and heritage landmarks on the map. Your coordinates are not stored or sold.'
                  : 'Used to compress and attach your chosen artwork or handwriting page. You can delete it anytime.'}
              </p>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    consentPrompt.resolve(false);
                    setConsentPrompt(null);
                  }}
                  className="px-4 py-2 text-xs font-medium rounded-lg border border-stone-200 dark:border-slate-700 text-stone-700 dark:text-slate-300"
                >
                  Not Now
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    const patch =
                      consentPrompt.kind === 'mic'
                        ? { consentMic: true }
                        : consentPrompt.kind === 'location'
                        ? { consentLocation: true }
                        : { consentPhotos: true };
                    await updateProfileFields(patch);
                    consentPrompt.resolve(true);
                    setConsentPrompt(null);
                  }}
                  className="px-4 py-2 text-xs font-medium rounded-lg bg-teal-700 text-white hover:bg-teal-800"
                >
                  Allow
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </ErrorBoundary>
  );
}
