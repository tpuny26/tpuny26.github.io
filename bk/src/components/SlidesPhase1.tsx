import { useCallback, useState } from 'react';
import { SadamMascot } from './SadamMascot';
import { LiveSoccerField } from './LiveSoccerField';
import { SoccerBallSvg } from './SoccerBallSvg';
import { playClick, playError, playSuccess } from '../utils/sound';
import {
  DEKOMPOSISI_VOICE_FILES,
  FEEDBACK_VOICE_FILES,
  SADAM_MESSAGES,
  SADAM_VOICE_FILES,
} from '../data/slidesData';

interface Slide0Props {
  soundEnabled: boolean;
  onStart: () => void;
  onSpeakSadam: () => void;
  onToggleSound: () => void;
  onToggleFullscreen: () => void;
}

export function Slide0Intro({
  soundEnabled,
  onStart,
  onSpeakSadam,
  onToggleSound,
  onToggleFullscreen,
}: Slide0Props) {
  return (
    <section className="w-full h-full flex flex-row items-center justify-center px-14 py-8 gap-12 relative animate-pop-in">
      <div className="absolute top-6 right-8 flex items-center gap-3">
        <button
          type="button"
          onClick={onToggleSound}
          className="pid-btn min-h-[48px] px-4 rounded-xl bg-white/95 hover:bg-slate-50 border-2 border-slate-300 text-slate-800 text-lg shadow whitespace-nowrap shrink-0 cursor-pointer"
        >
          {soundEnabled ? '🔊 Efek Suara' : '🔇 Suara Mati'}
        </button>
        <button
          type="button"
          onClick={onToggleFullscreen}
          className="pid-btn min-h-[48px] px-5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white border-2 border-blue-400 text-lg shadow-lg whitespace-nowrap shrink-0 cursor-pointer"
        >
          ⛶ Mode Layar Penuh
        </button>
      </div>

      {/* Kolom Kiri: Maskot Sadam */}
      <div className="w-[400px] flex flex-col items-center justify-center shrink-0">
        <button
          type="button"
          onClick={onSpeakSadam}
          className="w-[360px] h-[370px] cursor-pointer transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-400 rounded-3xl"
          title="Klik Sadam untuk mendengar sapaan!"
        >
          <SadamMascot />
        </button>
        <div className="mt-2 px-6 py-1.5 rounded-full bg-blue-700 text-white font-display font-bold text-xl shadow-md">
          Maskot Sadam · SMPN 126 Jakarta
        </div>
      </div>

      {/* Kolom Kanan: Sapaan & Tombol Mulai */}
      <div className="flex-1 flex flex-col items-start justify-center max-w-[680px]">
        <p className="text-xl font-bold text-amber-900 mb-3">
          🎓 Informatika Interaktif · Papan Interaktif Digital (PID)
        </p>

        <div className="bg-white border-4 border-blue-500 rounded-3xl p-8 shadow-xl relative mb-8">
          <div className="absolute -left-6 top-16 w-0 h-0 border-t-[16px] border-t-transparent border-b-[16px] border-b-transparent border-r-[24px] border-r-blue-500" />
          <div className="absolute -left-[18px] top-16 w-0 h-0 border-t-[16px] border-t-transparent border-b-[16px] border-b-transparent border-r-[24px] border-r-white" />

          <h1 className="font-display text-4xl font-extrabold text-slate-900 leading-tight mb-4 [text-wrap:balance]">
            Halo teman-teman! Namaku <span className="text-blue-600">Sadam</span>.
          </h1>
          <p className="text-[24px] font-semibold text-slate-700 leading-relaxed">
            Hari ini kita akan belajar{' '}
            <span className="text-indigo-700 font-extrabold">Berpikir Komputasional</span> dan membuat game{' '}
            <span className="text-emerald-700 font-extrabold">Tendang Bola</span> di{' '}
            <span className="text-orange-600 font-extrabold">PictoBlox</span> bersama-sama!
          </p>
        </div>

        <div className="flex items-center gap-5">
          <button
            type="button"
            onClick={onStart}
            className="pid-btn bg-blue-600 hover:bg-blue-700 text-white px-10 py-4 rounded-2xl shadow-xl border-b-4 border-blue-900 flex items-center gap-3 text-2xl font-display whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>🚀 Mulai Belajar</span>
            <span aria-hidden="true">→</span>
          </button>
          <button
            type="button"
            onClick={onSpeakSadam}
            className="pid-btn bg-amber-400 hover:bg-amber-500 text-slate-900 px-6 py-4 rounded-2xl shadow-lg border-b-4 border-amber-600 text-xl font-bold whitespace-nowrap shrink-0 cursor-pointer"
          >
            🗣️ Dengar Sapaan
          </button>
        </div>
      </div>
    </section>
  );
}

export function Slide1Concept() {
  return (
    <section className="w-full h-full flex flex-col px-10 pt-5 pb-2 animate-pop-in">
      <h2 className="font-display text-[38px] font-extrabold text-slate-900 mb-5 flex items-center gap-3">
        <span className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center text-2xl shadow">
          💡
        </span>
        <span>Apa Itu Berpikir Komputasional?</span>
      </h2>

      <div className="grid grid-cols-2 gap-8 flex-1 max-h-[375px] items-stretch">
        <div className="bg-white rounded-3xl border-4 border-blue-400 p-7 shadow-lg flex flex-col justify-center">
          <div className="inline-block w-fit px-4 py-1.5 rounded-xl bg-blue-100 text-blue-800 font-display font-bold text-2xl mb-4">
            1. Cara Berpikir Logis
          </div>
          <p className="text-[25px] font-semibold text-slate-800 leading-snug">
            Metode memecahkan masalah secara{' '}
            <span className="text-blue-700 font-extrabold">terstruktur, logis, dan sistematis</span> agar mudah
            dijalankan oleh manusia maupun komputer.
          </p>
        </div>

        <div className="bg-amber-50 rounded-3xl border-4 border-amber-400 p-7 shadow-lg flex flex-col justify-center">
          <div className="inline-block w-fit px-4 py-1.5 rounded-xl bg-amber-200 text-amber-950 font-display font-bold text-2xl mb-4">
            2. Mengelola Data Sederhana
          </div>
          <p className="text-[25px] font-semibold text-slate-800 leading-snug mb-4">
            Kita berlatih mengelola{' '}
            <span className="text-amber-800 font-extrabold">himpunan data berstruktur sederhana</span> dengan volume kecil.
          </p>
          <div className="flex flex-wrap gap-3 text-xl font-bold text-slate-800">
            <span className="px-4 py-1.5 bg-white border-2 border-amber-300 rounded-xl">📍 Posisi (X, Y)</span>
            <span className="px-4 py-1.5 bg-white border-2 border-amber-300 rounded-xl">🔁 Jumlah Ulang (20x)</span>
            <span className="px-4 py-1.5 bg-white border-2 border-amber-300 rounded-xl">🥅 Area Gawang</span>
          </div>
        </div>
      </div>
    </section>
  );
}

interface TeaserSimulatorProps {
  isActive: boolean;
  soundEnabled: boolean;
  onSadamMessage: (msg: string, cheer?: boolean) => void;
}

export function Slide2TeaserSimulator({ isActive, soundEnabled, onSadamMessage }: TeaserSimulatorProps) {
  const [liveCoords, setLiveCoords] = useState({ x: 0, y: -150 });

  const handleCoordsChange = useCallback((x: number, y: number) => {
    setLiveCoords({ x, y });
  }, []);

  return (
    <section className="w-full h-full flex flex-col px-10 pt-4 pb-2 animate-pop-in">
      <h2 className="font-display text-[36px] font-extrabold text-slate-900 mb-3 flex items-center gap-3">
        <span className="w-11 h-11 rounded-2xl bg-emerald-600 text-white flex items-center justify-center text-2xl shadow">
          ⚽
        </span>
        <span>Ayo Bermain Dulu! (Simulasi Pemantik)</span>
      </h2>

      <div className="grid grid-cols-12 gap-7 flex-1 max-h-[395px] items-center">
        <div className="col-span-7 flex flex-col items-center">
          <LiveSoccerField
            isActive={isActive}
            soundEnabled={soundEnabled}
            resetMessage={SADAM_MESSAGES[2]}
            onSadamMessage={onSadamMessage}
            onCoordsChange={handleCoordsChange}
          />
        </div>

        <div className="col-span-5 flex flex-col gap-4 justify-center">
          <div className="bg-white rounded-3xl border-4 border-slate-300 p-4 shadow-md flex items-center justify-between">
            <span className="text-xl font-bold text-slate-700">Koordinat Bola:</span>
            <div className="flex gap-2 tabular-nums">
              <span className="font-display text-2xl font-extrabold px-3.5 py-1 rounded-xl bg-blue-100 text-blue-800 min-w-[85px] text-center">
                X: {Math.round(liveCoords.x)}
              </span>
              <span className="font-display text-2xl font-extrabold px-3.5 py-1 rounded-xl bg-amber-100 text-amber-900 min-w-[92px] text-center">
                Y: {Math.round(liveCoords.y)}
              </span>
            </div>
          </div>

          <div className="bg-gradient-to-br from-sky-50 to-blue-50 border-4 border-blue-400 rounded-3xl p-6 shadow-lg">
            <div className="inline-block px-3.5 py-1 rounded-xl bg-blue-600 text-white font-display font-extrabold text-xl mb-3">
              🤔 Amati Permainan Ini!
            </div>
            <ul className="space-y-2.5 text-[20px] font-bold text-slate-800 leading-snug">
              <li className="flex items-start gap-2.5">
                <span className="text-blue-600">1.</span>
                <span>Bagaimana bola bisa bergerak terus ke kiri dan kanan?</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="text-blue-600">2.</span>
                <span>Mengapa saat bolanya diklik, bola langsung meluncur ke gawang?</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="text-emerald-700">💡</span>
                <span className="text-emerald-800">
                  Yuk, kita bedah cara kerjanya dengan 4 Pilar Berpikir Komputasional!
                </span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

interface InteractiveSlideProps {
  soundEnabled: boolean;
  onSadamMessage: (
    msg: string,
    cheer?: boolean,
    voiceUrl?: string,
    autoSpeak?: boolean,
    delayMs?: number
  ) => void;
}

const DEKOMPOSISI_PARTS = [
  {
    id: 1,
    icon: '📍',
    title: '1. Posisi Awal',
    sub: 'Atur ke (0, -150)',
    border: 'border-blue-500 hover:bg-blue-50',
    titleColor: 'text-blue-800',
    info: 'Saat bendera hijau diklik, bola diletakkan di titik awal (X: 0, Y: -150).',
  },
  {
    id: 2,
    icon: '↔️',
    title: '2. Gerak Bola',
    sub: 'Geser kiri-kanan',
    border: 'border-emerald-500 hover:bg-emerald-50',
    titleColor: 'text-emerald-800',
    info: 'Bola digeser bolak-balik menggunakan blok forever dan repeat 20.',
  },
  {
    id: 3,
    icon: '👆',
    title: '3. Klik & Tendang',
    sub: 'Meluncur ke (0, 0)',
    border: 'border-amber-500 hover:bg-amber-50',
    titleColor: 'text-amber-800',
    info: 'Saat bola diklik (when this sprite clicked), bola meluncur menuju gawang.',
  },
  {
    id: 4,
    icon: '🥅',
    title: '4. Cek Gawang',
    sub: 'Tepat sasaran gol',
    border: 'border-rose-500 hover:bg-rose-50',
    titleColor: 'text-rose-800',
    info: 'Kita periksa apakah luncuran bola berhasil masuk tepat ke dalam jaring gawang.',
  },
];

export function Slide3Decomposition({ soundEnabled, onSadamMessage }: InteractiveSlideProps) {
  const [split, setSplit] = useState(false);
  const [activeId, setActiveId] = useState<number | null>(null);

  const handleSplit = () => {
    void playSuccess(soundEnabled);
    setSplit(true);
    onSadamMessage(
      'Keren! 1 game besar sekarang terpecah menjadi 4 bagian kecil. Ketuk tiap kartu untuk detailnya!',
      true
    );
  };

  const handleSelectPart = (id: number, info: string) => {
    void playClick(soundEnabled);
    setActiveId(id);
    onSadamMessage(info, true, DEKOMPOSISI_VOICE_FILES[id], true, 80);
  };

  const handleReset = () => {
    void playClick(soundEnabled);
    setSplit(false);
    setActiveId(null);
    onSadamMessage(SADAM_MESSAGES[3], false, SADAM_VOICE_FILES[3]);
  };

  return (
    <section className="w-full h-full flex flex-col px-10 pt-5 pb-2 animate-pop-in">
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-display text-[36px] font-extrabold text-slate-900 flex items-center gap-3">
          <span className="px-4 py-1 rounded-2xl bg-purple-600 text-white text-2xl shadow">Pilar 1</span>
          <span>Dekomposisi (Memecah Masalah)</span>
        </h2>
        <button
          type="button"
          onClick={handleReset}
          className="pid-btn min-h-[48px] px-5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 text-lg whitespace-nowrap shrink-0 cursor-pointer"
        >
          🔄 Ulangi Simulasi
        </button>
      </div>

      <p className="text-[22px] font-semibold text-slate-700 bg-purple-50 border-2 border-purple-200 rounded-2xl px-6 py-3 mb-5">
        <strong className="text-purple-800">Pengertian:</strong> Memecah masalah besar menjadi bagian-bagian kecil agar mudah diselesaikan.
        <span className="text-slate-600 ml-2">
          · <em>Contoh: Menyiapkan sarapan = masak nasi + goreng telur + buat teh.</em>
        </span>
      </p>

      <div className="flex-1 max-h-[300px] flex items-center justify-center">
        {!split ? (
          <button
            type="button"
            onClick={handleSplit}
            className="w-full max-w-[780px] h-[220px] rounded-3xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white shadow-2xl border-b-8 border-indigo-900 flex flex-col items-center justify-center gap-3 transition-transform active:scale-95 cursor-pointer"
          >
            <span className="text-4xl font-display font-extrabold tracking-wide">
              ⚽ MASALAH: GAME MENENDANG BOLA
            </span>
            <span className="px-6 py-2 rounded-full bg-amber-300 text-slate-900 font-extrabold text-2xl">
              👆 Ketuk Kotak Ini untuk Memecah Masalah!
            </span>
          </button>
        ) : (
          <div className="w-full grid grid-cols-4 gap-5 animate-pop-in">
            {DEKOMPOSISI_PARTS.map((part) => (
              <button
                key={part.id}
                type="button"
                onClick={() => handleSelectPart(part.id, part.info)}
                className={`bg-white border-4 ${part.border} rounded-3xl p-5 shadow-lg flex flex-col items-center justify-center text-center min-h-[205px] transition-all active:scale-95 cursor-pointer ${
                  activeId === part.id ? 'ring-4 ring-amber-400' : ''
                }`}
              >
                <span className="text-5xl mb-3">{part.icon}</span>
                <span className={`font-display text-2xl font-extrabold ${part.titleColor}`}>{part.title}</span>
                <span className="text-lg font-semibold text-slate-600 mt-1">{part.sub}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

const POLA_STEPS = [
  { step: 'Langkah 1', xVal: -50, label: 'X = -50', pct: 10 },
  { step: 'Langkah 2', xVal: -40, label: 'X = -40', pct: 30 },
  { step: 'Langkah 3', xVal: -30, label: 'X = -30', pct: 50 },
  { step: 'Langkah 4', xVal: -20, label: 'X = -20', pct: 70 },
  { step: 'Langkah 5', xVal: -10, label: 'X = -10', pct: 90 },
];

const POLA_OPTIONS = [
  { label: 'X = -15', correct: false },
  { label: 'X = -10', correct: true },
  { label: 'X = 0', correct: false },
  { label: 'X = +10', correct: false },
];

export function Slide4Pattern({ soundEnabled, onSadamMessage }: InteractiveSlideProps) {
  const [solved, setSolved] = useState(false);
  const [wrongOption, setWrongOption] = useState<string | null>(null);
  const [feedback, setFeedback] = useState('');

  const handleAnswer = (label: string, isCorrect: boolean) => {
    if (isCorrect) {
      void playSuccess(soundEnabled);
      setSolved(true);
      setWrongOption(null);
      setFeedback('🎉 Benar! Polanya selalu bergeser ke kanan +10 setiap langkah (-20 + 10 = -10)!');
      onSadamMessage(
        'Tepat sekali! Bolanya bergerak teratur dengan pola +10 sampai ke X = -10!',
        true,
        FEEDBACK_VOICE_FILES.patternSolved,
        true,
        420
      );
    } else {
      void playError(soundEnabled);
      setWrongOption(label);
      setFeedback('Ups! Perhatikan lompatan +10 dari -50 → -40 → -30 → -20. Langkah berikutnya berapa?');
      setTimeout(() => setWrongOption((prev) => (prev === label ? null : prev)), 500);
    }
  };

  const handleReset = () => {
    void playClick(soundEnabled);
    setSolved(false);
    setWrongOption(null);
    setFeedback('');
    onSadamMessage(SADAM_MESSAGES[4], false, SADAM_VOICE_FILES[4]);
  };

  return (
    <section className="w-full h-full flex flex-col px-10 pt-4 pb-2 animate-pop-in">
      <div className="flex items-center justify-between mb-2">
        <h2 className="font-display text-[34px] font-extrabold text-slate-900 flex items-center gap-3">
          <span className="px-4 py-1 rounded-2xl bg-teal-600 text-white text-2xl shadow">Pilar 2</span>
          <span>Pengenalan Pola</span>
        </h2>
        <button
          type="button"
          onClick={handleReset}
          className="pid-btn min-h-[46px] px-5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 text-lg whitespace-nowrap shrink-0 cursor-pointer"
        >
          🔄 Ulangi
        </button>
      </div>

      <p className="text-[20px] font-semibold text-slate-700 bg-teal-50 border-2 border-teal-200 rounded-2xl px-6 py-2.5 mb-3">
        <strong className="text-teal-800">Pengertian:</strong> Menemukan kesamaan atau urutan yang berulang pada data.
        <span className="text-slate-600 ml-2">
          · <em>Contoh: Bola bergeser ke kanan setiap kali ditambah jarak yang sama (+10).</em>
        </span>
      </p>

      {/* Ilustrasi Visual Lintasan Bola di Lapangan */}
      <div className="relative bg-gradient-to-b from-emerald-500 to-emerald-700 rounded-3xl border-4 border-emerald-900/40 px-8 py-4 mb-3 shadow-lg overflow-hidden">
        {/* Garis rumput horizontal */}
        <div className="relative h-[132px] w-full">
          {/* Garis lintasan putih */}
          <div className="absolute left-[10%] right-[10%] top-[74px] h-1.5 bg-white/80 rounded-full" />

          {/* Panah Lompatan +10 di antara titik */}
          <svg
            viewBox="0 0 1000 130"
            className="absolute inset-0 w-full h-full pointer-events-none"
            preserveAspectRatio="none"
          >
            {[
              { x1: 115, x2: 285 },
              { x1: 315, x2: 485 },
              { x1: 515, x2: 685 },
              { x1: 715, x2: 885 },
            ].map((arc, i) => {
              const mid = (arc.x1 + arc.x2) / 2;
              return (
                <g key={i}>
                  <path
                    d={`M ${arc.x1} 58 Q ${mid} 8 ${arc.x2} 58`}
                    fill="none"
                    stroke="#fde047"
                    strokeWidth="4"
                    strokeDasharray="8 5"
                  />
                  <polygon points={`${arc.x2},62 ${arc.x2 - 12},48 ${arc.x2 + 4},46`} fill="#fde047" />
                </g>
              );
            })}
          </svg>

          {/* Label +10 di puncak lengkungan */}
          {[20, 40, 60, 80].map((pct) => (
            <div
              key={pct}
              style={{ left: `${pct}%` }}
              className="absolute top-[2px] -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-amber-300 text-slate-950 font-display font-extrabold text-base shadow tabular-nums"
            >
              +10
            </div>
          ))}

          {/* 5 Titik Posisi Bola */}
          {POLA_STEPS.map((item, idx) => {
            const isTarget = idx === 4;
            const showBall = !isTarget || solved;
            return (
              <div
                key={item.step}
                style={{ left: `${item.pct}%` }}
                className="absolute top-[46px] -translate-x-1/2 flex flex-col items-center tabular-nums"
              >
                {showBall ? (
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center shadow-lg ${
                      idx === 3 && !solved
                        ? 'ring-4 ring-amber-300 scale-110'
                        : isTarget && solved
                        ? 'ring-4 ring-white scale-115 animate-pop-in'
                        : 'opacity-90'
                    }`}
                  >
                    <SoccerBallSvg />
                  </div>
                ) : (
                  <div className="w-12 h-12 rounded-full bg-amber-200 border-4 border-dashed border-amber-500 flex items-center justify-center font-display font-extrabold text-2xl text-amber-900 shadow-lg">
                    ?
                  </div>
                )}

                <div
                  className={`mt-1.5 px-3 py-0.5 rounded-xl font-display text-xl font-extrabold shadow ${
                    isTarget && !solved
                      ? 'bg-amber-300 text-slate-950'
                      : isTarget && solved
                      ? 'bg-white text-emerald-800 ring-2 ring-emerald-300'
                      : 'bg-white/95 text-slate-900'
                  }`}
                >
                  {isTarget && !solved ? 'X = ???' : item.label}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col items-center gap-2">
        <div className="flex items-center justify-center gap-5">
          {POLA_OPTIONS.map((opt) => {
            const isSuccessBtn = solved && opt.correct;
            const isShaking = wrongOption === opt.label;
            return (
              <button
                key={opt.label}
                type="button"
                onClick={() => handleAnswer(opt.label, opt.correct)}
                className={`pid-btn px-8 py-2.5 rounded-2xl shadow-md min-w-[155px] text-2xl tabular-nums border-4 cursor-pointer ${
                  isSuccessBtn
                    ? 'bg-emerald-500 text-white border-emerald-700 shadow-lg'
                    : isShaking
                    ? 'animate-shake bg-rose-100 border-rose-400 text-rose-900'
                    : 'bg-white hover:bg-blue-50 border-slate-300 text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
        <p
          className={`text-xl font-extrabold h-7 ${
            solved ? 'text-emerald-700' : feedback ? 'text-rose-600' : 'text-slate-700'
          }`}
        >
          {feedback}
        </p>
      </div>
    </section>
  );
}

const ABSTRAKSI_CARDS = [
  { id: 'pos', icon: '📍', label: 'Posisi Bola (X, Y)', important: true },
  { id: 'shirt', icon: '👕', label: 'Warna Baju Penonton', important: false },
  { id: 'goal', icon: '🥅', label: 'Posisi Gawang (0, 0)', important: true },
  { id: 'cloud', icon: '☁️', label: 'Bentuk Awan', important: false },
  { id: 'step', icon: '🔁', label: 'Langkah Gerak (X)', important: true },
];

export function Slide5Abstraction({ soundEnabled, onSadamMessage }: InteractiveSlideProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [shakingId, setShakingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState('');

  const handleSelect = (id: string, important: boolean) => {
    if (selectedIds.includes(id)) return;

    if (important) {
      const next = [...selectedIds, id];
      setSelectedIds(next);
      if (next.length === 3) {
        void playSuccess(soundEnabled);
        setFeedback('🏆 Sempurna! Posisi Bola, Posisi Gawang, dan Langkah Gerak yang dibutuhkan komputer!');
        onSadamMessage(
          'Hebat! Kamu sudah menerapkan Abstraksi dengan memilih data inti saja!',
          true,
          FEEDBACK_VOICE_FILES.abstractionSolved,
          true,
          420
        );
      } else {
        void playClick(soundEnabled);
        setFeedback('✅ Betul! Data itu penting. Pilih sisanya!');
      }
    } else {
      void playError(soundEnabled);
      setShakingId(id);
      setFeedback('❌ Detail itu tidak memengaruhi arah gerak bola. Abaikan saja!');
      setTimeout(() => setShakingId((prev) => (prev === id ? null : prev)), 600);
    }
  };

  const handleReset = () => {
    void playClick(soundEnabled);
    setSelectedIds([]);
    setShakingId(null);
    setFeedback('');
    onSadamMessage(SADAM_MESSAGES[5], false, SADAM_VOICE_FILES[5]);
  };

  return (
    <section className="w-full h-full flex flex-col px-10 pt-5 pb-2 animate-pop-in">
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-display text-[36px] font-extrabold text-slate-900 flex items-center gap-3">
          <span className="px-4 py-1 rounded-2xl bg-orange-500 text-white text-2xl shadow">Pilar 3</span>
          <span>Abstraksi (Fokus Data Penting)</span>
        </h2>
        <button
          type="button"
          onClick={handleReset}
          className="pid-btn min-h-[48px] px-5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 text-lg whitespace-nowrap shrink-0 cursor-pointer"
        >
          🔄 Ulangi
        </button>
      </div>

      <p className="text-[22px] font-semibold text-slate-700 bg-orange-50 border-2 border-orange-200 rounded-2xl px-6 py-3 mb-4">
        <strong className="text-orange-800">Pengertian:</strong> Mengambil data yang penting saja dan mengabaikan detail yang tidak perlu.
        <span className="text-slate-600 ml-2">
          · <em>Contoh: Membaca peta rute bus tanpa menghafal warna cat rumah.</em>
        </span>
      </p>

      <div className="text-center mb-4">
        <span className="text-2xl font-extrabold text-slate-900 tabular-nums">
          Ketuk <span className="text-emerald-700 underline">3 DATA PENTING</span> untuk Mengarahkan Bola ke Gawang! (
          <span className="text-blue-700">{selectedIds.length} / 3 terpilih</span>)
        </span>
      </div>

      <div className="grid grid-cols-5 gap-4 mb-3">
        {ABSTRAKSI_CARDS.map((card) => {
          const isPicked = selectedIds.includes(card.id);
          const isWrong = shakingId === card.id;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => handleSelect(card.id, card.important)}
              className={`border-4 rounded-3xl p-4 flex flex-col items-center justify-center text-center min-h-[175px] transition-all cursor-pointer ${
                isPicked
                  ? 'bg-emerald-100 border-emerald-500 shadow-lg scale-95'
                  : isWrong
                  ? 'animate-shake bg-rose-100 border-rose-500 shadow-md'
                  : 'bg-white hover:bg-blue-50 border-slate-300 shadow-md active:scale-95'
              }`}
            >
              <span className="text-5xl mb-3">{card.icon}</span>
              <span className="font-display text-2xl font-extrabold text-slate-900 leading-tight">{card.label}</span>
            </button>
          );
        })}
      </div>

      <p
        className={`text-center text-2xl font-extrabold h-8 ${
          selectedIds.length === 3
            ? 'text-emerald-700'
            : feedback.startsWith('❌')
            ? 'text-rose-600'
            : 'text-blue-700'
        }`}
      >
        {feedback}
      </p>
    </section>
  );
}

const ALGO_CARDS = [
  { order: 3, icon: '👆', text: 'Meluncur ke gawang' },
  { order: 1, icon: '🚩', text: 'Atur posisi awal bola' },
  { order: 4, icon: '🥅', text: 'Bola masuk tepat ke dalam gawang!' },
  { order: 2, icon: '🔁', text: 'Bola gerak kiri-kanan terus menerus' },
];

const SLOT_LABELS = ['Pertama', 'Kedua', 'Ketiga', 'Keempat'];

export function Slide6Algorithm({ soundEnabled, onSadamMessage }: InteractiveSlideProps) {
  const [completedOrders, setCompletedOrders] = useState<number[]>([]);
  const [shakingOrder, setShakingOrder] = useState<number | null>(null);
  const [feedback, setFeedback] = useState('');

  const nextStep = completedOrders.length + 1;

  const handlePick = (order: number) => {
    if (completedOrders.includes(order)) return;

    if (order === nextStep) {
      const updated = [...completedOrders, order];
      setCompletedOrders(updated);
      if (updated.length === 4) {
        void playSuccess(soundEnabled);
        setFeedback('🎉 Luar biasa! Urutan Algoritma game Tendang Bola sudah lengkap!');
        onSadamMessage(
          'Mantap! Urutan algoritma kamu sudah benar 100%!',
          true,
          FEEDBACK_VOICE_FILES.algorithmSolved,
          true,
          420
        );
      } else {
        void playClick(soundEnabled);
        setFeedback(`Bagus! Sekarang ketuk Langkah ke-${updated.length + 1}...`);
      }
    } else {
      void playError(soundEnabled);
      setShakingOrder(order);
      setFeedback(`Belum tepat! Pikirkan apa yang harus dilakukan pada Langkah ${nextStep}.`);
      setTimeout(() => setShakingOrder((prev) => (prev === order ? null : prev)), 500);
    }
  };

  const handleReset = () => {
    void playClick(soundEnabled);
    setCompletedOrders([]);
    setShakingOrder(null);
    setFeedback('');
    onSadamMessage(SADAM_MESSAGES[6], false, SADAM_VOICE_FILES[6]);
  };

  return (
    <section className="w-full h-full flex flex-col px-10 pt-5 pb-2 animate-pop-in">
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-display text-[36px] font-extrabold text-slate-900 flex items-center gap-3">
          <span className="px-4 py-1 rounded-2xl bg-blue-600 text-white text-2xl shadow">Pilar 4</span>
          <span>Algoritma (Urutan Logis)</span>
        </h2>
        <button
          type="button"
          onClick={handleReset}
          className="pid-btn min-h-[48px] px-5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 text-lg whitespace-nowrap shrink-0 cursor-pointer"
        >
          🔄 Acak &amp; Ulangi
        </button>
      </div>

      <p className="text-[22px] font-semibold text-slate-700 bg-blue-50 border-2 border-blue-200 rounded-2xl px-6 py-2.5 mb-4">
        <strong className="text-blue-800">Pengertian:</strong> Langkah-langkah berurutan dan logis untuk menyelesaikan masalah.
        <span className="text-slate-600 ml-2">
          · <em>Contoh: Resep memasak mi instan secara berurutan.</em>
        </span>
      </p>

      <div className="grid grid-cols-2 gap-8 flex-1 max-h-[290px]">
        <div className="flex flex-col gap-2.5">
          <div className="font-display text-2xl font-bold text-slate-800 mb-1">
            👆 Ketuk Kartu Sesuai Urutan (1 → 4):
          </div>
          {ALGO_CARDS.map((card) => {
            const done = completedOrders.includes(card.order);
            const wrong = shakingOrder === card.order;
            return (
              <button
                key={card.order}
                type="button"
                disabled={done}
                onClick={() => handlePick(card.order)}
                className={`pid-btn min-h-[54px] border-2 rounded-2xl px-5 py-2 text-left text-[21px] font-bold flex items-center gap-3 transition-all ${
                  done
                    ? 'bg-emerald-100 border-emerald-500 text-emerald-900 opacity-60 cursor-default'
                    : wrong
                    ? 'animate-shake bg-rose-100 border-rose-500 text-rose-900 cursor-pointer'
                    : 'bg-white hover:bg-amber-50 border-slate-300 text-slate-900 shadow cursor-pointer'
                }`}
              >
                <span className="text-2xl">{card.icon}</span>
                <span>{card.text}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-2.5">
          <div className="font-display text-2xl font-bold text-emerald-800 mb-1">✅ Urutan Algoritma yang Benar:</div>
          {[1, 2, 3, 4].map((slotNum) => {
            const filled = completedOrders.includes(slotNum);
            const matchedCard = ALGO_CARDS.find((c) => c.order === slotNum);
            return (
              <div
                key={slotNum}
                className={`min-h-[54px] rounded-2xl px-5 py-2 flex items-center gap-3 text-[21px] font-bold border-2 ${
                  filled
                    ? 'bg-emerald-500 border-emerald-700 text-white shadow-md animate-pop-in'
                    : 'bg-slate-100 border-dashed border-slate-400 text-slate-400'
                }`}
              >
                <span
                  className={`w-9 h-9 rounded-full flex items-center justify-center font-extrabold shrink-0 tabular-nums ${
                    filled ? 'bg-white text-emerald-700' : 'bg-slate-300 text-slate-700'
                  }`}
                >
                  {slotNum}
                </span>
                <span>
                  {filled && matchedCard
                    ? `${matchedCard.icon} ${matchedCard.text}`
                    : `Langkah ${SLOT_LABELS[slotNum - 1]}...`}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <p
        className={`text-center text-2xl font-extrabold mt-2 h-8 ${
          completedOrders.length === 4
            ? 'text-emerald-700'
            : feedback.startsWith('Belum')
            ? 'text-rose-600'
            : 'text-blue-700'
        }`}
      >
        {feedback}
      </p>
    </section>
  );
}
