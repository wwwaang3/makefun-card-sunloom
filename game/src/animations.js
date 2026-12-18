// Tactile card physics, spring hover lifts, non-overlapping popups, silk particles, and confetti.

export function createAnimState() {
  return {
    time: 0,
    shakeAmt: 0,
    handSpring: {},
    loomAnim: {},
    dealTime: 0,
    popups: [],
    particles: [],
    sunmotes: Array.from({ length: 24 }, (_, i) => ({
      x: ((i * 193) % 1200) + 40,
      y: ((i * 137) % 640) + 40,
      r: 1.5 + (i % 4) * 0.75,
      speed: 8 + (i % 5) * 4,
      phase: i * 0.7,
    })),
    confetti: [],
  };
}

export function spawnPopup(anim, x, y, text, color = '#FFF8E2', scale = 1) {
  let adjY = y;
  const dir = y < 200 ? 30 : -30;
  for (let i = 0; i < anim.popups.length; i += 1) {
    const p = anim.popups[i];
    if (Math.abs(p.x - x) < 120 && Math.abs(p.y - adjY) < 28) {
      adjY += dir;
    }
  }
  anim.popups.push({
    x,
    y: adjY,
    vy: y < 200 ? -18 : -34,
    text,
    color,
    scale,
    age: 0,
    life: 1.15,
  });
}

export function spawnBurst(anim, x, y, color, count = 14, downwardBias = 0) {
  for (let i = 0; i < count; i += 1) {
    const angle = (Math.PI * 2 * i) / count + (i % 3) * 0.15;
    const speed = downwardBias > 0 ? 40 + (i % 4) * 20 : 70 + (i % 5) * 34;
    anim.particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed + (downwardBias > 0 ? downwardBias : -20),
      size: 3 + (i % 4) * 1.4,
      color,
      age: 0,
      life: 0.7 + (i % 3) * 0.15,
    });
  }
}

export function spawnConfetti(anim, count = 48) {
  const colors = ['#F4C144', '#2EC47A', '#459DF5', '#FAF4E6', '#EB5663'];
  anim.confetti = Array.from({ length: count }, (_, i) => ({
    x: ((i * 97) % 1200) + 40,
    y: -20 - ((i * 53) % 280),
    vx: ((i % 7) - 3) * 24,
    vy: 65 + (i % 5) * 24,
    rot: (i * 0.6) % (Math.PI * 2),
    vrot: ((i % 5) - 2) * 2.2,
    w: 8 + (i % 4) * 2,
    h: 5 + (i % 3) * 2,
    color: colors[i % colors.length],
  }));
}

export function consumeEvents(state, anim, audio) {
  while (state.events.length > 0) {
    const ev = state.events.shift();
    if (ev.type === 'deal') {
      anim.dealTime = 0.45;
      if (audio) audio.playDeal();
    } else if (ev.type === 'card_played') {
      anim.loomAnim[ev.card.uid] = { age: 0, flip: 0 };
      const lx = 435 + ev.loomIndex * 116;
      spawnBurst(anim, lx, 386, ev.synergy ? ev.synergy.color : '#FFE084', ev.synergy ? 18 : 10);
      if (audio) audio.playCardSnap(Boolean(ev.synergy));
    } else if (ev.type === 'synergy') {
      // Synergy name is already displayed on the woven Loom beam; show crisp effect burst
      anim.shakeAmt = Math.max(anim.shakeAmt, 5);
    } else if (ev.type === 'resonance') {
      spawnPopup(anim, 860, 355, `${ev.resonance.title.toUpperCase()}!`, ev.resonance.glow, 1.1);
      anim.shakeAmt = Math.max(anim.shakeAmt, 4);
    } else if (ev.type === 'damage_rival') {
      // Keep impact callout and particles cleanly in the green felt below Rival medallion
      spawnPopup(anim, 186, 152, ev.label || `-${ev.amount}`, ev.color || '#FFE084', 1.24);
      spawnBurst(anim, 186, 168, ev.color || '#FF7A63', 12, 24);
      if ((ev.amount ?? 0) >= 5 || (ev.wardBroken ?? 0) > 0) {
        anim.shakeAmt = Math.max(anim.shakeAmt, 7);
      }
      if (audio) audio.playHit((ev.amount ?? 0) >= 5);
    } else if (ev.type === 'damage_player') {
      // Spawn cleanly above Player medallion
      spawnPopup(anim, 145, 476, ev.label || `-${ev.amount}`, '#FF7A85', 1.22);
      spawnBurst(anim, 140, 540, '#D93B48', 12);
      if ((ev.amount ?? 0) >= 4) anim.shakeAmt = Math.max(anim.shakeAmt, 6);
      if (audio) audio.playHit(true);
    } else if (ev.type === 'ward_player') {
      spawnPopup(anim, 145, 476, `+${ev.amount} WARD`, '#84C6FF', 1.05);
      if (audio) audio.playWard();
    } else if (ev.type === 'heal_player') {
      spawnPopup(anim, 145, 476, `+${ev.amount} HP`, '#7BEAA8', 1.05);
      if (audio) audio.playHeal();
    } else if (ev.type === 'energy_player') {
      spawnPopup(anim, 145, 476, ev.label || `+${ev.amount} ENERGY`, '#FFE084', 1.05);
    } else if (ev.type === 'buff_player') {
      spawnPopup(anim, 145, 444, ev.label, ev.color || '#FFE084', 1.02);
    } else if (ev.type === 'victory') {
      spawnConfetti(anim, 56);
      if (audio) audio.playVictory();
    } else if (ev.type === 'defeat') {
      anim.shakeAmt = Math.max(anim.shakeAmt, 10);
      if (audio) audio.playDefeat();
    }
  }
}

export function stepAnimations(state, anim, dt) {
  anim.time += dt;
  state.time = anim.time;
  anim.shakeAmt = Math.max(0, anim.shakeAmt - dt * 24);
  anim.dealTime = Math.max(0, anim.dealTime - dt);

  const hand = state.player.hand;
  for (let i = 0; i < hand.length; i += 1) {
    const uid = hand[i].uid;
    const isActive = i === state.hoveredHandIndex || i === state.selectedHandIndex;
    const target = isActive ? 1 : 0;
    const curr = anim.handSpring[uid] ?? 0;
    anim.handSpring[uid] = curr + (target - curr) * Math.min(1, dt * 15);
  }

  for (const key of Object.keys(anim.loomAnim)) {
    const entry = anim.loomAnim[key];
    entry.age += dt;
    entry.flip = Math.min(1, entry.age / 0.28);
  }

  for (let i = anim.popups.length - 1; i >= 0; i -= 1) {
    const p = anim.popups[i];
    p.age += dt;
    p.y += p.vy * dt;
    p.vy *= 0.94;
    if (p.age >= p.life) anim.popups.splice(i, 1);
  }

  for (let i = anim.particles.length - 1; i >= 0; i -= 1) {
    const pt = anim.particles[i];
    pt.age += dt;
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.vy += 120 * dt;
    if (pt.age >= pt.life) anim.particles.splice(i, 1);
  }

  for (let i = 0; i < anim.sunmotes.length; i += 1) {
    const m = anim.sunmotes[i];
    m.y -= m.speed * dt;
    m.x += Math.sin(anim.time * 0.9 + m.phase) * 8 * dt;
    if (m.y < 18) m.y = 700;
  }

  for (let i = 0; i < anim.confetti.length; i += 1) {
    const c = anim.confetti[i];
    c.x += c.vx * dt + Math.sin(anim.time * 3 + i) * 14 * dt;
    c.y += c.vy * dt;
    c.rot += c.vrot * dt;
    if (c.y > 740) {
      c.y = -20;
      c.x = ((i * 97 + anim.time * 40) % 1200) + 40;
    }
  }
}
