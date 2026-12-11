import {
  CheckCircle2,
  ChevronRight,
  Flame,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import {motion} from 'motion/react';
import {useState} from 'react';
import {HOAX_CASES} from '../../data/content';
import {playCorrectChime, playSilkPluck, playWrongBuzz} from '../../three/audio';
import type {ClueId} from '../../types/learning';

interface HoaxLabSlideProps {
  results: Record<string, boolean>;
  onRecordResult: (caseId: string, correct: boolean, xpEarned: number) => void;
  onSpotClue: () => void;
  onReset: () => void;
}

const CLUE_LABELS: Array<{id: ClueId; label: string}> = [
  {id: 'tone', label: 'Amati Nada Judul'},
  {id: 'fact', label: 'Cek Fakta & Waktu'},
  {id: 'source', label: 'Periksa Sumber'},
];

export function HoaxLabSlide({
  results,
  onRecordResult,
  onSpotClue,
  onReset,
}: HoaxLabSlideProps) {
  const [caseIndex, setCaseIndex] = useState(0);
  const [revealedByCase, setRevealedByCase] = useState<Record<string, ClueId[]>>({});
  const [pickedByCase, setPickedByCase] = useState<Record<string, 'fakta' | 'hoaks'>>({});
  const [streak, setStreak] = useState(0);

  const activeCase = HOAX_CASES[caseIndex];
  const revealed = revealedByCase[activeCase.id] ?? [];
  const picked = pickedByCase[activeCase.id];
  const isAnswered = Boolean(picked);
  const isCorrect = picked === activeCase.verdict;

  const solvedCount = Object.keys(results).length;
  const correctCount = Object.values(results).filter(Boolean).length;

  const revealClue = (clueId: ClueId) => {
    setRevealedByCase((prev) => {
      const current = prev[activeCase.id] ?? [];
      if (current.includes(clueId)) return prev;
      playSilkPluck(true, 620 + current.length * 110);
      onSpotClue();
      return {...prev, [activeCase.id]: [...current, clueId]};
    });
  };

  const handleVerdict = (choice: 'fakta' | 'hoaks') => {
    if (picked) return;
    const right = choice === activeCase.verdict;
    const nextStreak = right ? streak + 1 : 0;
    setStreak(nextStreak);
    setPickedByCase((prev) => ({...prev, [activeCase.id]: choice}));
    setRevealedByCase((prev) => ({...prev, [activeCase.id]: ['tone', 'fact', 'source']}));
    if (right) playCorrectChime(nextStreak);
    else playWrongBuzz();
    const firstTry = results[activeCase.id] === undefined;
    onRecordResult(activeCase.id, right, firstTry && right ? 35 + revealed.length * 10 : 0);
  };

  const handleResetAll = () => {
    setPickedByCase({});
    setRevealedByCase({});
    setCaseIndex(0);
    setStreak(0);
    onReset();
  };

  return (
    <section
      aria-label="Lembah Bisikan: Misi detektor hoaks"
      className="h-full w-full flex flex-col gap-4 px-6 py-4 lg:px-10 lg:py-5 min-h-0"
    >
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-hairline pb-3 shrink-0">
        <div>
          <p className="text-xs text-ink-muted">Simpul 03 · Lembah Bisikan · 12 menit</p>
          <h2 className="text-xl lg:text-2xl font-bold tracking-tight text-ink">
            Detektif Ruang Redaksi: Stempel Hoaks!
          </h2>
        </div>

        <div className="flex items-center gap-4 text-xs text-ink-secondary tabular-nums">
          <span className="inline-flex items-center gap-1 font-semibold text-warn">
            <Flame className="h-4 w-4" aria-hidden="true" />
            <span>Kombo ×{Math.max(1, streak)}</span>
          </span>
          <span>
            Selesai: {solvedCount}/{HOAX_CASES.length} · Benar: {correctCount}
          </span>
          {solvedCount > 0 && (
            <button
              type="button"
              onClick={handleResetAll}
              className="inline-flex items-center gap-1 font-semibold text-accent hover:text-accent-hover cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Ulangi</span>
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
        <div className="md:col-span-7 flex flex-col justify-between gap-4 rounded-xl border border-hairline bg-surface p-5 min-h-0 overflow-y-auto">
          <div className="space-y-3.5">
            <div className="inline-flex flex-wrap items-center p-1 rounded-lg bg-surface-muted gap-1">
              {HOAX_CASES.map((item, idx) => {
                const status = results[item.id];
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setCaseIndex(idx)}
                    className={`px-2.5 py-1.5 rounded-md text-xs font-semibold tabular-nums transition-colors whitespace-nowrap cursor-pointer ${
                      idx === caseIndex ? 'bg-surface text-ink' : 'text-ink-secondary hover:text-ink'
                    }`}
                  >
                    #{idx + 1}
                    {status === true ? ' · Benar' : status === false ? ' · Salah' : ''}
                  </button>
                );
              })}
            </div>

            <article className="relative rounded-xl bg-surface-muted p-5 space-y-2.5 overflow-hidden">
              {isAnswered && (
                <motion.div
                  key={`${activeCase.id}-${picked}`}
                  initial={{scale: 1.55, opacity: 0, rotate: -14}}
                  animate={{scale: 1, opacity: 1, rotate: -7}}
                  transition={{duration: 0.2, ease: [0.16, 1, 0.3, 1]}}
                  className={`pointer-events-none absolute top-4 right-4 px-3 py-1 rounded-md border-2 font-display text-sm font-bold tracking-wide ${
                    activeCase.verdict === 'hoaks'
                      ? 'border-danger text-danger bg-danger-soft/95'
                      : 'border-safe text-safe bg-safe-soft/95'
                  }`}
                >
                  {activeCase.verdict === 'hoaks' ? 'TERBUKTI HOAKS' : 'TERVERIFIKASI'}
                </motion.div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted pr-28">
                <span>
                  {activeCase.channel} · {activeCase.sender}
                </span>
                <span className="tabular-nums">{activeCase.timestamp}</span>
              </div>

              <button
                type="button"
                onClick={() => revealClue('tone')}
                className={`block w-full text-left font-display text-lg lg:text-xl font-bold leading-snug text-ink rounded-lg px-2.5 py-1.5 -mx-2.5 transition-colors cursor-pointer ${
                  revealed.includes('tone')
                    ? activeCase.verdict === 'hoaks'
                      ? 'bg-warn-soft'
                      : 'bg-safe-soft'
                    : 'hover:bg-surface/70'
                }`}
              >
                {activeCase.headline}
              </button>

              <button
                type="button"
                onClick={() => revealClue('fact')}
                className={`block w-full text-left text-sm leading-relaxed text-ink-secondary rounded-lg px-2.5 py-1.5 -mx-2.5 transition-colors cursor-pointer ${
                  revealed.includes('fact')
                    ? activeCase.verdict === 'hoaks'
                      ? 'bg-danger-soft/85 text-ink'
                      : 'bg-safe-soft/85 text-ink'
                    : 'hover:bg-surface/70'
                }`}
              >
                {activeCase.body}
              </button>

              <button
                type="button"
                onClick={() => revealClue('source')}
                className={`block w-full text-left text-xs font-mono pt-2 border-t border-hairline rounded-lg px-2.5 py-1.5 -mx-2.5 transition-colors cursor-pointer ${
                  revealed.includes('source')
                    ? activeCase.verdict === 'hoaks'
                      ? 'bg-danger-soft text-danger'
                      : 'bg-safe-soft text-safe'
                    : 'text-ink-muted hover:bg-surface/70'
                }`}
              >
                {activeCase.sourceLine}
              </button>
            </article>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold text-ink">
              Klik langsung judul / isi / sumber pesan untuk memindai petunjuk bonus (+10 XP tiap temuan)
            </p>
            <div className="flex flex-wrap gap-2">
              {CLUE_LABELS.map((clue) => {
                const open = revealed.includes(clue.id);
                return (
                  <button
                    key={clue.id}
                    type="button"
                    onClick={() => revealClue(clue.id)}
                    className={`inline-flex items-center gap-1.5 min-h-9 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      open ? 'bg-accent-soft text-accent' : 'bg-surface-muted text-ink hover:bg-hairline/70'
                    }`}
                  >
                    {open ? (
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Search className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>{clue.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="md:col-span-5 flex flex-col justify-between gap-4 rounded-xl border border-hairline bg-surface p-5 min-h-0 overflow-y-auto">
          <div className="space-y-3">
            <h3 className="text-base font-bold text-ink">Catatan Kaca Pembesar ({revealed.length}/3)</h3>
            {revealed.length === 0 ? (
              <p className="text-sm text-ink-secondary leading-relaxed">
                Arahkan klik ke judul, paragraf isi, atau baris sumber pada kartu pesan untuk
                mengungkap kejanggalan sebelum menjatuhkan stempel!
              </p>
            ) : (
              <div className="divide-y divide-hairline">
                {CLUE_LABELS.filter((c) => revealed.includes(c.id)).map((clue) => (
                  <div key={clue.id} className="py-2.5 first:pt-0 last:pb-0 space-y-0.5">
                    <p className="text-xs font-semibold text-ink">{clue.label}</p>
                    <p className="text-xs lg:text-sm text-ink-secondary leading-relaxed">
                      {activeCase.clues[clue.id]}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="border-t border-hairline pt-4 space-y-3">
            <p className="text-xs font-semibold text-ink">Jatuhkan stempel redaksi:</p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={isAnswered}
                onClick={() => handleVerdict('fakta')}
                className={`inline-flex items-center justify-center gap-1.5 min-h-11 px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer disabled:cursor-default ${
                  picked === 'fakta'
                    ? 'bg-safe text-white'
                    : 'border border-hairline bg-safe-soft text-safe hover:bg-safe hover:text-white'
                }`}
              >
                <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Stempel Valid</span>
              </button>
              <button
                type="button"
                disabled={isAnswered}
                onClick={() => handleVerdict('hoaks')}
                className={`inline-flex items-center justify-center gap-1.5 min-h-11 px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer disabled:cursor-default ${
                  picked === 'hoaks'
                    ? 'bg-danger text-white'
                    : 'border border-hairline bg-danger-soft text-danger hover:bg-danger hover:text-white'
                }`}
              >
                <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Stempel Hoaks</span>
              </button>
            </div>

            {isAnswered && (
              <div className={`rounded-lg p-3.5 space-y-1.5 ${isCorrect ? 'bg-safe-soft' : 'bg-danger-soft'}`}>
                <div className={`flex items-center gap-1.5 text-xs font-semibold ${isCorrect ? 'text-safe' : 'text-danger'}`}>
                  {isCorrect ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  )}
                  <span>
                    {isCorrect
                      ? 'Stempel tepat!'
                      : `Melenceng · Pesan ini ${activeCase.verdict === 'hoaks' ? 'hoaks' : 'terverifikasi'}`}
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-ink-secondary">{activeCase.explanation}</p>
                {caseIndex < HOAX_CASES.length - 1 && (
                  <button
                    type="button"
                    onClick={() => setCaseIndex((prev) => prev + 1)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-ink hover:text-accent cursor-pointer pt-0.5"
                  >
                    <span>Berkas Berikutnya (#{caseIndex + 2})</span>
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
