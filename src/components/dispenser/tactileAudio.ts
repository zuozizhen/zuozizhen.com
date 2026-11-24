"use client";

let audioCtx: AudioContext | null = null;
let tearNoiseBuffer: AudioBuffer | null = null;
let cachedMuted: boolean | null = null;
const MUTE_STORAGE_KEY = "zzz_dispenser_muted";

export function getInitialMuted(): boolean {
  if (typeof window === "undefined") return false;
  if (cachedMuted !== null) return cachedMuted;
  try {
    cachedMuted = window.localStorage.getItem(MUTE_STORAGE_KEY) === "1";
    return cachedMuted;
  } catch {
    cachedMuted = false;
    return false;
  }
}

export function persistMuted(muted: boolean) {
  cachedMuted = muted;
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(MUTE_STORAGE_KEY, muted ? "1" : "0");
  } catch {
    // ignore storage errors
  }
}

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (getInitialMuted()) return null;
  if (!audioCtx) {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (Ctor) {
      audioCtx = new Ctor({ latencyHint: "interactive" });
    }
  }
  if (audioCtx && audioCtx.state === "suspended") {
    void audioCtx.resume();
  }
  return audioCtx;
}

function getTearBuffer(ctx: AudioContext): AudioBuffer {
  if (tearNoiseBuffer && tearNoiseBuffer.sampleRate === ctx.sampleRate) {
    return tearNoiseBuffer;
  }
  const sampleCount = Math.floor(ctx.sampleRate * 0.068);
  const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < sampleCount; i++) {
    const env = Math.pow(1 - i / sampleCount, 1.85);
    data[i] = (Math.random() * 2 - 1) * env;
  }
  tearNoiseBuffer = buffer;
  return buffer;
}

export type TactileSoundVariant =
  | "tick"
  | "latch"
  | "switch"
  | "soft"
  | "feed"
  | "retract"
  | "tear";

/** Zero-allocation, low-latency Braun / Dieter Rams micro-mechanical sound synthesis */
export function playTactileSound(variant: TactileSoundVariant = "tick") {
  try {
    const ctx = getCtx();
    if (!ctx) return;

    const now = ctx.currentTime;

    if (variant === "tear") {
      const noise = ctx.createBufferSource();
      noise.buffer = getTearBuffer(ctx);

      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(1950, now);
      filter.Q.setValueAtTime(1.6, now);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.072, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.066);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start(now);
      noise.stop(now + 0.068);
      return;
    }

    if (variant === "feed") {
      [0, 0.024, 0.048, 0.074].forEach((offset, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        const baseFreq = 170 + idx * 18;
        osc.frequency.setValueAtTime(baseFreq, now + offset);
        osc.frequency.exponentialRampToValueAtTime(84, now + offset + 0.02);
        gain.gain.setValueAtTime(0.025, now + offset);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.022);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + offset);
        osc.stop(now + offset + 0.024);
      });
      return;
    }

    if (variant === "retract") {
      [0, 0.019, 0.038, 0.057, 0.076].forEach((offset, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        const startFreq = 110 + idx * 28;
        osc.frequency.setValueAtTime(startFreq, now + offset);
        osc.frequency.exponentialRampToValueAtTime(startFreq * 1.35, now + offset + 0.016);
        gain.gain.setValueAtTime(0.022, now + offset);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.018);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + offset);
        osc.stop(now + offset + 0.019);
      });
      return;
    }

    if (variant === "latch") {
      [0, 0.016].forEach((offset, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(idx === 0 ? 1150 : 780, now + offset);
        osc.frequency.exponentialRampToValueAtTime(280, now + offset + 0.009);
        gain.gain.setValueAtTime(idx === 0 ? 0.026 : 0.018, now + offset);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.011);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + offset);
        osc.stop(now + offset + 0.012);
      });
      return;
    }

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    if (variant === "switch") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(210, now);
      osc.frequency.exponentialRampToValueAtTime(72, now + 0.024);
      gain.gain.setValueAtTime(0.048, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.028);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.03);
    } else if (variant === "soft") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(150, now + 0.016);
      gain.gain.setValueAtTime(0.022, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.018);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.02);
    } else {
      osc.type = "sine";
      osc.frequency.setValueAtTime(980, now);
      osc.frequency.exponentialRampToValueAtTime(260, now + 0.008);
      gain.gain.setValueAtTime(0.028, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.01);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.011);
    }
  } catch {
    // Ignore audio context restrictions
  }
}
