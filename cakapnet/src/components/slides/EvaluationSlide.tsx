import {
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Flame,
  Printer,
  RotateCcw,
  Shield,
  XCircle,
} from 'lucide-react';
import {motion} from 'motion/react';
import {useState} from 'react';
import {
  ARCADE_GATE_ITEMS,
  ASSETS,
  BUG_SPAWNS,
  CASE_STUDY_STEPS,
  DEW_ORBS,
  ETHICS_SCENARIOS,
  HOAX_CASES,
  PHISHING_CASES,
  PILLARS,
  QUIZ_QUESTIONS,
  WEB_NODES,
  getCompletedNodeIds,
} from '../../data/content';
import {playCorrectChime, playWrongBuzz} from '../../three/audio';
import type {LearningProgress} from '../../types/learning';
import {SafeImage} from '../SafeImage';

interface EvaluationSlideProps {
  progress: LearningProgress;
  onAnswerQuestion: (questionId: string, optionIndex: number, xpEarned: number) => void;
  onResetQuiz: () => void;
  onUpdateField: (field: 'studentName' | 'studentClass', value: string) => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

function getMasteryTitle(scorePercent: number, completedNodes: number): string {
  if (scorePercent >= 85 && completedNodes >= 6) return 'Penjaga Jaring Utama';
  if (scorePercent >= 70 && completedNodes >= 4) return 'Penjelajah Tangguh';
  if (scorePercent >= 50 || completedNodes >= 3) return 'Perintis Jaring';
  return 'Sedang Berlatih';
}

export function EvaluationSlide({
  progress,
  onAnswerQuestion,
  onResetQuiz,
  onUpdateField,
}: EvaluationSlideProps) {
  const [questionIdx, setQuestionIdx] = useState(0);
  const [showReport, setShowReport] = useState(false);
  const [copiedReport, setCopiedReport] = useState(false);
  const [streak, setStreak] = useState(0);

  const answeredCount = Object.keys(progress.quizAnswers).length;
  const correctCount = QUIZ_QUESTIONS.filter(
    (q) => progress.quizAnswers[q.id] === q.correctIndex,
  ).length;
  const fogRemaining = Math.max(0, QUIZ_QUESTIONS.length - correctCount);
  const scorePercent = Math.round((correctCount / QUIZ_QUESTIONS.length) * 100);
  const completedNodeIds = getCompletedNodeIds(progress);
  const masteryLabel = getMasteryTitle(scorePercent, completedNodeIds.length);

  const activeQ = QUIZ_QUESTIONS[questionIdx];
  const selectedOpt = progress.quizAnswers[activeQ.id];
  const hasAnswered = selectedOpt !== undefined;
  const isCorrect = selectedOpt === activeQ.correctIndex;

  const caseOptimal = CASE_STUDY_STEPS.filter((s) => {
    const cid = progress.caseStudyChoices[s.id];
    return s.options.find((o) => o.id === cid)?.quality === 'tepat';
  }).length;

  const handleSelectOption = (optionIdx: number) => {
    if (hasAnswered) return;
    const right = optionIdx === activeQ.correctIndex;
    const nextStreak = right ? streak + 1 : 0;
    setStreak(nextStreak);
    if (right) {
      playCorrectChime(nextStreak);
    } else {
      playWrongBuzz();
    }
    const xp = right ? 25 + nextStreak * 5 : 0;
    onAnswerQuestion(activeQ.id, optionIdx, xp);
  };

  const handleCopyReport = async () => {
    // Deliberately keeps the mystery portal address veiled inside student reports
    const lines = [
      'Rapor Petualangan Literasi Digital 90 Menit (CakapNet)',
      `Nama: ${progress.studentName.trim() || '-'}`,
      `Kelas: ${progress.studentClass.trim() || '-'}`,
      `Predikat: ${masteryLabel}`,
      `Total XP Petualangan: ${progress.xp} XP`,
      `Eksplorasi 3D: Embun Ilmu ${progress.collectedDewIds.length}/${DEW_ORBS.length} · Kutu Spam ${progress.caughtBugIds.length}/${BUG_SPAWNS.length}`,
      `Simpul Tuntas: ${completedNodeIds.length}/${WEB_NODES.length}`,
      `Skor Duel Akhir: ${scorePercent} (${correctCount}/${QUIZ_QUESTIONS.length} benar)`,
      `01 Gerbang Embun (Pilar): ${progress.understoodPillars.length}/${PILLARS.length}`,
      `02 Menara Sinyal (Arcade Refleks): ${progress.arcadeBestScore}/${ARCADE_GATE_ITEMS.length}`,
      `03 Lembah Bisikan (Detektor Hoaks): ${Object.keys(progress.hoaxResults).length}/${HOAX_CASES.length} · Petunjuk ditemukan: ${progress.hoaxCluesFound}`,
      `04 Jembatan Tautan (URL & Sandi): ${Object.keys(progress.phishingResults).length}/${PHISHING_CASES.length} tautan · Sandi kuat: ${progress.strongPasswordForged ? 'Ya' : 'Belum'}`,
      `05 Balai Gema (Etika Chat): ${progress.ethicsCompleted.length}/${ETHICS_SCENARIOS.length}`,
      `Draf Netiket Guru: ${progress.netiquetteDraft.trim() || '-'}`,
      `06 Jaring Kabut (Ujian Lapangan): ${progress.portalOpened ? 'Sudah dimasuki' : 'Belum'}`,
      `  - Reaksi awal: ${progress.portalReactions.join(', ') || '-'}`,
      `  - Terdeteksi: ${progress.portalDetections.join(', ') || '-'}`,
      `  - Analisis risiko: ${progress.portalRiskNote.trim() || '-'}`,
      `  - Temuan & aturan pribadi: ${progress.portalReflection.trim() || '-'}`,
      `07 Benteng Fakta (Kasus Berantai): ${Object.keys(progress.caseStudyChoices).length}/${CASE_STUDY_STEPS.length} babak (${caseOptimal} tepat)`,
    ];

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
    } catch {
      const helper = document.createElement('textarea');
      helper.value = lines.join('\n');
      helper.className = 'fixed -top-96 left-0 opacity-0';
      document.body.appendChild(helper);
      helper.select();
      document.execCommand('copy');
      document.body.removeChild(helper);
    }
    setCopiedReport(true);
    window.setTimeout(() => setCopiedReport(false), 2400);
  };

  return (
    <section
      aria-label="Mahkota Jaring: Duel akhir dan rapor petualangan"
      className="h-full w-full flex flex-col gap-3.5 px-6 py-4 lg:px-10 lg:py-5 min-h-0"
    >
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-hairline pb-3 shrink-0">
        <div>
          <p className="text-xs text-ink-muted">Simpul 08 · Mahkota Jaring · 10 menit</p>
          <h2 className="text-xl lg:text-2xl font-bold tracking-tight text-ink">
            {showReport ? 'Rapor Petualangan 90 Menit' : 'Duel Akhir: Tembus Kabut Hoaks'}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-4 no-print">
          {!showReport && streak >= 2 && (
            <span className="inline-flex items-center gap-1 text-xs font-bold text-warn tabular-nums">
              <Flame className="h-4 w-4" aria-hidden="true" />
              <span>Kombo ×{streak}</span>
            </span>
          )}

          <div className="inline-flex items-center p-1 rounded-lg bg-surface-muted gap-1">
            <button
              type="button"
              onClick={() => setShowReport(false)}
              className={`px-3.5 py-1.5 rounded-md text-xs font-semibold tabular-nums transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                !showReport ? 'bg-surface text-ink' : 'text-ink-secondary hover:text-ink'
              }`}
            >
              Duel ({answeredCount}/{QUIZ_QUESTIONS.length})
            </button>
            <button
              type="button"
              onClick={() => setShowReport(true)}
              className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                showReport ? 'bg-surface text-ink' : 'text-ink-secondary hover:text-ink'
              }`}
            >
              Rapor Lengkap
            </button>
          </div>
        </div>
      </div>

      {!showReport ? (
        <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
          <div className="md:col-span-8 flex flex-col justify-between gap-3.5 rounded-xl border border-hairline bg-surface p-5 min-h-0 overflow-y-auto">
            <div className="space-y-3">
              {/* Boss Fog Barrier Meter */}
              <div className="rounded-lg bg-[#0C1824] text-[#E6F1FA] px-3.5 py-2.5 space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-semibold">
                    <Shield className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
                    <span>
                      {fogRemaining === 0
                        ? 'Kabut Hoaks Tembus Sempurna!'
                        : 'Ketahanan Kabut Hoaks'}
                    </span>
                  </span>
                  <span className="font-mono tabular-nums text-[#CBD5E1]">
                    {fogRemaining}/{QUIZ_QUESTIONS.length} tersisa
                  </span>
                </div>
                <div className="grid grid-cols-10 gap-1" aria-hidden="true">
                  {QUIZ_QUESTIONS.map((q, idx) => (
                    <div
                      key={q.id}
                      className={`h-1.5 rounded-sm transition-colors ${
                        idx < correctCount ? 'bg-[#10B981]' : 'bg-[#334155]'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
                <span>
                  Soal <span className="font-mono tabular-nums text-ink">{questionIdx + 1}</span> /{' '}
                  <span className="font-mono tabular-nums">{QUIZ_QUESTIONS.length}</span> ·{' '}
                  {activeQ.topic}
                </span>
                <div className="flex flex-wrap items-center gap-1">
                  {QUIZ_QUESTIONS.map((q, idx) => {
                    const ans = progress.quizAnswers[q.id];
                    return (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => setQuestionIdx(idx)}
                        aria-label={`Buka soal ${idx + 1}`}
                        className={`h-6 w-6 rounded-md font-mono text-[11px] tabular-nums transition-colors cursor-pointer ${
                          idx === questionIdx
                            ? 'bg-accent text-white font-semibold'
                            : ans === q.correctIndex
                              ? 'bg-safe-soft text-safe font-semibold'
                              : ans !== undefined
                                ? 'bg-danger-soft text-danger font-semibold'
                                : 'bg-surface-muted text-ink-secondary hover:text-ink'
                        }`}
                      >
                        {idx + 1}
                      </button>
                    );
                  })}
                </div>
              </div>

              <h3 className="text-base lg:text-lg font-bold leading-snug text-ink">
                {activeQ.prompt}
              </h3>

              <div className="space-y-2">
                {activeQ.options.map((option, idx) => {
                  const picked = selectedOpt === idx;
                  const rightOption = idx === activeQ.correctIndex;
                  let rowStyle = 'border-hairline bg-surface text-ink hover:bg-surface-muted/70';

                  if (hasAnswered) {
                    if (rightOption) {
                      rowStyle = 'border-safe bg-safe-soft text-ink font-semibold';
                    } else if (picked) {
                      rowStyle = 'border-danger bg-danger-soft text-ink';
                    } else {
                      rowStyle = 'border-hairline bg-surface text-ink-muted';
                    }
                  }

                  return (
                    <button
                      key={option}
                      type="button"
                      disabled={hasAnswered}
                      onClick={() => handleSelectOption(idx)}
                      className={`w-full flex items-start gap-3 px-3.5 py-2.5 rounded-lg border text-left text-xs lg:text-sm leading-snug transition-colors ${
                        hasAnswered ? 'cursor-default' : 'cursor-pointer'
                      } ${rowStyle}`}
                    >
                      <span className="font-mono text-xs font-semibold mt-0.5 shrink-0 w-4">
                        {OPTION_LETTERS[idx]}.
                      </span>
                      <span className="flex-1">{option}</span>
                      {hasAnswered && rightOption && (
                        <CheckCircle2 className="h-4 w-4 text-safe shrink-0 mt-0.5" aria-label="Benar" />
                      )}
                      {hasAnswered && picked && !rightOption && (
                        <XCircle className="h-4 w-4 text-danger shrink-0 mt-0.5" aria-label="Salah" />
                      )}
                    </button>
                  );
                })}
              </div>

              {hasAnswered && (
                <motion.div
                  key={`${activeQ.id}-feedback`}
                  initial={{opacity: 0, y: 5}}
                  animate={{opacity: 1, y: 0}}
                  transition={{duration: 0.18}}
                  className={`rounded-lg p-3 text-xs leading-relaxed ${
                    isCorrect ? 'bg-safe-soft text-ink' : 'bg-danger-soft text-ink'
                  }`}
                >
                  <span className={`font-semibold ${isCorrect ? 'text-safe' : 'text-danger'}`}>
                    {isCorrect ? 'Serangan Tepat · ' : 'Meleset · '}
                  </span>
                  <span className="text-ink-secondary">{activeQ.explanation}</span>
                </motion.div>
              )}
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-hairline pt-3">
              <button
                type="button"
                disabled={questionIdx === 0}
                onClick={() => setQuestionIdx((prev) => Math.max(0, prev - 1))}
                className="inline-flex items-center gap-1 min-h-9 px-3.5 py-1.5 rounded-lg border border-hairline bg-surface text-xs font-semibold text-ink hover:bg-surface-muted disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                <span>Sebelumnya</span>
              </button>

              {questionIdx < QUIZ_QUESTIONS.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setQuestionIdx((prev) => prev + 1)}
                  className="inline-flex items-center gap-1 min-h-9 px-4 py-1.5 rounded-lg bg-accent text-white text-xs font-semibold hover:bg-accent-hover cursor-pointer whitespace-nowrap"
                >
                  <span>Soal Berikutnya</span>
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowReport(true)}
                  className="inline-flex items-center gap-1 min-h-9 px-4 py-1.5 rounded-lg bg-accent text-white text-xs font-semibold hover:bg-accent-hover cursor-pointer whitespace-nowrap"
                >
                  <span>Lihat Rapor Lengkap</span>
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          <aside className="md:col-span-4 flex flex-col justify-between gap-3.5 rounded-xl border border-hairline bg-surface p-4 lg:p-5 min-h-0 overflow-y-auto">
            <div className="space-y-3">
              <div className="h-24 rounded-lg overflow-hidden bg-surface-muted">
                <SafeImage
                  src={ASSETS.evaluasi}
                  alt="Ilustrasi buku catatan kotak, pensil, jangka, dan pita penanda biru"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="flex items-center justify-between text-xs border-b border-hairline pb-2 tabular-nums">
                <span className="font-semibold text-ink">{progress.xp} XP</span>
                <span className="text-ink-muted">
                  Embun {progress.collectedDewIds.length}/{DEW_ORBS.length} · Kutu{' '}
                  {progress.caughtBugIds.length}/{BUG_SPAWNS.length}
                </span>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <h3 className="text-sm font-bold text-ink">Kemajuan 8 Simpul</h3>
                  <span className="font-mono tabular-nums text-ink-secondary">
                    {completedNodeIds.length}/{WEB_NODES.length}
                  </span>
                </div>
                <ul className="divide-y divide-hairline text-xs">
                  {WEB_NODES.map((node) => {
                    const done = completedNodeIds.includes(node.id);
                    return (
                      <li key={node.id} className="flex items-center justify-between gap-2 py-1.5">
                        <span className="text-ink-secondary truncate">
                          <span className="font-mono text-ink-muted mr-1">{node.code}</span>
                          {node.realmName}
                        </span>
                        <span
                          className={`text-[11px] font-semibold whitespace-nowrap ${
                            done ? 'text-safe' : 'text-ink-muted'
                          }`}
                        >
                          {done ? 'Tuntas' : 'Belum'}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowReport(true)}
              className="min-h-9 w-full px-4 py-2 rounded-lg bg-surface-muted text-ink text-xs font-semibold hover:bg-hairline/70 transition-colors cursor-pointer"
            >
              Buka Rapor &amp; Cetak
            </button>
          </aside>
        </div>
      ) : (
        <div className="flex-1 min-h-0 rounded-xl border border-hairline bg-surface p-5 lg:p-6 flex flex-col justify-between gap-4 overflow-y-auto">
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end border-b border-hairline pb-4">
              <div className="md:col-span-4 space-y-1">
                <label htmlFor="report-name" className="text-xs font-semibold text-ink block">
                  Nama lengkap siswa
                </label>
                <input
                  id="report-name"
                  type="text"
                  value={progress.studentName}
                  onChange={(e) => onUpdateField('studentName', e.target.value)}
                  placeholder="Isi namamu di sini"
                  className="w-full h-9 px-3 rounded-lg border border-hairline bg-canvas text-sm text-ink"
                />
              </div>
              <div className="md:col-span-2 space-y-1">
                <label htmlFor="report-class" className="text-xs font-semibold text-ink block">
                  Kelas
                </label>
                <input
                  id="report-class"
                  type="text"
                  value={progress.studentClass}
                  onChange={(e) => onUpdateField('studentClass', e.target.value)}
                  placeholder="VIII-B"
                  className="w-full h-9 px-3 rounded-lg border border-hairline bg-canvas text-sm text-ink"
                />
              </div>
              <div className="md:col-span-6 md:text-right">
                <p className="text-xs text-ink-muted tabular-nums">
                  Predikat: {masteryLabel} · {progress.xp} XP
                </p>
                <p className="font-display text-3xl font-bold text-ink tabular-nums">
                  {scorePercent}{' '}
                  <span className="text-sm font-normal text-ink-secondary">
                    ({correctCount} dari {QUIZ_QUESTIONS.length} soal benar)
                  </span>
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div className="rounded-lg bg-surface-muted p-3.5">
                <p className="text-xs text-ink-secondary">Simpul tuntas</p>
                <p className="font-display text-xl font-bold text-ink tabular-nums mt-0.5">
                  {completedNodeIds.length} / {WEB_NODES.length}
                </p>
              </div>
              <div className="rounded-lg bg-surface-muted p-3.5">
                <p className="text-xs text-ink-secondary">Eksplorasi jaring 3D</p>
                <p className="font-display text-lg font-bold text-ink tabular-nums mt-0.5">
                  {progress.collectedDewIds.length}/{DEW_ORBS.length} embun ·{' '}
                  {progress.caughtBugIds.length}/{BUG_SPAWNS.length} kutu
                </p>
              </div>
              <div className="rounded-lg bg-surface-muted p-3.5">
                <p className="text-xs text-ink-secondary">Arcade refleks &amp; hoaks</p>
                <p className="font-display text-lg font-bold text-ink tabular-nums mt-0.5">
                  {progress.arcadeBestScore}/{ARCADE_GATE_ITEMS.length} ·{' '}
                  {Object.keys(progress.hoaxResults).length}/{HOAX_CASES.length}
                </p>
              </div>
              <div className="rounded-lg bg-surface-muted p-3.5">
                <p className="text-xs text-ink-secondary">Tautan &amp; Jaring Kabut</p>
                <p className="font-display text-lg font-bold text-ink tabular-nums mt-0.5">
                  {Object.keys(progress.phishingResults).length}/{PHISHING_CASES.length} ·{' '}
                  {progress.portalOpened ? 'Selesai' : 'Belum'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="rounded-lg bg-surface-muted/75 p-4 space-y-1.5">
                <p className="font-semibold text-ink">Refleksi Ujian Lapangan (Jaring Kabut)</p>
                <p className="text-ink-muted">
                  Reaksi: {progress.portalReactions.join(', ') || '—'} · Terdeteksi:{' '}
                  {progress.portalDetections.join(', ') || '—'}
                </p>
                <p className="text-ink-secondary leading-relaxed">
                  <strong className="text-ink">Risiko:</strong>{' '}
                  {progress.portalRiskNote.trim() || 'Belum diisi.'}
                </p>
                <p className="text-ink-secondary leading-relaxed">
                  <strong className="text-ink">Temuan &amp; komitmen:</strong>{' '}
                  {progress.portalReflection.trim() || 'Belum diisi.'}
                </p>
              </div>

              <div className="rounded-lg bg-surface-muted/75 p-4 space-y-1.5">
                <p className="font-semibold text-ink">Draf Pesan Netiket Guru (Balai Gema)</p>
                <p className="text-ink-secondary leading-relaxed">
                  {progress.netiquetteDraft.trim() || 'Belum menuliskan draf netiket di Simpul 05.'}
                </p>
                <p className="text-ink-muted pt-1">
                  Perisai sandi kuat: {progress.strongPasswordForged ? 'Sudah ditempa' : 'Belum'} ·
                  Keputusan tepat kasus berantai: {caseOptimal}/{CASE_STUDY_STEPS.length}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-3 no-print">
            <button
              type="button"
              onClick={() => {
                onResetQuiz();
                setStreak(0);
                setQuestionIdx(0);
                setShowReport(false);
              }}
              className="inline-flex items-center gap-1.5 min-h-9 px-3.5 py-1.5 rounded-lg border border-hairline bg-surface text-xs font-semibold text-ink-secondary hover:text-ink hover:bg-surface-muted cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Ulangi Duel</span>
            </button>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopyReport}
                className="inline-flex items-center gap-1.5 min-h-9 px-4 py-1.5 rounded-lg border border-hairline bg-surface text-xs font-semibold text-ink hover:bg-surface-muted cursor-pointer whitespace-nowrap"
              >
                {copiedReport ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-safe" aria-hidden="true" />
                    <span className="text-safe">Rapor Tersalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Salin Rapor</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 min-h-9 px-4 py-1.5 rounded-lg bg-accent text-white text-xs font-semibold hover:bg-accent-hover cursor-pointer whitespace-nowrap"
              >
                <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Cetak / Simpan PDF</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
