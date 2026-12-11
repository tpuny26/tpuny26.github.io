import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import {motion} from 'motion/react';
import {useMemo, useState} from 'react';
import {CASE_STUDY_STEPS} from '../../data/content';
import {playCorrectChime, playSilkPluck, playWrongBuzz} from '../../three/audio';

interface CaseStudyMissionProps {
  choices: Record<string, string>;
  onSelectChoice: (stepId: string, optionId: string, xpEarned: number) => void;
  onResetChoices: () => void;
  onFinishToEval: () => void;
}

export function CaseStudyMission({
  choices,
  onSelectChoice,
  onResetChoices,
  onFinishToEval,
}: CaseStudyMissionProps) {
  const [stepIdx, setStepIdx] = useState(0);
  const step = CASE_STUDY_STEPS[stepIdx];
  const chosenId = choices[step.id];
  const chosenOpt = step.options.find((o) => o.id === chosenId);

  const completedCount = Object.keys(choices).length;
  const optimalCount = CASE_STUDY_STEPS.filter((s) => {
    const cid = choices[s.id];
    return s.options.find((o) => o.id === cid)?.quality === 'tepat';
  }).length;

  const shieldIntegrity = useMemo(() => {
    let integrity = 100;
    for (const item of CASE_STUDY_STEPS) {
      const cid = choices[item.id];
      const opt = item.options.find((o) => o.id === cid);
      if (!opt) continue;
      if (opt.quality === 'berisiko') integrity -= 25;
      else if (opt.quality === 'sebagian') integrity -= 10;
    }
    return Math.max(0, integrity);
  }, [choices]);

  const shieldBlocks = Math.round(shieldIntegrity / 10);

  const handlePick = (optionId: string) => {
    const opt = step.options.find((o) => o.id === optionId);
    const firstTime = choices[step.id] === undefined;
    if (opt?.quality === 'tepat') {
      playCorrectChime(optimalCount + (firstTime ? 1 : 0));
    } else if (opt?.quality === 'sebagian') {
      playSilkPluck(true, 420);
    } else {
      playWrongBuzz();
    }
    const xp = firstTime
      ? opt?.quality === 'tepat'
        ? 30
        : opt?.quality === 'sebagian'
          ? 15
          : 5
      : 0;
    onSelectChoice(step.id, optionId, xp);
  };

  return (
    <section
      aria-label="Benteng Fakta: Studi kasus berantai akun Raka terkunci"
      className="h-full w-full flex flex-col gap-4 px-6 py-4 lg:px-10 lg:py-5 min-h-0"
    >
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-hairline pb-3 shrink-0">
        <div>
          <p className="text-xs text-ink-muted">Simpul 07 · Benteng Fakta · 8 menit</p>
          <h2 className="text-xl lg:text-2xl font-bold tracking-tight text-ink">
            Misi Penyelamatan: Akun Raka Terkunci
          </h2>
        </div>

        <div className="flex items-center gap-4">
          <div className="space-y-1 min-w-[175px]">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-1 font-semibold text-ink">
                {shieldIntegrity >= 70 ? (
                  <ShieldCheck className="h-3.5 w-3.5 text-safe" aria-hidden="true" />
                ) : (
                  <ShieldAlert className="h-3.5 w-3.5 text-danger" aria-hidden="true" />
                )}
                <span>Perisai Akun</span>
              </span>
              <span
                className={`font-mono font-bold tabular-nums ${
                  shieldIntegrity >= 80
                    ? 'text-safe'
                    : shieldIntegrity >= 55
                      ? 'text-warn'
                      : 'text-danger'
                }`}
              >
                {shieldIntegrity}%
              </span>
            </div>
            <div className="grid grid-cols-10 gap-0.5" aria-hidden="true">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((seg) => (
                <div
                  key={seg}
                  className={`h-1.5 rounded-sm transition-colors ${
                    seg <= shieldBlocks
                      ? shieldIntegrity >= 80
                        ? 'bg-safe'
                        : shieldIntegrity >= 55
                          ? 'bg-warn'
                          : 'bg-danger'
                      : 'bg-surface-muted'
                  }`}
                />
              ))}
            </div>
          </div>

          <p className="hidden sm:block text-xs text-ink-secondary tabular-nums whitespace-nowrap">
            {completedCount}/{CASE_STUDY_STEPS.length} babak · {optimalCount} tepat
          </p>
        </div>
      </div>

      <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
        <div className="md:col-span-4 rounded-xl border border-hairline bg-surface overflow-hidden flex flex-col divide-y divide-hairline">
          {CASE_STUDY_STEPS.map((item, idx) => {
            const cid = choices[item.id];
            const opt = item.options.find((o) => o.id === cid);
            const active = idx === stepIdx;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setStepIdx(idx)}
                className={`flex-1 flex items-start justify-between gap-3 px-4 py-3.5 text-left transition-colors cursor-pointer ${
                  active ? 'bg-accent-soft/75' : 'bg-surface hover:bg-surface-muted/60'
                }`}
              >
                <div className="min-w-0">
                  <p className="text-[11px] font-mono tabular-nums text-ink-muted">
                    {item.stageNumber} · {item.timestamp}
                  </p>
                  <p className="font-display text-sm lg:text-base font-bold text-ink leading-snug mt-0.5">
                    {item.title}
                  </p>
                </div>
                {opt &&
                  (opt.quality === 'tepat' ? (
                    <CheckCircle2 className="h-4 w-4 text-safe shrink-0 mt-1" aria-label="Tepat" />
                  ) : opt.quality === 'sebagian' ? (
                    <AlertTriangle
                      className="h-4 w-4 text-warn shrink-0 mt-1"
                      aria-label="Kurang aman"
                    />
                  ) : (
                    <XCircle className="h-4 w-4 text-danger shrink-0 mt-1" aria-label="Berisiko" />
                  ))}
              </button>
            );
          })}
        </div>

        <div className="md:col-span-8 rounded-xl border border-hairline bg-surface p-5 lg:p-6 flex flex-col justify-between gap-4 min-h-0 overflow-y-auto">
          <div className="space-y-4">
            <div className="space-y-1.5">
              <p className="text-xs font-mono tabular-nums text-ink-muted">
                {step.stageNumber} · Pukul {step.timestamp}
              </p>
              <h3 className="text-lg lg:text-xl font-bold text-ink">{step.title}</h3>
              <p className="text-sm leading-relaxed text-ink-secondary">{step.situation}</p>
              <p className="rounded-lg bg-surface-muted px-3.5 py-2 text-xs font-mono text-ink">
                Bukti: {step.evidence}
              </p>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-ink">
                Tindakan apa yang paling tepat diambil pada babak ini?
              </p>
              {step.options.map((opt) => {
                const selected = opt.id === chosenId;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handlePick(opt.id)}
                    className={`w-full text-left px-4 py-3 rounded-lg border text-xs lg:text-sm leading-snug transition-colors cursor-pointer ${
                      selected
                        ? opt.quality === 'tepat'
                          ? 'border-safe bg-safe-soft font-semibold text-ink'
                          : opt.quality === 'sebagian'
                            ? 'border-warn bg-warn-soft font-semibold text-ink'
                            : 'border-danger bg-danger-soft font-semibold text-ink'
                        : 'border-hairline bg-surface text-ink-secondary hover:bg-surface-muted hover:text-ink'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            {chosenOpt && (
              <motion.div
                key={`${step.id}-${chosenOpt.id}`}
                initial={{opacity: 0, y: 6}}
                animate={{opacity: 1, y: 0}}
                transition={{duration: 0.2}}
                className={`rounded-lg p-3.5 text-xs lg:text-sm leading-relaxed ${
                  chosenOpt.quality === 'tepat'
                    ? 'bg-safe-soft'
                    : chosenOpt.quality === 'sebagian'
                      ? 'bg-warn-soft'
                      : 'bg-danger-soft'
                }`}
              >
                <span
                  className={`font-semibold ${
                    chosenOpt.quality === 'tepat'
                      ? 'text-safe'
                      : chosenOpt.quality === 'sebagian'
                        ? 'text-warn'
                        : 'text-danger'
                  }`}
                >
                  {chosenOpt.qualityLabel}
                  {chosenOpt.quality === 'berisiko'
                    ? ' (−25% perisai) · '
                    : chosenOpt.quality === 'sebagian'
                      ? ' (−10% perisai) · '
                      : ' (Perisai utuh) · '}
                </span>
                <span className="text-ink-secondary">{chosenOpt.consequence}</span>
              </motion.div>
            )}
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-hairline pt-3">
            {completedCount > 0 ? (
              <button
                type="button"
                onClick={() => {
                  onResetChoices();
                  setStepIdx(0);
                }}
                className="inline-flex items-center gap-1.5 min-h-9 px-3 py-1.5 rounded-lg border border-hairline bg-surface text-xs font-semibold text-ink-secondary hover:text-ink hover:bg-surface-muted cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Ulangi Kasus</span>
              </button>
            ) : (
              <span />
            )}

            {stepIdx < CASE_STUDY_STEPS.length - 1 ? (
              <button
                type="button"
                onClick={() => setStepIdx((prev) => prev + 1)}
                className="inline-flex items-center gap-1.5 min-h-10 px-4 py-2 rounded-lg bg-accent text-white text-xs font-semibold hover:bg-accent-hover cursor-pointer whitespace-nowrap"
              >
                <span>Lanjut ke {CASE_STUDY_STEPS[stepIdx + 1].stageNumber}</span>
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onFinishToEval}
                className="inline-flex items-center gap-1.5 min-h-10 px-5 py-2 rounded-lg bg-accent text-white text-xs font-semibold hover:bg-accent-hover cursor-pointer whitespace-nowrap"
              >
                <span>Menuju Duel Akhir (Simpul 08)</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
