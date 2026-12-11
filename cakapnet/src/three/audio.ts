export type MusicMood = 'explore' | 'action' | 'mystery';

let audioCtx: AudioContext | null = null;
let musicMaster: GainNode | null = null;
let sfxMaster: GainNode | null = null;
let echoInput: DelayNode | null = null;

let schedulerId: number | null = null;
let stepCounter = 0;
let nextNoteTime = 0;
let currentMood: MusicMood = 'explore';
let musicEnabled = true;
let sfxEnabled = true;
let musicStarted = false;

// Frequencies (Hz) in cheerful D major / B minor fantasy pentatonic
const EXPLORE_CHORDS: number[][] = [
  [146.83, 220.0, 293.66, 369.99], // Dmaj
  [123.47, 185.0, 246.94, 293.66], // Bm
  [98.0, 196.0, 246.94, 293.66],   // Gmaj
  [110.0, 220.0, 277.18, 329.63],  // Amaj
];

const EXPLORE_MELODY: Array<number | null> = [
  587.33, null, 659.25, 739.99, 880.0, null, 739.99, 659.25,
  587.33, null, 493.88, 587.33, 739.99, null, null, null,
  783.99, null, 739.99, 659.25, 587.33, null, 493.88, 587.33,
  659.25, null, 739.99, 659.25, 554.37, null, 440.0, null,
];

const ACTION_BASS = [146.83, 146.83, 220.0, 146.83, 123.47, 123.47, 185.0, 123.47, 196.0, 196.0, 246.94, 196.0, 164.81, 185.0, 220.0, 277.18];

const ACTION_LEAD: Array<number | null> = [
  587.33, 739.99, 880.0, null, 739.99, 880.0, 987.77, null,
  739.99, 587.33, 493.88, 587.33, 739.99, null, 659.25, null,
  783.99, 987.77, 1174.66, null, 987.77, 783.99, 739.99, null,
  880.0, 739.99, 659.25, 739.99, 880.0, null, null, null,
];

const MYSTERY_NOTES: Array<number | null> = [
  493.88, null, null, 587.33, null, null, 698.46, null,
  659.25, null, null, null, 440.0, null, 493.88, null,
  523.25, null, null, 493.88, null, null, 369.99, null,
  493.88, null, null, null, null, null, 329.63, null,
];

function ensureAudio(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctor =
      window.AudioContext ||
      (window as unknown as {webkitAudioContext?: typeof AudioContext}).webkitAudioContext;
    if (!Ctor) return null;
    audioCtx = new Ctor();

    musicMaster = audioCtx.createGain();
    musicMaster.gain.value = musicEnabled ? 0.34 : 0.0001;
    musicMaster.connect(audioCtx.destination);

    sfxMaster = audioCtx.createGain();
    sfxMaster.gain.value = sfxEnabled ? 0.55 : 0.0001;
    sfxMaster.connect(audioCtx.destination);

    // Warm subtle stereo-like damped echo strictly for music sparkle
    const delay = audioCtx.createDelay(0.6);
    delay.delayTime.value = 0.27;
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1850;
    const feedback = audioCtx.createGain();
    feedback.gain.value = 0.28;
    const wet = audioCtx.createGain();
    wet.gain.value = 0.26;

    delay.connect(filter);
    filter.connect(feedback);
    feedback.connect(delay);
    filter.connect(wet);
    wet.connect(musicMaster);
    echoInput = delay;
  }

  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playPluckVoice(
  ctx: AudioContext,
  freq: number,
  time: number,
  duration: number,
  volume: number,
  type: OscillatorType,
  withEcho = true,
): void {
  if (!musicMaster) return;
  const osc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, time);

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(Math.min(freq * 4.2, 4200), time);
  filter.frequency.exponentialRampToValueAtTime(Math.max(freq * 1.15, 320), time + duration);

  gain.gain.setValueAtTime(0.0001, time);
  gain.gain.linearRampToValueAtTime(volume, time + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(musicMaster);
  if (withEcho && echoInput) {
    gain.connect(echoInput);
  }

  osc.start(time);
  osc.stop(time + duration + 0.03);
}

function playSoftKick(ctx: AudioContext, time: number, volume: number): void {
  if (!musicMaster) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(128, time);
  osc.frequency.exponentialRampToValueAtTime(46, time + 0.11);

  gain.gain.setValueAtTime(0.0001, time);
  gain.gain.linearRampToValueAtTime(volume, time + 0.006);
  gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.14);

  osc.connect(gain);
  gain.connect(musicMaster);
  osc.start(time);
  osc.stop(time + 0.16);
}

function playWoodTick(ctx: AudioContext, time: number, volume: number, pitch = 1150): void {
  if (!musicMaster) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(pitch, time);
  osc.frequency.exponentialRampToValueAtTime(pitch * 0.48, time + 0.032);

  gain.gain.setValueAtTime(0.0001, time);
  gain.gain.linearRampToValueAtTime(volume, time + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.038);

  osc.connect(gain);
  gain.connect(musicMaster);
  osc.start(time);
  osc.stop(time + 0.045);
}

function scheduleStep(ctx: AudioContext, step: number, time: number): void {
  if (!musicEnabled) return;
  const bar = Math.floor((step % 32) / 8);
  const beatInBar = step % 8;

  if (currentMood === 'explore') {
    const chord = EXPLORE_CHORDS[bar];
    // Warm sub-pad on bar start
    if (beatInBar === 0) {
      playPluckVoice(ctx, chord[0], time, 1.9, 0.19, 'triangle', false);
      playSoftKick(ctx, time, 0.12);
    }
    if (beatInBar === 4) {
      playSoftKick(ctx, time, 0.08);
    }
    // Gentle twinkling kalimba arpeggio
    const arpFreq = chord[beatInBar % chord.length];
    playPluckVoice(ctx, arpFreq, time, 0.42, 0.075, 'sine', true);
    // Light playful off-beat woodblock
    if (beatInBar % 2 === 1) {
      playWoodTick(ctx, time, 0.024, beatInBar === 3 || beatInBar === 7 ? 1420 : 1080);
    }
    // Curiosity melody bell
    const mel = EXPLORE_MELODY[step % EXPLORE_MELODY.length];
    if (mel) {
      playPluckVoice(ctx, mel, time, 0.56, 0.095, 'triangle', true);
    }
  } else if (currentMood === 'action') {
    const chord = EXPLORE_CHORDS[bar];
    // Upbeat kick-tick groove
    if (beatInBar === 0 || beatInBar === 4) {
      playSoftKick(ctx, time, 0.16);
    }
    if (beatInBar === 2 || beatInBar === 6) {
      playWoodTick(ctx, time, 0.045, 1380);
    } else if (beatInBar % 2 === 1) {
      playWoodTick(ctx, time, 0.022, 1860);
    }
    // Bouncy bassline
    const bassFreq = ACTION_BASS[step % ACTION_BASS.length];
    playPluckVoice(ctx, bassFreq, time, 0.24, 0.15, 'triangle', false);
    // Bright harmonic pluck
    if (beatInBar % 2 === 0) {
      playPluckVoice(ctx, chord[(beatInBar / 2) % chord.length] * 1.0, time, 0.22, 0.05, 'sine', false);
    }
    // Energetic adventure lead
    const lead = ACTION_LEAD[step % ACTION_LEAD.length];
    if (lead) {
      playPluckVoice(ctx, lead, time, 0.34, 0.088, 'triangle', true);
    }
  } else {
    // Mystery atmosphere for Simpul 06 (Jaring Kabut)
    if (beatInBar === 0) {
      const root = bar % 2 === 0 ? 123.47 : 110.0;
      playPluckVoice(ctx, root, time, 2.3, 0.17, 'sine', true);
      playPluckVoice(ctx, root * 1.5, time, 2.0, 0.055, 'triangle', true);
    }
    if (beatInBar === 0 || beatInBar === 5) {
      playWoodTick(ctx, time, 0.022, 760);
    }
    const chime = MYSTERY_NOTES[step % MYSTERY_NOTES.length];
    if (chime) {
      playPluckVoice(ctx, chime, time, 1.05, 0.085, 'sine', true);
    }
  }
}

function stepDurationSeconds(mood: MusicMood): number {
  if (mood === 'action') return 60 / 122 / 2;   // lively eighth note
  if (mood === 'mystery') return 60 / 82 / 2;   // suspenseful pulse
  return 60 / 98 / 2;                           // warm jaunty stroll
}

function pumpScheduler(): void {
  if (!audioCtx || !musicStarted) return;
  const horizon = audioCtx.currentTime + 0.16;
  while (nextNoteTime < horizon) {
    scheduleStep(audioCtx, stepCounter, nextNoteTime);
    nextNoteTime += stepDurationSeconds(currentMood);
    stepCounter = (stepCounter + 1) % 64;
  }
}

export function startBacksound(mood: MusicMood = 'explore'): void {
  currentMood = mood;
  const ctx = ensureAudio();
  if (!ctx) return;
  if (musicStarted) {
    setMusicEnabled(musicEnabled);
    return;
  }
  musicStarted = true;
  nextNoteTime = ctx.currentTime + 0.05;
  stepCounter = 0;
  schedulerId = window.setInterval(pumpScheduler, 45);
}

export function stopBacksound(): void {
  musicStarted = false;
  if (schedulerId !== null) {
    window.clearInterval(schedulerId);
    schedulerId = null;
  }
}

export function setMusicMood(mood: MusicMood): void {
  currentMood = mood;
}

export function setMusicEnabled(enabled: boolean): void {
  musicEnabled = enabled;
  if (audioCtx && musicMaster) {
    musicMaster.gain.setTargetAtTime(enabled ? 0.34 : 0.0001, audioCtx.currentTime, 0.09);
  }
  if (enabled && !musicStarted) {
    startBacksound(currentMood);
  }
}

export function setSfxEnabled(enabled: boolean): void {
  sfxEnabled = enabled;
  if (audioCtx && sfxMaster) {
    sfxMaster.gain.setTargetAtTime(enabled ? 0.55 : 0.0001, audioCtx.currentTime, 0.04);
  }
}

function playSfxTone(
  freqStart: number,
  freqEnd: number,
  duration: number,
  volume: number,
  type: OscillatorType = 'triangle',
  delayOffset = 0,
): void {
  if (!sfxEnabled) return;
  const ctx = ensureAudio();
  if (!ctx || !sfxMaster) return;

  const now = ctx.currentTime + delayOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqStart, now);
  osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(volume, now + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(sfxMaster);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playSilkPluck(enabled: boolean, pitchHz = 520): void {
  if (!enabled) return;
  playSfxTone(pitchHz, pitchHz * 1.2, 0.14, 0.14, 'triangle');
  playSfxTone(pitchHz * 1.5, pitchHz * 1.48, 0.2, 0.06, 'sine', 0.03);
}

export function playStepTick(enabled: boolean): void {
  if (!enabled) return;
  const base = 290 + Math.random() * 110;
  playSfxTone(base, base * 0.62, 0.045, 0.045, 'sine');
}

export function playWebDash(enabled: boolean): void {
  if (!enabled) return;
  playSfxTone(260, 680, 0.16, 0.16, 'triangle');
  playSfxTone(520, 920, 0.14, 0.09, 'sine', 0.04);
}

export function playDewCollect(enabled: boolean, combo = 1): void {
  if (!enabled) return;
  const scaleBoost = Math.pow(1.06, Math.min(combo - 1, 10));
  playSfxTone(660 * scaleBoost, 990 * scaleBoost, 0.18, 0.18, 'sine');
  playSfxTone(990 * scaleBoost, 1320 * scaleBoost, 0.24, 0.12, 'triangle', 0.06);
}

export function playBugZap(enabled: boolean): void {
  if (!enabled) return;
  playSfxTone(480, 190, 0.09, 0.2, 'sawtooth');
  playSfxTone(587.33, 880, 0.2, 0.18, 'triangle', 0.07);
  playSfxTone(1174.66, 1174.66, 0.24, 0.14, 'sine', 0.13);
}

export function playCorrectChime(streak = 1): void {
  const boost = Math.pow(1.055, Math.min(Math.max(streak - 1, 0), 8));
  playSfxTone(523.25 * boost, 659.25 * boost, 0.14, 0.18, 'triangle');
  playSfxTone(659.25 * boost, 783.99 * boost, 0.24, 0.15, 'sine', 0.07);
}

export function playWrongBuzz(): void {
  playSfxTone(220, 148, 0.19, 0.16, 'sawtooth');
  playSfxTone(165, 118, 0.22, 0.12, 'triangle', 0.07);
}

export function playBotTick(): void {
  playSfxTone(320 + Math.random() * 480, 260, 0.035, 0.055, 'square');
}

export function playSendPop(): void {
  playSfxTone(440, 740, 0.1, 0.14, 'sine');
}

export function playMissionOpen(enabled: boolean): void {
  if (!enabled) return;
  [392, 493.88, 587.33].forEach((freq, idx) => {
    playSfxTone(freq, freq * 1.02, 0.26, 0.12, 'sine', idx * 0.05);
  });
}

export function playMissionComplete(enabled: boolean): void {
  if (!enabled) return;
  [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
    playSfxTone(freq, freq, 0.42, 0.16, 'triangle', idx * 0.075);
  });
}
