// Procedural Web Audio API synthesizer for wooden cards, brass chimes, and duel cues.

export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensureContext() {
    if (muted) return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctx) ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, duration, type = 'triangle', gainPeak = 0.08, delay = 0) {
    const ac = ensureContext();
    if (!ac) return;
    const now = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  return {
    unlock() {
      ensureContext();
    },
    setMuted(nextMuted) {
      muted = Boolean(nextMuted);
    },
    isMuted() {
      return muted;
    },
    playClick() {
      tone(520, 0.06, 'sine', 0.05);
    },
    playDeal() {
      tone(290, 0.07, 'triangle', 0.05, 0);
      tone(370, 0.07, 'triangle', 0.04, 0.05);
    },
    playCardSnap(isCombo) {
      tone(210, 0.08, 'triangle', 0.09, 0);
      tone(440, 0.14, 'sine', 0.06, 0.02);
      if (isCombo) {
        tone(660, 0.22, 'triangle', 0.08, 0.07);
        tone(880, 0.26, 'sine', 0.07, 0.12);
      }
    },
    playHit(heavy) {
      tone(heavy ? 115 : 155, 0.16, 'sawtooth', heavy ? 0.09 : 0.06, 0);
      tone(heavy ? 78 : 110, 0.2, 'triangle', 0.08, 0.02);
    },
    playWard() {
      tone(523.25, 0.18, 'sine', 0.06, 0);
      tone(659.25, 0.2, 'sine', 0.05, 0.05);
    },
    playHeal() {
      tone(392, 0.16, 'triangle', 0.06, 0);
      tone(493.88, 0.22, 'triangle', 0.06, 0.06);
    },
    playVictory() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, idx) => tone(n, 0.34, 'triangle', 0.08, idx * 0.09));
    },
    playDefeat() {
      const notes = [329.63, 293.66, 246.94, 196.0];
      notes.forEach((n, idx) => tone(n, 0.38, 'sawtooth', 0.05, idx * 0.12));
    },
  };
}
