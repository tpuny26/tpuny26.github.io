import {
  ArrowLeft,
  ArrowRight,
  Bug,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  Droplets,
  Eye,
  Maximize,
  Minimize,
  Music,
  Pause,
  Play,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {JournalModal} from './components/JournalModal';
import {TimelineModal} from './components/TimelineModal';
import {CaseStudyMission} from './components/slides/CaseStudyMission';
import {EthicsLabSlide} from './components/slides/EthicsLabSlide';
import {EvaluationSlide} from './components/slides/EvaluationSlide';
import {FootprintSlide} from './components/slides/FootprintSlide';
import {HoaxLabSlide} from './components/slides/HoaxLabSlide';
import {MysteryPortalMission} from './components/slides/MysteryPortalMission';
import {PillarsSlide} from './components/slides/PillarsSlide';
import {SecurityLabSlide} from './components/slides/SecurityLabSlide';
import {
  BUG_SPAWNS,
  DEW_ORBS,
  INITIAL_PROGRESS,
  SESSION_DURATION_MINUTES,
  WEB_NODES,
  getCompletedNodeIds,
} from './data/content';
import {
  type MusicMood,
  playMissionComplete,
  playMissionOpen,
  setMusicEnabled as syncEngineMusic,
  setMusicMood,
  setSfxEnabled as syncEngineSfx,
  startBacksound,
  stopBacksound,
} from './three/audio';
import {type CameraMode, SpiderWebWorld} from './three/SpiderWebWorld';
import type {BugSpawnSpec, DewOrbItem, LearningProgress} from './types/learning';

const STORAGE_KEY = 'cakapnet_web3d_progress_v2';
const TOTAL_SECONDS = SESSION_DURATION_MINUTES * 60;

interface WorldToast {
  id: number;
  kind: 'dew' | 'bug';
  title: string;
  detail: string;
}

function loadProgress(): LearningProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<LearningProgress>;
    return {
      ...INITIAL_PROGRESS,
      ...parsed,
      xp: typeof parsed.xp === 'number' && Number.isFinite(parsed.xp) ? parsed.xp : 0,
      collectedDewIds: Array.isArray(parsed.collectedDewIds) ? parsed.collectedDewIds : [],
      caughtBugIds: Array.isArray(parsed.caughtBugIds) ? parsed.caughtBugIds : [],
      understoodPillars: Array.isArray(parsed.understoodPillars) ? parsed.understoodPillars : [],
      pillarMatchResults:
        parsed.pillarMatchResults && typeof parsed.pillarMatchResults === 'object'
          ? parsed.pillarMatchResults
          : {},
      arcadeBestScore:
        typeof parsed.arcadeBestScore === 'number' && Number.isFinite(parsed.arcadeBestScore)
          ? parsed.arcadeBestScore
          : 0,
      hoaxCluesFound:
        typeof parsed.hoaxCluesFound === 'number' && Number.isFinite(parsed.hoaxCluesFound)
          ? parsed.hoaxCluesFound
          : 0,
      netiquetteSent: Boolean(parsed.netiquetteSent),
      ethicsCompleted: Array.isArray(parsed.ethicsCompleted) ? parsed.ethicsCompleted : [],
      portalReactions: Array.isArray(parsed.portalReactions) ? parsed.portalReactions : [],
      portalDetections: Array.isArray(parsed.portalDetections) ? parsed.portalDetections : [],
      footprintSortResults:
        parsed.footprintSortResults && typeof parsed.footprintSortResults === 'object'
          ? parsed.footprintSortResults
          : {},
      hoaxResults:
        parsed.hoaxResults && typeof parsed.hoaxResults === 'object' ? parsed.hoaxResults : {},
      phishingResults:
        parsed.phishingResults && typeof parsed.phishingResults === 'object'
          ? parsed.phishingResults
          : {},
      caseStudyChoices:
        parsed.caseStudyChoices && typeof parsed.caseStudyChoices === 'object'
          ? parsed.caseStudyChoices
          : {},
      quizAnswers:
        parsed.quizAnswers && typeof parsed.quizAnswers === 'object' ? parsed.quizAnswers : {},
    };
  } catch {
    return INITIAL_PROGRESS;
  }
}

function formatClock(totalSeconds: number): string {
  const clamped = Math.max(0, totalSeconds);
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function App() {
  const [progress, setProgress] = useState<LearningProgress>(loadProgress);
  const [showIntro, setShowIntro] = useState(true);
  const [focusedNodeId, setFocusedNodeId] = useState(0);
  const [activeMissionId, setActiveMissionId] = useState<number | null>(null);
  const [travelCommand, setTravelCommand] = useState<{
    nodeId: number;
    seq: number;
    openOnArrive: boolean;
  } | null>(null);
  const [dashSeq, setDashSeq] = useState(0);
  const [cameraMode, setCameraMode] = useState<CameraMode>('overview');
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [musicOn, setMusicOn] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [timelineOpen, setTimelineOpen] = useState(false);
  const [journalOpen, setJournalOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState(TOTAL_SECONDS);
  const [timerRunning, setTimerRunning] = useState(false);
  const [worldToast, setWorldToast] = useState<WorldToast | null>(null);

  const stageRef = useRef<HTMLDivElement>(null);
  const audioBootedRef = useRef(false);
  const toastTimerRef = useRef<number | null>(null);
  const completedNodeIds = useMemo(() => getCompletedNodeIds(progress), [progress]);
  const prevCompletedCountRef = useRef(completedNodeIds.length);

  const activeMood: MusicMood =
    activeMissionId === 5 ? 'mystery' : activeMissionId !== null ? 'action' : 'explore';

  const bootMusicIfReady = useCallback(
    (mood: MusicMood) => {
      if (audioBootedRef.current) return;
      audioBootedRef.current = true;
      syncEngineSfx(soundEnabled);
      syncEngineMusic(musicOn);
      if (musicOn) {
        startBacksound(mood);
      }
    },
    [musicOn, soundEnabled],
  );

  useEffect(() => {
    return () => {
      stopBacksound();
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    setMusicMood(activeMood);
  }, [activeMood]);

  useEffect(() => {
    syncEngineSfx(soundEnabled);
  }, [soundEnabled]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage restrictions
    }
  }, [progress]);

  useEffect(() => {
    if (completedNodeIds.length > prevCompletedCountRef.current) {
      playMissionComplete(soundEnabled);
    }
    prevCompletedCountRef.current = completedNodeIds.length;
  }, [completedNodeIds.length, soundEnabled]);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setRemainingSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  useEffect(() => {
    const syncFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', syncFs);
    return () => document.removeEventListener('fullscreenchange', syncFs);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable)) {
        return;
      }
      if (e.key === 'Escape' && activeMissionId !== null && !timelineOpen && !journalOpen) {
        setActiveMissionId(null);
      } else if (
        (e.key === 'h' || e.key === 'H') &&
        !showIntro &&
        activeMissionId === null &&
        !timelineOpen &&
        !journalOpen
      ) {
        setDockCollapsed((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeMissionId, journalOpen, showIntro, timelineOpen]);

  const showToast = useCallback((kind: 'dew' | 'bug', title: string, detail: string) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setWorldToast({id: Date.now(), kind, title, detail});
    toastTimerRef.current = window.setTimeout(() => {
      setWorldToast(null);
    }, 3600);
  }, []);

  const handleToggleMusic = () => {
    const next = !musicOn;
    setMusicOn(next);
    audioBootedRef.current = true;
    syncEngineMusic(next);
    if (next) {
      startBacksound(activeMood);
    }
  };

  const sendSpiderTo = useCallback(
    (nodeId: number, openOnArrive = false) => {
      bootMusicIfReady('explore');
      setShowIntro(false);
      setActiveMissionId(null);
      setFocusedNodeId(nodeId);
      setTravelCommand((prev) => ({nodeId, seq: (prev?.seq ?? 0) + 1, openOnArrive}));
    },
    [bootMusicIfReady],
  );

  const handleOpenNode = useCallback(
    (nodeId: number) => {
      bootMusicIfReady(nodeId === 5 ? 'mystery' : 'action');
      setShowIntro(false);
      setFocusedNodeId(nodeId);
      setActiveMissionId(nodeId);
      playMissionOpen(soundEnabled);
    },
    [bootMusicIfReady, soundEnabled],
  );

  const handleFocusFromWorld = useCallback((nodeId: number) => {
    setFocusedNodeId(nodeId);
  }, []);

  const handleCollectDew = useCallback(
    (dew: DewOrbItem) => {
      setProgress((prev) => {
        if (prev.collectedDewIds.includes(dew.id)) return prev;
        return {
          ...prev,
          xp: prev.xp + 25,
          collectedDewIds: [...prev.collectedDewIds, dew.id],
        };
      });
      showToast('dew', 'Embun Ilmu +25 XP', dew.tip);
    },
    [showToast],
  );

  const handleCatchBug = useCallback(
    (bug: BugSpawnSpec) => {
      setProgress((prev) => {
        if (prev.caughtBugIds.includes(bug.id)) return prev;
        return {
          ...prev,
          xp: prev.xp + 50,
          caughtBugIds: [...prev.caughtBugIds, bug.id],
        };
      });
      showToast('bug', `${bug.name} tertangkap! +50 XP`, 'Jalur sutra bebas dari gangguan spam.');
    },
    [showToast],
  );

  const handleStartAdventure = () => {
    bootMusicIfReady('explore');
    setShowIntro(false);
    setTimerRunning(true);
    setCameraMode('follow');
    playMissionOpen(soundEnabled);
  };

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await (stageRef.current ?? document.documentElement).requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore fullscreen denial inside sandboxed iframes
    }
  };

  const nextPendingNode =
    WEB_NODES.find((node) => !completedNodeIds.includes(node.id)) ?? WEB_NODES[WEB_NODES.length - 1];
  const focusedNode = WEB_NODES[focusedNodeId] ?? WEB_NODES[0];
  const activeMission = activeMissionId !== null ? WEB_NODES[activeMissionId] : null;
  const worldPaused = activeMissionId !== null || timelineOpen || journalOpen;

  const updateTextField = (
    field: 'studentName' | 'studentClass' | 'netiquetteDraft' | 'portalRiskNote' | 'portalReflection',
    value: string,
  ) => {
    setProgress((prev) => ({...prev, [field]: value}));
  };

  const toggleArrayItem = (
    field: 'understoodPillars' | 'portalReactions' | 'portalDetections',
    value: string,
  ) => {
    setProgress((prev) => ({
      ...prev,
      [field]: prev[field].includes(value)
        ? prev[field].filter((item) => item !== value)
        : [...prev[field], value],
    }));
  };

  return (
    <div className="min-h-dvh w-full bg-stage-frame flex items-center justify-center md:p-0 lg:p-2">
      <div
        ref={stageRef}
        className="print-stage relative w-full min-h-dvh md:min-h-0 md:w-[min(100vw,calc(100dvh*16/9))] lg:w-[min(calc(100vw-1rem),calc((100dvh-1rem)*16/9))] md:aspect-video bg-web-deep text-web-ink flex flex-col overflow-hidden lg:rounded-xl"
      >
        {/* Strict 3-zone top bar (solid dark tone, zero backdrop-blur over WebGL) */}
        <header className="no-print h-13 px-5 lg:px-8 border-b border-web-line bg-web-deep flex items-center justify-between gap-8 shrink-0 z-30">
          <button
            type="button"
            onClick={() => {
              setActiveMissionId(null);
              setTimelineOpen(false);
              setJournalOpen(false);
              setShowIntro(true);
            }}
            className="font-display text-lg lg:text-xl font-bold tracking-tight text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            CakapNet
          </button>

          <nav
            aria-label="Navigasi utama petualangan"
            className="hidden md:flex items-center gap-6 lg:gap-7 text-sm font-medium"
          >
            <button
              type="button"
              onClick={() => {
                bootMusicIfReady('explore');
                setShowIntro(false);
                setActiveMissionId(null);
                setTimelineOpen(false);
                setJournalOpen(false);
              }}
              className={`py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                !showIntro && activeMissionId === null && !timelineOpen && !journalOpen
                  ? 'text-white font-semibold underline underline-offset-8 decoration-web-silk decoration-2'
                  : 'text-web-muted hover:text-white'
              }`}
            >
              Peta 3D
            </button>
            <button
              type="button"
              onClick={() => {
                setJournalOpen(false);
                setTimelineOpen(true);
              }}
              className={`py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                timelineOpen ? 'text-white font-semibold' : 'text-web-muted hover:text-white'
              }`}
            >
              Alur 90m
            </button>
            <button
              type="button"
              onClick={() => {
                setTimelineOpen(false);
                setJournalOpen(true);
              }}
              className={`py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                journalOpen ? 'text-white font-semibold' : 'text-web-muted hover:text-white'
              }`}
            >
              Jurnal
            </button>
            <button
              type="button"
              onClick={() => handleOpenNode(7)}
              className={`py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeMissionId === 7 ? 'text-white font-semibold' : 'text-web-muted hover:text-white'
              }`}
            >
              Evaluasi
            </button>
          </nav>

          <button
            type="button"
            onClick={() => {
              if (showIntro) {
                handleStartAdventure();
              } else if (activeMissionId !== null) {
                setActiveMissionId(null);
              } else {
                sendSpiderTo(nextPendingNode.id, true);
              }
            }}
            className="inline-flex items-center justify-center h-9 px-4 rounded-lg bg-accent text-white text-xs font-semibold hover:bg-accent-hover transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {showIntro
              ? 'Mulai Petualangan'
              : activeMissionId !== null
                ? 'Kembali ke Peta'
                : `Misi ${nextPendingNode.code}`}
          </button>
        </header>

        {/* Live 16:9 3D Spider-Web Stage */}
        <div className="relative flex-1 min-h-0 overflow-hidden">
          <SpiderWebWorld
            nodes={WEB_NODES}
            completedNodeIds={completedNodeIds}
            focusedNodeId={focusedNodeId}
            dewOrbs={DEW_ORBS}
            collectedDewIds={progress.collectedDewIds}
            bugs={BUG_SPAWNS}
            caughtBugIds={progress.caughtBugIds}
            travelCommand={travelCommand}
            dashSeq={dashSeq}
            cameraMode={cameraMode}
            showIntro={showIntro}
            paused={worldPaused}
            soundEnabled={soundEnabled}
            onFocusNode={handleFocusFromWorld}
            onOpenNode={handleOpenNode}
            onCollectDew={handleCollectDew}
            onCatchBug={handleCatchBug}
          />

          {/* Arrival Adventure Intro anchored lower-left so 3D spider & glowing web breathe open */}
          {showIntro && (
            <div className="no-print absolute inset-0 z-20 flex items-end md:items-center bg-gradient-to-r from-[#081018]/92 via-[#0C1824]/65 to-transparent p-6 lg:p-12 pointer-events-none">
              <div className="max-w-lg space-y-4 lg:space-y-5 pointer-events-auto">
                <p className="text-xs lg:text-sm text-web-muted">
                  Petualangan Literasi Digital SMP · 8 Simpul · 90 Menit
                </p>

                <p className="text-[11px] lg:text-xs text-web-muted">
                  Dikembangkan oleh Syahidah Humairoh · Guru SMP NEGERI 126 JAKARTA
                </p>

                <h1 className="text-3xl sm:text-4xl lg:text-[3.1rem] font-bold tracking-tight leading-[1.08] text-white">
                  Jelajahi Jaring, Jaga Jejak Digitalmu
                </h1>

                <p className="text-sm lg:text-base leading-relaxed text-[#CBD5E1]">
                  Kendalikan penjelajah laba-laba melintasi delapan simpul Jaring Dunia. Kumpulkan
                  embun ilmu, kejar kutu spam, kalahkan bot penebak sandi, hingga ungkap satu sinyal
                  misterius di ujung kabut.
                </p>

                <div className="grid grid-cols-5 gap-2.5 max-w-md pt-1">
                  <input
                    type="text"
                    aria-label="Nama siswa"
                    value={progress.studentName}
                    onChange={(e) => updateTextField('studentName', e.target.value)}
                    placeholder="Nama siswa / tim"
                    className="col-span-3 h-10 px-3.5 rounded-lg border border-web-line bg-[#0C1824]/95 text-xs lg:text-sm text-white placeholder:text-web-muted"
                  />
                  <input
                    type="text"
                    aria-label="Kelas"
                    value={progress.studentClass}
                    onChange={(e) => updateTextField('studentClass', e.target.value)}
                    placeholder="Kelas (VIII-B)"
                    className="col-span-2 h-10 px-3.5 rounded-lg border border-web-line bg-[#0C1824]/95 text-xs lg:text-sm text-white placeholder:text-web-muted"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={handleStartAdventure}
                    className="inline-flex items-center justify-center gap-2 min-h-11 px-6 py-2.5 rounded-lg bg-accent text-white text-sm font-semibold hover:bg-accent-hover transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <span>Masuk ke Jaring 3D</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setTimelineOpen(true)}
                    className="inline-flex items-center justify-center min-h-11 px-4 py-2.5 rounded-lg border border-web-line bg-[#0C1824]/92 text-web-ink text-sm font-semibold hover:border-web-silk transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Lihat Alur 90 Menit
                  </button>
                </div>

                <p className="text-xs text-web-muted pt-1">
                  WASD / panah merayap · Spasi loncat sutra · Klik simpul atau kutu spam untuk
                  mengejar · Musik latar otomatis menyala
                </p>
              </div>
            </div>
          )}

          {/* Brief bottom toast above dock when picking up Embun Ilmu or catching Kutu Spam */}
          {!showIntro && activeMissionId === null && worldToast && (
            <div
              key={worldToast.id}
              role="status"
              aria-live="polite"
              className="no-print absolute bottom-24 left-1/2 -translate-x-1/2 z-20 max-w-lg w-[min(520px,92%)] rounded-lg border border-web-line bg-[#0C1824]/96 px-4 py-2.5 flex items-start gap-2.5 pointer-events-none"
            >
              {worldToast.kind === 'dew' ? (
                <Droplets className="h-4 w-4 text-[#38BDF8] shrink-0 mt-0.5" aria-hidden="true" />
              ) : (
                <Bug className="h-4 w-4 text-[#F87171] shrink-0 mt-0.5" aria-hidden="true" />
              )}
              <div className="min-w-0 text-xs leading-snug">
                <p
                  className={`font-semibold ${
                    worldToast.kind === 'dew' ? 'text-[#7DD3FC]' : 'text-[#FCA5A5]'
                  }`}
                >
                  {worldToast.title}
                </p>
                <p className="text-[#CBD5E1] mt-0.5">{worldToast.detail}</p>
              </div>
            </div>
          )}

          {/* Unified collapsible bottom control dock during live 3D web exploration */}
          {!showIntro && activeMissionId === null && (
            <div
              className={`no-print absolute bottom-3 left-1/2 -translate-x-1/2 z-20 w-[min(1080px,96%)] flex flex-col items-center transition-transform duration-200 ${
                dockCollapsed ? 'translate-y-[calc(100%-26px)]' : 'translate-y-0'
              }`}
            >
              <button
                type="button"
                onClick={() => setDockCollapsed((prev) => !prev)}
                className="inline-flex items-center gap-1 h-[26px] px-3 rounded-t-lg border border-b-0 border-web-line bg-[#0C1824]/96 text-[11px] font-medium text-web-muted hover:text-white cursor-pointer whitespace-nowrap"
              >
                {dockCollapsed ? (
                  <>
                    <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Tampilkan Panel</span>
                  </>
                ) : (
                  <>
                    <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Sembunyikan Panel</span>
                  </>
                )}
              </button>

              <div className="w-full rounded-xl border border-web-line bg-[#0C1824]/96 px-3.5 py-2 flex flex-wrap lg:flex-nowrap items-center justify-between gap-2.5">
                <div className="min-w-0 lg:w-64 shrink-0">
                  <p className="text-[11px] text-web-muted tabular-nums truncate">
                    <span className="font-semibold text-[#FDE68A]">{progress.xp} XP</span> · Embun{' '}
                    {progress.collectedDewIds.length}/{DEW_ORBS.length} · Kutu{' '}
                    {progress.caughtBugIds.length}/{BUG_SPAWNS.length}
                  </p>
                  <p className="font-display text-sm font-bold text-white truncate">
                    {focusedNode.code}. {focusedNode.realmName}{' '}
                    <span className="font-sans text-[11px] font-normal text-web-muted tabular-nums">
                      · {completedNodeIds.length}/{WEB_NODES.length}
                    </span>
                  </p>
                </div>

                <div
                  role="group"
                  aria-label="Pilih tujuan simpul jaring"
                  className="flex items-center gap-1 overflow-x-auto"
                >
                  {WEB_NODES.map((node) => {
                    const done = completedNodeIds.includes(node.id);
                    const focused = focusedNodeId === node.id;
                    const mystery = node.kind === 'misteri';
                    return (
                      <button
                        key={node.id}
                        type="button"
                        title={`${node.code}. ${node.realmName} (${node.durationMinutes} mnt)`}
                        onClick={() => sendSpiderTo(node.id, false)}
                        className={`h-8 w-8 rounded-md font-mono text-xs font-semibold tabular-nums transition-colors shrink-0 cursor-pointer ${
                          focused
                            ? mystery
                              ? 'bg-[#D97706] text-white'
                              : 'bg-accent text-white'
                            : done
                              ? 'bg-[#064E3B] text-[#A7F3D0] hover:bg-[#065F46]'
                              : mystery
                                ? 'bg-[#3B2608] text-[#FDE68A] hover:bg-[#52350B]'
                                : 'bg-web-panel text-web-muted hover:text-white'
                        }`}
                      >
                        {node.code}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-1.5 shrink-0 ml-auto lg:ml-0">
                  <button
                    type="button"
                    onClick={() => {
                      bootMusicIfReady('explore');
                      setDashSeq((n) => n + 1);
                    }}
                    title="Loncat Sutra (Spasi / Shift)"
                    className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-web-line bg-web-panel text-xs font-semibold text-[#7DD3FC] hover:border-web-silk hover:text-white cursor-pointer whitespace-nowrap"
                  >
                    <Zap className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="hidden xl:inline">Loncat</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setTimerRunning((prev) => !prev)}
                    title="Mulai atau jeda pengatur waktu 90 menit"
                    className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-web-line bg-web-panel font-mono text-xs tabular-nums text-web-ink hover:border-web-silk cursor-pointer whitespace-nowrap"
                  >
                    {timerRunning ? (
                      <Pause className="h-3 w-3 text-web-silk" aria-hidden="true" />
                    ) : (
                      <Play className="h-3 w-3 text-web-muted" aria-hidden="true" />
                    )}
                    <span>{formatClock(remainingSeconds)}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setCameraMode((prev) => (prev === 'follow' ? 'overview' : 'follow'))
                    }
                    title={cameraMode === 'follow' ? 'Ubah ke peta atas' : 'Ikuti laba-laba'}
                    className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-web-line bg-web-panel text-xs font-semibold text-web-muted hover:text-white cursor-pointer whitespace-nowrap"
                  >
                    {cameraMode === 'follow' ? (
                      <>
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span className="hidden xl:inline">Atas</span>
                      </>
                    ) : (
                      <>
                        <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                        <span className="hidden xl:inline">Ikuti</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleToggleMusic}
                    aria-label={musicOn ? 'Matikan musik latar' : 'Nyalakan musik latar'}
                    title={musicOn ? 'Musik latar aktif' : 'Musik latar mati'}
                    className={`inline-flex items-center justify-center h-8 w-8 rounded-lg border bg-web-panel cursor-pointer transition-colors ${
                      musicOn
                        ? 'border-web-silk text-[#38BDF8]'
                        : 'border-web-line text-web-muted hover:text-white'
                    }`}
                  >
                    <Music className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setSoundEnabled((prev) => !prev)}
                    aria-label={soundEnabled ? 'Matikan efek suara' : 'Aktifkan efek suara'}
                    title={soundEnabled ? 'Efek suara aktif' : 'Efek suara mati'}
                    className="inline-flex items-center justify-center h-8 w-8 rounded-lg border border-web-line bg-web-panel text-web-muted hover:text-white cursor-pointer"
                  >
                    {soundEnabled ? (
                      <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={toggleFullscreen}
                    aria-label={isFullscreen ? 'Keluar layar penuh' : 'Layar penuh'}
                    className="hidden md:inline-flex items-center justify-center h-8 w-8 rounded-lg border border-web-line bg-web-panel text-web-muted hover:text-white cursor-pointer"
                  >
                    {isFullscreen ? (
                      <Minimize className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Maximize className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleOpenNode(focusedNode.id)}
                    className={`inline-flex items-center gap-1.5 h-8 px-3.5 rounded-lg text-xs font-semibold text-white transition-colors whitespace-nowrap cursor-pointer ${
                      focusedNode.kind === 'misteri'
                        ? 'bg-[#D97706] hover:bg-[#B45309]'
                        : 'bg-accent hover:bg-accent-hover'
                    }`}
                  >
                    <span>Masuki</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Active Mission Chamber (cool studio paper for effortless classroom legibility) */}
          {activeMission && (
            <div className="absolute inset-0 z-25 bg-canvas text-ink flex flex-col overflow-hidden">
              <div className="flex-1 min-h-0 overflow-y-auto">
                {activeMission.id === 0 && (
                  <PillarsSlide
                    understoodPillars={progress.understoodPillars}
                    matchResults={progress.pillarMatchResults}
                    onToggleUnderstood={(id) => toggleArrayItem('understoodPillars', id)}
                    onRecordMatch={(itemId, correct, xpEarned) =>
                      setProgress((prev) => ({
                        ...prev,
                        xp: prev.xp + xpEarned,
                        pillarMatchResults: {...prev.pillarMatchResults, [itemId]: correct},
                      }))
                    }
                    onResetMatch={() =>
                      setProgress((prev) => ({...prev, pillarMatchResults: {}}))
                    }
                  />
                )}
                {activeMission.id === 1 && (
                  <FootprintSlide
                    arcadeBestScore={progress.arcadeBestScore}
                    onFinishArcade={(score, xpEarned) =>
                      setProgress((prev) => ({
                        ...prev,
                        xp: prev.xp + xpEarned,
                        arcadeBestScore: Math.max(prev.arcadeBestScore, score),
                      }))
                    }
                  />
                )}
                {activeMission.id === 2 && (
                  <HoaxLabSlide
                    results={progress.hoaxResults}
                    onRecordResult={(caseId, correct, xpEarned) =>
                      setProgress((prev) => ({
                        ...prev,
                        xp: prev.xp + xpEarned,
                        hoaxResults: {...prev.hoaxResults, [caseId]: correct},
                      }))
                    }
                    onSpotClue={() =>
                      setProgress((prev) => ({
                        ...prev,
                        xp: prev.xp + 10,
                        hoaxCluesFound: prev.hoaxCluesFound + 1,
                      }))
                    }
                    onReset={() => setProgress((prev) => ({...prev, hoaxResults: {}}))}
                  />
                )}
                {activeMission.id === 3 && (
                  <SecurityLabSlide
                    phishingResults={progress.phishingResults}
                    strongPasswordForged={progress.strongPasswordForged}
                    onRecordPhishing={(caseId, correct, xpEarned) =>
                      setProgress((prev) => ({
                        ...prev,
                        xp: prev.xp + xpEarned,
                        phishingResults: {...prev.phishingResults, [caseId]: correct},
                      }))
                    }
                    onForgeStrongPassword={() =>
                      setProgress((prev) =>
                        prev.strongPasswordForged
                          ? prev
                          : {...prev, xp: prev.xp + 40, strongPasswordForged: true},
                      )
                    }
                  />
                )}
                {activeMission.id === 4 && (
                  <EthicsLabSlide
                    completedIds={progress.ethicsCompleted}
                    netiquetteDraft={progress.netiquetteDraft}
                    netiquetteSent={progress.netiquetteSent}
                    studentName={progress.studentName}
                    onCompleteScenario={(scenarioId, xpEarned) =>
                      setProgress((prev) =>
                        prev.ethicsCompleted.includes(scenarioId)
                          ? prev
                          : {
                              ...prev,
                              xp: prev.xp + xpEarned,
                              ethicsCompleted: [...prev.ethicsCompleted, scenarioId],
                            },
                      )
                    }
                    onUpdateNetiquette={(val) => updateTextField('netiquetteDraft', val)}
                    onSendNetiquette={(xpEarned) =>
                      setProgress((prev) => ({
                        ...prev,
                        xp: prev.xp + xpEarned,
                        netiquetteSent: true,
                      }))
                    }
                  />
                )}
                {activeMission.id === 5 && (
                  <MysteryPortalMission
                    progress={progress}
                    onMarkPortalOpened={() =>
                      setProgress((prev) =>
                        prev.portalOpened
                          ? prev
                          : {...prev, xp: prev.xp + 40, portalOpened: true},
                      )
                    }
                    onToggleReaction={(label) => toggleArrayItem('portalReactions', label)}
                    onToggleDetection={(label) => toggleArrayItem('portalDetections', label)}
                    onUpdateText={(field, val) => updateTextField(field, val)}
                    onContinueNext={() => sendSpiderTo(6, false)}
                  />
                )}
                {activeMission.id === 6 && (
                  <CaseStudyMission
                    choices={progress.caseStudyChoices}
                    onSelectChoice={(stepId, optionId, xpEarned) =>
                      setProgress((prev) => ({
                        ...prev,
                        xp: prev.xp + xpEarned,
                        caseStudyChoices: {...prev.caseStudyChoices, [stepId]: optionId},
                      }))
                    }
                    onResetChoices={() =>
                      setProgress((prev) => ({...prev, caseStudyChoices: {}}))
                    }
                    onFinishToEval={() => sendSpiderTo(7, false)}
                  />
                )}
                {activeMission.id === 7 && (
                  <EvaluationSlide
                    progress={progress}
                    onAnswerQuestion={(questionId, optionIndex, xpEarned) =>
                      setProgress((prev) => ({
                        ...prev,
                        xp: prev.xp + xpEarned,
                        quizAnswers: {...prev.quizAnswers, [questionId]: optionIndex},
                      }))
                    }
                    onResetQuiz={() => setProgress((prev) => ({...prev, quizAnswers: {}}))}
                    onUpdateField={(field, val) => updateTextField(field, val)}
                  />
                )}
              </div>

              <div className="no-print h-11 px-5 lg:px-10 border-t border-hairline bg-surface flex items-center justify-between gap-4 shrink-0">
                <button
                  type="button"
                  onClick={() => setActiveMissionId(null)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink hover:text-accent cursor-pointer whitespace-nowrap"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Kembali ke Jaring 3D</span>
                </button>

                <div className="flex items-center gap-3 text-xs text-ink-muted tabular-nums">
                  <span className="font-semibold text-ink">{progress.xp} XP</span>
                  <span>·</span>
                  {completedNodeIds.includes(activeMission.id) ? (
                    <span className="inline-flex items-center gap-1 font-semibold text-safe">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Tuntas</span>
                    </span>
                  ) : (
                    <span>{activeMission.timeRange}</span>
                  )}
                  <span className="hidden sm:inline">· Sisa {formatClock(remainingSeconds)}</span>
                  <span className="hidden md:inline">·</span>
                  <button
                    type="button"
                    onClick={handleToggleMusic}
                    aria-label={musicOn ? 'Matikan musik latar' : 'Nyalakan musik latar'}
                    className={`hidden md:inline-flex items-center gap-1 font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      musicOn ? 'text-accent' : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    <Music className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{musicOn ? 'Musik' : 'Hening'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSoundEnabled((prev) => !prev)}
                    aria-label={soundEnabled ? 'Matikan efek suara' : 'Aktifkan efek suara'}
                    className="hidden md:inline-flex items-center text-ink-muted hover:text-ink cursor-pointer"
                  >
                    {soundEnabled ? (
                      <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </button>
                </div>

                {activeMission.id < WEB_NODES.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => sendSpiderTo(activeMission.id + 1, false)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:text-accent-hover cursor-pointer whitespace-nowrap"
                  >
                    <span>Rayap ke Simpul 0{activeMission.id + 2}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setActiveMissionId(null)}
                    className="text-xs font-semibold text-accent hover:text-accent-hover cursor-pointer whitespace-nowrap"
                  >
                    Tutup Ruang
                  </button>
                )}
              </div>
            </div>
          )}

          <TimelineModal
            open={timelineOpen}
            completedNodeIds={completedNodeIds}
            focusedNodeId={focusedNodeId}
            onTravelToNode={sendSpiderTo}
            onClose={() => setTimelineOpen(false)}
          />

          <JournalModal
            open={journalOpen}
            progress={progress}
            onUpdateField={(field, val) => updateTextField(field, val)}
            onResetAll={() => {
              setProgress(INITIAL_PROGRESS);
              setRemainingSeconds(TOTAL_SECONDS);
            }}
            onOpenReport={() => handleOpenNode(7)}
            onClose={() => setJournalOpen(false)}
          />
        </div>
      </div>
    </div>
  );
}
