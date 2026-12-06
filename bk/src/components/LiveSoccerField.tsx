import { useEffect, useRef, useState } from 'react';
import { SoccerBallSvg } from './SoccerBallSvg';
import { playClick, playError, playGoalFanfare, playKickSound } from '../utils/sound';

interface LiveSoccerFieldProps {
  isActive: boolean;
  soundEnabled: boolean;
  resetMessage: string;
  onSadamMessage: (msg: string, cheer?: boolean) => void;
  onCoordsChange?: (x: number, y: number) => void;
}

function pictoToCanvas(px: number, py: number) {
  const cx = ((px + 240) / 480) * 560;
  const cy = ((180 - py) / 360) * 300;
  return { cx, cy };
}

export function LiveSoccerField({
  isActive,
  soundEnabled,
  resetMessage,
  onSadamMessage,
  onCoordsChange,
}: LiveSoccerFieldProps) {
  const [ballPos, setBallPos] = useState({ x: 0, y: -150 });
  const [banner, setBanner] = useState<{ text: string; goal: boolean } | null>(null);

  const stateRef = useRef({
    x: 0,
    y: -150,
    dir: -1,
    isKicking: false,
    lastTime: 0,
  });

  const soundRef = useRef(soundEnabled);
  soundRef.current = soundEnabled;

  useEffect(() => {
    if (!isActive) return;

    let rafId = 0;
    stateRef.current.lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.05, (now - stateRef.current.lastTime) / 1000);
      stateRef.current.lastTime = now;

      if (!stateRef.current.isKicking) {
        stateRef.current.x += 260 * dt * stateRef.current.dir;
        if (stateRef.current.x >= 200) {
          stateRef.current.x = 200;
          stateRef.current.dir = -1;
        } else if (stateRef.current.x <= -200) {
          stateRef.current.x = -200;
          stateRef.current.dir = 1;
        }
        setBallPos({ x: stateRef.current.x, y: stateRef.current.y });
        onCoordsChange?.(stateRef.current.x, stateRef.current.y);
      }
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [isActive, onCoordsChange]);

  const handleKick = () => {
    if (stateRef.current.isKicking || !isActive) return;
    stateRef.current.isKicking = true;
    void playKickSound(soundRef.current);

    const startY = -150;
    const targetY = 0;
    const kickX = stateRef.current.x;
    const startTime = performance.now();
    const duration = 700;

    const animateGlide = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      const nextY = startY + (targetY - startY) * t;
      stateRef.current.y = nextY;
      setBallPos({ x: kickX, y: nextY });
      onCoordsChange?.(kickX, nextY);

      if (t < 1) {
        requestAnimationFrame(animateGlide);
      } else {
        const isGoal = kickX > -85 && kickX < 85;
        if (isGoal) {
          setBanner({ text: '🎉 GOOOL! TEPAT SASARAN!', goal: true });
          void playGoalFanfare(soundRef.current);
          onSadamMessage(
            `GOOOL! Posisi X = ${Math.round(kickX)} masuk tepat ke gawang! Hebat sekali!`,
            true
          );
        } else {
          setBanner({ text: '😅 Meleset! Coba Lagi!', goal: false });
          void playError(soundRef.current);
          onSadamMessage(
            `Ups, posisi X = ${Math.round(kickX)} masih di luar gawang (-85 s.d +85). Klik bola lagi saat di tengah!`
          );
        }

        setTimeout(() => {
          setBanner(null);
          stateRef.current.y = -150;
          stateRef.current.isKicking = false;
          setBallPos({ x: stateRef.current.x, y: -150 });
          onCoordsChange?.(stateRef.current.x, -150);
        }, 850);
      }
    };

    requestAnimationFrame(animateGlide);
  };

  useEffect(() => {
    if (!isActive) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (document.activeElement?.tagName === 'INPUT') return;
      if (e.code === 'Space') {
        e.preventDefault();
        handleKick();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const handleReset = () => {
    void playClick(soundEnabled);
    setBanner(null);
    stateRef.current.x = 0;
    stateRef.current.y = -150;
    stateRef.current.dir = -1;
    stateRef.current.isKicking = false;
    setBallPos({ x: 0, y: -150 });
    onCoordsChange?.(0, -150);
    onSadamMessage(resetMessage);
  };

  const { cx, cy } = pictoToCanvas(ballPos.x, ballPos.y);

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-[560px] h-[300px] rounded-3xl overflow-hidden border-4 border-slate-800 shadow-2xl bg-gradient-to-b from-teal-500 via-teal-400 to-lime-600">
        <div className="absolute inset-x-0 bottom-0 h-[155px] bg-gradient-to-b from-lime-600 to-lime-700 border-t-4 border-white/90">
          <div className="mx-auto w-[300px] h-[95px] border-x-4 border-b-4 border-white/75" />
        </div>

        <div className="absolute top-[52px] left-1/2 -translate-x-1/2 w-[198px] h-[93px] border-t-8 border-x-8 border-white bg-slate-900/25 rounded-t-lg shadow-lg flex items-end justify-between px-1 pb-1 tabular-nums">
          <span className="text-xs font-extrabold bg-slate-900/75 text-white px-1.5 rounded">X:-85</span>
          <span className="text-sm font-extrabold bg-amber-400 text-slate-900 px-2 rounded">GAWANG (Y:0)</span>
          <span className="text-xs font-extrabold bg-slate-900/75 text-white px-1.5 rounded">X:+85</span>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="absolute top-3 right-3 bg-white/95 hover:bg-amber-100 border-2 border-slate-300 rounded-xl px-3.5 py-1.5 shadow font-bold text-base text-slate-800 flex items-center gap-1.5 cursor-pointer"
        >
          <span>🚩</span>
          <span>Reset Posisi</span>
        </button>

        {banner && (
          <div
            className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 px-8 py-3 rounded-2xl font-display font-extrabold text-3xl shadow-2xl border-4 border-white text-white whitespace-nowrap ${
              banner.goal ? 'bg-emerald-500 animate-bounce' : 'bg-rose-500'
            }`}
          >
            {banner.text}
          </div>
        )}

        <button
          type="button"
          onClick={handleKick}
          aria-label="Klik bola untuk menendang"
          className="absolute w-14 h-14 -ml-7 -mt-7 drop-shadow-xl z-10 cursor-pointer hover:scale-110 transition-transform"
          style={{ left: `${cx}px`, top: `${cy}px` }}
        >
          <SoccerBallSvg />
        </button>
      </div>

      <button
        type="button"
        onClick={handleKick}
        className="mt-3 w-[560px] pid-btn bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-500 hover:to-orange-600 text-slate-950 rounded-2xl shadow-xl border-b-4 border-orange-800 font-display text-2xl font-extrabold flex items-center justify-center gap-3 cursor-pointer"
      >
        <span>👆</span>
        <span>KLIK BOLA / TENDANG! (Atau Tekan Spasi)</span>
      </button>
    </div>
  );
}
