import {AlertTriangle, Check, CheckCircle2, ChevronRight, Flame, RotateCcw, XCircle} from 'lucide-react';
import {useState} from 'react';
import {PILLARS, PILLAR_MATCH_ITEMS} from '../../data/content';
import {playCorrectChime, playWrongBuzz} from '../../three/audio';
import {SafeImage} from '../SafeImage';

interface PillarsSlideProps {
  understoodPillars: string[];
  matchResults: Record<string, boolean>;
  onToggleUnderstood: (pillarId: string) => void;
  onRecordMatch: (itemId: string, correct: boolean, xpEarned: number) => void;
  onResetMatch: () => void;
}

export function PillarsSlide({
  understoodPillars,
  matchResults,
  onToggleUnderstood,
  onRecordMatch,
  onResetMatch,
}: PillarsSlideProps) {
  const [tab, setTab] = useState<'learn' | 'game'>('learn');
  const [selectedId, setSelectedId] = useState<string>(PILLARS[0].id);
  const [viewMode, setViewMode] = useState<'wise' | 'unwise'>('wise');

  const [cardIdx, setCardIdx] = useState(0);
  const [pickedPillar, setPickedPillar] = useState<string | null>(null);
  const [streak, setStreak] = useState(0);

  const active = PILLARS.find((item) => item.id === selectedId) ?? PILLARS[0];
  const isUnderstood = understoodPillars.includes(active.id);

  const matchCard = PILLAR_MATCH_ITEMS[cardIdx];
  const matchCount = Object.keys(matchResults).length;
  const matchCorrect = Object.values(matchResults).filter(Boolean).length;

  const handlePickPillar = (pillarId: string) => {
    if (pickedPillar) return;
    setPickedPillar(pillarId);
    const correct = pillarId === matchCard.pillarId;
    const nextStreak = correct ? streak + 1 : 0;
    setStreak(nextStreak);
    if (correct) {
      playCorrectChime(nextStreak);
    } else {
      playWrongBuzz();
    }
    const alreadyPlayed = matchResults[matchCard.id] !== undefined;
    onRecordMatch(matchCard.id, correct, !alreadyPlayed && correct ? 30 + (nextStreak - 1) * 10 : 0);
  };

  return (
    <section
      aria-label="Gerbang Embun: Empat pilar literasi digital"
      className="h-full w-full flex flex-col gap-4 px-6 py-4 lg:px-10 lg:py-5 min-h-0"
    >
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-hairline pb-3 shrink-0">
        <div>
          <p className="text-xs text-ink-muted">Simpul 01 · Gerbang Embun · 10 menit</p>
          <h2 className="text-xl lg:text-2xl font-bold tracking-tight text-ink">
            Empat Pilar Literasi Digital
          </h2>
        </div>

        <div className="inline-flex items-center p-1 rounded-lg bg-surface-muted gap-1">
          <button
            type="button"
            onClick={() => setTab('learn')}
            className={`px-3.5 py-1.5 rounded-md text-xs font-semibold tabular-nums transition-colors whitespace-nowrap cursor-pointer ${
              tab === 'learn' ? 'bg-surface text-ink' : 'text-ink-secondary hover:text-ink'
            }`}
          >
            Kompas Pilar ({understoodPillars.length}/{PILLARS.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('game')}
            className={`px-3.5 py-1.5 rounded-md text-xs font-semibold tabular-nums transition-colors whitespace-nowrap cursor-pointer ${
              tab === 'game' ? 'bg-surface text-ink' : 'text-ink-secondary hover:text-ink'
            }`}
          >
            Tantangan Tebak Cepat ({matchCount}/{PILLAR_MATCH_ITEMS.length})
          </button>
        </div>
      </div>

      {tab === 'learn' ? (
        <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-12 gap-5 lg:gap-7 items-stretch">
          <div
            role="tablist"
            aria-label="Pilih pilar literasi digital"
            className="md:col-span-4 flex flex-col divide-y divide-hairline border border-hairline rounded-xl bg-surface overflow-hidden"
          >
            {PILLARS.map((pillar) => {
              const selected = pillar.id === active.id;
              const done = understoodPillars.includes(pillar.id);
              return (
                <button
                  key={pillar.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setSelectedId(pillar.id)}
                  className={`flex-1 flex items-center justify-between gap-3 px-5 py-3 text-left transition-colors cursor-pointer ${
                    selected
                      ? 'bg-accent-soft/70 text-ink'
                      : 'bg-surface text-ink-secondary hover:bg-surface-muted/60 hover:text-ink'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-xs font-mono tabular-nums text-ink-muted">{pillar.number}.</p>
                    <p className="font-display text-base lg:text-lg font-semibold text-ink truncate">
                      {pillar.title}
                    </p>
                    <p className="text-xs text-ink-muted truncate mt-0.5">{pillar.focus}</p>
                  </div>
                  {done ? (
                    <CheckCircle2 className="h-5 w-5 text-safe shrink-0" aria-label="Sudah dipahami" />
                  ) : (
                    <span className="text-xs text-ink-muted whitespace-nowrap shrink-0">
                      {selected ? 'Aktif' : 'Buka'}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div
            role="tabpanel"
            className="md:col-span-8 flex flex-col justify-between gap-4 rounded-xl border border-hairline bg-surface p-5 min-h-0 overflow-y-auto"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
              <div className="lg:col-span-7 space-y-2">
                <p className="text-xs text-ink-muted">
                  Pilar {active.number} · {active.focus}
                </p>
                <h3 className="text-xl lg:text-2xl font-bold text-ink">{active.title}</h3>
                <p className="text-sm leading-relaxed text-ink-secondary">{active.summary}</p>
              </div>
              <div className="lg:col-span-5 h-32 rounded-lg overflow-hidden bg-surface-muted">
                <SafeImage src={active.image} alt={active.imageAlt} className="w-full h-full object-cover" />
              </div>
            </div>

            <div className="border-t border-hairline pt-3.5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm font-semibold text-ink">
                  Bandingkan kebiasaan sehari-hari
                </p>
                <div className="inline-flex items-center p-1 rounded-lg bg-surface-muted gap-1">
                  <button
                    type="button"
                    onClick={() => setViewMode('wise')}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      viewMode === 'wise' ? 'bg-surface text-safe' : 'text-ink-secondary hover:text-ink'
                    }`}
                  >
                    Langkah Bijak
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('unwise')}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      viewMode === 'unwise' ? 'bg-surface text-danger' : 'text-ink-secondary hover:text-ink'
                    }`}
                  >
                    Kurang Tepat
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {active.practices.map((item) => (
                  <div
                    key={item.situation}
                    className={`rounded-lg p-3.5 space-y-1 ${
                      viewMode === 'wise' ? 'bg-safe-soft/75' : 'bg-danger-soft/75'
                    }`}
                  >
                    <p className="text-xs font-semibold text-ink">{item.situation}</p>
                    <div className="flex items-start gap-2 pt-0.5">
                      {viewMode === 'wise' ? (
                        <CheckCircle2 className="h-4 w-4 text-safe shrink-0 mt-0.5" aria-hidden="true" />
                      ) : (
                        <AlertTriangle className="h-4 w-4 text-danger shrink-0 mt-0.5" aria-hidden="true" />
                      )}
                      <p className="text-xs leading-relaxed text-ink-secondary">
                        {viewMode === 'wise' ? item.wise : item.unwise}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-3">
              <button
                type="button"
                onClick={() => setTab('game')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:text-accent-hover cursor-pointer"
              >
                <span>Main Tebak Cepat (+XP)</span>
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!isUnderstood) playCorrectChime(understoodPillars.length + 1);
                  onToggleUnderstood(active.id);
                }}
                className={`inline-flex items-center gap-2 min-h-9 px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  isUnderstood ? 'bg-safe text-white' : 'bg-surface-muted text-ink hover:bg-hairline/70'
                }`}
              >
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isUnderstood ? 'Sudah Dipahami' : 'Tandai Dipahami'}</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 min-h-0 rounded-xl border border-hairline bg-surface p-6 lg:p-8 flex flex-col justify-between gap-5 max-w-4xl w-full mx-auto">
          <div className="flex items-center justify-between gap-4 text-xs text-ink-secondary tabular-nums">
            <span>
              Kartu <strong className="text-ink font-mono">{cardIdx + 1}</strong> / {PILLAR_MATCH_ITEMS.length} ·
              Benar: <strong className="text-safe">{matchCorrect}</strong>
            </span>
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1 font-semibold text-warn">
                <Flame className="h-4 w-4" aria-hidden="true" />
                <span>Kombo ×{Math.max(1, streak)}</span>
              </span>
              {matchCount > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setCardIdx(0);
                    setPickedPillar(null);
                    setStreak(0);
                    onResetMatch();
                  }}
                  className="inline-flex items-center gap-1 text-accent font-semibold cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Ulangi</span>
                </button>
              )}
            </div>
          </div>

          <div className="space-y-5">
            <div className="rounded-xl bg-web-deep text-white p-6 text-center space-y-2">
              <p className="text-xs text-web-muted">Termasuk pilar literasi digital manakah aksi ini?</p>
              <h3 className="text-lg lg:text-2xl font-bold leading-snug max-w-2xl mx-auto">
                &ldquo;{matchCard.scenario}&rdquo;
              </h3>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {PILLARS.map((pillar) => {
                const picked = pickedPillar === pillar.id;
                const isRight = pillar.id === matchCard.pillarId;
                let style = 'border-hairline bg-surface text-ink hover:bg-accent-soft/70 hover:border-accent';
                if (pickedPillar) {
                  if (isRight) style = 'border-safe bg-safe text-white';
                  else if (picked) style = 'border-danger bg-danger text-white';
                  else style = 'border-hairline bg-surface-muted text-ink-muted';
                }
                return (
                  <button
                    key={pillar.id}
                    type="button"
                    disabled={Boolean(pickedPillar)}
                    onClick={() => handlePickPillar(pillar.id)}
                    className={`min-h-18 rounded-xl border p-4 text-center flex flex-col items-center justify-center gap-1 transition-all cursor-pointer disabled:cursor-default ${style}`}
                  >
                    <span className="font-mono text-xs opacity-75">{pillar.number}</span>
                    <span className="font-display text-sm lg:text-base font-bold">{pillar.title}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="min-h-14 flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-3">
            {pickedPillar ? (
              <>
                <p className="inline-flex items-center gap-2 text-xs lg:text-sm text-ink-secondary">
                  {pickedPillar === matchCard.pillarId ? (
                    <CheckCircle2 className="h-4 w-4 text-safe shrink-0" aria-hidden="true" />
                  ) : (
                    <XCircle className="h-4 w-4 text-danger shrink-0" aria-hidden="true" />
                  )}
                  <span>
                    <strong className={pickedPillar === matchCard.pillarId ? 'text-safe' : 'text-danger'}>
                      {pickedPillar === matchCard.pillarId ? 'Tepat (+30 XP)! ' : 'Hampir tepat! '}
                    </strong>
                    {matchCard.feedback}
                  </span>
                </p>
                {cardIdx < PILLAR_MATCH_ITEMS.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => {
                      setCardIdx((prev) => prev + 1);
                      setPickedPillar(null);
                    }}
                    className="inline-flex items-center gap-1 min-h-9 px-4 py-1.5 rounded-lg bg-accent text-white text-xs font-semibold hover:bg-accent-hover cursor-pointer whitespace-nowrap"
                  >
                    <span>Kartu Berikutnya</span>
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                ) : (
                  <span className="text-xs font-semibold text-safe">
                    Semua kartu tuntas · Simpul 01 terbuka!
                  </span>
                )}
              </>
            ) : (
              <p className="text-xs text-ink-muted">
                Pilih satu pilar yang paling sesuai dengan kartu situasi di atas.
              </p>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
