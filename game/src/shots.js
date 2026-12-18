// Deterministic screenshot scene driver for ?shot=title|play|win|loss&seed=N using real game rules.

import { detectCrossSuitSynergy } from './combos.js';
import { canPlayHandCard } from './rules.js';
import {
  beginMatch,
  endTurnAction,
  playCardAction,
  SCREEN_DEFEAT,
  SCREEN_PLAY,
  SCREEN_TITLE,
  SCREEN_VICTORY,
} from './state.js';
import { consumeEvents, spawnPopup, stepAnimations } from './animations.js';

function chooseTacticalHandIndex(state) {
  const hand = state.player.hand;
  const prev = state.loom[state.loom.length - 1]?.card ?? null;
  let bestIdx = -1;
  let bestScore = -Infinity;

  for (let i = 0; i < hand.length; i += 1) {
    if (!canPlayHandCard(state, i)) continue;
    const c = hand[i];
    let score = c.atk * 2.4 + c.ward * 1.4 + c.heal * 1.2 + c.draw * 4.5 + c.energy * 3 + c.thorn * 1.2;
    if (c.condDrawIfSolar && (state.player.suitCounts.solar ?? 0) >= 1) score += 6;
    if (prev && detectCrossSuitSynergy(prev, c)) score += 16;
    if ((state.player.suitCounts[c.suit] ?? 0) === 1) score += 7;
    if (state.player.sunbloomReady && c.atk > 0) score += c.atk * 3;
    if (score > bestScore) {
      bestScore = score;
      bestIdx = i;
    }
  }
  return bestIdx;
}

function advanceSim(state, anim, dt) {
  consumeEvents(state, anim, null);
  stepAnimations(state, anim, dt);
}

export function stageShot(name, state, anim) {
  if (name === 'title') {
    state.screen = SCREEN_TITLE;
    state.phase = 'title';
    state.selectedRivalId = 'maren';
    stepAnimations(state, anim, 1.8);
    return;
  }

  if (name === 'play') {
    beginMatch(state, 'maren');
    // Play Turn 1 and Turn 2 to build real Score, Rival damage, and a full 4-5 card hand
    for (let step = 0; step < 3; step += 1) {
      const idx = chooseTacticalHandIndex(state);
      if (idx < 0) break;
      playCardAction(state, idx);
      advanceSim(state, anim, 0.08);
    }
    endTurnAction(state);
    anim.popups.length = 0;
    anim.particles.length = 0;
    advanceSim(state, anim, 0.12);

    // On Turn 2, if hand doesn't have a draw-preserving 2-card combo yet, see if Turn 3 has a 4-5 card combo
    let targetTurnDone = false;
    for (let t = 0; t < 2 && !targetTurnDone && state.phase === 'play'; t += 1) {
      const firstIdx = chooseTacticalHandIndex(state);
      if (firstIdx >= 0) {
        playCardAction(state, firstIdx);
        advanceSim(state, anim, 0.08);
      }
      anim.popups.length = 0;
      const secondIdx = chooseTacticalHandIndex(state);
      if (secondIdx >= 0 && state.phase === 'play') {
        playCardAction(state, secondIdx);
        advanceSim(state, anim, 0.12);
      }
      if (state.player.hand.length >= 4 || t === 1) {
        targetTurnDone = true;
      } else {
        endTurnAction(state);
        anim.popups.length = 0;
        anim.particles.length = 0;
        advanceSim(state, anim, 0.12);
      }
    }

    // Lift one remaining playable card cleanly in hand
    const hoverIdx = state.player.hand.findIndex((c) => c.cost <= state.player.energy);
    state.hoveredHandIndex = hoverIdx >= 0 ? hoverIdx : Math.floor(state.player.hand.length / 2);
    const uid = state.player.hand[state.hoveredHandIndex]?.uid;
    if (uid) anim.handSpring[uid] = 1;
    for (let i = 0; i < 4; i += 1) advanceSim(state, anim, 0.06);
    if (anim.popups.length === 0) {
      spawnPopup(anim, 186, 152, '-8', '#FFE084', 1.24);
    }
    state.screen = SCREEN_PLAY;
    return;
  }

  if (name === 'win') {
    beginMatch(state, 'pip');
    let safety = 0;
    while (state.phase === 'play' && safety < 20) {
      safety += 1;
      for (let k = 0; k < 6 && state.phase === 'play'; k += 1) {
        const idx = chooseTacticalHandIndex(state);
        if (idx < 0) break;
        playCardAction(state, idx);
        advanceSim(state, anim, 0.05);
      }
      if (state.phase === 'play') {
        endTurnAction(state);
        advanceSim(state, anim, 0.05);
      }
    }
    if (state.phase === 'victory') {
      state.screen = SCREEN_VICTORY;
      anim.popups.length = 0;
      for (let i = 0; i < 20; i += 1) advanceSim(state, anim, 0.06);
    }
    return;
  }

  if (name === 'loss') {
    beginMatch(state, 'alder');
    let safety = 0;
    while (state.phase === 'play' && safety < 25) {
      safety += 1;
      if (safety === 1) {
        // Turn 1: weave a real offensive combo (avoiding heal/ward stalls) so Defeat shows a real Best Combo & match score
        for (let k = 0; k < 3 && state.phase === 'play'; k += 1) {
          const prev = state.loom[state.loom.length - 1]?.card ?? null;
          let pick = -1;
          let best = -Infinity;
          for (let i = 0; i < state.player.hand.length; i += 1) {
            if (!canPlayHandCard(state, i)) continue;
            const c = state.player.hand[i];
            if (c.heal > 0 || c.ward >= 4) continue;
            let sc = c.atk * 2.5 + c.shatter;
            if (prev && detectCrossSuitSynergy(prev, c)) sc += 20;
            if ((state.player.suitCounts[c.suit] ?? 0) === 1) sc += 10;
            if (sc > best) {
              best = sc;
              pick = i;
            }
          }
          if (pick < 0) break;
          playCardAction(state, pick);
          advanceSim(state, anim, 0.04);
        }
      } else {
        // Subsequent turns: trade lightly without healing/warding so Alder closes out around turn 4-6
        const idx = state.player.hand.findIndex((c) => c.ward === 0 && c.heal === 0 && c.cost <= state.player.energy);
        if (idx >= 0 && safety <= 4) {
          playCardAction(state, idx);
          advanceSim(state, anim, 0.04);
        }
      }
      if (state.phase === 'play') {
        endTurnAction(state);
        advanceSim(state, anim, 0.04);
      }
    }
    if (state.phase === 'defeat') {
      state.screen = SCREEN_DEFEAT;
      anim.popups.length = 0;
      for (let i = 0; i < 8; i += 1) advanceSim(state, anim, 0.06);
    }
  }
}
