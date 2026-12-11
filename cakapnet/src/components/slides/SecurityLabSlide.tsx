import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  ChevronRight,
  Eye,
  EyeOff,
  Flame,
  Lock,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import {motion} from 'motion/react';
import {useEffect, useMemo, useRef, useState} from 'react';
import {PASSPHRASE_WORDS, PHISHING_CASES} from '../../data/content';
import {playBotTick, playCorrectChime, playSilkPluck, playWrongBuzz} from '../../three/audio';

interface SecurityLabSlideProps {
  phishingResults: Record<string, boolean>;
  strongPasswordForged: boolean;
  onRecordPhishing: (caseId: string, correct: boolean, xpEarned: number) => void;
  onForgeStrongPassword: () => void;
}

interface PasswordAnalysis {
  score: number;
  label: string;
  tone: 'danger' | 'warn' | 'safe';
  crackEstimate: string;
  checks: Array<{label: string; passed: boolean}>;
}

interface BotSimState {
  status: 'idle' | 'running' | 'cracked' | 'blocked';
  step: number; // 0..10
  attempts: number;
  guess: string;
  elapsedLabel: string;
}

const FAKE_WORDS = [
  'admin',
  'juara',
  'smp08',
  'bintang',
  'pelajar',
  'rahasia',
  'qwerty',
  '2012',
  'kucing',
  'garuda',
  'nusantara',
  'kelas7a',
];
const FAKE_GLYPHS = 'abcdefghjkmnpqrstuvwxyz23456789!@#&';

function makeFakeGuess(targetLength: number, tick: number): string {
  if (tick % 3 === 0) {
    const base = FAKE_WORDS[(tick * 7) % FAKE_WORDS.length];
    return `${base}${(10 + ((tick * 37) % 89)).toString()}`;
  }
  const len = Math.max(8, Math.min(targetLength || 10, 20));
  let out = '';
  for (let i = 0; i < len; i += 1) {
    out += FAKE_GLYPHS[(tick * 13 + i * 19) % FAKE_GLYPHS.length];
  }
  return out;
}

function analyzePassword(value: string): PasswordAnalysis {
  const hasLength = value.length >= 12;
  const hasUpper = /[A-Z]/.test(value);
  const hasLower = /[a-z]/.test(value);
  const hasNumber = /[0-9]/.test(value);
  const hasSymbol = /[^A-Za-z0-9]/.test(value);
  const commonWeak = /(1234|password|qwerty|admin|2010|2011|2012|2013)/i.test(value);

  const checks = [
    {label: 'Minimal 12 karakter', passed: hasLength},
    {label: 'Huruf kapital (A–Z)', passed: hasUpper},
    {label: 'Huruf kecil (a–z)', passed: hasLower},
    {label: 'Angka (0–9)', passed: hasNumber},
    {label: 'Simbol (!, -, @, #)', passed: hasSymbol},
  ];

  if (!value) {
    return {score: 0, label: 'Belum diisi', tone: 'warn', crackEstimate: '—', checks};
  }

  let charset = 0;
  if (hasLower) charset += 26;
  if (hasUpper) charset += 26;
  if (hasNumber) charset += 10;
  if (hasSymbol) charset += 32;

  const entropy = value.length * Math.log2(Math.max(charset, 1)) - (commonWeak ? 20 : 0);

  if (entropy < 36 || value.length < 8) {
    return {score: 1, label: 'Lemah', tone: 'danger', crackEstimate: 'Kurang dari beberapa menit', checks};
  }
  if (entropy < 55) {
    return {score: 2, label: 'Sedang', tone: 'warn', crackEstimate: 'Beberapa hari – minggu', checks};
  }
  if (entropy < 75) {
    return {score: 3, label: 'Kuat', tone: 'safe', crackEstimate: 'Puluhan tahun', checks};
  }
  return {score: 4, label: 'Sangat Kuat', tone: 'safe', crackEstimate: 'Ratusan tahun lebih', checks};
}

function generatePassphrase(wordCount: number): string {
  const pool = [...PASSPHRASE_WORDS];
  const chosen: string[] = [];
  for (let i = 0; i < wordCount; i += 1) {
    const idx = Math.floor(Math.random() * pool.length);
    const word = pool.splice(idx, 1)[0];
    chosen.push(word.charAt(0).toUpperCase() + word.slice(1));
  }
  const symbols = ['!', '#', '@', '&'];
  const sym = symbols[Math.floor(Math.random() * symbols.length)];
  const num = Math.floor(10 + Math.random() * 89);
  return `${chosen.join('-')}${sym}${num}`;
}

const IDLE_SIM: BotSimState = {
  status: 'idle',
  step: 0,
  attempts: 0,
  guess: '—',
  elapsedLabel: '',
};

export function SecurityLabSlide({
  phishingResults,
  strongPasswordForged,
  onRecordPhishing,
  onForgeStrongPassword,
}: SecurityLabSlideProps) {
  const [tab, setTab] = useState<'url' | 'password'>('url');
  const [caseIndex, setCaseIndex] = useState(0);
  const [selectedSegIdx, setSelectedSegIdx] = useState<number>(2);
  const [pickedByCase, setPickedByCase] = useState<Record<string, 'aman' | 'phishing'>>({});
  const [streak, setStreak] = useState(0);

  const [samplePassword, setSamplePassword] = useState('smpjuara123');
  const [showPassword, setShowPassword] = useState(true);
  const [wordCount, setWordCount] = useState(3);
  const [botSim, setBotSim] = useState<BotSimState>(IDLE_SIM);
  const simTimerRef = useRef<number | null>(null);

  const stopBotSim = () => {
    if (simTimerRef.current !== null) {
      window.clearInterval(simTimerRef.current);
      simTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => stopBotSim();
  }, []);

  const activeCase = PHISHING_CASES[caseIndex];
  const activeSegment = activeCase.segments[selectedSegIdx] ?? activeCase.segments[0];
  const picked = pickedByCase[activeCase.id];
  const isCorrect = picked === activeCase.verdict;

  const pwAnalysis = useMemo(() => analyzePassword(samplePassword), [samplePassword]);

  const handleSelectCase = (idx: number) => {
    setCaseIndex(idx);
    setSelectedSegIdx(2);
    playSilkPluck(true, 480);
  };

  const handleSelectSegment = (idx: number) => {
    setSelectedSegIdx(idx);
    playSilkPluck(true, 460 + idx * 60);
  };

  const handleVerdict = (choice: 'aman' | 'phishing') => {
    const alreadyPicked = Boolean(pickedByCase[activeCase.id]);
    const alreadySaved = phishingResults[activeCase.id] !== undefined;
    const correct = choice === activeCase.verdict;
    setPickedByCase((prev) => ({...prev, [activeCase.id]: choice}));

    if (!alreadyPicked) {
      const nextStreak = correct ? streak + 1 : 0;
      setStreak(nextStreak);
      if (correct) {
        playCorrectChime(nextStreak);
      } else {
        playWrongBuzz();
      }
      const xp = alreadySaved ? 0 : correct ? 25 + nextStreak * 5 : 5;
      onRecordPhishing(activeCase.id, correct, xp);
    } else if (correct) {
      playCorrectChime(1);
    } else {
      playWrongBuzz();
    }
  };

  const updatePassword = (next: string, fromGenerator = false) => {
    stopBotSim();
    setBotSim(IDLE_SIM);
    setSamplePassword(next);
    if (fromGenerator) {
      playSilkPluck(true, 640);
    }
    const result = analyzePassword(next);
    if (result.score >= 3) {
      onForgeStrongPassword();
    }
  };

  const handleRunBotAttack = () => {
    if (!samplePassword.trim() || botSim.status === 'running') return;
    stopBotSim();
    const target = samplePassword;
    const analysis = analyzePassword(target);
    const totalTicks = analysis.score === 1 ? 14 : analysis.score === 2 ? 20 : 24;
    let tick = 0;

    setBotSim({
      status: 'running',
      step: 1,
      attempts: 120,
      guess: makeFakeGuess(target.length, 1),
      elapsedLabel: '',
    });

    simTimerRef.current = window.setInterval(() => {
      tick += 1;
      if (tick % 2 === 1) {
        playBotTick();
      }
      const ratio = tick / totalTicks;

      if (tick < totalTicks) {
        const progressStep =
          analysis.score >= 3
            ? Math.min(2, Math.max(1, Math.ceil(ratio * 2)))
            : Math.min(9, Math.max(1, Math.ceil(ratio * 9)));
        const attemptRate = analysis.score === 1 ? 840 : analysis.score === 2 ? 4250 : 18900;
        setBotSim({
          status: 'running',
          step: progressStep,
          attempts: tick * attemptRate + ((tick * 173) % 410),
          guess: makeFakeGuess(target.length, tick),
          elapsedLabel: '',
        });
        return;
      }

      stopBotSim();
      if (analysis.score >= 3) {
        playCorrectChime(4);
        onForgeStrongPassword();
        setBotSim({
          status: 'blocked',
          step: 1,
          attempts: totalTicks * 18900 + 642,
          guess: makeFakeGuess(target.length, tick),
          elapsedLabel: analysis.crackEstimate,
        });
      } else {
        playWrongBuzz();
        setBotSim({
          status: 'cracked',
          step: 10,
          attempts:
            analysis.score === 1 ? totalTicks * 840 + 91 : totalTicks * 4250 + 318,
          guess: target,
          elapsedLabel: analysis.score === 1 ? '0,8 detik (simulasi)' : '2,1 hari (simulasi)',
        });
      }
    }, 95);
  };

  const solvedUrlCount = Object.keys(phishingResults).length;

  return (
    <section
      aria-label="Jembatan Tautan: Bedah phishing dan tempa sandi"
      className="h-full w-full flex flex-col gap-4 px-6 py-4 lg:px-10 lg:py-5 min-h-0"
    >
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-hairline pb-3 shrink-0">
        <div>
          <p className="text-xs text-ink-muted">Simpul 04 · Jembatan Tautan · 14 menit</p>
          <h2 className="text-xl lg:text-2xl font-bold tracking-tight text-ink">
            Bedah Phishing &amp; Uji Serangan Bot
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          {tab === 'url' && streak >= 2 && (
            <span className="inline-flex items-center gap-1 text-xs font-bold text-warn tabular-nums">
              <Flame className="h-4 w-4" aria-hidden="true" />
              <span>Kombo ×{streak}</span>
            </span>
          )}

          <div className="inline-flex items-center p-1 rounded-lg bg-surface-muted gap-1">
            <button
              type="button"
              onClick={() => setTab('url')}
              className={`px-3.5 py-1.5 rounded-md text-xs font-semibold tabular-nums transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                tab === 'url' ? 'bg-surface text-ink' : 'text-ink-secondary hover:text-ink'
              }`}
            >
              Uji Tautan ({solvedUrlCount}/{PHISHING_CASES.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('password')}
              className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                tab === 'password' ? 'bg-surface text-ink' : 'text-ink-secondary hover:text-ink'
              }`}
            >
              Tempa Sandi {strongPasswordForged ? '· Selesai' : ''}
            </button>
          </div>
        </div>
      </div>

      {tab === 'url' ? (
        <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
          <div className="md:col-span-7 flex flex-col justify-between gap-4 rounded-xl border border-hairline bg-surface p-5 min-h-0 overflow-y-auto">
            <div className="space-y-4">
              <div className="inline-flex flex-wrap items-center p-1 rounded-lg bg-surface-muted gap-1">
                {PHISHING_CASES.map((item, idx) => {
                  const res = phishingResults[item.id];
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectCase(idx)}
                      className={`px-2.5 py-1.5 rounded-md text-xs font-semibold tabular-nums transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        idx === caseIndex
                          ? 'bg-surface text-ink'
                          : 'text-ink-secondary hover:text-ink'
                      }`}
                    >
                      #{idx + 1}
                      {res === true ? ' · Benar' : res === false ? ' · Salah' : ''}
                    </button>
                  );
                })}
              </div>

              <div className="rounded-lg bg-surface-muted p-4 space-y-1.5">
                <p className="text-xs text-ink-muted">
                  {activeCase.context} · Pengirim: {activeCase.sender}
                </p>
                <p className="text-sm lg:text-base text-ink leading-relaxed">
                  &ldquo;{activeCase.message}&rdquo;
                </p>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold text-ink">
                  Klik setiap bagian alamat URL untuk membedah pemilik aslinya
                </p>
                <div className="flex flex-wrap items-center gap-1 rounded-lg bg-surface-muted p-3 font-mono text-xs lg:text-sm">
                  <Lock className="h-3.5 w-3.5 text-ink-muted mr-1 shrink-0" aria-hidden="true" />
                  {activeCase.segments.map((seg, idx) => {
                    const selected = idx === selectedSegIdx;
                    return (
                      <button
                        key={seg.label}
                        type="button"
                        onClick={() => handleSelectSegment(idx)}
                        className={`px-2 py-1 rounded-md transition-colors cursor-pointer break-all text-left ${
                          selected
                            ? seg.suspicious
                              ? 'bg-danger text-white font-semibold'
                              : 'bg-accent text-white font-semibold'
                            : 'bg-surface text-ink hover:bg-canvas'
                        }`}
                      >
                        {seg.value}
                      </button>
                    );
                  })}
                </div>

                <div className="rounded-lg bg-surface-muted/70 p-4 space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-ink">
                      {activeSegment.label}: <span className="font-mono">{activeSegment.value}</span>
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 font-semibold whitespace-nowrap ${
                        activeSegment.suspicious ? 'text-danger' : 'text-safe'
                      }`}
                    >
                      {activeSegment.suspicious ? (
                        <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>{activeSegment.suspicious ? 'Tanda waspada' : 'Terlihat normal'}</span>
                    </span>
                  </div>
                  <p className="text-xs lg:text-sm text-ink-secondary leading-relaxed">
                    {activeSegment.note}
                  </p>
                </div>
              </div>
            </div>

            <p className="text-xs text-ink-muted">
              Tips: baca domain tepat di sebelah kiri garis miring tunggal pertama (/).
            </p>
          </div>

          <div className="md:col-span-5 flex flex-col justify-between gap-4 rounded-xl border border-hairline bg-surface p-5 min-h-0">
            <div className="space-y-3">
              <h3 className="text-base font-bold text-ink">Struktur Alamat</h3>
              <div className="divide-y divide-hairline text-xs">
                {activeCase.segments.map((seg, idx) => (
                  <button
                    key={seg.label}
                    type="button"
                    onClick={() => handleSelectSegment(idx)}
                    className={`w-full flex items-center justify-between gap-3 py-2.5 text-left transition-colors cursor-pointer ${
                      idx === selectedSegIdx ? 'text-accent font-semibold' : 'text-ink-secondary hover:text-ink'
                    }`}
                  >
                    <span>{seg.label}</span>
                    <span className="font-mono text-ink truncate max-w-[180px]">{seg.value}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="border-t border-hairline pt-4 space-y-3">
              <p className="text-xs font-semibold text-ink">Apakah tautan ini aman dibuka?</p>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => handleVerdict('aman')}
                  className={`inline-flex items-center justify-center gap-1.5 min-h-10 px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    picked === 'aman'
                      ? 'bg-safe text-white'
                      : 'border border-hairline bg-surface text-ink hover:bg-safe-soft hover:text-safe'
                  }`}
                >
                  <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Aman Dibuka</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleVerdict('phishing')}
                  className={`inline-flex items-center justify-center gap-1.5 min-h-10 px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    picked === 'phishing'
                      ? 'bg-danger text-white'
                      : 'border border-hairline bg-surface text-ink hover:bg-danger-soft hover:text-danger'
                  }`}
                >
                  <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Phishing</span>
                </button>
              </div>

              {picked && (
                <motion.div
                  key={`${activeCase.id}-${picked}`}
                  initial={{opacity: 0, y: 6, scale: 0.98}}
                  animate={{opacity: 1, y: 0, scale: 1}}
                  transition={{duration: 0.2}}
                  className={`rounded-lg p-3.5 space-y-1.5 ${
                    isCorrect ? 'bg-safe-soft' : 'bg-danger-soft'
                  }`}
                >
                  <div
                    className={`flex items-center gap-1.5 text-xs font-semibold ${
                      isCorrect ? 'text-safe' : 'text-danger'
                    }`}
                  >
                    {isCorrect ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    ) : (
                      <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    )}
                    <span>
                      {isCorrect
                        ? 'Keputusan tepat'
                        : `Hati-hati · Tautan ini tergolong ${activeCase.verdict}`}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-ink-secondary">
                    {activeCase.explanation}
                  </p>
                  {caseIndex < PHISHING_CASES.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => handleSelectCase(caseIndex + 1)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-ink hover:text-accent cursor-pointer"
                    >
                      <span>Tautan Berikutnya</span>
                      <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setTab('password')}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:text-accent-hover cursor-pointer"
                    >
                      <span>Lanjut ke Duel Bot Sandi</span>
                      <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </motion.div>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
          <div className="md:col-span-7 flex flex-col justify-between gap-4 rounded-xl border border-hairline bg-surface p-5 min-h-0 overflow-y-auto">
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-bold text-ink">
                  Misi: Buat Bot Penebak Menyerah!
                </h3>
                <p className="text-xs lg:text-sm text-ink-secondary mt-0.5">
                  Semua hitungan berjalan lokal di browser. Gunakan kata sandi percobaan, jangan
                  memasukkan sandi akun aslimu.
                </p>
              </div>

              <div className="space-y-2">
                <label htmlFor="trial-password" className="text-xs font-semibold text-ink block">
                  Kata sandi percobaan
                </label>
                <div className="flex items-center gap-2">
                  <input
                    id="trial-password"
                    type={showPassword ? 'text' : 'password'}
                    value={samplePassword}
                    onChange={(e) => updatePassword(e.target.value)}
                    placeholder="Ketik contoh frasa sandi..."
                    className="flex-1 min-h-11 px-3.5 py-2 rounded-lg border border-hairline bg-canvas font-mono text-sm text-ink"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                    className="inline-flex items-center justify-center min-h-11 min-w-11 rounded-lg border border-hairline bg-surface text-ink-secondary hover:text-ink cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                  <span className="text-ink-muted">Uji cepat:</span>
                  {['12082012', 'smpjuara123', 'Batik-Lentera-Awan#62'].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => updatePassword(preset, true)}
                      className="font-mono px-2.5 py-1 rounded-md bg-surface-muted text-ink hover:bg-hairline/70 transition-colors cursor-pointer"
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              {/* Interactive bot cracker battle strip */}
              <div className="rounded-xl bg-[#0C1824] text-[#E6F1FA] p-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-2 text-xs font-semibold">
                    <Bot className="h-4 w-4 text-[#38BDF8]" aria-hidden="true" />
                    <span>Arena Simulasi Bot Penebak</span>
                  </div>
                  <button
                    type="button"
                    disabled={!samplePassword.trim() || botSim.status === 'running'}
                    onClick={handleRunBotAttack}
                    className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-[#D97706] hover:bg-[#B45309] disabled:opacity-45 text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer disabled:cursor-not-allowed"
                  >
                    <Bot className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {botSim.status === 'running'
                        ? 'Bot Menyerang...'
                        : 'Simulasikan Serangan Bot'}
                    </span>
                  </button>
                </div>

                <div className="flex items-center justify-between gap-3 rounded-lg bg-[#081018] px-3 py-2 font-mono text-xs">
                  <span className="text-[#94A3B8] truncate">
                    Tebakan: <span className="text-white">{botSim.guess}</span>
                  </span>
                  <span className="tabular-nums text-[#38BDF8] shrink-0">
                    {botSim.attempts.toLocaleString('id-ID')} coba
                  </span>
                </div>

                <div className="grid grid-cols-10 gap-1" aria-hidden="true">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((seg) => (
                    <div
                      key={seg}
                      className={`h-2 rounded-sm transition-colors ${
                        seg <= botSim.step
                          ? botSim.status === 'blocked'
                            ? 'bg-[#10B981]'
                            : 'bg-[#EF4444]'
                          : 'bg-[#1F3A4D]'
                      }`}
                    />
                  ))}
                </div>

                {botSim.status === 'cracked' && (
                  <p className="text-xs text-[#FCA5A5] leading-relaxed">
                    Jebol dalam {botSim.elapsedLabel}! Tambahkan kata acak, huruf kapital, angka,
                    dan simbol supaya bot kewalahan.
                  </p>
                )}
                {botSim.status === 'blocked' && (
                  <p className="text-xs text-[#6EE7B7] leading-relaxed">
                    Bot menyerah! Tebakan macet di bawah 1%. Perkiraan waktu tebak nyata:{' '}
                    {botSim.elapsedLabel}.
                  </p>
                )}
                {botSim.status === 'idle' && (
                  <p className="text-xs text-[#94A3B8]">
                    Klik &ldquo;Simulasikan Serangan Bot&rdquo; untuk menguji seberapa cepat mesin
                    menebak sandi percobaanmu.
                  </p>
                )}
              </div>
            </div>

            <div className="border-t border-hairline pt-3.5 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1 min-w-[180px] flex-1">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="word-count-slider" className="font-semibold text-ink">
                    Jumlah kata frasa sandi
                  </label>
                  <span className="font-mono tabular-nums text-ink">{wordCount} kata</span>
                </div>
                <input
                  id="word-count-slider"
                  type="range"
                  min={3}
                  max={5}
                  step={1}
                  value={wordCount}
                  onChange={(e) => setWordCount(Number(e.target.value))}
                  className="w-full accent-accent cursor-pointer"
                />
              </div>
              <button
                type="button"
                onClick={() => updatePassword(generatePassphrase(wordCount), true)}
                className="inline-flex items-center gap-2 min-h-10 px-4 py-2 rounded-lg bg-accent text-white text-xs font-semibold hover:bg-accent-hover transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Buat Frasa Baru</span>
              </button>
            </div>
          </div>

          <div className="md:col-span-5 flex flex-col justify-between gap-4 rounded-xl border border-hairline bg-surface p-5 min-h-0">
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs">
                <h3 className="text-base font-bold text-ink">Kekuatan Sandi</h3>
                <span
                  className={`font-semibold ${
                    pwAnalysis.tone === 'safe'
                      ? 'text-safe'
                      : pwAnalysis.tone === 'warn'
                        ? 'text-warn'
                        : 'text-danger'
                  }`}
                >
                  {pwAnalysis.label} · {samplePassword.length} kar
                </span>
              </div>

              <div className="grid grid-cols-4 gap-2" aria-hidden="true">
                {[1, 2, 3, 4].map((step) => (
                  <div
                    key={step}
                    className={`h-2 rounded-full transition-colors ${
                      step <= pwAnalysis.score
                        ? pwAnalysis.tone === 'safe'
                          ? 'bg-safe'
                          : pwAnalysis.tone === 'warn'
                            ? 'bg-warn'
                            : 'bg-danger'
                        : 'bg-surface-muted'
                    }`}
                  />
                ))}
              </div>

              <ul className="divide-y divide-hairline text-sm">
                {pwAnalysis.checks.map((item) => (
                  <li key={item.label} className="flex items-center justify-between gap-3 py-2.5">
                    <span className="text-xs lg:text-sm text-ink-secondary">{item.label}</span>
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-semibold whitespace-nowrap ${
                        item.passed ? 'text-safe' : 'text-ink-muted'
                      }`}
                    >
                      {item.passed ? (
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <XCircle className="h-4 w-4" aria-hidden="true" />
                      )}
                      <span>{item.passed ? 'Terpenuhi' : 'Belum'}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div
              className={`rounded-lg p-4 space-y-1 text-xs ${
                strongPasswordForged ? 'bg-safe-soft' : 'bg-surface-muted'
              }`}
            >
              <p className={`font-semibold ${strongPasswordForged ? 'text-safe' : 'text-ink'}`}>
                {strongPasswordForged
                  ? 'Perisai sandi berhasil ditempa'
                  : 'Status perisai: belum kuat'}
              </p>
              <p className="text-ink-secondary leading-relaxed">
                {strongPasswordForged
                  ? 'Kamu sudah berhasil membentuk frasa sandi tangguh. Selesaikan juga minimal 4 analisis tautan untuk menuntaskan simpul ini.'
                  : 'Coba serang sandi lemah dulu dengan bot, lalu buat frasa sandi kuat hingga bot menyerah.'}
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
