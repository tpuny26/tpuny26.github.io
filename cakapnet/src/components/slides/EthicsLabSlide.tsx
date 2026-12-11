import {AlertTriangle, CheckCircle2, Minus, Send, XCircle} from 'lucide-react';
import {motion} from 'motion/react';
import {useEffect, useMemo, useRef, useState} from 'react';
import {ETHICS_SCENARIOS, THINK_LABELS, evaluateNetiquette} from '../../data/content';
import {playCorrectChime, playSendPop, playWrongBuzz} from '../../three/audio';
import type {ThinkKey} from '../../types/learning';

interface EthicsLabSlideProps {
  completedIds: string[];
  netiquetteDraft: string;
  netiquetteSent: boolean;
  studentName: string;
  onCompleteScenario: (scenarioId: string, xpEarned: number) => void;
  onUpdateNetiquette: (value: string) => void;
  onSendNetiquette: (xpEarned: number) => void;
}

const THINK_ORDER: ThinkKey[] = ['T', 'H', 'I', 'N', 'K'];

export function EthicsLabSlide({
  completedIds,
  netiquetteDraft,
  netiquetteSent,
  studentName,
  onCompleteScenario,
  onUpdateNetiquette,
  onSendNetiquette,
}: EthicsLabSlideProps) {
  const [tab, setTab] = useState<'chat' | 'netiquette'>('chat');
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [chosenByScenario, setChosenByScenario] = useState<Record<string, string>>({});
  const [teacherReplyState, setTeacherReplyState] = useState<'none' | 'approved' | 'nudge'>(
    netiquetteSent ? 'approved' : 'none',
  );
  const replyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (replyTimerRef.current !== null) {
        window.clearTimeout(replyTimerRef.current);
      }
    };
  }, []);

  const scenario = ETHICS_SCENARIOS[scenarioIdx];
  const chosenId = chosenByScenario[scenario.id];
  const chosenOption = scenario.options.find((o) => o.id === chosenId);

  const checks = useMemo(() => evaluateNetiquette(netiquetteDraft), [netiquetteDraft]);
  const passedCount = checks.filter((c) => c.passed).length;

  const harmonyScore = useMemo(() => {
    let score = 50;
    for (const item of ETHICS_SCENARIOS) {
      const cid = chosenByScenario[item.id];
      const opt = item.options.find((o) => o.id === cid);
      if (!opt) continue;
      if (opt.rating === 'bijak') score += 20;
      else if (opt.rating === 'kurang') score -= 10;
      else score -= 25;
    }
    return Math.max(0, Math.min(100, score));
  }, [chosenByScenario]);

  const harmonyBlocks = Math.round(harmonyScore / 10);
  const harmonyLabel =
    harmonyScore >= 70 ? 'Kondusif' : harmonyScore >= 40 ? 'Netral' : 'Memanas';

  const handleChoose = (optionId: string) => {
    const opt = scenario.options.find((o) => o.id === optionId);
    const firstTime = !completedIds.includes(scenario.id);
    setChosenByScenario((prev) => ({...prev, [scenario.id]: optionId}));
    playSendPop();

    if (replyTimerRef.current !== null) {
      window.clearTimeout(replyTimerRef.current);
    }
    replyTimerRef.current = window.setTimeout(() => {
      if (opt?.rating === 'bijak') {
        playCorrectChime(2);
      } else if (opt?.rating === 'buruk') {
        playWrongBuzz();
      }
    }, 150);

    const xp = firstTime ? (opt?.rating === 'bijak' ? 30 : 12) : 0;
    onCompleteScenario(scenario.id, xp);
  };

  const handleDraftChange = (val: string) => {
    onUpdateNetiquette(val);
    if (teacherReplyState !== 'none') {
      setTeacherReplyState('none');
    }
  };

  const handleSendToTeacher = () => {
    if (netiquetteDraft.trim().length < 8) return;
    playSendPop();
    if (passedCount >= 3) {
      setTeacherReplyState('approved');
      onSendNetiquette(netiquetteSent ? 0 : 40);
      if (replyTimerRef.current !== null) {
        window.clearTimeout(replyTimerRef.current);
      }
      replyTimerRef.current = window.setTimeout(() => playCorrectChime(3), 160);
    } else {
      setTeacherReplyState('nudge');
      if (replyTimerRef.current !== null) {
        window.clearTimeout(replyTimerRef.current);
      }
      replyTimerRef.current = window.setTimeout(() => playWrongBuzz(), 160);
    }
  };

  const firstName = studentName.trim().split(/\s+/)[0] || 'Nak';

  return (
    <section
      aria-label="Balai Gema: Etika chat dan bengkel netiket"
      className="h-full w-full flex flex-col gap-4 px-6 py-4 lg:px-10 lg:py-5 min-h-0"
    >
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-hairline pb-3 shrink-0">
        <div>
          <p className="text-xs text-ink-muted">Simpul 05 · Balai Gema · 10 menit</p>
          <h2 className="text-xl lg:text-2xl font-bold tracking-tight text-ink">
            Etika Chat &amp; Bengkel Netiket
          </h2>
        </div>

        <div className="inline-flex items-center p-1 rounded-lg bg-surface-muted gap-1">
          <button
            type="button"
            onClick={() => setTab('chat')}
            className={`px-3.5 py-1.5 rounded-md text-xs font-semibold tabular-nums transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              tab === 'chat' ? 'bg-surface text-ink' : 'text-ink-secondary hover:text-ink'
            }`}
          >
            Simulasi T.H.I.N.K. ({completedIds.length}/{ETHICS_SCENARIOS.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('netiquette')}
            className={`px-3.5 py-1.5 rounded-md text-xs font-semibold tabular-nums transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              tab === 'netiquette' ? 'bg-surface text-ink' : 'text-ink-secondary hover:text-ink'
            }`}
          >
            Bengkel Netiket ({passedCount}/4)
          </button>
        </div>
      </div>

      {tab === 'chat' ? (
        <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
          <div className="md:col-span-6 flex flex-col justify-between gap-3.5 rounded-xl border border-hairline bg-surface p-5 min-h-0 overflow-y-auto">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center p-1 rounded-lg bg-surface-muted gap-1">
                  {ETHICS_SCENARIOS.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setScenarioIdx(idx)}
                      className={`px-2.5 py-1 rounded-md text-xs font-semibold tabular-nums transition-colors whitespace-nowrap cursor-pointer ${
                        idx === scenarioIdx
                          ? 'bg-surface text-ink'
                          : 'text-ink-secondary hover:text-ink'
                      }`}
                    >
                      Kasus {idx + 1}
                      {completedIds.includes(item.id) ? ' · Selesai' : ''}
                    </button>
                  ))}
                </div>
              </div>

              <div className="border-b border-hairline pb-2">
                <h3 className="text-base font-bold text-ink">{scenario.groupName}</h3>
                <p className="text-xs text-ink-secondary mt-0.5">{scenario.context}</p>
              </div>

              <div className="space-y-2 py-0.5">
                {scenario.messages.map((msg) => (
                  <div
                    key={`${msg.sender}-${msg.time}`}
                    className="max-w-[88%] rounded-xl bg-surface-muted px-4 py-2 space-y-0.5"
                  >
                    <p className="text-[11px] font-semibold text-ink">
                      {msg.sender}{' '}
                      <span className="font-normal text-ink-muted tabular-nums">· {msg.time}</span>
                    </p>
                    <p className="text-xs lg:text-sm text-ink-secondary leading-snug">{msg.text}</p>
                  </div>
                ))}

                {chosenOption && (
                  <motion.div
                    key={chosenOption.id}
                    initial={{opacity: 0, y: 8, scale: 0.97}}
                    animate={{opacity: 1, y: 0, scale: 1}}
                    transition={{duration: 0.2}}
                    className="space-y-1.5"
                  >
                    <div className="ml-auto max-w-[88%] rounded-xl bg-accent text-white px-4 py-2 space-y-0.5">
                      <p className="text-[11px] font-semibold text-white/85">Kamu · Baru saja</p>
                      <p className="text-xs lg:text-sm leading-snug">{chosenOption.text}</p>
                    </div>
                    <p className="text-center text-xs text-ink-muted py-0.5">
                      {chosenOption.replyReaction}
                    </p>
                  </motion.div>
                )}
              </div>
            </div>

            <div className="space-y-1.5 border-t border-hairline pt-2.5">
              <p className="text-xs font-semibold text-ink">
                {chosenOption ? 'Bandingkan balasan lain:' : 'Pilih balasan yang akan dikirim:'}
              </p>
              {scenario.options.map((opt) => {
                const selected = opt.id === chosenId;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleChoose(opt.id)}
                    className={`w-full text-left px-3.5 py-2 rounded-lg text-xs leading-snug transition-colors cursor-pointer ${
                      selected
                        ? 'bg-accent-soft text-ink font-semibold'
                        : 'bg-surface-muted/75 text-ink-secondary hover:bg-surface-muted hover:text-ink'
                    }`}
                  >
                    {opt.text}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="md:col-span-6 flex flex-col justify-between gap-4 rounded-xl border border-hairline bg-surface p-5 min-h-0 overflow-y-auto">
            <div className="space-y-3.5">
              {/* Live Group Harmony Meter */}
              <div className="rounded-lg bg-surface-muted p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-ink">Harmoni Grup Kelas</span>
                  <span
                    className={`font-mono font-bold tabular-nums ${
                      harmonyScore >= 70
                        ? 'text-safe'
                        : harmonyScore >= 40
                          ? 'text-warn'
                          : 'text-danger'
                    }`}
                  >
                    {harmonyScore}% · {harmonyLabel}
                  </span>
                </div>
                <div className="grid grid-cols-10 gap-1" aria-hidden="true">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((seg) => (
                    <div
                      key={seg}
                      className={`h-2 rounded-sm transition-colors ${
                        seg <= harmonyBlocks
                          ? harmonyScore >= 70
                            ? 'bg-safe'
                            : harmonyScore >= 40
                              ? 'bg-warn'
                              : 'bg-danger'
                          : 'bg-canvas'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <h3 className="text-base font-bold text-ink">Filter Sebelum Mengirim (T.H.I.N.K.)</h3>
              <div className="divide-y divide-hairline">
                {THINK_ORDER.map((key) => {
                  const info = THINK_LABELS[key];
                  const passed = chosenOption ? chosenOption.thinkPass.includes(key) : null;
                  return (
                    <div key={key} className="flex items-center justify-between gap-3 py-2">
                      <div className="flex items-baseline gap-2.5 min-w-0">
                        <span className="font-display text-lg font-bold text-accent w-5 shrink-0">
                          {key}
                        </span>
                        <div className="min-w-0">
                          <span className="text-sm font-semibold text-ink">{info.word}</span>
                          <span className="text-xs text-ink-secondary"> · {info.meaning}</span>
                        </div>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-semibold whitespace-nowrap shrink-0 ${
                          passed === true
                            ? 'text-safe'
                            : passed === false
                              ? 'text-danger'
                              : 'text-ink-muted'
                        }`}
                      >
                        {passed === true ? (
                          <>
                            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                            <span>Terpenuhi</span>
                          </>
                        ) : passed === false ? (
                          <>
                            <XCircle className="h-4 w-4" aria-hidden="true" />
                            <span>Belum</span>
                          </>
                        ) : (
                          <>
                            <Minus className="h-4 w-4" aria-hidden="true" />
                            <span>Menunggu</span>
                          </>
                        )}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="space-y-3">
              {chosenOption ? (
                <div
                  className={`rounded-lg p-3.5 space-y-1 ${
                    chosenOption.rating === 'bijak'
                      ? 'bg-safe-soft'
                      : chosenOption.rating === 'kurang'
                        ? 'bg-warn-soft'
                        : 'bg-danger-soft'
                  }`}
                >
                  <div
                    className={`flex items-center gap-1.5 text-xs font-semibold ${
                      chosenOption.rating === 'bijak'
                        ? 'text-safe'
                        : chosenOption.rating === 'kurang'
                          ? 'text-warn'
                          : 'text-danger'
                    }`}
                  >
                    {chosenOption.rating === 'bijak' ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    ) : chosenOption.rating === 'kurang' ? (
                      <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    ) : (
                      <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    )}
                    <span>Dampak · {chosenOption.ratingLabel}</span>
                  </div>
                  <p className="text-xs text-ink-secondary leading-relaxed">
                    {chosenOption.outcome}
                  </p>
                </div>
              ) : (
                <div className="rounded-lg bg-surface-muted p-3.5 text-xs text-ink-secondary leading-relaxed">
                  Pilih salah satu balasan di kiri untuk melihat dampaknya terhadap suasana grup.
                </div>
              )}

              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="text-ink-muted">Lanjut praktik kirim pesan ke Bu Guru</span>
                <button
                  type="button"
                  onClick={() => setTab('netiquette')}
                  className="font-semibold text-accent hover:text-accent-hover cursor-pointer"
                >
                  Buka Bengkel Netiket
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
          <div className="md:col-span-7 flex flex-col justify-between gap-3.5 rounded-xl border border-hairline bg-surface p-5 min-h-0 overflow-y-auto">
            <div className="space-y-3.5">
              <div className="rounded-lg bg-danger-soft/80 p-3.5 space-y-1">
                <p className="text-xs font-semibold text-danger">Pesan awal yang kurang santun</p>
                <p className="text-sm font-mono text-ink">
                  &ldquo;P bu tugasnya yg mana?? cepet dong besok dikumpulin&rdquo;
                </p>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="netiquette-input" className="text-xs font-semibold text-ink block">
                  Tulis ulang pesanmu lalu klik &ldquo;Kirim ke Bu Guru&rdquo;
                </label>
                <textarea
                  id="netiquette-input"
                  rows={4}
                  value={netiquetteDraft}
                  onChange={(e) => handleDraftChange(e.target.value)}
                  placeholder="Contoh: Selamat sore Bu, maaf mengganggu waktunya. Saya Alya dari kelas VIII-B izin bertanya halaman tugas Informatika untuk besok. Terima kasih banyak, Bu."
                  className="w-full rounded-lg border border-hairline bg-canvas p-3.5 text-sm leading-relaxed text-ink resize-none"
                />
              </div>

              <div className="flex items-center justify-between gap-3">
                <p className="text-xs text-ink-muted">
                  Tersimpan otomatis ke Rapor Petualangan di Simpul 08.
                </p>
                <button
                  type="button"
                  disabled={netiquetteDraft.trim().length < 8}
                  onClick={handleSendToTeacher}
                  className="inline-flex items-center gap-1.5 min-h-9 px-4 py-2 rounded-lg bg-accent text-white text-xs font-semibold hover:bg-accent-hover disabled:opacity-45 transition-colors whitespace-nowrap cursor-pointer disabled:cursor-not-allowed"
                >
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Kirim ke Bu Guru</span>
                </button>
              </div>
            </div>

            {netiquetteDraft.trim().length > 0 && (
              <div className="rounded-xl bg-surface-muted/80 p-3.5 space-y-2 border border-hairline">
                <p className="text-[11px] font-semibold text-ink-muted">
                  Pratinjau Chat · Bu Ratna (Guru Informatika)
                </p>
                <div className="ml-auto max-w-[88%] rounded-xl bg-accent text-white px-3.5 py-2 text-xs leading-snug">
                  {netiquetteDraft.trim()}
                </div>
                {teacherReplyState === 'approved' && (
                  <motion.div
                    initial={{opacity: 0, y: 6}}
                    animate={{opacity: 1, y: 0}}
                    className="max-w-[90%] rounded-xl bg-surface border border-hairline px-3.5 py-2 space-y-0.5 text-xs"
                  >
                    <p className="font-semibold text-safe">Bu Ratna · Baru saja</p>
                    <p className="text-ink-secondary leading-snug">
                      Selamat sore {firstName}, terima kasih sudah menghubungi dengan sangat
                      santun dan jelas. Tugasnya ada di halaman 42 bagian A ya, dikumpulkan besok
                      saat jam pertama.
                    </p>
                  </motion.div>
                )}
                {teacherReplyState === 'nudge' && (
                  <motion.div
                    initial={{opacity: 0, y: 6}}
                    animate={{opacity: 1, y: 0}}
                    className="max-w-[90%] rounded-xl bg-warn-soft px-3.5 py-2 space-y-0.5 text-xs"
                  >
                    <p className="font-semibold text-warn">Tips sebelum dikirim betulan</p>
                    <p className="text-ink-secondary leading-snug">
                      Pesanmu masih memenuhi {passedCount}/4 kriteria. Coba lengkapi salam pembuka,
                      identitas nama/kelas, maksud yang jelas, atau ucapan terima kasih lalu kirim
                      ulang.
                    </p>
                  </motion.div>
                )}
              </div>
            )}
          </div>

          <div className="md:col-span-5 flex flex-col justify-between gap-4 rounded-xl border border-hairline bg-surface p-5 min-h-0">
            <div className="space-y-3">
              <h3 className="text-base font-bold text-ink">Pemeriksa Netiket Otomatis</h3>
              <ul className="divide-y divide-hairline">
                {checks.map((check) => (
                  <li key={check.label} className="flex items-center justify-between gap-3 py-2.5">
                    <span className="text-xs lg:text-sm text-ink-secondary">{check.label}</span>
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-semibold whitespace-nowrap ${
                        check.passed ? 'text-safe' : 'text-ink-muted'
                      }`}
                    >
                      {check.passed ? (
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Minus className="h-4 w-4" aria-hidden="true" />
                      )}
                      <span>{check.passed ? 'Baik' : 'Perlu ditambah'}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div
              className={`rounded-lg p-4 text-xs leading-relaxed ${
                netiquetteSent
                  ? 'bg-safe-soft text-ink-secondary'
                  : passedCount >= 3
                    ? 'bg-accent-soft/70 text-ink-secondary'
                    : 'bg-surface-muted text-ink-secondary'
              }`}
            >
              <strong
                className={`block mb-1 ${
                  netiquetteSent ? 'text-safe' : passedCount >= 3 ? 'text-accent' : 'text-ink'
                }`}
              >
                {netiquetteSent
                  ? 'Pesan santun terkirim & dibalas Bu Guru (+40 XP)'
                  : passedCount >= 3
                    ? `Siap dikirim! (${passedCount}/4 kriteria terpenuhi)`
                    : 'Lengkapi minimal 3 kriteria di atas'}
              </strong>
              Biasakan mengirim pesan ke guru pada jam wajar dan menyertakan maksud pertanyaan secara
              singkat dalam satu pesan utuh.
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
