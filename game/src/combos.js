// Suit Resonance & Cross-Suit Woven Synergy rules for SUNLOOM.

import { SUITS } from './cards.js';

export const CROSS_SUIT_SYNERGIES = [
  {
    from: 'briar',
    to: 'solar',
    id: 'sunbloom',
    name: 'SUNBLOOM',
    badge: '2x ATK',
    desc: 'Doubles next Attack value',
    color: '#F2AE24',
    glow: '#FFE68A',
  },
  {
    from: 'tide',
    to: 'ember',
    id: 'steamflare',
    name: 'STEAMFLARE',
    badge: 'SHATTER +3',
    desc: 'Shatters Ward & +3 Splash',
    color: '#FF703B',
    glow: '#FFB796',
  },
  {
    from: 'ember',
    to: 'briar',
    id: 'ashroot',
    name: 'ASHROOT',
    badge: '+2E DRAW 1',
    desc: 'Gain +2 Energy & Draw 1',
    color: '#2DC97A',
    glow: '#92F7C1',
  },
  {
    from: 'solar',
    to: 'tide',
    id: 'mirrorprism',
    name: 'MIRROR PRISM',
    badge: 'REFLECT 50%',
    desc: 'Reflects 50% Rival Attack',
    color: '#3498F7',
    glow: '#99D2FF',
  },
];

export function detectCrossSuitSynergy(prevCard, currCard) {
  if (!prevCard || !currCard) return null;
  return (
    CROSS_SUIT_SYNERGIES.find(
      (syn) => syn.from === prevCard.suit && syn.to === currCard.suit,
    ) ?? null
  );
}

export function checkSuitResonance(suitCounts, triggeredMap, suit) {
  if ((suitCounts[suit] ?? 0) < 2 || triggeredMap[suit]) return null;
  const suitInfo = SUITS[suit];
  return {
    suit,
    title: suitInfo.resonanceTitle,
    desc: suitInfo.resonanceDesc,
    color: suitInfo.color,
    glow: suitInfo.bright,
  };
}
