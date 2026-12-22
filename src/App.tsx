import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  Crown,
  Info,
  Lightbulb,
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
  X,
} from 'lucide-react';
import { DRUM_KITS, drumEngine, type DrumKitId } from './audio/drumEngine';
import { DrumStaff } from './components/DrumStaff';
import { MODULES } from './data/modules';
import type { Handedness } from './types/paradiddle';

const STORAGE_KEY_DONE = 'universo-paradiddle:completed';
const STORAGE_KEY_HANDEDNESS = 'universo-paradiddle:handedness';
const STORAGE_KEY_PROFILE_NAME = 'universo-paradiddle:profile-name';
const STORAGE_KEY_PROFILE_PHOTO = 'universo-paradiddle:profile-photo';
const STORAGE_KEY_HIDE_INSTALL = 'universo-paradiddle:hide-install-callout';
const APP_VERSION = '1.2.0';

export function App() {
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

  const [profileName, setProfileName] = useState<string>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_PROFILE_NAME);
    return !saved || saved === 'Baterista' ? 'Perfil' : saved;
  });
  const [profilePhoto, setProfilePhoto] = useState<string | null>(() => {
    return localStorage.getItem(STORAGE_KEY_PROFILE_PHOTO);
  });
  const [profileModalOpen, setProfileModalOpen] = useState<boolean>(false);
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
        setProfilePhoto(canvas.toDataURL('image/jpeg', 0.85));
      };
      if (typeof reader.result === 'string') {
        img.src = reader.result;
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleUpdateApp = async () => {
    setUpdateStatus('Verificando atualizações...');
    try {
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map((r) => r.update()));
      }
      setUpdateStatus('Atualizado! Recarregando...');
      window.setTimeout(() => {
        window.location.reload();
      }, 600);
    } catch {
      window.location.reload();
    }
  };

  const profileLevel = useMemo(() => {
    const count = completedIds.length;
    if (count >= 45) return 'Mestre do Paradiddle';
    if (count >= 25) return 'Avançado';
    if (count >= 10) return 'Intermediário';
    return 'Iniciante';
  }, [completedIds.length]);

  const profileInitials = useMemo(() => {
    const parts = profileName.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'UP';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }, [profileName]);

  const saveProfileName = () => {
    const trimmed = draftName.trim();
    setProfileName(trimmed || 'Perfil');
    setEditingProfile(false);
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
    setCompletedIds((prev) =>
      prev.includes(exerciseId)
        ? prev.filter((id) => id !== exerciseId)
        : [...prev, exerciseId]
    );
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

  return (
    <div className="studio-layout">
      {/* Mobile App Top Bar */}
      <header className="mobile-appbar">
        <div className="mobile-appbar-left">
          <button
            type="button"
            className="icon-btn"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Abrir módulos e exercícios"
          >
            <Menu size={20} />
          </button>
          <div className="mobile-brand-row">
            <img
              src="/icons/icon-192.png"
              alt="Universo Paradiddle"
              className="mobile-brand-logo"
            />
            <div className="mobile-brand">
              <span className="mobile-brand-title">Universo Paradiddle</span>
              <span className="mobile-brand-sub">
                {activeModule.shortTitle} • {activeSection.shortTitle}
              </span>
            </div>
          </div>
        </div>

        <div className="mobile-appbar-right">
          <div className="notation-toggle compact" role="group" aria-label="Manulação Destro ou Canhoto">
            <button
              type="button"
              className={`notation-btn ${handedness === 'destro' ? 'active' : ''}`}
              onClick={() => setHandedness('destro')}
            >
              Destro
            </button>
            <button
              type="button"
              className={`notation-btn ${handedness === 'canhoto' ? 'active' : ''}`}
              onClick={() => setHandedness('canhoto')}
            >
              Canhoto
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Exercise Quick Strip */}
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
            <div className="brand">
              <div className="brand-icon" aria-hidden="true">
                <img
                  src="/icons/icon-192.png"
                  alt="Universo Paradiddle"
                  className="brand-logo-img"
                />
              </div>
              <div className="brand-text">
                <h1>Universo Paradiddle</h1>
                <span>Da técnica à criatividade.</span>
              </div>
            </div>

            <button
              type="button"
              className="icon-btn mobile-close-btn"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Fechar menu"
            >
              <X size={20} />
            </button>
          </div>

          {showInstallCallout && (
            <div className="install-callout">
              <div className="install-callout-top">
                <span className="install-callout-text">
                  Adicione o app na tela inicial do seu celular:
                </span>
                <button
                  type="button"
                  className="install-callout-close"
                  onClick={() => {
                    setShowInstallCallout(false);
                    localStorage.setItem(STORAGE_KEY_HIDE_INSTALL, '1');
                  }}
                  title="Fechar aviso"
                  aria-label="Fechar aviso de instalação"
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
                  <span>App no Android</span>
                </button>
                <button
                  type="button"
                  className="install-guide-btn ios"
                  onClick={() => setInstallGuide('ios')}
                >
                  <Smartphone size={14} />
                  <span>App no iOS</span>
                </button>
              </div>
            </div>
          )}

          <button
            type="button"
            className="profile-card"
            onClick={() => {
              setDraftName(profileName);
              setUpdateStatus(null);
              setProfileModalOpen(true);
            }}
            aria-label="Abrir informações do perfil"
          >
            <div className="profile-avatar" aria-hidden="true">
              {profilePhoto ? (
                <img src={profilePhoto} alt={profileName} className="profile-avatar-img" />
              ) : profileName.trim() ? (
                profileInitials
              ) : (
                <User size={18} />
              )}
            </div>

            <div className="profile-info">
              <span className="profile-name">{profileName}</span>
              <span className="profile-meta">
                {profileLevel} • Plano Pro
              </span>
            </div>

            <ChevronRight size={16} className="profile-chevron" />
          </button>

          <div className="progress-box">
            <div className="progress-header">
              <span>Progresso</span>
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

          <div>
            <div className="rail-section-label">Módulos</div>
            <div className="module-tree">
              {MODULES.map((mod) => {
                const isModActive = mod.id === activeModule.id;
                const isModExpanded = expandedModuleIds.includes(mod.id);
                return (
                  <div key={mod.id} className="module-group">
                    <button
                      type="button"
                      className={`module-header-btn ${isModActive ? 'active' : ''}`}
                      onClick={() => toggleModuleAccordion(mod.id)}
                      aria-expanded={isModExpanded}
                    >
                      <span className="module-header-left">
                        <span className={`module-dot ${mod.accentColor}`} />
                        {mod.title}
                      </span>
                      <span className="module-header-right">
                        <ChevronDown
                          size={15}
                          className={`module-chevron ${isModExpanded ? 'open' : ''}`}
                        />
                      </span>
                    </button>

                    {isModExpanded && (
                      <div className="module-sections">
                        {mod.sections.map((sec) => {
                          const isSecActive = sec.id === activeSection.id;
                          const isSecExpanded = expandedSectionIds.includes(sec.id);
                          return (
                            <div key={sec.id} className="section-group">
                              <button
                                type="button"
                                className={`section-header-btn ${isSecActive ? 'active' : ''}`}
                                onClick={() => toggleSectionAccordion(sec.id)}
                                aria-expanded={isSecExpanded}
                              >
                                <span className="section-header-left">
                                  <span className={`module-dot ${sec.accentColor}`} />
                                  {sec.title}
                                </span>
                                <ChevronDown
                                  size={14}
                                  className={`module-chevron ${isSecExpanded ? 'open' : ''}`}
                                />
                              </button>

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
                                        <span>{ex.title}</span>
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
        <div className="studio-content">
          <header className="hero-header">
            <div className="hero-info">
              <div className="hero-meta">
                <span className={`pill ${activeModule.accentColor}`}>
                  {activeModule.shortTitle}
                </span>
                <span className={`pill ${activeSection.accentColor}`}>
                  {activeSection.shortTitle}
                </span>
                <span className="pill">{activeExercise.difficulty}</span>
              </div>
              <h2 className="hero-title">{activeExercise.title}</h2>
              <p className="hero-desc">{activeExercise.description}</p>
            </div>

            <div className="hero-actions">
              <div
                className="notation-toggle desktop-handedness"
                role="group"
                aria-label="Manulação Destro ou Canhoto"
              >
                <button
                  type="button"
                  className={`notation-btn ${handedness === 'destro' ? 'active' : ''}`}
                  onClick={() => setHandedness('destro')}
                >
                  Destro
                </button>
                <button
                  type="button"
                  className={`notation-btn ${handedness === 'canhoto' ? 'active' : ''}`}
                  onClick={() => setHandedness('canhoto')}
                >
                  Canhoto
                </button>
              </div>

              <button
                type="button"
                className={`done-toggle ${isDone ? 'done' : ''}`}
                onClick={() => toggleCompleted(activeExercise.id)}
              >
                {isDone ? <CheckCircle2 size={17} /> : <Circle size={17} />}
                {isDone ? 'Praticado' : 'Marcar'}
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
            isPlaying={isPlaying}
            onTogglePlay={togglePlay}
          />

          {activeExercise.tips && activeExercise.tips.length > 0 && (
            <section className="tips-strip">
              <div className="tips-head">
                <Lightbulb size={16} color="#f59e0b" />
                Dicas rápidas
              </div>
              <ul className="tips-items">
                {activeExercise.tips.map((tip, idx) => (
                  <li key={idx}>{tip}</li>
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
                  {activeSection.subtitle ?? activeSection.title}
                </span>
                <ChevronDown
                  size={16}
                  style={{
                    transform: showInstructions ? 'rotate(180deg)' : 'none',
                    transition: 'transform 0.15s ease',
                  }}
                />
              </button>
              {showInstructions && <p>{activeSection.explanation}</p>}
            </div>
          )}
        </div>

        <footer className="transport-dock">
          <div className="dock-left">
            <button
              type="button"
              className={`play-btn ${isPlaying ? 'playing' : ''}`}
              onClick={togglePlay}
            >
              {isPlaying ? <Pause size={18} /> : <Play size={18} />}
              {isPlaying ? 'Pausar' : 'Tocar'}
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
                  Kit: {kit.label}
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
              title="Diminuir 1 BPM (segure para ajuste contínuo)"
              aria-label="Diminuir 1 BPM"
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
              aria-label="Andamento em BPM"
            />

            <button
              type="button"
              className="nudge-btn"
              onPointerDown={() => startHold(1)}
              onPointerUp={stopHold}
              onPointerLeave={stopHold}
              onPointerCancel={stopHold}
              title="Aumentar 1 BPM (segure para ajuste contínuo)"
              aria-label="Aumentar 1 BPM"
            >
              <Plus size={16} />
            </button>

            <div className="bpm-badge" title="Use a roda do mouse para ajustar de 1 em 1 BPM">
              {bpm}
              <span>BPM</span>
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
          <div className="profile-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Adicionar à Tela Inicial</h3>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setInstallGuide(null)}
                aria-label="Fechar manual"
              >
                <X size={18} />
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
                iOS (iPhone / iPad)
              </button>
            </div>

            {installGuide === 'ios' ? (
              <ol className="install-steps">
                <li>
                  <span className="step-num">1</span>
                  <div>
                    <strong>Abra no Safari</strong>
                    <p>Acesse o Universo Paradiddle pelo navegador Safari no seu iPhone ou iPad.</p>
                  </div>
                </li>
                <li>
                  <span className="step-num">2</span>
                  <div>
                    <strong>Toque em Compartilhar</strong>
                    <p>
                      Toque no ícone <Share size={13} style={{ display: 'inline', verticalAlign: 'middle' }} /> (quadrado com seta para cima) na barra do navegador.
                    </p>
                  </div>
                </li>
                <li>
                  <span className="step-num">3</span>
                  <div>
                    <strong>Adicionar à Tela de Início</strong>
                    <p>Role as opções e toque em <strong>&quot;Adicionar à Tela de Início&quot;</strong>.</p>
                  </div>
                </li>
                <li>
                  <span className="step-num">4</span>
                  <div>
                    <strong>Confirme</strong>
                    <p>Toque em <strong>&quot;Adicionar&quot;</strong> no canto superior direito. O ícone aparecerá como um app!</p>
                  </div>
                </li>
              </ol>
            ) : (
              <ol className="install-steps">
                <li>
                  <span className="step-num">1</span>
                  <div>
                    <strong>Abra no Google Chrome</strong>
                    <p>Acesse o Universo Paradiddle pelo navegador Chrome no seu celular Android.</p>
                  </div>
                </li>
                <li>
                  <span className="step-num">2</span>
                  <div>
                    <strong>Abra o menu (⋮)</strong>
                    <p>Toque nos <strong>3 pontinhos</strong> no canto superior direito da tela.</p>
                  </div>
                </li>
                <li>
                  <span className="step-num">3</span>
                  <div>
                    <strong>Adicionar à tela inicial</strong>
                    <p>Toque em <strong>&quot;Adicionar à tela inicial&quot;</strong> ou <strong>&quot;Instalar aplicativo&quot;</strong>.</p>
                  </div>
                </li>
                <li>
                  <span className="step-num">4</span>
                  <div>
                    <strong>Confirme</strong>
                    <p>Toque em <strong>&quot;Adicionar&quot;</strong> / <strong>&quot;Instalar&quot;</strong> para criar o atalho em tela cheia.</p>
                  </div>
                </li>
              </ol>
            )}

            <button
              type="button"
              className="modal-btn primary"
              onClick={() => setInstallGuide(null)}
            >
              Entendi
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
          aria-label="Perfil do usuário"
        >
          <div className="profile-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Meu Perfil</h3>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setProfileModalOpen(false)}
                aria-label="Fechar perfil"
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
                    {profilePhoto ? 'Trocar foto' : 'Colocar foto'}
                  </button>
                  {profilePhoto && (
                    <button
                      type="button"
                      className="photo-btn remove"
                      onClick={() => setProfilePhoto(null)}
                      title="Remover foto"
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
                      aria-label="Nome do perfil"
                    />
                    <button
                      type="submit"
                      className="profile-action-btn"
                      title="Salvar nome"
                    >
                      <Check size={15} />
                    </button>
                  </form>
                ) : (
                  <div className="modal-name-row">
                    <strong>{profileName}</strong>
                    <button
                      type="button"
                      className="profile-action-btn"
                      onClick={() => {
                        setDraftName(profileName);
                        setEditingProfile(true);
                      }}
                      title="Editar nome"
                    >
                      <Pencil size={14} />
                    </button>
                  </div>
                )}
                <span className="modal-level">
                  {profileLevel} • {completedIds.length}/{totalExercises} exercícios praticados
                </span>
              </div>
            </div>

            {/* Plan Card */}
            <div className="plan-card">
              <div className="plan-card-top">
                <span className="plan-badge">
                  <Crown size={14} />
                  Plano Assinado
                </span>
                <span className="plan-status">Ativo</span>
              </div>
              <div className="plan-title">Universo Pro</div>
              <p className="plan-desc">
                Acesso completo a todos os módulos, partituras interativas e kits acústicos reais.
              </p>
            </div>

            {/* Important App Info & Actions */}
            <div className="app-info-box">
              <div className="app-info-row">
                <span>Versão do aplicativo</span>
                <strong>v{APP_VERSION}</strong>
              </div>
              <div className="app-info-row">
                <span>Manulação</span>
                <div className="notation-toggle compact" role="group" aria-label="Manulação Destro ou Canhoto">
                  <button
                    type="button"
                    className={`notation-btn ${handedness === 'destro' ? 'active' : ''}`}
                    onClick={() => setHandedness('destro')}
                  >
                    Destro
                  </button>
                  <button
                    type="button"
                    className={`notation-btn ${handedness === 'canhoto' ? 'active' : ''}`}
                    onClick={() => setHandedness('canhoto')}
                  >
                    Canhoto
                  </button>
                </div>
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
                Atualizar app
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
