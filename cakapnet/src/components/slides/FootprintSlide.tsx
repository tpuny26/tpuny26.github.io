import {
  AlertTriangle,
  Bell,
  Camera,
  CheckCircle2,
  Flame,
  Heart,
  MapPin,
  Mic,
  Play,
  RotateCcw,
  ShieldAlert,
  Users,
  XCircle,
  Zap,
} from 'lucide-react';
import {useCallback, useEffect, useState} from 'react';
import {APP_SCENARIOS, ARCADE_GATE_ITEMS, PERMISSIONS} from '../../data/content';
import {playCorrectChime, playWrongBuzz} from '../../three/audio';
import type {PermissionId, RiskLevel} from '../../types/learning';

interface FootprintSlideProps {
  arcadeBestScore: number;
  onFinishArcade: (score: number, xpEarned: number) => void;
}

const PERMISSION_ICONS: Record<PermissionId, typeof Camera> = {
  camera: Camera,
  mic: Mic,
  location: MapPin,
  contacts: Users,
  notifications: Bell,
};

const RISK_META: Record<RiskLevel, {label: string; textClass: string; stroke: string}> = {
  safe: {label: 'Wajar', textClass: 'text-safe', stroke: '#047857'},
  warn: {label: 'Pertimbangkan', textClass: 'text-warn', stroke: '#B45309'},
  danger: {label: 'Berisiko', textClass: 'text-danger', stroke: '#B91C1C'},
};

const WAVE_SECONDS = 9;

export function FootprintSlide({arcadeBestScore, onFinishArcade}: FootprintSlideProps) {
  const [tab, setTab] = useState<'arcade' | 'permissions'>('arcade');
  const [scenarioId, setScenarioId] = useState<string>(APP_SCENARIOS[0].id);
  const [enabledByScenario, setEnabledByScenario] = useState<Record<string, PermissionId[]>>(() =>
    Object.fromEntries(APP_SCENARIOS.map((s) => [s.id, [...s.defaultEnabled]])),
  );

  // Arcade reflex gate game state
  const [phase, setPhase] = useState<'ready' | 'playing' | 'done'>('ready');
  const [waveIdx, setWaveIdx] = useState(0);
  const [lives, setLives] = useState(3);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [timeLeft, setTimeLeft] = useState(WAVE_SECONDS);
  const [feedback, setFeedback] = useState<{ok: boolean; text: string} | null>(null);

  const currentWave = ARCADE_GATE_ITEMS[waveIdx];

  const startArcade = () => {
    setPhase('playing');
    setWaveIdx(0);
    setLives(3);
    setScore(0);
    setStreak(0);
    setTimeLeft(WAVE_SECONDS);
    setFeedback(null);
  };

  const advanceWave = useCallback(
    (nextLives: number, nextScore: number) => {
      window.setTimeout(() => {
        if (nextLives <= 0 || waveIdx >= ARCADE_GATE_ITEMS.length - 1) {
          setPhase('done');
          onFinishArcade(nextScore, nextScore * 20);
        } else {
          setWaveIdx((prev) => prev + 1);
          setTimeLeft(WAVE_SECONDS);
          setFeedback(null);
        }
      }, 950);
    },
    [onFinishArcade, waveIdx],
  );

  const submitArcadeChoice = useCallback(
    (side: 'left' | 'right' | 'timeout') => {
      if (phase !== 'playing' || feedback) return;
      const ok = side === currentWave.answer;
      const nextScore = ok ? score + 1 : score;
      const nextLives = ok ? lives : Math.max(0, lives - 1);
      const nextStreak = ok ? streak + 1 : 0;

      setScore(nextScore);
      setLives(nextLives);
      setStreak(nextStreak);
      setFeedback({
        ok,
        text:
          side === 'timeout'
            ? `Waktu habis! ${currentWave.reason}`
            : currentWave.reason,
      });

      if (ok) playCorrectChime(nextStreak);
      else playWrongBuzz();

      advanceWave(nextLives, nextScore);
    },
    [advanceWave, currentWave, feedback, lives, phase, score, streak],
  );

  useEffect(() => {
    if (tab !== 'arcade' || phase !== 'playing' || feedback) return;
    const id = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 0.1) {
          window.clearInterval(id);
          submitArcadeChoice('timeout');
          return 0;
        }
        return Number((prev - 0.1).toFixed(1));
      });
    }, 100);
    return () => window.clearInterval(id);
  }, [feedback, phase, submitArcadeChoice, tab]);

  useEffect(() => {
    if (tab !== 'arcade' || phase !== 'playing' || feedback) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'KeyA' || e.code === 'ArrowLeft') {
        e.preventDefault();
        submitArcadeChoice('left');
      } else if (e.code === 'KeyD' || e.code === 'ArrowRight') {
        e.preventDefault();
        submitArcadeChoice('right');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [feedback, phase, submitArcadeChoice, tab]);

  const scenario = APP_SCENARIOS.find((item) => item.id === scenarioId) ?? APP_SCENARIOS[0];
  const enabled = enabledByScenario[scenario.id] ?? [];

  const togglePermission = (permId: PermissionId) => {
    setEnabledByScenario((prev) => {
      const current = prev[scenario.id] ?? [];
      const next = current.includes(permId)
        ? current.filter((id) => id !== permId)
        : [...current, permId];
      return {...prev, [scenario.id]: next};
    });
  };

  const resetToRecommended = () => {
    const safeDefaults = PERMISSIONS.filter((p) => scenario.assessment[p.id].level === 'safe').map(
      (p) => p.id,
    );
    setEnabledByScenario((prev) => ({...prev, [scenario.id]: safeDefaults}));
    playCorrectChime(2);
  };

  const dangerCount = enabled.filter((id) => scenario.assessment[id].level === 'danger').length;
  const warnCount = enabled.filter((id) => scenario.assessment[id].level === 'warn').length;
  const overallRisk: RiskLevel = dangerCount > 0 ? 'danger' : warnCount > 0 ? 'warn' : 'safe';
  const overallLabel =
    overallRisk === 'danger'
      ? 'Paparan data tinggi'
      : overallRisk === 'warn'
        ? 'Perlu pengawasan aktif'
        : 'Privasi terjaga baik';

  return (
    <section
      aria-label="Menara Sinyal: Arcade penjaga gerbang dan simulator izin"
      className="h-full w-full flex flex-col gap-4 px-6 py-4 lg:px-10 lg:py-5 min-h-0"
    >
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-hairline pb-3 shrink-0">
        <div>
          <p className="text-xs text-ink-muted">Simpul 02 · Menara Sinyal · 12 menit</p>
          <h2 className="text-xl lg:text-2xl font-bold tracking-tight text-ink">
            Penjaga Gerbang Izin &amp; Jejak Digital
          </h2>
        </div>

        <div className="inline-flex items-center p-1 rounded-lg bg-surface-muted gap-1">
          <button
            type="button"
            onClick={() => setTab('arcade')}
            className={`px-3.5 py-1.5 rounded-md text-xs font-semibold tabular-nums transition-colors whitespace-nowrap cursor-pointer ${
              tab === 'arcade' ? 'bg-surface text-ink' : 'text-ink-secondary hover:text-ink'
            }`}
          >
            Arcade Refleks (Rekor {arcadeBestScore}/{ARCADE_GATE_ITEMS.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('permissions')}
            className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              tab === 'permissions' ? 'bg-surface text-ink' : 'text-ink-secondary hover:text-ink'
            }`}
          >
            Lab Aliran Sensor
          </button>
        </div>
      </div>

      {tab === 'arcade' ? (
        <div className="flex-1 min-h-0 rounded-xl border border-hairline bg-surface p-6 lg:p-8 flex flex-col justify-between gap-5 max-w-4xl w-full mx-auto">
          <div className="flex flex-wrap items-center justify-between gap-4 text-xs tabular-nums">
            <div className="flex items-center gap-1.5" aria-label={`Nyawa tersisa ${lives} dari 3`}>
              {[1, 2, 3].map((n) => (
                <Heart
                  key={n}
                  className={`h-4 w-4 ${n <= lives ? 'text-danger fill-danger' : 'text-hairline'}`}
                  aria-hidden="true"
                />
              ))}
              <span className="text-ink-muted ml-1.5">
                Gelombang {Math.min(waveIdx + 1, ARCADE_GATE_ITEMS.length)}/{ARCADE_GATE_ITEMS.length}
              </span>
            </div>

            <div className="flex items-center gap-4">
              <span className="inline-flex items-center gap-1 font-semibold text-warn">
                <Flame className="h-4 w-4" aria-hidden="true" />
                <span>Kombo ×{Math.max(1, streak)}</span>
              </span>
              <span className="font-mono font-semibold text-ink">Skor: {score}</span>
            </div>
          </div>

          {phase === 'ready' && (
            <div className="flex-1 flex flex-col items-center justify-center text-center gap-4 py-4">
              <Zap className="h-9 w-9 text-accent" aria-hidden="true" />
              <div className="space-y-1.5 max-w-lg">
                <h3 className="text-2xl font-bold text-ink">Siap Jaga Gerbang Sinyal?</h3>
                <p className="text-sm text-ink-secondary leading-relaxed">
                  8 sinyal permintaan izin &amp; jejak digital akan meluncur cepat. Kamu punya{' '}
                  <strong className="text-ink">9 detik</strong> tiap sinyal dan{' '}
                  <strong className="text-ink">3 nyawa</strong>. Raih minimal 4 benar untuk
                  menuntaskan Simpul 02!
                </p>
              </div>
              <button
                type="button"
                onClick={startArcade}
                className="inline-flex items-center gap-2 min-h-11 px-6 py-2.5 rounded-lg bg-accent text-white text-sm font-semibold hover:bg-accent-hover cursor-pointer"
              >
                <Play className="h-4 w-4" aria-hidden="true" />
                <span>Mulai Arcade</span>
              </button>
              <p className="text-xs text-ink-muted">
                Bisa pakai klik tombol atau keyboard panah Kiri (A) / Kanan (D).
              </p>
            </div>
          )}

          {phase === 'playing' && (
            <div className="flex-1 flex flex-col justify-center gap-5">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-mono tabular-nums text-ink-muted">
                  <span>Sinyal {currentWave.category}</span>
                  <span className={timeLeft <= 3 ? 'text-danger font-semibold' : 'text-ink'}>
                    {timeLeft.toFixed(1)} dtk
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-surface-muted overflow-hidden">
                  <div
                    className={`h-full transition-colors ${
                      timeLeft <= 3 ? 'bg-danger' : 'bg-accent'
                    }`}
                    style={{width: `${(timeLeft / WAVE_SECONDS) * 100}%`}}
                  />
                </div>
              </div>

              <div
                className={`rounded-xl p-6 lg:p-8 text-center transition-colors ${
                  !feedback
                    ? 'bg-web-deep text-white'
                    : feedback.ok
                      ? 'bg-safe text-white'
                      : 'bg-danger text-white'
                }`}
              >
                <p className="text-xs opacity-80 mb-2">
                  {!feedback
                    ? currentWave.category === 'Izin'
                      ? 'Permintaan izin masuk ke perangkatmu:'
                      : 'Tentukan jenis jejak digital berikut:'
                    : feedback.ok
                      ? 'Refleks tepat! +20 XP'
                      : 'Gerbang tertembus!'}
                </p>
                <h3 className="text-xl lg:text-2xl font-bold leading-snug max-w-2xl mx-auto">
                  {feedback ? feedback.text : currentWave.prompt}
                </h3>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  disabled={Boolean(feedback)}
                  onClick={() => submitArcadeChoice('left')}
                  className="min-h-14 rounded-xl border border-hairline bg-danger-soft text-danger font-display text-base lg:text-lg font-bold hover:bg-danger hover:text-white transition-colors cursor-pointer disabled:opacity-50"
                >
                  ← {currentWave.leftLabel} (A)
                </button>
                <button
                  type="button"
                  disabled={Boolean(feedback)}
                  onClick={() => submitArcadeChoice('right')}
                  className="min-h-14 rounded-xl border border-hairline bg-safe-soft text-safe font-display text-base lg:text-lg font-bold hover:bg-safe hover:text-white transition-colors cursor-pointer disabled:opacity-50"
                >
                  {currentWave.rightLabel} (D) →
                </button>
              </div>
            </div>
          )}

          {phase === 'done' && (
            <div className="flex-1 flex flex-col items-center justify-center text-center gap-4 py-4">
              {score >= 4 ? (
                <CheckCircle2 className="h-10 w-10 text-safe" aria-hidden="true" />
              ) : (
                <XCircle className="h-10 w-10 text-danger" aria-hidden="true" />
              )}
              <div className="space-y-1">
                <p className="text-xs text-ink-muted">Ronde selesai</p>
                <h3 className="text-3xl font-bold text-ink tabular-nums">
                  {score} / {ARCADE_GATE_ITEMS.length} Tepat
                </h3>
                <p className="text-sm text-ink-secondary">
                  {score >= 7
                    ? 'Luar biasa! Refleks keamananmu setajam penjaga jaring.'
                    : score >= 4
                      ? 'Mantap! Simpul 02 berhasil dituntaskan. Coba lagi untuk skor sempurna!'
                      : 'Ayo coba satu ronde lagi dan raih minimal 4 jawaban benar.'}
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={startArcade}
                  className="inline-flex items-center gap-2 min-h-10 px-5 py-2 rounded-lg bg-accent text-white text-xs font-semibold hover:bg-accent-hover cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Main Lagi</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTab('permissions')}
                  className="inline-flex items-center min-h-10 px-4 py-2 rounded-lg border border-hairline bg-surface text-xs font-semibold text-ink hover:bg-surface-muted cursor-pointer"
                >
                  Eksplor Lab Aliran Sensor
                </button>
              </div>
            </div>
          )}

          <div className="border-t border-hairline pt-2.5 flex items-center justify-between text-xs text-ink-muted">
            <span>Rekor terbaikmu: {Math.max(arcadeBestScore, score)} / {ARCADE_GATE_ITEMS.length}</span>
            <span>Minimal 4 benar untuk menuntaskan simpul</span>
          </div>
        </div>
      ) : (
        <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
          <div className="md:col-span-7 flex flex-col justify-between gap-3.5 rounded-xl border border-hairline bg-surface p-4 lg:p-5 min-h-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center p-1 rounded-lg bg-surface-muted gap-1 overflow-x-auto max-w-full">
                {APP_SCENARIOS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setScenarioId(item.id)}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      item.id === scenario.id ? 'bg-surface text-ink' : 'text-ink-secondary hover:text-ink'
                    }`}
                  >
                    {item.name}
                  </button>
                ))}
              </div>
              <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${RISK_META[overallRisk].textClass}`}>
                {overallRisk === 'safe' ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                ) : overallRisk === 'warn' ? (
                  <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                ) : (
                  <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
                )}
                <span>{overallLabel}</span>
              </span>
            </div>

            <div className="flex-1 min-h-[168px] flex items-center justify-center rounded-lg bg-surface-muted/70 px-3 py-2">
              <svg viewBox="0 0 640 230" className="w-full h-full max-h-[215px]" role="img" aria-label={`Diagram aliran izin aktif untuk ${scenario.name}`}>
                <rect x="14" y="68" width="136" height="94" rx="10" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
                <text x="82" y="108" textAnchor="middle" fill="#0F172A" fontSize="13" fontWeight="700">Perangkatmu</text>
                <text x="82" y="128" textAnchor="middle" fill="#64748B" fontSize="11">{enabled.length} dari {PERMISSIONS.length} izin</text>

                {PERMISSIONS.map((perm, idx) => {
                  const y = 26 + idx * 44;
                  const active = enabled.includes(perm.id);
                  const strokeColor = active ? RISK_META[scenario.assessment[perm.id].level].stroke : '#CBD5E1';
                  return (
                    <g key={perm.id}>
                      <path d={`M 150 115 C 200 115, 200 ${y}, 244 ${y}`} fill="none" stroke={strokeColor} strokeWidth={active ? 2.2 : 1.2} opacity={active ? 0.95 : 0.45} className={active ? 'signal-flow-active' : ''} />
                      <rect x="244" y={y - 14} width="148" height="28" rx="6" fill={active ? '#FFFFFF' : '#EDF1F5'} stroke={strokeColor} strokeWidth={active ? 1.5 : 1} />
                      <text x="318" y={y + 4} textAnchor="middle" fill={active ? '#0F172A' : '#64748B'} fontSize="11.5" fontWeight={active ? '600' : '400'}>
                        {perm.label} · {active ? 'Izinkan' : 'Tolak'}
                      </text>
                      <path d={`M 392 ${y} C 436 ${y}, 436 115, 486 115`} fill="none" stroke={strokeColor} strokeWidth={active ? 2.2 : 1.2} opacity={active ? 0.95 : 0.45} className={active ? 'signal-flow-active' : ''} />
                    </g>
                  );
                })}

                <rect x="486" y="62" width="140" height="106" rx="10" fill="#FFFFFF" stroke={enabled.length > 0 ? RISK_META[overallRisk].stroke : '#CBD5E1'} strokeWidth="1.5" />
                <text x="556" y="102" textAnchor="middle" fill="#0F172A" fontSize="13" fontWeight="700">Server Situs</text>
                <text x="556" y="122" textAnchor="middle" fill={RISK_META[overallRisk].stroke} fontSize="11" fontWeight="600">{dangerCount} berisiko · {warnCount} waspada</text>
                <text x="556" y="140" textAnchor="middle" fill="#64748B" fontSize="10.5">{enabled.length === 0 ? 'Aman tanpa sensor' : 'Data mengalir'}</text>
              </svg>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {PERMISSIONS.map((perm) => {
                  const Icon = PERMISSION_ICONS[perm.id];
                  const isOn = enabled.includes(perm.id);
                  return (
                    <button
                      key={perm.id}
                      type="button"
                      aria-pressed={isOn}
                      onClick={() => togglePermission(perm.id)}
                      className={`inline-flex items-center gap-1.5 min-h-9 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                        isOn ? 'bg-ink text-white' : 'bg-surface-muted text-ink-secondary hover:text-ink'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{perm.label}</span>
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={resetToRecommended}
                className="inline-flex items-center gap-1.5 min-h-9 px-3 py-1.5 rounded-lg text-xs font-semibold text-accent hover:bg-accent-soft/60 cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Batas Aman</span>
              </button>
            </div>
          </div>

          <div className="md:col-span-5 flex flex-col justify-between gap-3.5 rounded-xl border border-hairline bg-surface p-5 min-h-0 overflow-y-auto">
            <div className="space-y-2.5">
              <h3 className="text-base font-bold text-ink">Analisis Izin Aktif</h3>
              {enabled.length === 0 ? (
                <p className="rounded-lg bg-safe-soft p-4 text-xs text-ink-secondary leading-relaxed">
                  <strong className="text-safe block mb-1">Prinsip minimum izin terpenuhi</strong>
                  Tidak ada sensor yang dibagikan ke {scenario.name}.
                </p>
              ) : (
                <div className="divide-y divide-hairline">
                  {enabled.map((permId) => {
                    const perm = PERMISSIONS.find((p) => p.id === permId)!;
                    const result = scenario.assessment[permId];
                    return (
                      <div key={permId} className="py-2 first:pt-0 last:pb-0 space-y-0.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-ink">{perm.label} · Jejak {perm.footprintType}</span>
                          <span className={`font-semibold ${RISK_META[result.level].textClass}`}>
                            {RISK_META[result.level].label}
                          </span>
                        </div>
                        <p className="text-xs text-ink-secondary">{result.reason}</p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => setTab('arcade')}
              className="min-h-9 w-full rounded-lg bg-accent text-white text-xs font-semibold hover:bg-accent-hover cursor-pointer"
            >
              Kembali ke Arcade Refleks
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
