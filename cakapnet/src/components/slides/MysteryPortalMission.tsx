import {
  ArrowRight,
  Check,
  Compass,
  ExternalLink,
  Maximize2,
  Minimize2,
  QrCode,
  Radio,
  RotateCw,
  ShieldAlert,
  X,
} from 'lucide-react';
import {QRCodeSVG} from 'qrcode.react';
import {useEffect, useMemo, useState} from 'react';
import {PORTAL_DETECTIONS, PORTAL_REACTIONS} from '../../data/content';
import {getMysteryPortalHref} from '../../data/portal';
import type {LearningProgress} from '../../types/learning';

interface MysteryPortalMissionProps {
  progress: LearningProgress;
  onMarkPortalOpened: () => void;
  onToggleReaction: (label: string) => void;
  onToggleDetection: (label: string) => void;
  onUpdateText: (field: 'portalRiskNote' | 'portalReflection', value: string) => void;
  onContinueNext: () => void;
}

export function MysteryPortalMission({
  progress,
  onMarkPortalOpened,
  onToggleReaction,
  onToggleDetection,
  onUpdateText,
  onContinueNext,
}: MysteryPortalMissionProps) {
  const portalHref = useMemo(() => getMysteryPortalHref(), []);
  const [stage, setStage] = useState<'brief' | 'portal' | 'debrief'>(
    progress.portalOpened ? 'portal' : 'brief',
  );
  const [frameKey, setFrameKey] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [slowLoad, setSlowLoad] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [showQr, setShowQr] = useState(false);

  useEffect(() => {
    if (stage !== 'portal') return;
    setIsLoading(true);
    setSlowLoad(false);
    const timer = window.setTimeout(() => {
      setSlowLoad(true);
    }, 5200);
    return () => window.clearTimeout(timer);
  }, [frameKey, stage]);

  const enterPortal = () => {
    onMarkPortalOpened();
    setStage('portal');
  };

  const reflectionReady =
    progress.portalOpened &&
    (progress.portalReactions.length > 0 || progress.portalDetections.length > 0) &&
    (progress.portalRiskNote.trim().length >= 8 || progress.portalReflection.trim().length >= 8);

  return (
    <section
      aria-label="Jaring Kabut: Ruang ujian lapangan misterius"
      className="h-full w-full flex flex-col gap-3.5 px-5 py-4 lg:px-10 lg:py-5 min-h-0"
    >
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-hairline pb-3 shrink-0">
        <div>
          <p className="text-xs text-ink-muted">Simpul 06 · Jaring Kabut · 14 menit</p>
          <h2 className="text-xl lg:text-2xl font-bold tracking-tight text-ink">
            Sinyal Misterius di Ujung Kabut
          </h2>
        </div>

        <div className="inline-flex items-center p-1 rounded-lg bg-surface-muted gap-1">
          <button
            type="button"
            onClick={() => setStage('brief')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              stage === 'brief' ? 'bg-surface text-ink' : 'text-ink-secondary hover:text-ink'
            }`}
          >
            1. Sinyal Masuk
          </button>
          <button
            type="button"
            onClick={enterPortal}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              stage === 'portal' ? 'bg-surface text-ink' : 'text-ink-secondary hover:text-ink'
            }`}
          >
            2. Ruang Portal
          </button>
          <button
            type="button"
            onClick={() => setStage('debrief')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              stage === 'debrief' ? 'bg-surface text-ink' : 'text-ink-secondary hover:text-ink'
            }`}
          >
            3. Bedah &amp; Refleksi {reflectionReady ? '· Selesai' : ''}
          </button>
        </div>
      </div>

      {stage === 'brief' && (
        <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
          <div className="md:col-span-7 rounded-xl bg-web-deep text-web-ink p-6 lg:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#FBBF24]">
                <Radio className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Getaran benang tak dikenal terdeteksi</span>
              </div>
              <h3 className="text-2xl lg:text-3xl font-bold leading-tight text-white max-w-lg">
                Sebuah gerbang rahasia terbuka di tepi jaring. Berani menyelidikinya?
              </h3>
              <p className="text-sm lg:text-base text-web-muted leading-relaxed max-w-lg">
                Pada tahap ini, kamu akan menjalankan eksperimen lapangan secara langsung sesuai
                aba-aba guru. Perhatikan baik-baik tampilan layar, rasakan reaksi pertamamu, dan
                amati setiap keputusan yang kamu ambil di dalamnya.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={enterPortal}
                className="inline-flex items-center justify-center gap-2 min-h-11 px-6 py-2.5 rounded-lg bg-[#D97706] text-white text-sm font-semibold hover:bg-[#B45309] transition-colors whitespace-nowrap cursor-pointer"
              >
                <span>Buka Gerbang Sinyal</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => {
                  onMarkPortalOpened();
                  setShowQr((prev) => !prev);
                }}
                className="inline-flex items-center justify-center gap-2 min-h-11 px-4 py-2.5 rounded-lg border border-web-line bg-web-panel text-web-ink text-sm font-semibold hover:border-[#F59E0B] transition-colors whitespace-nowrap cursor-pointer"
              >
                <QrCode className="h-4 w-4" aria-hidden="true" />
                <span>{showQr ? 'Tutup Kode QR' : 'Pindai dari Ponsel'}</span>
              </button>
            </div>
          </div>

          <div className="md:col-span-5 rounded-xl border border-hairline bg-surface p-6 flex flex-col justify-between gap-4">
            {showQr ? (
              <div className="flex-1 flex flex-col items-center justify-center gap-3 text-center">
                <p className="text-sm font-bold text-ink">Pindai untuk Membuka Portal</p>
                <div className="rounded-xl bg-white p-4 border border-hairline">
                  <QRCodeSVG
                    value={portalHref}
                    size={192}
                    bgColor="#FFFFFF"
                    fgColor="#0F172A"
                    level="M"
                  />
                </div>
                <p className="text-xs text-ink-secondary max-w-xs leading-relaxed">
                  Setelah selesai mengamati di ponsel, kembali ke layar ini lalu buka tab{' '}
                  <strong className="text-ink">3. Bedah &amp; Refleksi</strong>.
                </p>
              </div>
            ) : (
              <>
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-sm font-bold text-ink">
                    <Compass className="h-4 w-4 text-accent shrink-0" aria-hidden="true" />
                    <span>Aturan Ekspedisi Lapangan</span>
                  </div>
                  <ol className="divide-y divide-hairline text-xs lg:text-sm text-ink-secondary">
                    <li className="py-2.5">
                      <span className="font-mono text-ink font-semibold mr-2">01.</span>
                      Tunggu instruksi guru sebelum membuka portal bersama teman sekelas.
                    </li>
                    <li className="py-2.5">
                      <span className="font-mono text-ink font-semibold mr-2">02.</span>
                      Ingat seluruh bekalmu dari Simpul 01 hingga Simpul 05 saat berinteraksi.
                    </li>
                    <li className="py-2.5">
                      <span className="font-mono text-ink font-semibold mr-2">03.</span>
                      Jangan pernah memasukkan kata sandi akun asli atau data rahasia keluargamu.
                    </li>
                    <li className="py-2.5">
                      <span className="font-mono text-ink font-semibold mr-2">04.</span>
                      Jangan bocorkan isi portal ke teman yang belum mencoba sampai sesi refleksi.
                    </li>
                  </ol>
                </div>

                <p className="rounded-lg bg-warn-soft p-3 text-xs text-ink-secondary leading-relaxed">
                  <strong className="text-warn">Durasi 14 menit:</strong> sekitar 6 menit eksplorasi
                  portal, dilanjutkan 8 menit bedah temuan dan diskusi kelas.
                </p>
              </>
            )}
          </div>
        </div>
      )}

      {stage === 'portal' && (
        <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
          <div
            className={`${
              expanded ? 'md:col-span-12' : 'md:col-span-9'
            } relative flex flex-col rounded-xl border border-hairline bg-web-deep overflow-hidden min-h-[360px] md:min-h-0`}
          >
            {/* Veiled channel bar — deliberately does NOT render the raw URL */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 border-b border-web-line bg-web-panel shrink-0">
              <div className="flex items-center gap-2 min-w-0 text-xs text-web-ink">
                <Radio className="h-3.5 w-3.5 text-[#FBBF24] shrink-0" aria-hidden="true" />
                <span className="font-semibold truncate">Saluran Sinyal · Jaring Kabut</span>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setFrameKey((prev) => prev + 1)}
                  className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg border border-web-line bg-web-deep text-xs font-semibold text-web-muted hover:text-white transition-colors whitespace-nowrap cursor-pointer"
                >
                  <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="hidden lg:inline">Muat Ulang</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowQr((prev) => !prev)}
                  className={`inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    showQr
                      ? 'border-[#F59E0B] bg-[#2C1E08] text-[#FEF3C7]'
                      : 'border-web-line bg-web-deep text-web-muted hover:text-white'
                  }`}
                >
                  <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Kode QR</span>
                </button>

                <button
                  type="button"
                  onClick={() => setExpanded((prev) => !prev)}
                  className="hidden md:inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg border border-web-line bg-web-deep text-xs font-semibold text-web-muted hover:text-white transition-colors whitespace-nowrap cursor-pointer"
                >
                  {expanded ? (
                    <>
                      <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Kecilkan</span>
                    </>
                  ) : (
                    <>
                      <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Perluas</span>
                    </>
                  )}
                </button>

                <a
                  href={portalHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={onMarkPortalOpened}
                  className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-[#D97706] text-white text-xs font-semibold hover:bg-[#B45309] transition-colors whitespace-nowrap"
                >
                  <span>Buka Penuh</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="relative flex-1 min-h-0 bg-white">
              <iframe
                key={frameKey}
                src={portalHref}
                title="Ruang Eksperimen Jaring Kabut"
                onLoad={() => {
                  setIsLoading(false);
                  setSlowLoad(false);
                }}
                allow="camera; microphone; geolocation; clipboard-read; clipboard-write; fullscreen"
                referrerPolicy="no-referrer"
                className="w-full h-full border-0 bg-white"
              />

              {isLoading && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-web-deep text-web-ink p-6 text-center">
                  <p className="text-sm font-semibold text-white">
                    Menghubungkan ke Gerbang Sinyal...
                  </p>
                  <p className="text-xs text-web-muted max-w-md leading-relaxed">
                    {slowLoad
                      ? 'Saluran memakan waktu lebih lama atau membatasi tampilan dalam bingkai. Gunakan tombol Buka Penuh atau pindai Kode QR dari ponsel.'
                      : 'Tunggu sebentar dan amati setiap perubahan atau permintaan izin yang muncul.'}
                  </p>
                  {slowLoad && (
                    <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                      <a
                        href={portalHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 min-h-10 px-4 py-2 rounded-lg bg-[#D97706] text-white text-xs font-semibold hover:bg-[#B45309] whitespace-nowrap"
                      >
                        <span>Buka Penuh</span>
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                      <button
                        type="button"
                        onClick={() => setIsLoading(false)}
                        className="inline-flex items-center gap-1.5 min-h-10 px-4 py-2 rounded-lg border border-web-line bg-web-panel text-xs font-semibold text-web-ink hover:border-web-silk whitespace-nowrap cursor-pointer"
                      >
                        <span>Tampilkan Bingkai</span>
                      </button>
                    </div>
                  )}
                </div>
              )}

              {showQr && (
                <div
                  role="dialog"
                  aria-label="Kode QR menuju ruang eksperimen"
                  className="absolute top-3 right-3 z-20 w-60 rounded-xl border border-hairline bg-surface p-4 space-y-2.5 shadow-lg text-center"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-ink">Pindai dari Ponsel</p>
                    <button
                      type="button"
                      aria-label="Tutup kode QR"
                      onClick={() => setShowQr(false)}
                      className="p-1 rounded-md text-ink-muted hover:text-ink hover:bg-surface-muted cursor-pointer"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                  <div className="flex items-center justify-center rounded-lg bg-white p-3 border border-hairline">
                    <QRCodeSVG
                      value={portalHref}
                      size={160}
                      bgColor="#FFFFFF"
                      fgColor="#0F172A"
                      level="M"
                    />
                  </div>
                  <p className="text-[11px] text-ink-secondary">
                    Arahkan kamera ponsel untuk membuka saluran misterius.
                  </p>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-1.5 border-t border-web-line bg-web-panel text-[11px] text-web-muted shrink-0">
              <span>
                Butuh izin perangkat penuh atau halaman kosong? Gunakan tombol{' '}
                <strong className="text-white">Buka Penuh</strong> atau{' '}
                <strong className="text-white">Kode QR</strong>.
              </span>
              {expanded && (
                <button
                  type="button"
                  onClick={() => setStage('debrief')}
                  className="font-semibold text-[#FBBF24] hover:underline cursor-pointer"
                >
                  Lanjut ke Bedah &amp; Refleksi
                </button>
              )}
            </div>
          </div>

          {!expanded && (
            <aside className="md:col-span-3 rounded-xl border border-hairline bg-surface p-4 flex flex-col justify-between gap-4 min-h-0 overflow-y-auto">
              <div className="space-y-3">
                <div className="flex items-center gap-1.5 text-xs font-bold text-ink">
                  <ShieldAlert className="h-4 w-4 text-warn shrink-0" aria-hidden="true" />
                  <span>Radar Pengamatan</span>
                </div>
                <p className="text-xs text-ink-secondary leading-relaxed">
                  Sambil menjelajahi gerbang di sebelah kiri, catat dalam ingatanmu tiga pertanyaan
                  berikut:
                </p>
                <ul className="divide-y divide-hairline text-xs text-ink-secondary">
                  <li className="py-2">Apa yang pertama kali muncul dan memancing jarimu menekan?</li>
                  <li className="py-2">Apakah ada permintaan izin perangkat atau data pribadi?</li>
                  <li className="py-2">Bagaimana reaksimu: langsung setuju, ragu, atau menolak?</li>
                </ul>
              </div>

              <button
                type="button"
                onClick={() => setStage('debrief')}
                className="inline-flex items-center justify-center gap-1.5 min-h-10 w-full px-3.5 py-2 rounded-lg bg-accent text-white text-xs font-semibold hover:bg-accent-hover transition-colors cursor-pointer"
              >
                <span>Isi Bedah &amp; Refleksi</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </aside>
          )}
        </div>
      )}

      {stage === 'debrief' && (
        <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch overflow-y-auto">
          <div className="md:col-span-6 rounded-xl border border-hairline bg-surface p-5 flex flex-col justify-between gap-4">
            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-ink">
                1. Apa reaksi pertamamu saat membuka Gerbang Sinyal?
              </p>
              <div className="flex flex-wrap gap-2">
                {PORTAL_REACTIONS.map((item) => {
                  const selected = progress.portalReactions.includes(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => onToggleReaction(item)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                        selected
                          ? 'bg-accent text-white'
                          : 'bg-surface-muted text-ink-secondary hover:text-ink'
                      }`}
                    >
                      {selected && <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
                      <span>{item}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2.5 border-t border-hairline pt-4">
              <p className="text-xs font-semibold text-ink">
                2. Hal apa saja yang kamu deteksi di dalam portal?
              </p>
              <div className="flex flex-wrap gap-2">
                {PORTAL_DETECTIONS.map((item) => {
                  const selected = progress.portalDetections.includes(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => onToggleDetection(item)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                        selected
                          ? 'bg-ink text-white'
                          : 'bg-surface-muted text-ink-secondary hover:text-ink'
                      }`}
                    >
                      {selected && <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
                      <span>{item}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <p className="text-xs text-ink-muted">
              Jawablah jujur berdasarkan pengalamanmu sendiri — tidak ada nilai salah pada bagian
              refleksi ini.
            </p>
          </div>

          <div className="md:col-span-6 rounded-xl border border-hairline bg-surface p-5 flex flex-col justify-between gap-4">
            <div className="space-y-3.5">
              <div className="space-y-1">
                <label htmlFor="portal-risk" className="text-xs font-semibold text-ink block">
                  3. Jika situasi serupa dikirim akun asing di luar kelas, apa risiko nyatanya?
                </label>
                <textarea
                  id="portal-risk"
                  rows={3}
                  value={progress.portalRiskNote}
                  onChange={(e) => onUpdateText('portalRiskNote', e.target.value)}
                  placeholder="Tuliskan data apa yang bisa terekam atau penyalahgunaan yang mungkin terjadi..."
                  className="w-full rounded-lg border border-hairline bg-canvas p-3 text-xs lg:text-sm leading-relaxed text-ink resize-none"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="portal-reflection" className="text-xs font-semibold text-ink block">
                  4. Temuan utama &amp; satu aturan pribadi sebelum membuka tautan baru
                </label>
                <textarea
                  id="portal-reflection"
                  rows={3}
                  value={progress.portalReflection}
                  onChange={(e) => onUpdateText('portalReflection', e.target.value)}
                  placeholder="Catat pelajaran terpenting (atau kode bukti jika ada) serta langkah pencegahanmu..."
                  className="w-full rounded-lg border border-hairline bg-canvas p-3 text-xs lg:text-sm leading-relaxed text-ink resize-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-hairline pt-3">
              <span className={`text-xs font-semibold ${reflectionReady ? 'text-safe' : 'text-ink-muted'}`}>
                {reflectionReady
                  ? 'Refleksi tercatat · Simpul 06 tuntas'
                  : 'Buka portal, pilih minimal 1 tanda, dan isi refleksi'}
              </span>
              <button
                type="button"
                onClick={onContinueNext}
                className="inline-flex items-center gap-1.5 min-h-10 px-4 py-2 rounded-lg bg-accent text-white text-xs font-semibold hover:bg-accent-hover cursor-pointer whitespace-nowrap"
              >
                <span>Ke Simpul 07</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
