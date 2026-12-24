// Subtle Web Audio API synthesizer for slot spin ticks, wins, and coin chimes
let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playTone(freq: number, duration = 0.08, type: OscillatorType = 'sine', gainVal = 0.05) {
  try {
    const ctx = getCtx();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(gainVal, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch {
    // Ignore audio errors on restricted contexts
  }
}

export function playSpinSound(muted: boolean) {
  if (muted) return;
  playTone(320, 0.06, 'triangle', 0.04);
  setTimeout(() => playTone(440, 0.06, 'triangle', 0.04), 70);
}

export function playWinSound(muted: boolean, isJackpot: boolean) {
  if (muted) return;
  const notes = isJackpot ? [523, 659, 784, 1046] : [523, 659, 784];
  notes.forEach((n, idx) => {
    setTimeout(() => playTone(n, 0.14, 'sine', 0.06), idx * 90);
  });
}

export function playCoinSound(muted: boolean) {
  if (muted) return;
  playTone(880, 0.07, 'sine', 0.04);
  setTimeout(() => playTone(1174, 0.1, 'sine', 0.05), 60);
}

export function playGiftCelebrationSound(muted: boolean, isBigGift: boolean) {
  if (muted) return;
  try {
    const ctx = getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    // 1. Whoosh (launch air sweep)
    const bufferSize = Math.floor(ctx.sampleRate * 0.28);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const channelData = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      channelData[i] = Math.random() * 2 - 1;
    }
    const whooshSrc = ctx.createBufferSource();
    whooshSrc.buffer = noiseBuffer;
    const whooshFilter = ctx.createBiquadFilter();
    whooshFilter.type = 'bandpass';
    whooshFilter.Q.setValueAtTime(2.2, now);
    whooshFilter.frequency.setValueAtTime(260, now);
    whooshFilter.frequency.exponentialRampToValueAtTime(1750, now + 0.24);
    const whooshGain = ctx.createGain();
    whooshGain.gain.setValueAtTime(0.001, now);
    whooshGain.gain.linearRampToValueAtTime(0.085, now + 0.06);
    whooshGain.gain.exponentialRampToValueAtTime(0.001, now + 0.27);
    whooshSrc.connect(whooshFilter);
    whooshFilter.connect(whooshGain);
    whooshGain.connect(ctx.destination);
    whooshSrc.start(now);
    whooshSrc.stop(now + 0.28);

    // 2. Ding (bright crystalline chime)
    const dingNotes = isBigGift ? [1046.5, 1567.98] : [987.77, 1318.51];
    dingNotes.forEach((freq, idx) => {
      const start = now + 0.1 + idx * 0.06;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.08, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0008, start + 0.36);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.38);
    });

    // 3. Impact Explosion + Gold Sparkle Burst (at seat hit ~0.48s)
    const hitTime = now + 0.46;
    const boomOsc = ctx.createOscillator();
    const boomGain = ctx.createGain();
    boomOsc.type = 'triangle';
    boomOsc.frequency.setValueAtTime(isBigGift ? 155 : 130, hitTime);
    boomOsc.frequency.exponentialRampToValueAtTime(38, hitTime + 0.28);
    boomGain.gain.setValueAtTime(0.001, hitTime);
    boomGain.gain.linearRampToValueAtTime(isBigGift ? 0.14 : 0.1, hitTime + 0.02);
    boomGain.gain.exponentialRampToValueAtTime(0.001, hitTime + 0.32);
    boomOsc.connect(boomGain);
    boomGain.connect(ctx.destination);
    boomOsc.start(hitTime);
    boomOsc.stop(hitTime + 0.34);

    const burstSrc = ctx.createBufferSource();
    burstSrc.buffer = noiseBuffer;
    const burstFilter = ctx.createBiquadFilter();
    burstFilter.type = 'lowpass';
    burstFilter.frequency.setValueAtTime(1400, hitTime);
    burstFilter.frequency.exponentialRampToValueAtTime(220, hitTime + 0.24);
    const burstGain = ctx.createGain();
    burstGain.gain.setValueAtTime(isBigGift ? 0.09 : 0.06, hitTime);
    burstGain.gain.exponentialRampToValueAtTime(0.001, hitTime + 0.26);
    burstSrc.connect(burstFilter);
    burstFilter.connect(burstGain);
    burstGain.connect(ctx.destination);
    burstSrc.start(hitTime);
    burstSrc.stop(hitTime + 0.27);

    const sparkles = isBigGift ? [1975.5, 2349.3, 2637.0] : [1760, 2093];
    sparkles.forEach((freq, idx) => {
      const start = hitTime + 0.04 + idx * 0.07;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.04, start);
      gain.gain.exponentialRampToValueAtTime(0.0008, start + 0.26);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.28);
    });
  } catch {
    // Ignore restricted audio context errors
  }
}

let superLionGain: GainNode | null = null;
let superLionMuted = false;

function getSuperLionBus(ctx: AudioContext): GainNode {
  if (!superLionGain || superLionGain.context !== ctx) {
    superLionGain = ctx.createGain();
    superLionGain.gain.setValueAtTime(superLionMuted ? 0 : 1, ctx.currentTime);
    superLionGain.connect(ctx.destination);
  }
  return superLionGain;
}

export function setSuperLionAudioMuted(muted: boolean) {
  superLionMuted = muted;
  try {
    if (audioCtx && superLionGain) {
      superLionGain.gain.setValueAtTime(muted ? 0 : 1, audioCtx.currentTime);
    }
  } catch {
    // Ignore audio state errors
  }
}

export function unlockGameAudio() {
  getCtx();
}

export function playCountdownTickSound(muted: boolean, urgent = false) {
  if (muted || superLionMuted) return;
  try {
    const ctx = getCtx();
    if (!ctx) return;
    const bus = getSuperLionBus(ctx);
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(urgent ? 880 : 640, now);
    osc.frequency.exponentialRampToValueAtTime(urgent ? 520 : 410, now + 0.04);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(urgent ? 0.032 : 0.022, now + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.055);

    osc.connect(gain);
    gain.connect(bus);
    osc.start(now);
    osc.stop(now + 0.06);
  } catch {
    // Ignore restricted audio context errors
  }
}

export function playWheelHopSound(muted: boolean, hop: number, totalHops: number) {
  if (muted || superLionMuted) return;
  try {
    const ctx = getCtx();
    if (!ctx) return;
    const bus = getSuperLionBus(ctx);
    const now = ctx.currentTime;
    const progress = totalHops > 0 ? hop / totalHops : 0;
    const baseFreq = 520 + (hop % 8) * 32 + progress * 140;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.18, now + 0.035);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.03, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.05);

    osc.connect(gain);
    gain.connect(bus);
    osc.start(now);
    osc.stop(now + 0.055);
  } catch {
    // Ignore restricted audio context errors
  }
}

export function playSuperLionWinnerFanfare(muted: boolean, isBigWin: boolean) {
  if (muted || superLionMuted) return;
  try {
    const ctx = getCtx();
    if (!ctx) return;
    const bus = getSuperLionBus(ctx);
    const now = ctx.currentTime;

    // Happy celebratory fanfare arpeggio (C5 - E5 - G5 - C6 [+ E6])
    const fanfareNotes = isBigWin
      ? [523.25, 659.25, 783.99, 1046.5, 1318.51]
      : [523.25, 659.25, 783.99, 1046.5];

    fanfareNotes.forEach((freq, idx) => {
      const start = now + idx * 0.085;
      const isLast = idx === fanfareNotes.length - 1;
      const dur = isLast ? 0.36 : 0.16;

      const osc = ctx.createOscillator();
      const harm = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      harm.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      harm.frequency.setValueAtTime(freq * 1.5, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(isLast ? 0.055 : 0.042, start + 0.014);
      gain.gain.exponentialRampToValueAtTime(0.0008, start + dur);

      const harmGain = ctx.createGain();
      harmGain.gain.setValueAtTime(0.25, start);

      osc.connect(gain);
      harm.connect(harmGain);
      harmGain.connect(gain);
      gain.connect(bus);

      osc.start(start);
      harm.start(start);
      osc.stop(start + dur + 0.02);
      harm.stop(start + dur + 0.02);
    });
  } catch {
    // Ignore restricted audio context errors
  }
}

export function playCoinWinShowerSound(muted: boolean) {
  if (muted || superLionMuted) return;
  try {
    const ctx = getCtx();
    if (!ctx) return;
    const bus = getSuperLionBus(ctx);
    const now = ctx.currentTime;

    // Extra joyful coin clinks when the player wins
    const coinNotes = [1174.66, 1396.91, 1567.98, 1975.53, 2349.32];
    coinNotes.forEach((freq, idx) => {
      const start = now + idx * 0.06;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.04, start + 0.12);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.045, start + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0008, start + 0.16);

      osc.connect(gain);
      gain.connect(bus);
      osc.start(start);
      osc.stop(start + 0.18);
    });
  } catch {
    // Ignore restricted audio context errors
  }
}

export function playSlotTickSound(muted: boolean, reelIndex = 0) {
  if (muted) return;
  playTone(220 + reelIndex * 55, 0.035, 'square', 0.02);
}

export function playSlotReelStopSound(muted: boolean, reelIndex = 0) {
  if (muted) return;
  try {
    const ctx = getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(190 + reelIndex * 38, now);
    osc.frequency.exponentialRampToValueAtTime(72, now + 0.09);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.095);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  } catch {
    // ignore audio error
  }
}

export function playSlotLoseSound(muted: boolean) {
  if (muted) return;
  playTone(240, 0.11, 'triangle', 0.03);
  setTimeout(() => playTone(185, 0.16, 'triangle', 0.03), 90);
}

export function playSlotSuperWinSound(muted: boolean) {
  if (muted) return;
  try {
    const ctx = getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const chord = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98];
    chord.forEach((freq, i) => {
      const start = now + i * 0.075;
      const osc = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc2.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      osc2.frequency.setValueAtTime(freq * 1.5, start);
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2800, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.045, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0008, start + 0.55);
      osc.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc2.start(start);
      osc.stop(start + 0.58);
      osc2.stop(start + 0.58);
    });
    // Coin shower sparkle tail
    setTimeout(() => playCoinWinShowerSound(muted), 360);
    setTimeout(() => playCoinWinShowerSound(muted), 760);
  } catch {
    // ignore audio error
  }
}



