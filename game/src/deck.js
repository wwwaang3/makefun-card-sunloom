// Deterministic PRNG, deck creation, shuffling, and reshuffle-safe drawing.

import { CARDS } from './cards.js';

export function createRng(seed) {
  let state = (Number(seed) >>> 0) || 1;
  return function nextFloat() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle(list, rng) {
  for (let i = list.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = list[i];
    list[i] = list[j];
    list[j] = tmp;
  }
  return list;
}

export function createDeck(prefix, rng) {
  const deck = CARDS.map((card, idx) => ({
    ...card,
    uid: `${prefix}_${idx}_${card.id}`,
  }));
  return shuffle(deck, rng);
}

export function drawCards(drawPile, discardPile, hand, count, maxHand, rng) {
  const drawn = [];
  for (let i = 0; i < count; i += 1) {
    if (hand.length >= maxHand) break;
    if (drawPile.length === 0) {
      if (discardPile.length === 0) break;
      while (discardPile.length > 0) drawPile.push(discardPile.pop());
      shuffle(drawPile, rng);
    }
    const card = drawPile.pop();
    if (!card) break;
    hand.push(card);
    drawn.push(card);
  }
  return drawn;
}
