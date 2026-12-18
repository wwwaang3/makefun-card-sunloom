// Tactical rival AI with lookahead, combo awareness, and lethal/counter heuristics.

import { detectCrossSuitSynergy } from './combos.js';
import { drawCards } from './deck.js';

function scoreIntentPair(cards, state, rivalId) {
  let atk = 0;
  let ward = 0;
  let heal = 0;
  let shatter = 0;
  let pierce = false;
  let hasPairSynergy = false;
  let sameSuitBonus = false;

  for (let i = 0; i < cards.length; i += 1) {
    const c = cards[i];
    atk += c.atk;
    ward += c.ward;
    heal += c.heal;
    shatter += c.shatter;
    if (c.pierce) pierce = true;
    if (i > 0) {
      if (detectCrossSuitSynergy(cards[i - 1], c)) hasPairSynergy = true;
      if (cards[i - 1].suit === c.suit) sameSuitBonus = true;
    }
  }

  const playerEffectiveHp = state.player.hp + (pierce ? 0 : Math.max(0, state.player.ward - shatter));
  let score = atk * 2.1 + ward * 1.4 + heal * 1.3 + shatter * 0.9;

  // Lethal check across all difficulty levels
  if (atk >= playerEffectiveHp) score += 100;

  if (rivalId === 'pip') {
    // Pip favors gentler single or dual low-cost plays
    const totalCost = cards.reduce((sum, c) => sum + c.cost, 0);
    score -= totalCost * 1.4;
    if (cards.length === 1 && state.turn <= 2) score += 4;
  } else if (rivalId === 'maren') {
    // Maren hunts cross-suit synergies and suit resonance
    if (hasPairSynergy) score += 12;
    if (sameSuitBonus) score += 8;
    if (state.rival.hp <= 15) score += ward * 1.1 + heal * 1.4;
  } else if (rivalId === 'alder') {
    // Alder reads player Ward, Thorns, and HP carefully
    if (state.player.ward >= 4 && (shatter > 0 || pierce)) score += 14;
    if (state.player.thorns >= 3 && atk > 0 && cards.length === 1) score += 6;
    if (state.player.thorns >= 3 && atk === 0) score += 7;
    if (state.rival.hp <= 16) score += ward * 1.4 + heal * 1.7;
    if (hasPairSynergy) score += 10;
  }

  return score;
}

export function planRivalIntent(state, rng) {
  const hand = state.rival.hand;
  if (hand.length === 0) {
    drawCards(state.rival.drawPile, state.rival.discardPile, hand, 4, 4, rng);
  }
  const rivalId = state.rival.id;
  const maxIntentCount = rivalId === 'pip' && state.turn === 1 ? 1 : 2;
  let bestIndices = [0];
  let bestScore = -Infinity;

  // Single-card candidates
  for (let i = 0; i < hand.length; i += 1) {
    const sc = scoreIntentPair([hand[i]], state, rivalId);
    if (sc > bestScore) {
      bestScore = sc;
      bestIndices = [i];
    }
  }

  // Two-card ordered candidates (respecting budget <= 3 cost on Pip, <= 4 on Maren/Alder)
  const costCap = rivalId === 'pip' ? 3 : 4;
  if (maxIntentCount >= 2 && hand.length >= 2) {
    for (let i = 0; i < hand.length; i += 1) {
      for (let j = 0; j < hand.length; j += 1) {
        if (i === j) continue;
        if (hand[i].cost + hand[j].cost > costCap) continue;
        const sc = scoreIntentPair([hand[i], hand[j]], state, rivalId);
        if (sc > bestScore) {
          bestScore = sc;
          bestIndices = [i, j];
        }
      }
    }
  }

  const chosen = bestIndices.map((idx) => hand[idx]);
  const removeSet = new Set(bestIndices);
  state.rival.hand = hand.filter((_, idx) => !removeSet.has(idx));
  state.rivalIntents = chosen;

  // Refill rival's visible fanned hand back to 4 cards
  drawCards(state.rival.drawPile, state.rival.discardPile, state.rival.hand, 4 - state.rival.hand.length, 4, rng);
}

export function getIntentSummary(intents) {
  let atk = 0;
  let ward = 0;
  let heal = 0;
  let shatter = 0;
  let pierce = false;
  for (let i = 0; i < intents.length; i += 1) {
    const c = intents[i];
    atk += c.atk;
    ward += c.ward;
    heal += c.heal;
    shatter += c.shatter;
    if (c.pierce) pierce = true;
  }
  const parts = [];
  if (atk > 0) parts.push(`${atk} ATK${pierce ? ' PIERCE' : ''}`);
  if (ward > 0) parts.push(`+${ward} WARD`);
  if (heal > 0) parts.push(`+${heal} HP`);
  if (shatter > 0 && atk === 0) parts.push(`SHATTER ${shatter >= 99 ? 'ALL' : shatter}`);
  return {
    atk,
    ward,
    heal,
    shatter,
    pierce,
    label: parts.join('  •  ') || 'CHANNELING',
  };
}
