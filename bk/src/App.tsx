import { useCallback, useEffect, useState } from 'react';
import { SadamMascot } from './components/SadamMascot';
import {
  Slide0Intro,
  Slide1Concept,
  Slide2TeaserSimulator,
  Slide3Decomposition,
  Slide4Pattern,
  Slide5Abstraction,
  Slide6Algorithm,
} from './components/SlidesPhase1';
import {
  Slide7Coordinates,
  Slide8LoopAndSetup,
  Slide9Blocks,
  Slide10Simulator,
  Slide11Reflection,
} from './components/SlidesPhase2And3';
import {
  DEFAULT_VIDEO_TUTORIAL_URL,
  SADAM_MESSAGES,
  SADAM_VOICE_FILES,
  TEXT_TO_VOICE_FILE,
  TOTAL_SLIDES,
  getLearningPhases,
} from './data/slidesData';
import { playClick, playVoiceOver, stopVoiceOver } from './utils/sound';

export default function App() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [sadamBubble, setSadamBubble] = useState(SADAM_MESSAGES[0]);
  const [sadamVoiceUrl, setSadamVoiceUrl] = useState<string | undefined>(SADAM_VOICE_FILES[0]);
  const [sadamCheering, setSadamCheering] = useState(false);

  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [gdriveUrl, setGdriveUrl] = useState(DEFAULT_VIDEO_TUTORIAL_URL);

  const [forceCssRotate90, setForceCssRotate90] = useState(false);
  const [overlayDismissed, setOverlayDismissed] = useState(false);
  const [isPortrait, setIsPortrait] = useState(false);
  const [stageTransform, setStageTransform] = useState('scale(1)');

  const updateStageScale = useCallback(() => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const portrait = vh > vw;
    setIsPortrait(portrait);

    if (forceCssRotate90 && portrait) {
      const scale = Math.min(vw / 720, vh / 1280);
      setStageTransform(`rotate(90deg) scale(${scale})`);
    } else {
      const scale = Math.min(vw / 1280, vh / 720);
      setStageTransform(`scale(${scale})`);
    }
  }, [forceCssRotate90]);

  useEffect(() => {
    updateStageScale();
    const handleResize = () => updateStageScale();
    const handleOrientation = () => {
      setForceCssRotate90(false);
      setTimeout(updateStageScale, 150);
    };
    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleOrientation);
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleOrientation);
    };
  }, [updateStageScale]);

  const triggerCheer = useCallback(() => {
    setSadamCheering(false);
    requestAnimationFrame(() => setSadamCheering(true));
    setTimeout(() => setSadamCheering(false), 1400);
  }, []);

  const goToSlide = useCallback(
    (index: number) => {
      if (index < 0 || index >= TOTAL_SLIDES) return;
      void playClick(soundEnabled);
      stopVoiceOver();
      setCurrentSlide(index);
      const nextMessage = SADAM_MESSAGES[index] ?? '';
      const nextVoiceUrl = SADAM_VOICE_FILES[index];
      setSadamBubble(nextMessage);
      setSadamVoiceUrl(nextVoiceUrl);
      if (soundEnabled && nextVoiceUrl) {
        playVoiceOver(nextVoiceUrl, nextMessage, true, 160);
      }
    },
    [soundEnabled]
  );

  const handleToggleSound = () => {
    setSoundEnabled((prev) => {
      const next = !prev;
      if (!next) {
        stopVoiceOver();
      } else {
        void playClick(true);
      }
      return next;
    });
  };

  const handleSpeakSadam = (customText?: string, customVoiceUrl?: string) => {
    void playClick(soundEnabled);
    const textToSpeak = customText ?? sadamBubble ?? SADAM_MESSAGES[currentSlide];
    const voiceToPlay =
      customVoiceUrl ??
      (customText
        ? TEXT_TO_VOICE_FILE[customText]
        : sadamVoiceUrl ?? SADAM_VOICE_FILES[currentSlide]);
    if (customText) {
      setSadamBubble(customText);
      setSadamVoiceUrl(voiceToPlay);
    }
    triggerCheer();
    playVoiceOver(voiceToPlay, textToSpeak, soundEnabled);
  };

  const handleSadamUpdate = useCallback(
    (
      msg: string,
      cheer = false,
      voiceUrl?: string,
      autoSpeak = false,
      delayMs = 0
    ) => {
      const resolvedVoice = voiceUrl ?? TEXT_TO_VOICE_FILE[msg];
      setSadamBubble(msg);
      setSadamVoiceUrl(resolvedVoice);
      if (cheer) triggerCheer();
      if (autoSpeak && soundEnabled && resolvedVoice) {
        playVoiceOver(resolvedVoice, msg, soundEnabled, delayMs);
      }
    },
    [soundEnabled, triggerCheer]
  );

  const toggleFullscreen = async () => {
    void playClick(soundEnabled);
    const docEl = document.documentElement as HTMLElement & {
      webkitRequestFullscreen?: () => Promise<void>;
    };
    const doc = document as Document & {
      webkitFullscreenElement?: Element;
      webkitExitFullscreen?: () => Promise<void>;
    };
    try {
      if (!doc.fullscreenElement && !doc.webkitFullscreenElement) {
        if (docEl.requestFullscreen) {
          await docEl.requestFullscreen();
        } else if (docEl.webkitRequestFullscreen) {
          await docEl.webkitRequestFullscreen();
        }
      } else {
        if (doc.exitFullscreen) {
          await doc.exitFullscreen();
        } else if (doc.webkitExitFullscreen) {
          await doc.webkitExitFullscreen();
        }
      }
    } catch {
      // Fullscreen may be blocked by iframe permissions
    }
    setTimeout(updateStageScale, 150);
  };

  const activateRotateAndFullscreen = async () => {
    void playClick(soundEnabled);
    const docEl = document.documentElement as HTMLElement & {
      webkitRequestFullscreen?: () => Promise<void>;
    };
    try {
      if (docEl.requestFullscreen) {
        await docEl.requestFullscreen();
      } else if (docEl.webkitRequestFullscreen) {
        await docEl.webkitRequestFullscreen();
      }
    } catch {
      // Ignore fullscreen restriction
    }

    try {
      const orientation = screen.orientation as ScreenOrientation & {
        lock?: (orientation: string) => Promise<void>;
      };
      if (orientation && orientation.lock) {
        await orientation.lock('landscape');
      } else {
        setForceCssRotate90(true);
      }
    } catch {
      setForceCssRotate90(true);
    }
    setOverlayDismissed(true);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (document.activeElement?.tagName === 'INPUT') return;
      if (videoModalOpen && e.key === 'Escape') {
        setVideoModalOpen(false);
        return;
      }
      if (e.key === 'ArrowRight' && currentSlide < TOTAL_SLIDES - 1) {
        goToSlide(currentSlide + 1);
      } else if (e.key === 'ArrowLeft' && currentSlide > 0) {
        goToSlide(currentSlide - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentSlide, goToSlide, videoModalOpen]);

  const showRotateOverlay = isPortrait && !forceCssRotate90 && !overlayDismissed;
  const phases = getLearningPhases(currentSlide);
  const safeGdriveHref = /^https?:\/\//i.test(gdriveUrl.trim())
    ? gdriveUrl.trim()
    : DEFAULT_VIDEO_TUTORIAL_URL;

  return (
    <>
      {showRotateOverlay && (
        <div className="fixed inset-0 z-50 bg-slate-900/95 backdrop-blur-md flex flex-col items-center justify-center p-8 text-center text-white">
          <div className="w-24 h-24 rounded-3xl bg-blue-600 flex items-center justify-center mb-6 shadow-2xl animate-bounce">
            <svg className="w-14 h-14 text-white" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4"
              />
            </svg>
          </div>
          <h2 className="font-display text-3xl font-bold mb-3">Tampilan Terbaik: Mode Lanskap 16:9</h2>
          <p className="text-xl text-slate-300 max-w-md mb-8">
            Perangkat Anda sedang berada pada orientasi potret. Tekan tombol di bawah untuk memutar tampilan 90° dan
            mengaktifkan layar penuh.
          </p>
          <button
            type="button"
            onClick={activateRotateAndFullscreen}
            className="pid-btn bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white px-8 py-4 rounded-2xl shadow-xl border-2 border-blue-300 flex items-center gap-3 text-xl cursor-pointer"
          >
            <span>🔄 Rotate &amp; Fullscreen</span>
          </button>
          <button
            type="button"
            onClick={() => setOverlayDismissed(true)}
            className="mt-5 text-slate-400 underline text-lg cursor-pointer"
          >
            Lanjutkan tanpa memutar
          </button>
        </div>
      )}

      {/* Wrapper Skala Otomatis 16:9 */}
      <div
        className="w-screen h-screen flex items-center justify-center overflow-hidden relative"
        style={{ background: 'radial-gradient(circle at center, #1e293b 0%, #0f172a 100%)' }}
      >
        <div
          className="w-[1280px] h-[720px] relative overflow-hidden shadow-2xl shrink-0 flex flex-col justify-between select-none"
          style={{
            background: 'linear-gradient(135deg, #f0f9ff 0%, #ffffff 55%, #fef9c3 100%)',
            transform: stageTransform,
            transformOrigin: 'center center',
          }}
        >
          {/* Dekorasi Latar Halus */}
          <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-blue-200/40 blur-2xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-amber-200/40 blur-2xl pointer-events-none" />

          {/* Header Fase Pembelajaran (Slide 1 - 10) */}
          {currentSlide > 0 && (
            <header className="relative z-20 h-[62px] px-7 bg-white/90 backdrop-blur border-b-2 border-slate-200 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                {phases.map((phase, idx) => (
                  <div key={phase.id} className="flex items-center gap-3">
                    <div
                      className={`px-4 py-1.5 rounded-full font-display font-bold text-lg flex items-center gap-2 border-2 transition-all whitespace-nowrap shrink-0 ${
                        phase.active
                          ? phase.colorClass
                          : 'bg-slate-100 text-slate-500 border-slate-200'
                      }`}
                    >
                      <span
                        className={`w-7 h-7 rounded-full flex items-center justify-center text-base font-extrabold tabular-nums ${
                          phase.active ? phase.numColorClass : 'bg-slate-300 text-slate-700'
                        }`}
                      >
                        {phase.id}
                      </span>
                      <span>{phase.label}</span>
                    </div>
                    {idx < phases.length - 1 && (
                      <span className="text-slate-400 font-bold text-xl" aria-hidden="true">
                        →
                      </span>
                    )}
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <span className="text-slate-700 font-bold text-lg tabular-nums mr-1">
                  Slide {currentSlide} / 11
                </span>
                <button
                  type="button"
                  onClick={handleToggleSound}
                  title="Suara Efek"
                  aria-label={soundEnabled ? 'Matikan suara efek' : 'Aktifkan suara efek'}
                  className="h-10 px-3 rounded-xl bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-900 font-bold text-lg flex items-center gap-1.5 cursor-pointer"
                >
                  {soundEnabled ? '🔊' : '🔇'}
                </button>
                <button
                  type="button"
                  onClick={toggleFullscreen}
                  title="Layar Penuh"
                  className="h-10 px-3.5 rounded-xl bg-blue-100 hover:bg-blue-200 border border-blue-300 text-blue-900 font-bold text-lg flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>⛶</span>
                  <span className="text-base">Layar Penuh</span>
                </button>
              </div>
            </header>
          )}

          {/* Area Konten Slide Utama */}
          <main className="relative z-10 flex-1 overflow-hidden flex flex-col">
            {currentSlide === 0 && (
              <Slide0Intro
                soundEnabled={soundEnabled}
                onStart={() => goToSlide(1)}
                onSpeakSadam={() => handleSpeakSadam(SADAM_MESSAGES[0], SADAM_VOICE_FILES[0])}
                onToggleSound={handleToggleSound}
                onToggleFullscreen={toggleFullscreen}
              />
            )}
            {currentSlide === 1 && <Slide1Concept />}
            {currentSlide === 2 && (
              <Slide2TeaserSimulator
                isActive={currentSlide === 2}
                soundEnabled={soundEnabled}
                onSadamMessage={handleSadamUpdate}
              />
            )}
            {currentSlide === 3 && (
              <Slide3Decomposition soundEnabled={soundEnabled} onSadamMessage={handleSadamUpdate} />
            )}
            {currentSlide === 4 && (
              <Slide4Pattern soundEnabled={soundEnabled} onSadamMessage={handleSadamUpdate} />
            )}
            {currentSlide === 5 && (
              <Slide5Abstraction soundEnabled={soundEnabled} onSadamMessage={handleSadamUpdate} />
            )}
            {currentSlide === 6 && (
              <Slide6Algorithm soundEnabled={soundEnabled} onSadamMessage={handleSadamUpdate} />
            )}
            {currentSlide === 7 && (
              <Slide7Coordinates
                soundEnabled={soundEnabled}
                onOpenVideoModal={() => {
                  stopVoiceOver();
                  setVideoModalOpen(true);
                }}
              />
            )}
            {currentSlide === 8 && <Slide8LoopAndSetup soundEnabled={soundEnabled} />}
            {currentSlide === 9 && <Slide9Blocks />}
            {currentSlide === 10 && (
              <Slide10Simulator
                isActive={currentSlide === 10}
                soundEnabled={soundEnabled}
                onSadamMessage={handleSadamUpdate}
              />
            )}
            {currentSlide === 11 && <Slide11Reflection soundEnabled={soundEnabled} />}
          </main>

          {/* Sudut Maskot Mini Sadam & Speech Bubble (Slide 1 - 10) */}
          {currentSlide > 0 && (
            <div className="relative z-20 h-[116px] px-8 pb-2 flex items-end gap-4 shrink-0">
              <button
                type="button"
                onClick={() => handleSpeakSadam()}
                className="w-[102px] h-[108px] shrink-0 cursor-pointer transition-transform hover:scale-110 active:scale-95 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-400 rounded-2xl"
                title="Klik Sadam untuk mendengar petunjuk!"
              >
                <SadamMascot cheering={sadamCheering} />
              </button>

              <button
                type="button"
                onClick={() => handleSpeakSadam()}
                className="mb-2 flex-1 max-w-[980px] bg-white hover:bg-blue-50 border-3 border-blue-500 rounded-2xl px-6 py-3 shadow-lg relative text-left flex items-center justify-between gap-4 transition-colors cursor-pointer"
              >
                <div className="absolute -left-3.5 bottom-5 w-0 h-0 border-t-[10px] border-t-transparent border-b-[10px] border-b-transparent border-r-[14px] border-r-blue-500" />
                <div className="absolute -left-[10px] bottom-5 w-0 h-0 border-t-[10px] border-t-transparent border-b-[10px] border-b-transparent border-r-[14px] border-r-white" />

                <p className="text-[21px] font-bold text-slate-800 leading-snug">{sadamBubble}</p>
                <span className="shrink-0 px-3.5 py-1.5 rounded-xl bg-blue-100 text-blue-800 font-bold text-lg flex items-center gap-1.5 whitespace-nowrap">
                  <span>🗣️</span>
                  <span>Dengar</span>
                </span>
              </button>
            </div>
          )}

          {/* Footer Navigasi (Slide 1 - 10) */}
          {currentSlide > 0 && (
            <footer className="relative z-20 h-[76px] px-8 bg-white/95 border-t-2 border-slate-200 flex items-center justify-between shrink-0">
              <button
                type="button"
                onClick={() => goToSlide(currentSlide - 1)}
                className="pid-btn bg-slate-200 hover:bg-slate-300 text-slate-800 px-7 rounded-2xl border-b-4 border-slate-400 flex items-center gap-2 font-display text-xl whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span aria-hidden="true">←</span>
                <span>Sebelumnya</span>
              </button>

              <div className="flex items-center gap-2.5" role="navigation" aria-label="Navigasi slide cepat">
                {Array.from({ length: 11 }, (_, i) => i + 1).map((slideNum) => {
                  const isActive = slideNum === currentSlide;
                  return (
                    <button
                      key={slideNum}
                      type="button"
                      onClick={() => goToSlide(slideNum)}
                      title={`Slide ${slideNum}`}
                      aria-label={`Buka Slide ${slideNum}`}
                      className={`h-4 rounded-full transition-all cursor-pointer ${
                        isActive ? 'w-10 bg-blue-600 shadow' : 'w-4 bg-slate-300 hover:bg-blue-400'
                      }`}
                    />
                  );
                })}
              </div>

              {currentSlide === 11 ? (
                <button
                  type="button"
                  onClick={() => goToSlide(0)}
                  className="pid-btn bg-blue-600 hover:bg-blue-700 text-white px-7 rounded-2xl border-b-4 border-blue-900 flex items-center gap-2 font-display text-xl whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>🏠 Awal</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => goToSlide(currentSlide + 1)}
                  className="pid-btn bg-blue-600 hover:bg-blue-700 text-white px-7 rounded-2xl border-b-4 border-blue-900 flex items-center gap-2 font-display text-xl whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Selanjutnya</span>
                  <span aria-hidden="true">→</span>
                </button>
              )}
            </footer>
          )}
        </div>
      </div>

      {/* Modal Video Tutorial Google Drive (Slide 6) */}
      {videoModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/85 backdrop-blur-sm flex items-center justify-center p-4 md:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="video-modal-title"
        >
          <div className="bg-white rounded-3xl max-w-4xl w-full p-6 shadow-2xl border-4 border-rose-500 relative animate-pop-in flex flex-col gap-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="text-3xl">🎬</span>
                <h3 id="video-modal-title" className="font-display text-2xl md:text-3xl font-extrabold text-slate-900">
                  Video Tutorial PictoBlox
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  void playClick(soundEnabled);
                  setVideoModalOpen(false);
                }}
                aria-label="Tutup modal video"
                className="w-11 h-11 rounded-full bg-slate-200 hover:bg-slate-300 text-slate-800 font-extrabold text-xl flex items-center justify-center shrink-0 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="w-full aspect-video bg-slate-950 rounded-2xl overflow-hidden border-2 border-slate-300 shadow-inner">
              <iframe
                src={safeGdriveHref}
                title="Video Tutorial PictoBlox Tendang Bola"
                className="w-full h-full border-0"
                allow="autoplay; fullscreen"
                allowFullScreen
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex-1 min-w-[260px] flex gap-2">
                <input
                  id="gdrive-url-input"
                  type="url"
                  aria-label="Tautan Video Tutorial"
                  value={gdriveUrl}
                  onChange={(e) => setGdriveUrl(e.target.value)}
                  className="flex-1 px-3.5 py-2 rounded-xl border-2 border-slate-300 text-base font-semibold text-slate-800 bg-slate-50"
                />
                <a
                  href={safeGdriveHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => void playClick(soundEnabled)}
                  className="pid-btn min-h-[46px] bg-rose-600 hover:bg-rose-700 text-white px-5 rounded-xl shadow flex items-center justify-center text-base whitespace-nowrap shrink-0"
                >
                  Buka di Tab Baru ↗
                </a>
              </div>

              <button
                type="button"
                onClick={() => {
                  void playClick(soundEnabled);
                  setVideoModalOpen(false);
                }}
                className="pid-btn min-h-[46px] bg-slate-800 hover:bg-slate-900 text-white px-7 rounded-xl text-lg cursor-pointer shrink-0"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
