import * as Tone from 'tone';

let toneReady = false;

async function ensureAudio(enabled: boolean): Promise<boolean> {
  if (!enabled) return false;
  try {
    if (!toneReady) {
      await Tone.start();
      toneReady = true;
    }
    return true;
  } catch {
    return false;
  }
}

export async function playClick(enabled: boolean): Promise<void> {
  if (!(await ensureAudio(enabled))) return;
  try {
    const synth = new Tone.Synth({
      oscillator: { type: 'triangle' },
      envelope: { attack: 0.005, decay: 0.08, sustain: 0, release: 0.05 },
    }).toDestination();
    synth.volume.value = -10;
    synth.triggerAttackRelease('C5', '32n');
    setTimeout(() => synth.dispose(), 300);
  } catch {
    // Ignore audio context errors on restricted browsers
  }
}

export async function playSuccess(enabled: boolean): Promise<void> {
  if (!(await ensureAudio(enabled))) return;
  try {
    const synth = new Tone.PolySynth(Tone.Synth).toDestination();
    synth.volume.value = -8;
    const now = Tone.now();
    synth.triggerAttackRelease('C5', '16n', now);
    synth.triggerAttackRelease('E5', '16n', now + 0.09);
    synth.triggerAttackRelease('G5', '8n', now + 0.18);
    setTimeout(() => synth.dispose(), 800);
  } catch {
    // Ignore audio context errors
  }
}

export async function playError(enabled: boolean): Promise<void> {
  if (!(await ensureAudio(enabled))) return;
  try {
    const synth = new Tone.Synth({ oscillator: { type: 'sawtooth' } }).toDestination();
    synth.volume.value = -14;
    const now = Tone.now();
    synth.triggerAttackRelease('E3', '16n', now);
    synth.triggerAttackRelease('C3', '8n', now + 0.12);
    setTimeout(() => synth.dispose(), 500);
  } catch {
    // Ignore audio context errors
  }
}

export async function playKickSound(enabled: boolean): Promise<void> {
  if (!(await ensureAudio(enabled))) return;
  try {
    const mem = new Tone.MembraneSynth().toDestination();
    mem.volume.value = -6;
    mem.triggerAttackRelease('G2', '16n');
    setTimeout(() => mem.dispose(), 400);
  } catch {
    // Ignore audio context errors
  }
}

export async function playGoalFanfare(enabled: boolean): Promise<void> {
  if (!(await ensureAudio(enabled))) return;
  try {
    const synth = new Tone.PolySynth(Tone.Synth).toDestination();
    synth.volume.value = -6;
    const now = Tone.now();
    synth.triggerAttackRelease('C5', '16n', now);
    synth.triggerAttackRelease('E5', '16n', now + 0.1);
    synth.triggerAttackRelease('G5', '16n', now + 0.2);
    synth.triggerAttackRelease(['C5', 'E5', 'G5', 'C6'], '4n', now + 0.32);
    setTimeout(() => synth.dispose(), 1200);
  } catch {
    // Ignore audio context errors
  }
}

export function speakIndonesian(text: string, enabled: boolean): void {
  if (!enabled || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'id-ID';
    utter.rate = 1.02;
    utter.pitch = 1.1;
    window.speechSynthesis.speak(utter);
  } catch {
    // Ignore speech synthesis errors
  }
}

export function stopSpeech(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore
    }
  }
}
