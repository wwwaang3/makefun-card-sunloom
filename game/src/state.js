// Game state container, UI hit regions, and screen transitions for SUNLOOM.

import { RIVALS } from './cards.js';
import { createRng } from './deck.js';
import { endPlayerTurn, playHandCard, startDuel } from './rules.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_VICTORY = 'victory';
export const SCREEN_DEFEAT = 'defeat';

export function createGameState(seed) {
  const rng = createRng(seed);
  return {
    seed,
    rng,
    screen: SCREEN_TITLE,
    selectedRivalId: RIVALS[0].id,
    bestScore: 0,
    time: 0,
    muted: false,
    phase: 'title',
    turn: 1,
    score: 0,
    combosWoven: 0,
    bestCombo: 'None yet',
    causeOfDefeat: '',
    selectedHandIndex: -1,
    hoveredHandIndex: -1,
    hoveredActionId: '',
    pointerX: 640,
    pointerY: 360,
    guideOpen: false,
    logLine: 'Welcome to SUNLOOM. Choose a rival and enter the sunlit guild duel.',
    player: {
      hp: 30,
      maxHp: 30,
      ward: 0,
      thorns: 0,
      parry: 0,
      energy: 4,
      maxEnergy: 4,
      sunbloomReady: false,
      pierceThisTurn: false,
      reflectRatio: 0,
      suitCounts: { solar: 0, tide: 0, briar: 0, ember: 0 },
      resonances: {},
      hand: [],
      drawPile: [],
      discardPile: [],
    },
    rival: {
      id: RIVALS[0].id,
      name: RIVALS[0].name,
      title: RIVALS[0].title,
      suit: RIVALS[0].suit,
      accent: RIVALS[0].accent,
      tier: RIVALS[0].tier,
      hp: 30,
      maxHp: 30,
      ward: 0,
      thorns: 0,
      hand: [],
      drawPile: [],
      discardPile: [],
    },
    loom: [],
    rivalIntents: [],
    lastRivalPlayed: [],
    events: [],
    hitBoxes: {
      handCards: [],
      buttons: [],
    },
  };
}

export function beginMatch(state, rivalId = state.selectedRivalId) {
  state.selectedRivalId = rivalId;
  state.screen = SCREEN_PLAY;
  startDuel(state, rivalId, state.rng);
}

export function playCardAction(state, handIndex) {
  const ok = playHandCard(state, handIndex, state.rng);
  if (ok && state.phase === 'victory') {
    state.screen = SCREEN_VICTORY;
    state.bestScore = Math.max(state.bestScore, state.score);
  }
  return ok;
}

export function endTurnAction(state) {
  const ok = endPlayerTurn(state, state.rng);
  if (ok && state.phase === 'victory') {
    state.screen = SCREEN_VICTORY;
    state.bestScore = Math.max(state.bestScore, state.score);
  } else if (ok && state.phase === 'defeat') {
    state.screen = SCREEN_DEFEAT;
    state.bestScore = Math.max(state.bestScore, state.score);
  }
  return ok;
}

export function advanceToNextRival(state) {
  const idx = RIVALS.findIndex((r) => r.id === state.selectedRivalId);
  const next = RIVALS[(idx + 1) % RIVALS.length];
  beginMatch(state, next.id);
}
