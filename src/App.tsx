import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  Crown,
  ExternalLink,
  Info,
  Lightbulb,
  Loader2,
  LogOut,
  Menu,
  Minus,
  Pause,
  Pencil,
  Play,
  Plus,
  Share,
  Smartphone,
  Sparkles,
  Trash2,
  User,
  WifiOff,
  X,
} from 'lucide-react';
import type { User as SupabaseUser } from '@supabase/supabase-js';
import { DRUM_KITS, drumEngine, type DrumKitId } from './audio/drumEngine';
import { DrumStaff } from './components/DrumStaff';
import { LoginScreen } from './components/LoginScreen';
import { MODULES } from './data/modules';
import { SHOWCASE_ITEMS } from './data/showcase';
import { translateContent, UI_TEXT, type AppLanguage } from './i18n/translations';
import { supabase } from './lib/supabase';
import {
  claimSingleActiveSession,
  fetchCloudState,
  flushPendingProgressQueue,
  isCurrentSessionStillActive,
  mergeLocalProgressIntoCloud,
  setCloudProgressItem,
  upsertCloudProfile,
  type CloudSubscription,
} from './lib/supabaseSync';
import type { Handedness } from './types/paradiddle';

const STORAGE_KEY_DONE = 'universo-paradiddle:completed';
const STORAGE_KEY_HANDEDNESS = 'universo-paradiddle:handedness';
const STORAGE_KEY_PROFILE_NAME = 'universo-paradiddle:profile-name';
const STORAGE_KEY_PROFILE_PHOTO = 'universo-paradiddle:profile-photo';
const STORAGE_KEY_HIDE_INSTALL = 'universo-paradiddle:hide-install-callout';
const STORAGE_KEY_LANGUAGE = 'universo-paradiddle:language';
const STORAGE_KEY_OFFLINE_MODE = 'universo-paradiddle:offline-mode';
const STORAGE_KEY_OFFLINE_USER = 'universo-paradiddle:offline-user';
const APP_VERSION = '1.2.0';

declare const __APP_BUILD_ID__: string;

export function App() {
  const [authUser, setAuthUser] = useState<SupabaseUser | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [isPasswordRecovery, setIsPasswordRecovery] = useState<boolean>(false);
  const [subscription, setSubscription] = useState<CloudSubscription | null>(null);
  const [accessNotice, setAccessNotice] = useState<string | null>(null);
  const [sessionPausedByOtherDevice, setSessionPausedByOtherDevice] = useState<boolean>(false);
  const [reconnecting, setReconnecting] = useState<boolean>(false);
  const [offlineMode, setOfflineMode] = useState<boolean>(() => {
    return localStorage.getItem(STORAGE_KEY_OFFLINE_MODE) === '1';
  });
  const [offlineCaching, setOfflineCaching] = useState<boolean>(false);
  const [updateAvailable, setUpdateAvailable] = useState<boolean>(false);
  const [updateBannerDismissed, setUpdateBannerDismissed] = useState<boolean>(false);
  const explicitLogoutRef = useRef<boolean>(false);
  const cloudHydratedRef = useRef<boolean>(false);
  const [activeModuleId, setActiveModuleId] = useState<string>(MODULES[0].id);
  const activeModule = useMemo(
    () => MODULES.find((m) => m.id === activeModuleId) ?? MODULES[0],
    [activeModuleId]
  );

  const [activeSectionId, setActiveSectionId] = useState<string>(
    activeModule.sections[0].id
  );
  const activeSection = useMemo(
    () =>
      activeModule.sections.find((s) => s.id === activeSectionId) ??
      activeModule.sections[0],
    [activeModule, activeSectionId]
  );

  const [activeExerciseId, setActiveExerciseId] = useState<string>(
    activeSection.exercises[0].id
  );

  const activeExerciseIndex = useMemo(() => {
    const idx = activeSection.exercises.findIndex((e) => e.id === activeExerciseId);
    return idx >= 0 ? idx : 0;
  }, [activeSection, activeExerciseId]);

  const activeExercise = activeSection.exercises[activeExerciseIndex];

  const [handedness, setHandedness] = useState<Handedness>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_HANDEDNESS);
    return saved === 'destro' || saved === 'canhoto' ? saved : 'destro';
  });

  const [language, setLanguage] = useState<AppLanguage>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_LANGUAGE);
    return saved === 'en' ? 'en' : 'pt';
  });
  const t = UI_TEXT[language];

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_LANGUAGE, language);
  }, [language]);

  const [profileName, setProfileName] = useState<string>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_PROFILE_NAME);
    return !saved || saved === 'Baterista' ? 'Perfil' : saved;
  });
  const [profilePhoto, setProfilePhoto] = useState<string | null>(() => {
    return localStorage.getItem(STORAGE_KEY_PROFILE_PHOTO);
  });
  const [profileModalOpen, setProfileModalOpen] = useState<boolean>(false);
  const [showcaseModalOpen, setShowcaseModalOpen] = useState<boolean>(false);
  const [installGuide, setInstallGuide] = useState<'ios' | 'android' | null>(null);
  const [showInstallCallout, setShowInstallCallout] = useState<boolean>(() => {
    return localStorage.getItem(STORAGE_KEY_HIDE_INSTALL) !== '1';
  });
  const [editingProfile, setEditingProfile] = useState<boolean>(false);
  const [draftName, setDraftName] = useState<string>(profileName);
  const [updateStatus, setUpdateStatus] = useState<string | null>(null);
  const photoInputRef = useRef<HTMLInputElement | null>(null);

  const [completedIds, setCompletedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_DONE);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [bpm, setBpm] = useState<number>(activeExercise.bpmDefault);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [kitId, setKitId] = useState<DrumKitId>('ludwig');
  const [currentStep, setCurrentStep] = useState<number>(-1);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [showInstructions, setShowInstructions] = useState<boolean>(false);
  const [expandedModuleIds, setExpandedModuleIds] = useState<string[]>([]);
  const [expandedSectionIds, setExpandedSectionIds] = useState<string[]>([]);

  const totalExercises = useMemo(
    () =>
      MODULES.reduce(
        (acc, mod) =>
          acc + mod.sections.reduce((sAcc, sec) => sAcc + sec.exercises.length, 0),
        0
      ),
    []
  );

  const progressPercent = useMemo(() => {
    if (totalExercises === 0) return 0;
    return Math.round((completedIds.length / totalExercises) * 100);
  }, [completedIds.length, totalExercises]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_HANDEDNESS, handedness);
  }, [handedness]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_PROFILE_NAME, profileName);
  }, [profileName]);

  useEffect(() => {
    if (profilePhoto) {
      localStorage.setItem(STORAGE_KEY_PROFILE_PHOTO, profilePhoto);
    } else {
      localStorage.removeItem(STORAGE_KEY_PROFILE_PHOTO);
    }
  }, [profilePhoto]);

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 240;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const minDim = Math.min(img.width, img.height);
        const sx = (img.width - minDim) / 2;
        const sy = (img.height - minDim) / 2;
        ctx.drawImage(img, sx, sy, minDim, minDim, 0, 0, size, size);
        const photoData = canvas.toDataURL('image/jpeg', 0.85);
        setProfilePhoto(photoData);
        if (authUser) {
          void upsertCloudProfile(authUser.id, { avatar_url: photoData });
        }
      };
      if (typeof reader.result === 'string') {
        img.src = reader.result;
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleUpdateApp = async () => {
    setUpdateStatus(t.checkingUpdates);
    try {
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map((r) => r.update()));
      }
      setUpdateStatus(t.updatedReloading);
      window.setTimeout(() => {
        window.location.reload();
      }, 600);
    } catch {
      window.location.reload();
    }
  };

  const profileInitials = useMemo(() => {
    const parts = profileName.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'UP';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }, [profileName]);

  const saveProfileName = () => {
    const trimmed = draftName.trim() || 'Perfil';
    setProfileName(trimmed);
    setEditingProfile(false);
    if (authUser) {
      void upsertCloudProfile(authUser.id, { display_name: trimmed });
    }
  };

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_DONE, JSON.stringify(completedIds));
  }, [completedIds]);

  useEffect(() => {
    drumEngine.stop();
    setIsPlaying(false);
    setCurrentStep(-1);
    setBpm(activeExercise.bpmDefault);
  }, [activeExercise]);

  useEffect(() => {
    drumEngine.setConfig({
      bpm,
      subdivision: activeExercise.subdivision,
      pattern: activeExercise.pattern,
      metronomeEnabled: false,
      bassDrumEnabled: false,
      kitId,
      onStepChange: (step) => setCurrentStep(step),
    });
  }, [bpm, activeExercise, kitId]);

  useEffect(() => {
    return () => drumEngine.stop();
  }, []);

  const togglePlay = () => {
    if (isPlaying) {
      drumEngine.stop();
      setIsPlaying(false);
    } else {
      drumEngine.setConfig({
        bpm,
        subdivision: activeExercise.subdivision,
        pattern: activeExercise.pattern,
        metronomeEnabled: false,
        bassDrumEnabled: false,
        kitId,
        onStepChange: (step) => setCurrentStep(step),
      });
      void drumEngine.start();
      setIsPlaying(true);
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && (e.target as HTMLElement)?.tagName !== 'INPUT') {
        e.preventDefault();
        togglePlay();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const handleSelectExercise = (
    moduleId: string,
    sectionId: string,
    exerciseId: string
  ) => {
    setActiveModuleId(moduleId);
    setActiveSectionId(sectionId);
    setActiveExerciseId(exerciseId);
    setMobileMenuOpen(false);
  };

  const toggleModuleAccordion = (moduleId: string) => {
    setExpandedModuleIds((prev) =>
      prev.includes(moduleId)
        ? prev.filter((id) => id !== moduleId)
        : [...prev, moduleId]
    );
  };

  const toggleSectionAccordion = (sectionId: string) => {
    setExpandedSectionIds((prev) =>
      prev.includes(sectionId)
        ? prev.filter((id) => id !== sectionId)
        : [...prev, sectionId]
    );
  };

  const toggleCompleted = (exerciseId: string) => {
    setCompletedIds((prev) => {
      const exists = prev.includes(exerciseId);
      const next = exists
        ? prev.filter((id) => id !== exerciseId)
        : [...prev, exerciseId];
      if (authUser) {
        void setCloudProgressItem(authUser.id, exerciseId, !exists);
      }
      return next;
    });
  };

  const toggleOfflineMode = async () => {
    if (offlineCaching) return;
    if (offlineMode) {
      setOfflineMode(false);
      localStorage.removeItem(STORAGE_KEY_OFFLINE_MODE);
      if (authUser && navigator.onLine) {
        void flushPendingProgressQueue(authUser.id);
      }
      return;
    }

    setOfflineCaching(true);
    try {
      const assetUrls: string[] = [];
      document.querySelectorAll('script[src], link[rel="stylesheet"][href]').forEach((el) => {
        const src = el.getAttribute('src') || el.getAttribute('href');
        if (src && src.startsWith('/')) assetUrls.push(src);
      });

      if ('serviceWorker' in navigator) {
        const reg = await navigator.serviceWorker.ready;
        const worker = reg.active || navigator.serviceWorker.controller;
        if (worker) {
          await new Promise<void>((resolve) => {
            const channel = new MessageChannel();
            const timeout = window.setTimeout(resolve, 6000);
            channel.port1.onmessage = () => {
              window.clearTimeout(timeout);
              resolve();
            };
            worker.postMessage({ type: 'CACHE_ALL_OFFLINE', urls: assetUrls }, [channel.port2]);
          });
        }
      }

      setOfflineMode(true);
      localStorage.setItem(STORAGE_KEY_OFFLINE_MODE, '1');
    } finally {
      setOfflineCaching(false);
    }
  };

  const minBpm = activeExercise.bpmMin ?? 40;
  const maxBpm = activeExercise.bpmMax ?? 220;
  const isDone = completedIds.includes(activeExercise.id);

  const adjustBpm = (delta: number) => {
    setBpm((prev) => Math.min(maxBpm, Math.max(minBpm, prev + delta)));
  };

  const holdTimeoutRef = useRef<number | null>(null);
  const holdIntervalRef = useRef<number | null>(null);

  const stopHold = () => {
    if (holdTimeoutRef.current !== null) {
      window.clearTimeout(holdTimeoutRef.current);
      holdTimeoutRef.current = null;
    }
    if (holdIntervalRef.current !== null) {
      window.clearInterval(holdIntervalRef.current);
      holdIntervalRef.current = null;
    }
  };

  const startHold = (delta: number) => {
    stopHold();
    adjustBpm(delta);
    holdTimeoutRef.current = window.setTimeout(() => {
      holdIntervalRef.current = window.setInterval(() => {
        adjustBpm(delta);
      }, 65);
    }, 320);
  };

  useEffect(() => {
    return () => stopHold();
  }, []);

  useEffect(() => {
    if (!authUser) {
      setSubscription(null);
      return;
    }
    let active = true;

    const syncCloud = async () => {
      if (!navigator.onLine) return;
      await flushPendingProgressQueue(authUser.id);
      const cloud = await fetchCloudState(authUser.id);
      if (!active || !cloud) return;

      if (cloud.subscription) {
        const sub = cloud.subscription;
        const isExpired =
          sub.plano_id === 'anual' &&
          sub.data_final !== null &&
          new Date(sub.data_final).getTime() < Date.now();

        if (sub.status !== 'ativo' || isExpired) {
          const reason =
            sub.status === 'reembolsado'
              ? 'Este acesso foi reembolsado e está inativo.'
              : 'Sua assinatura expirou ou foi cancelada.';
          setAccessNotice(reason);
          await supabase.auth.signOut();
          if (active) {
            setAuthUser(null);
            setSubscription(null);
          }
          return;
        }
        setSubscription(sub);
      }

      if (cloud.profile?.display_name && cloud.profile.display_name !== 'Perfil') {
        setProfileName(cloud.profile.display_name);
      }
      if (cloud.profile?.avatar_url) {
        setProfilePhoto(cloud.profile.avatar_url);
      }
      if (cloud.profile?.language === 'en' || cloud.profile?.language === 'pt') {
        setLanguage(cloud.profile.language);
      }
      const prefs = cloud.profile?.preferences;
      if (prefs) {
        if (prefs.handedness === 'destro' || prefs.handedness === 'canhoto') {
          setHandedness(prefs.handedness);
        }
        if (prefs.kitId && DRUM_KITS.some((k) => k.id === prefs.kitId)) {
          setKitId(prefs.kitId as DrumKitId);
        }
        if (typeof prefs.hideInstallCallout === 'boolean') {
          setShowInstallCallout(!prefs.hideInstallCallout);
        }
        if (prefs.activeModuleId && prefs.activeSectionId && prefs.activeExerciseId) {
          const foundMod = MODULES.find((m) => m.id === prefs.activeModuleId);
          const foundSec = foundMod?.sections.find((s) => s.id === prefs.activeSectionId);
          const foundEx = foundSec?.exercises.find((e) => e.id === prefs.activeExerciseId);
          if (foundMod && foundSec && foundEx) {
            setActiveModuleId(foundMod.id);
            setActiveSectionId(foundSec.id);
            setActiveExerciseId(foundEx.id);
            setBpm(foundEx.bpmDefault);
          }
        }
      }

      const merged = Array.from(new Set([...completedIds, ...cloud.doneKeys]));
      if (merged.length !== completedIds.length) {
        setCompletedIds(merged);
      }
      const missingInCloud = completedIds.filter((id) => !cloud.doneKeys.includes(id));
      if (missingInCloud.length > 0) {
        await mergeLocalProgressIntoCloud(authUser.id, missingInCloud);
      }
      cloudHydratedRef.current = true;
    };

    void syncCloud();

    const checkSession = async () => {
      if (!navigator.onLine || offlineMode) return;
      const stillActive = await isCurrentSessionStillActive(authUser.id);
      if (!active || stillActive) return;
      drumEngine.stop();
      setIsPlaying(false);
      setSessionPausedByOtherDevice(true);
    };

    void checkSession();

    const interval = window.setInterval(() => {
      void checkSession();
    }, 30000);
    const onFocus = () => {
      void checkSession();
    };
    const onOnline = () => {
      void syncCloud();
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        void checkSession();
      }
    };
    window.addEventListener('focus', onFocus);
    window.addEventListener('online', onOnline);
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      active = false;
      window.clearInterval(interval);
      window.removeEventListener('focus', onFocus);
      window.removeEventListener('online', onOnline);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [authUser, offlineMode]);

  useEffect(() => {
    let mounted = true;
    const readOfflineUser = (): SupabaseUser | null => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY_OFFLINE_USER);
        return raw ? (JSON.parse(raw) as SupabaseUser) : null;
      } catch {
        return null;
      }
    };

    const fallbackTimer = window.setTimeout(() => {
      if (mounted) {
        setAuthLoading(false);
      }
    }, 2500);

    void supabase.auth
      .getSession()
      .then(({ data: { session } }) => {
        if (!mounted) return;
        window.clearTimeout(fallbackTimer);
        if (session?.user) {
          localStorage.setItem(
            STORAGE_KEY_OFFLINE_USER,
            JSON.stringify({ id: session.user.id, email: session.user.email })
          );
          setAuthUser(session.user);
        } else if (
          (!navigator.onLine || localStorage.getItem(STORAGE_KEY_OFFLINE_MODE) === '1') &&
          readOfflineUser()
        ) {
          setAuthUser(readOfflineUser());
        } else {
          setAuthUser(null);
        }
        setAuthLoading(false);
      })
      .catch(() => {
        if (!mounted) return;
        window.clearTimeout(fallbackTimer);
        const cached = readOfflineUser();
        setAuthUser(
          (!navigator.onLine || localStorage.getItem(STORAGE_KEY_OFFLINE_MODE) === '1') && cached
            ? cached
            : null
        );
        setAuthLoading(false);
      });

    const {
      data: { subscription: authSub },
    } = supabase.auth.onAuthStateChange((event, session) => {
      window.clearTimeout(fallbackTimer);
      if (session?.user) {
        localStorage.setItem(
          STORAGE_KEY_OFFLINE_USER,
          JSON.stringify({ id: session.user.id, email: session.user.email })
        );
        setAuthUser(session.user);
      } else if (
        !explicitLogoutRef.current &&
        (!navigator.onLine || localStorage.getItem(STORAGE_KEY_OFFLINE_MODE) === '1') &&
        readOfflineUser()
      ) {
        setAuthUser(readOfflineUser());
      } else {
        setAuthUser(null);
      }
      setAuthLoading(false);
      if (event === 'PASSWORD_RECOVERY') {
        setIsPasswordRecovery(true);
      }
      if (event === 'SIGNED_IN' && session?.user) {
        setAccessNotice(null);
        setSessionPausedByOtherDevice(false);
        if (navigator.onLine) {
          void claimSingleActiveSession(session.user.id, false);
        }
      }
    });

    return () => {
      mounted = false;
      window.clearTimeout(fallbackTimer);
      authSub.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!import.meta.env.PROD) return;
    let active = true;

    const checkForUpdates = async () => {
      if (!navigator.onLine) return;
      try {
        const res = await fetch(`/version.json?t=${Date.now()}`, { cache: 'no-store' });
        if (!res.ok) return;
        const data = (await res.json()) as { buildId?: string };
        if (active && data?.buildId && data.buildId !== __APP_BUILD_ID__) {
          setUpdateAvailable(true);
        }
      } catch {
        // Ignore network errors during version check
      }
    };

    void checkForUpdates();
    const interval = window.setInterval(() => {
      void checkForUpdates();
    }, 60000);
    const onFocus = () => {
      void checkForUpdates();
    };
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        void checkForUpdates();
      }
    };
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      active = false;
      window.clearInterval(interval);
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  useEffect(() => {
    if (!authUser || !cloudHydratedRef.current || !navigator.onLine) return;
    const timer = window.setTimeout(() => {
      void upsertCloudProfile(authUser.id, {
        language: language === 'en' ? 'en' : 'pt',
        preferences: {
          handedness,
          kitId,
          activeModuleId,
          activeSectionId,
          activeExerciseId,
          hideInstallCallout: !showInstallCallout,
        },
      });
    }, 500);
    return () => window.clearTimeout(timer);
  }, [authUser, language, handedness, kitId, activeModuleId, activeSectionId, activeExerciseId, showInstallCallout]);

  const handleLogout = async () => {
    explicitLogoutRef.current = true;
    drumEngine.stop();
    setIsPlaying(false);
    setProfileModalOpen(false);
    setAccessNotice(null);
    setSessionPausedByOtherDevice(false);
    cloudHydratedRef.current = false;
    localStorage.removeItem(STORAGE_KEY_DONE);
    localStorage.removeItem(STORAGE_KEY_PROFILE_NAME);
    localStorage.removeItem(STORAGE_KEY_PROFILE_PHOTO);
    localStorage.removeItem(STORAGE_KEY_OFFLINE_USER);
    localStorage.removeItem(STORAGE_KEY_OFFLINE_MODE);
    setOfflineMode(false);
    setCompletedIds([]);
    setProfileName('Perfil');
    setProfilePhoto(null);
    await supabase.auth.signOut().catch(() => { });
    setAuthUser(null);
    explicitLogoutRef.current = false;
  };

  const handleReconnectThisDevice = async () => {
    if (!authUser || reconnecting) return;
    setReconnecting(true);
    try {
      await claimSingleActiveSession(authUser.id, false);
      setSessionPausedByOtherDevice(false);
    } finally {
      setReconnecting(false);
    }
  };

  if (authLoading) {
    return (
      <div className="login-page">
        <div className="login-loading-box">Carregando sessão...</div>
      </div>
    );
  }

  if (isPasswordRecovery) {
    return (
      <LoginScreen
        initialMode="update-password"
        onPasswordUpdated={() => setIsPasswordRecovery(false)}
        language={language}
        onLanguageChange={setLanguage}
      />
    );
  }

  if (!authUser) {
    return (
      <LoginScreen
        accessNotice={accessNotice}
        language={language}
        onLanguageChange={setLanguage}
      />
    );
  }

  if (sessionPausedByOtherDevice) {
    return (
      <div className="login-page">
        <div className="login-glow login-glow-1" aria-hidden="true" />
        <div className="login-glow login-glow-2" aria-hidden="true" />

        <div className="login-wrapper">
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '10px' }}>
            <div className="notation-toggle" role="group" aria-label="Selecionar idioma">
              <button
                type="button"
                className={`notation-btn ${language === 'pt' ? 'active' : ''}`}
                onClick={() => setLanguage('pt')}
              >
                Português
              </button>
              <button
                type="button"
                className={`notation-btn ${language === 'en' ? 'active' : ''}`}
                onClick={() => setLanguage('en')}
              >
                English
              </button>
            </div>
          </div>

          <div className="login-card">
            <div className="login-brand">
              <div className="login-logo-wrap">
                <img
                  src="/icons/icon-512.png"
                  alt="Logo Universo Paradiddle"
                  className="login-logo"
                />
              </div>
              <h1 className="login-title">Universo Paradiddle</h1>
              <p className="login-subtitle">{t.tagline}</p>
            </div>

            <div className="login-form">
              <div className="login-recover-head">
                <h2>{t.reconnectHeading}</h2>
                <p>{t.reconnectDesc}</p>
              </div>

              <button
                type="button"
                className="login-enter-btn"
                onClick={handleReconnectThisDevice}
                disabled={reconnecting}
              >
                <Sparkles size={18} />
                {reconnecting ? t.reconnectingBtn : t.reconnectBtn}
              </button>

              <button
                type="button"
                className="login-back-btn"
                onClick={handleLogout}
                disabled={reconnecting}
              >
                <LogOut size={15} />
                {t.signOut}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="studio-layout">
      {/* Mobile App Top Bar */}
      <header className="mobile-appbar">
        <button
          type="button"
          className="icon-btn"
          onClick={() => setMobileMenuOpen(true)}
          aria-label="Abrir módulos e exercícios"
        >
          <Menu size={20} />
        </button>

        <div className="mobile-ex-strip" aria-label="Lista rápida de exercícios">
          {activeSection.exercises.map((ex, idx) => {
            const selected = ex.id === activeExercise.id;
            const done = completedIds.includes(ex.id);
            return (
              <button
                key={ex.id}
                type="button"
                className={`ex-chip ${selected ? 'active' : ''} ${done ? 'done' : ''}`}
                onClick={() =>
                  handleSelectExercise(activeModule.id, activeSection.id, ex.id)
                }
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      </header>

      {/* Desktop Rail / Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          className="drawer-backdrop"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside className={`rail ${mobileMenuOpen ? 'open' : ''}`}>
        <div className="rail-top">
          <div className="rail-brand-row">
            <button
              type="button"
              className="brand brand-trigger"
              onClick={() => {
                setDraftName(profileName);
                setUpdateStatus(null);
                setProfileModalOpen(true);
              }}
              title="Abrir Meu Perfil"
              aria-label="Abrir Meu Perfil"
            >
              <div className="brand-icon-col">
                <div className="brand-avatar-wrap">
                  <div className="brand-icon brand-profile-avatar" aria-hidden="true">
                    {profilePhoto ? (
                      <img
                        src={profilePhoto}
                        alt={profileName}
                        className="brand-logo-img"
                      />
                    ) : profileName.trim() && profileName !== 'Perfil' ? (
                      profileInitials
                    ) : (
                      <User size={20} />
                    )}
                  </div>
                  <span className="brand-avatar-cam" aria-hidden="true">
                    <Camera size={10} />
                  </span>
                </div>
              </div>
              <div className="brand-text">
                <h1>
                  {profileName && profileName !== 'Perfil'
                    ? profileName
                    : 'Universo Paradiddle'}
                </h1>
                <span className="brand-action-hint">
                  {profilePhoto ? t.profileHintOpen : t.profileHintAddPhoto}
                </span>
              </div>
              <ChevronRight size={16} className="brand-chevron" aria-hidden="true" />
            </button>

            <button
              type="button"
              className="icon-btn mobile-close-btn"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Fechar menu"
            >
              <X size={20} />
            </button>
          </div>

          <button
            type="button"
            className="showcase-trigger-btn"
            onClick={() => setShowcaseModalOpen(true)}
          >
            <span className="showcase-trigger-left">
              <Sparkles size={15} />
              <span>{t.moreAppsCourses}</span>
            </span>
            <ChevronRight size={15} className="showcase-trigger-chevron" />
          </button>

          {showInstallCallout && (
            <div className="install-callout">
              <div className="install-callout-top">
                <span className="install-callout-text">
                  {t.installPrompt}
                </span>
                <button
                  type="button"
                  className="install-callout-close"
                  onClick={() => {
                    setShowInstallCallout(false);
                    localStorage.setItem(STORAGE_KEY_HIDE_INSTALL, '1');
                  }}
                  title={t.closeInstall}
                  aria-label={t.closeInstall}
                >
                  <X size={13} />
                </button>
              </div>
              <div className="install-buttons-row">
                <button
                  type="button"
                  className="install-guide-btn android"
                  onClick={() => setInstallGuide('android')}
                >
                  <Smartphone size={14} />
                  <span>{t.androidApp}</span>
                </button>
                <button
                  type="button"
                  className="install-guide-btn ios"
                  onClick={() => setInstallGuide('ios')}
                >
                  <Smartphone size={14} />
                  <span>{t.iosApp}</span>
                </button>
              </div>
            </div>
          )}

          <div className="rail-modules-area">
            <div className="progress-box">
              <div className="progress-header">
                <span>{t.progress}</span>
                <strong>
                  {completedIds.length}/{totalExercises} ({progressPercent}%)
                </strong>
              </div>
              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            <div className="rail-section-label">{t.modules}</div>
            <div className="module-tree">
              {MODULES.map((mod) => {
                const isModActive = mod.id === activeModule.id;
                const isModExpanded = expandedModuleIds.includes(mod.id);
                const modExercises = mod.sections.flatMap((s) => s.exercises);
                const modDone = modExercises.filter((ex) => completedIds.includes(ex.id)).length;
                const modTotal = modExercises.length;
                const modPercent = modTotal > 0 ? Math.round((modDone / modTotal) * 100) : 0;
                return (
                  <div key={mod.id} className="module-group">
                    <button
                      type="button"
                      className={`module-header-btn ${isModActive ? 'active' : ''} ${modDone > 0 ? 'has-progress' : ''} ${modPercent === 100 ? 'is-complete' : ''}`}
                      onClick={() => toggleModuleAccordion(mod.id)}
                      aria-expanded={isModExpanded}
                    >
                      <div className="module-header-top">
                        <span className="module-header-left">
                          <span className={`module-dot ${mod.accentColor}`} />
                          {translateContent(mod.title, language)}
                        </span>
                        <span className="module-header-right">
                          {modDone > 0 && (
                            <span className="module-progress-badge">
                              {modPercent}%
                            </span>
                          )}
                          <ChevronDown
                            size={15}
                            className={`module-chevron ${isModExpanded ? 'open' : ''}`}
                          />
                        </span>
                      </div>
                      <div className="module-progress-track" aria-hidden="true">
                        <div
                          className="module-progress-fill"
                          style={{ width: `${modPercent}%` }}
                        />
                      </div>
                    </button>

                    {isModExpanded && (
                      <div className="module-sections">
                        {mod.sections.map((sec) => {
                          const isSecActive = sec.id === activeSection.id;
                          const isSecExpanded = expandedSectionIds.includes(sec.id);
                          const secDone = sec.exercises.filter((ex) =>
                            completedIds.includes(ex.id)
                          ).length;
                          const secPercent =
                            sec.exercises.length > 0
                              ? Math.round((secDone / sec.exercises.length) * 100)
                              : 0;
                          return (
                            <div key={sec.id} className="section-group">
                              <button
                                type="button"
                                className={`section-header-btn ${isSecActive ? 'active' : ''} ${secDone > 0 ? 'has-progress' : ''}`}
                                onClick={() => toggleSectionAccordion(sec.id)}
                                aria-expanded={isSecExpanded}
                              >
                                <span className="section-header-left">
                                  <span className={`module-dot ${sec.accentColor}`} />
                                  {translateContent(sec.title, language)}
                                </span>
                                <span className="module-header-right">
                                  {secDone > 0 && (
                                    <span className="section-progress-badge">
                                      {secDone}/{sec.exercises.length}
                                    </span>
                                  )}
                                  <ChevronDown
                                    size={14}
                                    className={`module-chevron ${isSecExpanded ? 'open' : ''}`}
                                  />
                                </span>
                              </button>
                              {secDone > 0 && (
                                <div className="section-progress-track" aria-hidden="true">
                                  <div
                                    className="module-progress-fill"
                                    style={{ width: `${secPercent}%` }}
                                  />
                                </div>
                              )}

                              {isSecExpanded && (
                                <div className="module-exercises">
                                  {sec.exercises.map((ex) => {
                                    const selected = ex.id === activeExercise.id;
                                    const done = completedIds.includes(ex.id);
                                    return (
                                      <button
                                        key={ex.id}
                                        type="button"
                                        className={`rail-ex-btn ${selected ? 'active' : ''}`}
                                        onClick={() =>
                                          handleSelectExercise(mod.id, sec.id, ex.id)
                                        }
                                      >
                                        <span>{translateContent(ex.title, language)}</span>
                                        {done && (
                                          <CheckCircle2
                                            size={15}
                                            color="#10b981"
                                            style={{ flexShrink: 0 }}
                                          />
                                        )}
                                      </button>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </aside>

      <main className="studio-main">
        {updateAvailable && !updateBannerDismissed && (
          <div className="update-available-banner" role="status">
            <div className="update-available-left">
              <Sparkles size={16} />
              <div>
                <strong>{t.updateAvailableTitle}</strong>
                <span>{t.updateAvailableDesc}</span>
              </div>
            </div>
            <div className="update-available-actions">
              <button
                type="button"
                className="update-available-btn"
                onClick={handleUpdateApp}
              >
                {t.updateNowBtn}
              </button>
              <button
                type="button"
                className="update-available-close"
                onClick={() => setUpdateBannerDismissed(true)}
                aria-label="Fechar aviso"
              >
                <X size={15} />
              </button>
            </div>
          </div>
        )}
        <div className="studio-content">
          <div className="context-line">
            <span>{translateContent(activeModule.title, language)}</span>
            <span className="context-sep">•</span>
            <span>{translateContent(activeSection.shortTitle, language)}</span>
          </div>

          <header className="hero-header">
            <div className="hero-info">
              <h2 className="hero-title">{translateContent(activeExercise.title, language)}</h2>
              <p className="hero-desc">{translateContent(activeExercise.description, language)}</p>
            </div>

            <div className="hero-actions">
              <button
                type="button"
                className={`done-toggle ${isDone ? 'done' : ''}`}
                onClick={() => toggleCompleted(activeExercise.id)}
              >
                {isDone ? <CheckCircle2 size={17} /> : <Circle size={17} />}
                {isDone ? t.done : t.markDone}
              </button>
            </div>
          </header>

          <DrumStaff
            exerciseNumber={activeExerciseIndex + 1}
            pattern={activeExercise.pattern}
            currentStep={currentStep}
            handedness={handedness}
            showDrumLegend={false}
            showMediumTomLegend={activeSection.showMediumTomLegend}
            legendMode={activeSection.legendMode}
            isFillExercise={activeSection.isFillExercise}
            fillIntroMode={activeSection.fillIntroMode}
            timeSignature={activeSection.timeSignature}
            bracketGroupSize={activeSection.bracketGroupSize}
            language={language}
            isPlaying={isPlaying}
            onTogglePlay={togglePlay}
          />

          {activeExercise.tips && activeExercise.tips.length > 0 && (
            <section className="tips-strip">
              <div className="tips-head">
                <Lightbulb size={16} color="#38bdf8" />
                {t.quickTips}
              </div>
              <ul className="tips-items">
                {activeExercise.tips.map((tip, idx) => (
                  <li key={idx}>{translateContent(tip, language)}</li>
                ))}
              </ul>
            </section>
          )}

          {activeSection.explanation && (
            <div className="module-banner">
              <button
                type="button"
                className="module-banner-toggle"
                onClick={() => setShowInstructions((v) => !v)}
              >
                <span className="module-banner-title">
                  <Info size={14} />
                  {translateContent(activeSection.subtitle ?? activeSection.title, language)}
                </span>
                <ChevronDown
                  size={16}
                  style={{
                    transform: showInstructions ? 'rotate(180deg)' : 'none',
                    transition: 'transform 0.15s ease',
                  }}
                />
              </button>
              {showInstructions && <p>{translateContent(activeSection.explanation, language)}</p>}
            </div>
          )}
        </div>

        <footer className="transport-dock">
          <div className="dock-main-row">
            <div className="dock-left">
              <button
                type="button"
                className={`play-btn ${isPlaying ? 'playing' : ''}`}
                onClick={togglePlay}
              >
                {isPlaying ? <Pause size={18} /> : <Play size={18} />}
                {isPlaying ? t.pause : t.play}
              </button>

              <select
                className="kit-select"
                value={kitId}
                onChange={(e) => setKitId(e.target.value as DrumKitId)}
                aria-label="Modelo da bateria acústica"
                title="Escolher modelo de bateria acústica"
              >
                {DRUM_KITS.map((kit) => (
                  <option key={kit.id} value={kit.id}>
                    {t.kitLabel} {kit.label}
                  </option>
                ))}
              </select>
            </div>

            <div
              className="dock-tempo"
              onWheel={(e) => {
                e.preventDefault();
                adjustBpm(e.deltaY < 0 ? 1 : -1);
              }}
            >
              <button
                type="button"
                className="nudge-btn"
                onPointerDown={() => startHold(-1)}
                onPointerUp={stopHold}
                onPointerLeave={stopHold}
                onPointerCancel={stopHold}
                title={t.bpmDecrease}
                aria-label={t.bpmDecrease}
              >
                <Minus size={16} />
              </button>

              <input
                type="range"
                className="bpm-slider"
                min={minBpm}
                max={maxBpm}
                step={1}
                value={bpm}
                onChange={(e) => setBpm(Number(e.target.value))}
                aria-label="BPM"
              />

              <button
                type="button"
                className="nudge-btn"
                onPointerDown={() => startHold(1)}
                onPointerUp={stopHold}
                onPointerLeave={stopHold}
                onPointerCancel={stopHold}
                title={t.bpmIncrease}
                aria-label={t.bpmIncrease}
              >
                <Plus size={16} />
              </button>

              <div className="bpm-badge" title={t.bpmWheelHint}>
                {bpm}
                <span>BPM</span>
              </div>
            </div>
          </div>

          <div className="dock-handedness-row">
            <span className="rail-handedness-label">{t.sticking}</span>
            <div
              className="notation-toggle"
              role="group"
              aria-label="Manulação Destro ou Canhoto"
            >
              <button
                type="button"
                className={`notation-btn ${handedness === 'destro' ? 'active' : ''}`}
                onClick={() => setHandedness('destro')}
              >
                {t.rightHanded}
              </button>
              <button
                type="button"
                className={`notation-btn ${handedness === 'canhoto' ? 'active' : ''}`}
                onClick={() => setHandedness('canhoto')}
              >
                {t.leftHanded}
              </button>
            </div>
          </div>
        </footer>
      </main>

      {/* Install Guide Modal (iOS / Android) */}
      {installGuide && (
        <div
          className="modal-backdrop"
          onClick={() => setInstallGuide(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Manual para adicionar na tela inicial"
        >
          <div
            className="profile-modal install-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h3>{t.installModalTitle}</h3>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setInstallGuide(null)}
                aria-label="Close"
              >
                <X size={16} />
              </button>
            </div>

            <div className="notation-toggle install-tabs" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={installGuide === 'android'}
                className={`notation-btn ${installGuide === 'android' ? 'active' : ''}`}
                onClick={() => setInstallGuide('android')}
              >
                Android
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={installGuide === 'ios'}
                className={`notation-btn ${installGuide === 'ios' ? 'active' : ''}`}
                onClick={() => setInstallGuide('ios')}
              >
                iOS
              </button>
            </div>

            {installGuide === 'ios' ? (
              <ol className="install-steps">
                <li>
                  <span className="step-num">1</span>
                  <p>
                    {language === 'en' ? (
                      <>Open in <strong>Safari</strong> browser.</>
                    ) : (
                      <>Abra no navegador <strong>Safari</strong>.</>
                    )}
                  </p>
                </li>
                <li>
                  <span className="step-num">2</span>
                  <p>
                    {language === 'en' ? (
                      <>Tap <strong>Share</strong>{' '}</>
                    ) : (
                      <>Toque em <strong>Compartilhar</strong>{' '}</>
                    )}
                    <Share size={12} style={{ display: 'inline', verticalAlign: 'middle' }} />.
                  </p>
                </li>
                <li>
                  <span className="step-num">3</span>
                  <p>
                    {language === 'en' ? (
                      <>Choose <strong>&quot;Add to Home Screen&quot;</strong>.</>
                    ) : (
                      <>Escolha <strong>&quot;Adicionar à Tela de Início&quot;</strong>.</>
                    )}
                  </p>
                </li>
                <li>
                  <span className="step-num">4</span>
                  <p>
                    {language === 'en' ? (
                      <>Tap <strong>&quot;Add&quot;</strong>.</>
                    ) : (
                      <>Toque em <strong>&quot;Adicionar&quot;</strong>.</>
                    )}
                  </p>
                </li>
              </ol>
            ) : (
              <ol className="install-steps">
                <li>
                  <span className="step-num">1</span>
                  <p>
                    {language === 'en' ? (
                      <>Open in <strong>Google Chrome</strong>.</>
                    ) : (
                      <>Abra no <strong>Google Chrome</strong>.</>
                    )}
                  </p>
                </li>
                <li>
                  <span className="step-num">2</span>
                  <p>
                    {language === 'en' ? (
                      <>Tap the <strong>3 dots (⋮)</strong> at the top.</>
                    ) : (
                      <>Toque nos <strong>3 pontinhos (⋮)</strong> no topo.</>
                    )}
                  </p>
                </li>
                <li>
                  <span className="step-num">3</span>
                  <p>
                    {language === 'en' ? (
                      <>Tap <strong>&quot;Add to Home screen&quot;</strong>.</>
                    ) : (
                      <>Toque em <strong>&quot;Adicionar à tela inicial&quot;</strong>.</>
                    )}
                  </p>
                </li>
                <li>
                  <span className="step-num">4</span>
                  <p>
                    {language === 'en' ? (
                      <>Confirm <strong>&quot;Add&quot;</strong> / <strong>&quot;Install&quot;</strong>.</>
                    ) : (
                      <>Confirme em <strong>&quot;Adicionar&quot;</strong> / <strong>&quot;Instalar&quot;</strong>.</>
                    )}
                  </p>
                </li>
              </ol>
            )}

            <button
              type="button"
              className="modal-btn primary"
              onClick={() => setInstallGuide(null)}
            >
              {t.gotIt}
            </button>
          </div>
        </div>
      )}

      {/* Profile Modal */}
      {profileModalOpen && (
        <div
          className="modal-backdrop"
          onClick={() => setProfileModalOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label={t.myProfile}
        >
          <div className="profile-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{t.myProfile}</h3>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setProfileModalOpen(false)}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            {/* Avatar + Photo Upload + Name */}
            <div className="modal-profile-hero">
              <div className="modal-avatar-wrap">
                <div className="modal-avatar">
                  {profilePhoto ? (
                    <img
                      src={profilePhoto}
                      alt={profileName}
                      className="profile-avatar-img"
                    />
                  ) : profileName.trim() ? (
                    profileInitials
                  ) : (
                    <User size={28} />
                  )}
                </div>

                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden-file-input"
                  onChange={handlePhotoSelect}
                />

                <div className="modal-photo-actions">
                  <button
                    type="button"
                    className="photo-btn"
                    onClick={() => photoInputRef.current?.click()}
                  >
                    <Camera size={14} />
                    {profilePhoto ? t.changePhoto : t.addPhoto}
                  </button>
                  {profilePhoto && (
                    <button
                      type="button"
                      className="photo-btn remove"
                      onClick={() => {
                        setProfilePhoto(null);
                        if (authUser) {
                          void upsertCloudProfile(authUser.id, { avatar_url: null });
                        }
                      }}
                      title={t.removePhoto}
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>

              <div className="modal-name-block">
                {editingProfile ? (
                  <form
                    className="profile-edit-form"
                    onSubmit={(e) => {
                      e.preventDefault();
                      saveProfileName();
                    }}
                  >
                    <input
                      type="text"
                      className="profile-input"
                      value={draftName}
                      onChange={(e) => setDraftName(e.target.value)}
                      maxLength={24}
                      autoFocus
                      aria-label={t.profileNameLabel}
                    />
                    <button
                      type="submit"
                      className="profile-action-btn"
                      title={t.saveName}
                    >
                      <Check size={15} />
                    </button>
                  </form>
                ) : (
                  <div className="modal-name-row">
                    <strong>
                      {profileName === 'Perfil' && language === 'en'
                        ? t.profileLabel
                        : profileName}
                    </strong>
                    <button
                      type="button"
                      className="profile-action-btn"
                      onClick={() => {
                        setDraftName(profileName);
                        setEditingProfile(true);
                      }}
                      title={t.editName}
                    >
                      <Pencil size={14} />
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Plan Card */}
            <div className="plan-card">
              <div className="plan-card-top">
                <span className="plan-badge">
                  <Crown size={14} />
                  {t.activePlan}
                </span>
                <span className="plan-status">{t.activeBadge}</span>
              </div>
              <div className="plan-title">
                {subscription?.plano_id === 'vitalicio'
                  ? t.lifetimeAccess
                  : subscription?.plano_id === 'anual'
                    ? t.annualSubscription
                    : t.proPlan}
              </div>
              <p className="plan-desc">
                {subscription?.plano_id === 'anual' && subscription.data_final
                  ? `${t.validUntilPrefix}${new Date(subscription.data_final).toLocaleDateString(language === 'en' ? 'en-US' : 'pt-BR')}.`
                  : t.fullAccessDesc}
              </p>
            </div>

            <button
              type="button"
              className={`offline-mode-btn ${offlineMode ? 'active' : ''}`}
              onClick={toggleOfflineMode}
              disabled={offlineCaching}
            >
              <div className="offline-mode-left">
                {offlineCaching ? (
                  <Loader2 size={16} className="spin" />
                ) : (
                  <WifiOff size={16} />
                )}
                <div className="offline-mode-text">
                  <strong>{t.offlineModeTitle}</strong>
                  <span>
                    {offlineCaching
                      ? t.offlineCaching
                      : offlineMode
                        ? t.offlineReady
                        : t.offlineTapToEnable}
                  </span>
                </div>
              </div>
              <span className={`offline-switch ${offlineMode ? 'on' : ''}`} aria-hidden="true">
                <span className="offline-switch-knob" />
              </span>
            </button>

            {/* Language & App Info */}
            <div className="app-info-box">
              <div className="app-info-row">
                <span>{t.languageLabel}</span>
                <div
                  className="notation-toggle"
                  role="group"
                  aria-label="Selecionar idioma"
                >
                  <button
                    type="button"
                    className={`notation-btn ${language === 'pt' ? 'active' : ''}`}
                    onClick={() => setLanguage('pt')}
                  >
                    Português
                  </button>
                  <button
                    type="button"
                    className={`notation-btn ${language === 'en' ? 'active' : ''}`}
                    onClick={() => setLanguage('en')}
                  >
                    English
                  </button>
                </div>
              </div>
              <div className="app-info-row">
                <span>{t.supabaseAccount}</span>
                <strong>{authUser.email ?? authUser.id}</strong>
              </div>
              <div className="app-info-row">
                <span>{t.appVersion}</span>
                <strong>v{APP_VERSION}</strong>
              </div>
            </div>

            {updateStatus && (
              <div className="update-status-banner">{updateStatus}</div>
            )}

            <div className="modal-actions-row">
              <button
                type="button"
                className="modal-btn primary"
                onClick={handleUpdateApp}
              >
                <Sparkles size={15} />
                {t.updateApp}
              </button>
              <button
                type="button"
                className="modal-btn danger-outline"
                onClick={handleLogout}
              >
                <LogOut size={15} />
                {t.signOut}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Showcase Modal (Mais Apps & Cursos) */}
      {showcaseModalOpen && (
        <div
          className="modal-backdrop"
          onClick={() => setShowcaseModalOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label={t.moreAppsCourses}
        >
          <div className="profile-modal showcase-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{t.moreAppsCourses}</h3>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setShowcaseModalOpen(false)}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            <p className="showcase-subtitle">{t.showcaseSubtitle}</p>

            <div className="showcase-list">
              {SHOWCASE_ITEMS.map((item) => {
                const isEn = language === 'en';
                const badge =
                  item.kind === 'app' ? t.showcaseBadgeApp : t.showcaseBadgeCourse;
                const title = isEn ? item.titleEn : item.titlePt;
                const desc = isEn ? item.descriptionEn : item.descriptionPt;
                const hasUrl = Boolean(item.url && item.url.trim());
                return (
                  <div key={item.id} className="showcase-card">
                    <div className="showcase-card-top">
                      <span className={`showcase-badge ${item.kind}`}>{badge}</span>
                    </div>
                    <h4>{title}</h4>
                    <p>{desc}</p>
                    {hasUrl ? (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="showcase-cta-btn"
                      >
                        <span>{t.showcaseLearnMore}</span>
                        <ExternalLink size={14} />
                      </a>
                    ) : (
                      <span className="showcase-soon-btn">{t.showcaseComingSoon}</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
