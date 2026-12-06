import { useCallback, useEffect, useRef, useState, type MouseEvent } from 'react';
import QRCode from 'qrcode';
import { LiveSoccerField } from './LiveSoccerField';
import { SoccerBallSvg } from './SoccerBallSvg';
import { PADLET_URL, SADAM_MESSAGES } from '../data/slidesData';
import { playClick, playSuccess } from '../utils/sound';

interface Slide7Props {
  soundEnabled: boolean;
  onOpenVideoModal: () => void;
}

export function Slide7Coordinates({ soundEnabled, onOpenVideoModal }: Slide7Props) {
  const [ballPx, setBallPx] = useState({ left: 210, top: 150 });
  const [coords, setCoords] = useState({ x: 0, y: 0 });
  const stageRef = useRef<HTMLDivElement>(null);

  const handleStageClick = (e: MouseEvent<HTMLDivElement>) => {
    const el = stageRef.current;
    if (!el) return;
    void playClick(soundEnabled);

    const rect = el.getBoundingClientRect();
    const stageW = 420;
    const stageH = 300;
    const relX = ((e.clientX - rect.left) / rect.width) * stageW;
    const relY = ((e.clientY - rect.top) / rect.height) * stageH;

    const clampedPxX = Math.max(20, Math.min(stageW - 20, relX));
    const clampedPxY = Math.max(20, Math.min(stageH - 20, relY));
    setBallPx({ left: clampedPxX, top: clampedPxY });

    const pictoX = Math.round((relX / stageW) * 480 - 240);
    const pictoY = Math.round(180 - (relY / stageH) * 360);
    setCoords({ x: pictoX, y: pictoY });
  };

  return (
    <section className="w-full h-full flex flex-col px-10 pt-4 pb-2 animate-pop-in">
      <h2 className="font-display text-[36px] font-extrabold text-slate-900 mb-3 flex items-center gap-3">
        <span className="w-11 h-11 rounded-2xl bg-indigo-600 text-white flex items-center justify-center text-2xl shadow">
          🧭
        </span>
        <span>Panggung Koordinat (X, Y) di PictoBlox</span>
      </h2>

      <div className="grid grid-cols-12 gap-7 flex-1 max-h-[385px] items-center">
        <div className="col-span-7 flex flex-col items-center justify-center">
          <div className="relative px-4 py-3 bg-slate-800 rounded-3xl shadow-2xl border-4 border-slate-700">
            <div className="text-center text-amber-300 font-extrabold text-base mb-1 tabular-nums">
              Y = +180 (Atas)
            </div>

            <div className="flex items-center gap-2.5">
              <div className="text-sky-300 font-extrabold text-base leading-tight text-right w-16 tabular-nums">
                X =<br />-240<br />(Kiri)
              </div>

              {/* Panggung 420x300 dengan Background Lapangan & Gawang dari Lampiran */}
              <div
                ref={stageRef}
                onClick={handleStageClick}
                className="relative w-[420px] h-[300px] bg-slate-900 rounded-xl overflow-hidden cursor-crosshair border-2 border-slate-300 shadow-inner"
              >
                <img
                  src="/assets/aistudio/Screenshot_2026-12-06_at_16.06.59_0207425e.png"
                  alt="Latar lapangan sepak bola dan gawang PictoBlox"
                  className="absolute max-w-none pointer-events-none select-none"
                  style={{
                    width: '820px',
                    height: '570px',
                    left: '-380px',
                    top: '-10px',
                  }}
                  referrerPolicy="no-referrer"
                />

                {/* Overlay Grid Kartesius dengan Kontras Tinggi */}
                <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 420 300">
                  <line
                    x1="105"
                    y1="0"
                    x2="105"
                    y2="300"
                    stroke="rgba(255,255,255,0.45)"
                    strokeWidth="1.5"
                    strokeDasharray="5 5"
                  />
                  <line
                    x1="315"
                    y1="0"
                    x2="315"
                    y2="300"
                    stroke="rgba(255,255,255,0.45)"
                    strokeWidth="1.5"
                    strokeDasharray="5 5"
                  />
                  <line
                    x1="0"
                    y1="75"
                    x2="420"
                    y2="75"
                    stroke="rgba(255,255,255,0.45)"
                    strokeWidth="1.5"
                    strokeDasharray="5 5"
                  />
                  <line
                    x1="0"
                    y1="225"
                    x2="420"
                    y2="225"
                    stroke="rgba(255,255,255,0.45)"
                    strokeWidth="1.5"
                    strokeDasharray="5 5"
                  />

                  {/* Halo putih tipis agar sumbu terbaca jelas di atas rumput/stadion */}
                  <line x1="0" y1="150" x2="420" y2="150" stroke="rgba(255,255,255,0.8)" strokeWidth="5" />
                  <line x1="0" y1="150" x2="420" y2="150" stroke="#ef4444" strokeWidth="3" />

                  <line x1="210" y1="0" x2="210" y2="300" stroke="rgba(255,255,255,0.8)" strokeWidth="5" />
                  <line x1="210" y1="0" x2="210" y2="300" stroke="#2563eb" strokeWidth="3" />

                  <circle cx="210" cy="150" r="6" fill="#0f172a" stroke="#ffffff" strokeWidth="2" />
                  <rect x="218" y="128" width="46" height="20" rx="5" fill="rgba(15,23,42,0.85)" />
                  <text x="241" y="142" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="bold">
                    (0, 0)
                  </text>
                </svg>

                {/* Sprite Bola Sepak Interaktif */}
                <div
                  className="absolute w-12 h-12 -ml-6 -mt-6 transition-all duration-300 ease-out pointer-events-none drop-shadow-xl rounded-full ring-4 ring-amber-300"
                  style={{ left: `${ballPx.left}px`, top: `${ballPx.top}px` }}
                >
                  <SoccerBallSvg />
                </div>
              </div>

              <div className="text-sky-300 font-extrabold text-base leading-tight text-left w-16 tabular-nums">
                X =<br />+240<br />(Kanan)
              </div>
            </div>

            <div className="text-center text-amber-300 font-extrabold text-base mt-1 tabular-nums">
              Y = -180 (Bawah)
            </div>
          </div>
        </div>

        <div className="col-span-5 flex flex-col gap-4 justify-center">
          <div className="bg-white rounded-3xl border-4 border-indigo-400 p-5 shadow-lg">
            <div className="text-xl font-bold text-slate-600 mb-2">👆 Sentuh Lapangan di Samping!</div>
            <div className="grid grid-cols-2 gap-4 tabular-nums">
              <div className="bg-rose-50 border-2 border-rose-300 rounded-2xl p-3 text-center">
                <div className="text-lg font-bold text-rose-700">Sumbu X</div>
                <div className="font-display text-4xl font-extrabold text-rose-600">
                  {coords.x > 0 ? `+${coords.x}` : coords.x}
                </div>
              </div>
              <div className="bg-blue-50 border-2 border-blue-300 rounded-2xl p-3 text-center">
                <div className="text-lg font-bold text-blue-700">Sumbu Y</div>
                <div className="font-display text-4xl font-extrabold text-blue-600">
                  {coords.y > 0 ? `+${coords.y}` : coords.y}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-4 text-[20px] font-semibold text-slate-800 tabular-nums">
            Posisi awal bola kita nanti di <span className="font-extrabold text-blue-700">X: 0, Y: -150</span> (bagian
            bawah lapangan).
          </div>

          <button
            type="button"
            onClick={() => {
              void playClick(soundEnabled);
              onOpenVideoModal();
            }}
            className="pid-btn bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700 text-white px-6 py-4 rounded-2xl shadow-xl border-b-4 border-rose-900 flex items-center justify-center gap-3 text-2xl font-display cursor-pointer"
          >
            <span>🎬</span>
            <span>Putar Video Tutorial</span>
          </button>
        </div>
      </div>
    </section>
  );
}

export function Slide8LoopAndSetup({ soundEnabled }: { soundEnabled: boolean }) {
  const [stepX, setStepX] = useState(0);

  return (
    <section className="w-full h-full flex flex-col px-10 pt-5 pb-2 animate-pop-in">
      <h2 className="font-display text-[36px] font-extrabold text-slate-900 mb-4 flex items-center gap-3">
        <span className="w-11 h-11 rounded-2xl bg-amber-500 text-white flex items-center justify-center text-2xl shadow">
          🔁
        </span>
        <span>Perulangan (Loop) &amp; Persiapan di PictoBlox</span>
      </h2>

      <div className="grid grid-cols-12 gap-8 flex-1 max-h-[375px] items-stretch">
        <div className="col-span-5 bg-amber-50 rounded-3xl border-4 border-amber-400 p-6 shadow-lg flex flex-col justify-between">
          <div>
            <span className="inline-block px-4 py-1 rounded-xl bg-amber-500 text-white font-display font-bold text-2xl">
              Cara Kerja Blok Repeat
            </span>
            <p className="text-[21px] font-semibold text-slate-800 mt-3 leading-snug">
              Blok <strong>repeat 20</strong> mengulang perintah geser <strong>X</strong> sebanyak 20 kali sehingga bola
              bergerak halus ke kiri atau ke kanan.
            </p>
          </div>

          <div className="bg-white rounded-2xl border-2 border-amber-300 p-4 flex flex-col gap-3 shadow-inner">
            <div className="flex items-center justify-between">
              <span className="font-bold text-lg text-slate-700">Simulasi Geser Posisi X:</span>
              <span className="px-4 py-1 rounded-xl bg-slate-900 text-amber-300 font-display font-extrabold text-2xl min-w-[84px] text-center tabular-nums">
                X: {stepX > 0 ? `+${stepX}` : stepX}
              </span>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  void playClick(soundEnabled);
                  setStepX((x) => Math.max(-200, x - 10));
                }}
                className="flex-1 pid-btn min-h-[46px] px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-lg cursor-pointer"
              >
                ← change x by -10
              </button>
              <button
                type="button"
                onClick={() => {
                  void playClick(soundEnabled);
                  setStepX((x) => Math.min(200, x + 10));
                }}
                className="flex-1 pid-btn min-h-[46px] px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-lg cursor-pointer"
              >
                change x by +10 →
              </button>
              <button
                type="button"
                onClick={() => {
                  void playClick(soundEnabled);
                  setStepX(0);
                }}
                className="pid-btn min-h-[46px] px-3 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 text-lg cursor-pointer"
              >
                0
              </button>
            </div>
          </div>
        </div>

        <div className="col-span-7 bg-white rounded-3xl border-4 border-blue-400 p-6 shadow-lg flex flex-col justify-between">
          <div className="font-display text-2xl font-extrabold text-blue-800 mb-2">
            🛠️ Langkah Persiapan di Aplikasi PictoBlox:
          </div>
          <div className="grid grid-cols-12 gap-4 items-center flex-1">
            <div className="col-span-7 flex flex-col gap-3">
              {[
                {
                  num: 1,
                  bg: 'bg-blue-50 border-blue-200',
                  badge: 'bg-blue-600',
                  content: (
                    <>
                      Buka aplikasi <strong>PictoBlox</strong> (pilih Mode <em>Blocks</em>).
                    </>
                  ),
                },
                {
                  num: 2,
                  bg: 'bg-emerald-50 border-emerald-200',
                  badge: 'bg-emerald-600',
                  content: (
                    <>
                      Pilih <strong>Backdrop</strong> lapangan sepak bola (<em>Soccer 2</em>).
                    </>
                  ),
                },
                {
                  num: 3,
                  bg: 'bg-amber-50 border-amber-200',
                  badge: 'bg-amber-500',
                  content: (
                    <>
                      Tambahkan Sprite <strong>Soccer Ball</strong> (hapus Tobi jika perlu).
                    </>
                  ),
                },
              ].map((item) => (
                <div key={item.num} className={`flex items-center gap-3 px-4 py-2.5 rounded-2xl border ${item.bg}`}>
                  <span
                    className={`w-9 h-9 rounded-full ${item.badge} text-white font-extrabold text-lg flex items-center justify-center shrink-0 tabular-nums`}
                  >
                    {item.num}
                  </span>
                  <span className="text-[19px] font-bold text-slate-800">{item.content}</span>
                </div>
              ))}
            </div>

            <div className="col-span-5 h-full flex flex-col items-center justify-center bg-slate-100 rounded-2xl p-2 border-2 border-slate-200">
              <img
                src="/assets/aistudio/Screenshot_2026-12-06_at_16.06.59_0207425e.png"
                alt="Contoh tampilan panggung lapangan sepak bola di PictoBlox"
                className="w-full h-auto max-h-[210px] object-contain rounded-xl shadow"
                referrerPolicy="no-referrer"
              />
              <span className="text-sm font-bold text-slate-600 mt-1.5">Contoh Panggung &amp; Sprite Bola</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Slide9Blocks() {
  const [showOriginal, setShowOriginal] = useState(false);

  return (
    <section className="w-full h-full flex flex-col px-10 pt-4 pb-2 animate-pop-in">
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-display text-[36px] font-extrabold text-slate-900 flex items-center gap-3">
          <span className="w-11 h-11 rounded-2xl bg-indigo-600 text-white flex items-center justify-center text-2xl shadow">
            🧩
          </span>
          <span>Susunan Blok Kode PictoBlox (Sprite: Soccer Ball)</span>
        </h2>

        <button
          type="button"
          onClick={() => setShowOriginal((v) => !v)}
          className="pid-btn min-h-[46px] px-5 rounded-xl bg-indigo-100 hover:bg-indigo-200 border-2 border-indigo-300 text-indigo-900 text-lg whitespace-nowrap shrink-0 cursor-pointer"
        >
          {showOriginal ? '🧩 Tampilkan Blok Besar' : '🖼️ Lihat Tangkapan Layar Asli'}
        </button>
      </div>

      {showOriginal ? (
        <div className="grid grid-cols-12 gap-6 flex-1 max-h-[395px] items-stretch animate-pop-in">
          <div className="col-span-8 bg-white rounded-3xl border-4 border-blue-400 p-4 shadow-lg flex flex-col items-center justify-center">
            <div className="font-display text-xl font-extrabold text-blue-800 mb-2">
              1️⃣ Posisi Awal &amp; Klik Bola untuk Menendang
            </div>
            <img
              src="/assets/aistudio/Screenshot_2026-12-06_at_16.06.59_0207425e.png"
              alt="Blok kode when flag clicked go to x 0 y -150 dan when this sprite clicked glide 1 secs to x 0 y 0"
              className="max-h-[310px] w-auto object-contain rounded-xl border border-slate-200"
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="col-span-4 bg-white rounded-3xl border-4 border-amber-400 p-4 shadow-lg flex flex-col items-center justify-center">
            <div className="font-display text-xl font-extrabold text-amber-800 mb-2">
              2️⃣ Gerak Bola Kiri-Kanan
            </div>
            <img
              src="/assets/aistudio/Screenshot_2026-12-06_at_16.08.07_43249a45.png"
              alt="Blok kode forever dengan repeat 20 change x by -10 dan 10"
              className="max-h-[310px] w-auto object-contain rounded-xl border border-slate-200"
              referrerPolicy="no-referrer"
            />
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-12 gap-6 flex-1 max-h-[395px] items-stretch">
          <div className="col-span-6 bg-white rounded-3xl border-4 border-blue-400 p-5 shadow-lg flex flex-col justify-between">
            <div>
              <div className="font-display text-2xl font-extrabold text-blue-800 mb-3">
                1️⃣ Posisi Awal &amp; Tendang Bola
              </div>

              <div className="flex flex-col gap-5 pl-1">
                <div className="flex flex-col gap-1.5">
                  <div className="scratch-block scratch-hat bg-amber-500">
                    <span>when</span>
                    <span className="text-emerald-200 text-2xl">⚑</span>
                    <span>clicked</span>
                  </div>
                  <div className="scratch-block bg-blue-600">
                    <span>go to x:</span>
                    <span className="scratch-input">0.0</span>
                    <span>y:</span>
                    <span className="scratch-input">-150.0</span>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <div className="scratch-block scratch-hat bg-amber-500">
                    <span>when this sprite clicked</span>
                  </div>
                  <div className="scratch-block bg-blue-600">
                    <span>glide</span>
                    <span className="scratch-input">1</span>
                    <span>secs to x:</span>
                    <span className="scratch-input">0</span>
                    <span>y:</span>
                    <span className="scratch-input">0.0</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="text-lg font-bold text-slate-700 bg-blue-50 border border-blue-200 px-4 py-2 rounded-xl">
              💡 Saat bola diklik, bola akan meluncur ke titik tengah gawang <strong>(0, 0)</strong> dalam 1 detik!
            </div>
          </div>

          <div className="col-span-6 bg-white rounded-3xl border-4 border-amber-400 p-5 shadow-lg flex flex-col">
            <div className="font-display text-2xl font-extrabold text-amber-800 mb-2">
              2️⃣ Gerak Bola Kiri-Kanan (Loop)
            </div>

            <div className="flex flex-col gap-1 pl-1">
              <div className="scratch-block scratch-hat bg-amber-500 !py-1.5 !text-[17px]">
                <span>when</span>
                <span className="text-emerald-200 text-xl">⚑</span>
                <span>clicked</span>
              </div>

              <div className="bg-amber-400 rounded-2xl p-2 shadow-md w-fit border-b-4 border-amber-600">
                <div className="text-white font-extrabold text-lg px-2 pb-1 drop-shadow">forever</div>
                <div className="pl-3 flex flex-col gap-1.5">
                  {[
                    { repeat: '20.0', dx: '-10.0' },
                    { repeat: '20.0', dx: '10.0' },
                    { repeat: '20.0', dx: '10.0' },
                    { repeat: '20.0', dx: '-10.0' },
                  ].map((loop, idx) => (
                    <div
                      key={idx}
                      className="bg-amber-500/90 rounded-xl px-2.5 py-1 border border-amber-300 flex items-center gap-2"
                    >
                      <span className="text-white font-extrabold text-base">repeat</span>
                      <span className="scratch-input !text-sm !py-0.5 !px-2">{loop.repeat}</span>
                      <div className="scratch-block bg-blue-600 !py-1 !px-2.5 !text-[15px]">
                        <span>change x by</span>
                        <span className="scratch-input !text-sm !py-0.5 !px-2">{loop.dx}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

interface Slide10Props {
  isActive: boolean;
  soundEnabled: boolean;
  onSadamMessage: (msg: string, cheer?: boolean) => void;
}

export function Slide10Simulator({ isActive, soundEnabled, onSadamMessage }: Slide10Props) {
  const [liveCoords, setLiveCoords] = useState({ x: 0, y: -150 });

  const handleCoordsChange = useCallback((x: number, y: number) => {
    setLiveCoords({ x, y });
  }, []);

  return (
    <section className="w-full h-full flex flex-col px-10 pt-4 pb-2 animate-pop-in">
      <h2 className="font-display text-[36px] font-extrabold text-slate-900 mb-3 flex items-center gap-3">
        <span className="w-11 h-11 rounded-2xl bg-emerald-600 text-white flex items-center justify-center text-2xl shadow">
          🎮
        </span>
        <span>Simulator Game Live &amp; Tantangan Mandiri</span>
      </h2>

      <div className="grid grid-cols-12 gap-7 flex-1 max-h-[395px]">
        <div className="col-span-7 flex flex-col items-center">
          <LiveSoccerField
            isActive={isActive}
            soundEnabled={soundEnabled}
            resetMessage={SADAM_MESSAGES[10]}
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

          <div className="bg-gradient-to-br from-indigo-600 to-blue-700 text-white rounded-3xl p-6 shadow-xl border-b-4 border-indigo-900">
            <div className="inline-block px-3 py-1 rounded-xl bg-amber-300 text-slate-900 font-display font-extrabold text-xl mb-3">
              🌟 Tantangan Mandiri di PictoBlox
            </div>
            <p className="text-[21px] font-semibold leading-snug mb-3">
              Coba modifikasi blok kodemu tanpa menambah menu baru:
            </p>
            <ul className="space-y-2 text-[19px] font-bold">
              <li className="flex items-center gap-2.5 bg-white/15 px-3 py-2 rounded-xl">
                <span>⚡</span>
                <span>
                  Ubah angka <strong>change x by</strong> (-15 / 15) agar gerak lebih cepat
                </span>
              </li>
              <li className="flex items-center gap-2.5 bg-white/15 px-3 py-2 rounded-xl">
                <span>🎯</span>
                <span>
                  Ubah waktu <strong>glide</strong> menjadi <strong>0.5 secs</strong> agar tendangan kencang
                </span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Slide11Reflection({ soundEnabled }: { soundEnabled: boolean }) {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(PADLET_URL, {
      width: 180,
      margin: 1,
      color: { dark: '#0f172a', light: '#ffffff' },
      errorCorrectionLevel: 'M',
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        // Fallback handled by empty qrDataUrl
      });
    return () => {
      active = false;
    };
  }, []);

  const handleCopy = () => {
    void playSuccess(soundEnabled);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(PADLET_URL)
        .then(() => {
          setCopied(true);
          setTimeout(() => setCopied(false), 2200);
        })
        .catch(() => fallbackCopy());
    } else {
      fallbackCopy();
    }
  };

  const fallbackCopy = () => {
    const input = document.createElement('input');
    input.value = PADLET_URL;
    document.body.appendChild(input);
    input.select();
    try {
      document.execCommand('copy');
    } catch {
      // Ignore
    }
    document.body.removeChild(input);
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  return (
    <section className="w-full h-full flex flex-col px-10 pt-5 pb-2 animate-pop-in">
      <h2 className="font-display text-[36px] font-extrabold text-slate-900 mb-4 flex items-center gap-3">
        <span className="w-11 h-11 rounded-2xl bg-pink-600 text-white flex items-center justify-center text-2xl shadow">
          📝
        </span>
        <span>Refleksi Pembelajaran Hari Ini</span>
      </h2>

      <div className="grid grid-cols-12 gap-8 flex-1 max-h-[380px] items-stretch">
        <div className="col-span-7 bg-white rounded-3xl border-4 border-pink-400 p-6 shadow-lg flex flex-col justify-center gap-4">
          <div className="font-display text-2xl font-extrabold text-pink-700">
            💬 Yuk, Jawab Pertanyaan Ini di Padlet:
          </div>

          {[
            {
              num: 1,
              bg: 'bg-pink-50 border-pink-200',
              badge: 'bg-pink-600',
              text: 'Pilar Berpikir Komputasional mana yang paling kamu sukai hari ini? Mengapa?',
            },
            {
              num: 2,
              bg: 'bg-blue-50 border-blue-200',
              badge: 'bg-blue-600',
              text: 'Apa fungsi Koordinat (X, Y) dan blok Perulangan (Forever / Repeat) pada game Tendang Bola?',
            },
            {
              num: 3,
              bg: 'bg-amber-50 border-amber-200',
              badge: 'bg-amber-500',
              text: 'Tantangan apa yang kamu temukan saat menyusun blok kode di PictoBlox?',
            },
          ].map((q) => (
            <div key={q.num} className={`flex items-start gap-3 p-3.5 rounded-2xl border ${q.bg}`}>
              <span
                className={`w-9 h-9 rounded-full ${q.badge} text-white font-extrabold text-xl flex items-center justify-center shrink-0 tabular-nums`}
              >
                {q.num}
              </span>
              <p className="text-[21px] font-bold text-slate-800 leading-snug">{q.text}</p>
            </div>
          ))}
        </div>

        <div className="col-span-5 bg-gradient-to-br from-slate-800 to-slate-900 text-white rounded-3xl p-5 shadow-2xl border-4 border-slate-700 flex flex-col items-center justify-between">
          <div className="font-display text-2xl font-bold text-amber-300">📱 Scan QR Code Padlet</div>

          <div className="bg-white p-3 rounded-2xl shadow-lg">
            <div className="w-[180px] h-[180px] flex items-center justify-center">
              {qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt="QR Code Padlet Refleksi"
                  className="w-[176px] h-[176px] rounded-xl"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="text-slate-700 text-sm font-bold p-2 text-center">
                  Memuat QR Code... Gunakan tombol Buka Padlet.
                </div>
              )}
            </div>
          </div>

          <div className="w-full flex gap-3 mt-1">
            <a
              href={PADLET_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => void playClick(soundEnabled)}
              className="flex-1 pid-btn bg-pink-500 hover:bg-pink-600 text-white rounded-xl flex items-center justify-center gap-2 text-xl shadow-lg whitespace-nowrap shrink-0"
            >
              <span>🔗 Buka Padlet</span>
            </a>
            <button
              type="button"
              onClick={handleCopy}
              className="flex-1 pid-btn bg-blue-500 hover:bg-blue-600 text-white rounded-xl flex items-center justify-center gap-2 text-xl shadow-lg whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{copied ? '✅ Link Disalin!' : '📋 Salin Link'}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
