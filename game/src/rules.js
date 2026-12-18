// Core SUNLOOM duel rules, damage resolution, scoring, and turn progression.

import { getRivalById, SUITS } from './cards.js';
import { checkSuitResonance, detectCrossSuitSynergy } from './combos.js';
import { createDeck, drawCards } from './deck.js';
import { planRivalIntent } from './opponent-ai.js';

export const MAX_HP = 30;
export const BASE_ENERGY = 4;
export const MAX_ENERGY = 6;
export const DRAW_TARGET = 5;
export const MAX_HAND = 6;

function applyDamageToActor(actor, rawDamage, shatterAmount, pierce) {
  let wardBroken = 0;
  if (shatterAmount > 0 && actor.ward > 0) {
    wardBroken = Math.min(actor.ward, shatterAmount);
    actor.ward -= wardBroken;
  }
  let blocked = 0;
  let hpDamage = rawDamage;
  if (!pierce && actor.ward > 0 && rawDamage > 0) {
    blocked = Math.min(actor.ward, rawDamage);
    actor.ward -= blocked;
    hpDamage = rawDamage - blocked;
  }
  const actualHpDamage = Math.min(actor.hp, hpDamage);
  const overkill = Math.max(0, hpDamage - actor.hp);
  actor.hp = Math.max(0, actor.hp - hpDamage);
  return { wardBroken, blocked, hpDamage, actualHpDamage, overkill };
}

function recordCombo(state, name) {
  state.combosWoven += 1;
  state.bestCombo = name;
}

export function startDuel(state, rivalId, rng) {
  const rivalInfo = getRivalById(rivalId);
  state.phase = 'play';
  state.turn = 1;
  state.score = 0;
  state.combosWoven = 0;
  state.bestCombo = 'None yet';
  state.causeOfDefeat = '';
  state.selectedHandIndex = -1;
  state.hoveredHandIndex = -1;
  state.guideOpen = false;
  state.events = [];

  state.player = {
    hp: MAX_HP,
    maxHp: MAX_HP,
    ward: 0,
    thorns: 0,
    parry: 0,
    energy: BASE_ENERGY,
    maxEnergy: BASE_ENERGY,
    sunbloomReady: false,
    pierceThisTurn: false,
    reflectRatio: 0,
    suitCounts: { solar: 0, tide: 0, briar: 0, ember: 0 },
    resonances: {},
    hand: [],
    drawPile: createDeck('p', rng),
    discardPile: [],
  };

  state.rival = {
    id: rivalInfo.id,
    name: rivalInfo.name,
    title: rivalInfo.title,
    suit: rivalInfo.suit,
    accent: rivalInfo.accent,
    tier: rivalInfo.tier,
    hp: rivalInfo.maxHp,
    maxHp: rivalInfo.maxHp,
    ward: 0,
    thorns: 0,
    hand: [],
    drawPile: createDeck('r', rng),
    discardPile: [],
  };

  state.loom = [];
  state.rivalIntents = [];
  state.lastRivalPlayed = [];

  drawCards(state.player.drawPile, state.player.discardPile, state.player.hand, DRAW_TARGET, MAX_HAND, rng);
  drawCards(state.rival.drawPile, state.rival.discardPile, state.rival.hand, 4, 4, rng);
  planRivalIntent(state, rng);

  state.events.push({ type: 'deal', count: state.player.hand.length });
  state.logLine = `Turn 1: Facing ${rivalInfo.name}. Read her intent and weave your loom.`;
}

export function canPlayHandCard(state, index) {
  if (state.phase !== 'play') return false;
  const card = state.player.hand[index];
  if (!card) return false;
  return card.cost <= state.player.energy;
}

export function playHandCard(state, index, rng) {
  if (!canPlayHandCard(state, index)) return false;

  const card = state.player.hand.splice(index, 1)[0];
  state.player.energy -= card.cost;
  const prevEntry = state.loom[state.loom.length - 1] ?? null;
  const synergy = detectCrossSuitSynergy(prevEntry ? prevEntry.card : null, card);
  const loomIndex = state.loom.length;
  state.loom.push({ card, synergy, turn: state.turn });

  const prevSuitCount = state.player.suitCounts[card.suit] ?? 0;
  state.player.suitCounts[card.suit] = prevSuitCount + 1;

  state.events.push({
    type: 'card_played',
    card,
    loomIndex,
    synergy,
  });

  // Trigger Cross-Suit Synergy
  if (synergy) {
    state.score += 65;
    recordCombo(state, synergy.name);
    state.events.push({
      type: 'synergy',
      synergy,
      loomIndex,
    });
    if (synergy.id === 'sunbloom') {
      state.player.sunbloomReady = true;
    } else if (synergy.id === 'steamflare') {
      const res = applyDamageToActor(state.rival, 3, 99, true);
      state.score += res.wardBroken * 10 + res.hpDamage * 15;
      state.events.push({
        type: 'damage_rival',
        amount: res.hpDamage,
        wardBroken: res.wardBroken,
        label: res.wardBroken > 0 ? 'SHATTER -3!' : '-3',
        color: synergy.color,
      });
    } else if (synergy.id === 'ashroot') {
      state.player.energy = Math.min(MAX_ENERGY, state.player.energy + 2);
      drawCards(state.player.drawPile, state.player.discardPile, state.player.hand, 1, MAX_HAND, rng);
      state.events.push({ type: 'energy_player', amount: 2, label: 'ASHROOT +2E' });
    } else if (synergy.id === 'mirrorprism') {
      state.player.reflectRatio = Math.max(state.player.reflectRatio, 0.5);
      state.events.push({ type: 'buff_player', label: 'MIRROR 50%', color: synergy.color });
    }
  }

  // Card defensive / resource effects
  if (card.ward > 0) {
    state.player.ward += card.ward;
    state.score += card.ward * 4;
    state.events.push({ type: 'ward_player', amount: card.ward });
  }
  if (card.parry > 0) {
    state.player.parry += card.parry;
    state.score += card.parry * 5;
  }
  if (card.heal > 0) {
    const healed = Math.min(state.player.maxHp - state.player.hp, card.heal);
    state.player.hp += healed;
    state.score += healed * 5;
    if (healed > 0) state.events.push({ type: 'heal_player', amount: healed });
  }
  if (card.thorn > 0) {
    state.player.thorns += card.thorn;
    state.score += card.thorn * 5;
    state.events.push({ type: 'buff_player', label: `THORN +${card.thorn}`, color: SUITS.briar.color });
  }
  if (card.energy > 0) {
    state.player.energy = Math.min(MAX_ENERGY, state.player.energy + card.energy);
    state.events.push({ type: 'energy_player', amount: card.energy, label: `+${card.energy} ENERGY` });
  }

  // Conditional draw / attack bonuses
  let drawCount = card.draw;
  if (card.condDrawIfSolar && prevSuitCount >= 1) {
    drawCount += 1;
  }
  if (drawCount > 0) {
    drawCards(state.player.drawPile, state.player.discardPile, state.player.hand, drawCount, MAX_HAND, rng);
  }

  // Attack resolution
  let attackPower = card.atk;
  if (attackPower > 0 && card.condAtkIfWard && state.player.ward > 0) {
    attackPower += card.condAtkIfWard;
  }
  if (attackPower > 0 && state.player.sunbloomReady) {
    attackPower *= 2;
    state.player.sunbloomReady = false;
  }

  if (attackPower > 0 || card.shatter > 0) {
    const pierce = card.pierce || state.player.pierceThisTurn;
    const dmgRes = applyDamageToActor(state.rival, attackPower, card.shatter, pierce);
    state.score += dmgRes.wardBroken * 10 + dmgRes.hpDamage * 15;
    if (dmgRes.hpDamage > 0 || dmgRes.wardBroken > 0 || dmgRes.blocked > 0) {
      state.events.push({
        type: 'damage_rival',
        amount: dmgRes.hpDamage,
        blocked: dmgRes.blocked,
        wardBroken: dmgRes.wardBroken,
        label: dmgRes.hpDamage > 0 ? `-${dmgRes.hpDamage}` : 'BLOCKED',
        color: SUITS[card.suit].color,
      });
    }
  }

  // Suit Resonance check (2+ cards of same suit this turn)
  const resonance = checkSuitResonance(state.player.suitCounts, state.player.resonances, card.suit);
  if (resonance && state.rival.hp > 0) {
    state.player.resonances[card.suit] = true;
    state.score += 40;
    recordCombo(state, resonance.title);
    state.events.push({ type: 'resonance', resonance });

    if (card.suit === 'solar') {
      const bonus = applyDamageToActor(state.rival, 3, 0, state.player.pierceThisTurn);
      state.score += bonus.hpDamage * 15;
      state.events.push({
        type: 'damage_rival',
        amount: bonus.hpDamage,
        blocked: bonus.blocked,
        label: 'SOLAR +3',
        color: SUITS.solar.color,
      });
    } else if (card.suit === 'tide') {
      state.player.ward += 4;
      drawCards(state.player.drawPile, state.player.discardPile, state.player.hand, 1, MAX_HAND, rng);
      state.events.push({ type: 'ward_player', amount: 4 });
    } else if (card.suit === 'briar') {
      const healed = Math.min(state.player.maxHp - state.player.hp, 3);
      state.player.hp += healed;
      state.player.energy = Math.min(MAX_ENERGY, state.player.energy + 1);
      state.events.push({ type: 'heal_player', amount: healed || 3 });
    } else if (card.suit === 'ember') {
      state.player.pierceThisTurn = true;
      state.events.push({ type: 'buff_player', label: 'PIERCE ACTIVE', color: SUITS.ember.color });
    }
  }

  state.selectedHandIndex = Math.min(state.selectedHandIndex, state.player.hand.length - 1);
  state.logLine = `Played ${card.name}${synergy ? ` — ${synergy.name}!` : ''}${resonance ? ` + ${resonance.title}!` : ''}`;

  if (state.rival.hp <= 0) {
    finalizeVictory(state, 0);
  }
  return true;
}

export function finalizeVictory(state, overkillBonus) {
  state.phase = 'victory';
  const hpBonus = state.player.hp * 15;
  const speedBonus = Math.max(0, 9 - state.turn) * 35;
  state.score += hpBonus + speedBonus + overkillBonus;
  state.events.push({ type: 'victory' });
  state.logLine = `Victory! ${state.rival.name} defeated in ${state.turn} turns.`;
}

export function endPlayerTurn(state, rng) {
  if (state.phase !== 'play') return false;

  // Discard player's woven loom
  while (state.loom.length > 0) {
    state.player.discardPile.push(state.loom.shift().card);
  }

  // Rival clears previous turn Ward before resolving new intents
  state.rival.ward = 0;

  // Rival resolves telegraphed intents
  const resolved = [...state.rivalIntents];
  state.lastRivalPlayed = resolved;
  for (let i = 0; i < resolved.length; i += 1) {
    const card = resolved[i];
    if (card.ward > 0) {
      state.rival.ward += card.ward;
      state.events.push({ type: 'ward_rival', amount: card.ward });
    }
    if (card.heal > 0) {
      const h = Math.min(state.rival.maxHp - state.rival.hp, card.heal);
      state.rival.hp += h;
      if (h > 0) state.events.push({ type: 'heal_rival', amount: h });
    }
    if (card.atk > 0 || card.shatter > 0) {
      const res = applyDamageToActor(state.player, card.atk, card.shatter, card.pierce);
      if (res.hpDamage > 0 || res.blocked > 0 || res.wardBroken > 0) {
        state.events.push({
          type: 'damage_player',
          amount: res.hpDamage,
          blocked: res.blocked,
          wardBroken: res.wardBroken,
          label: res.hpDamage > 0 ? `-${res.hpDamage}` : 'WARDED',
        });
      }

      // Reflect & Thorns retaliation
      let reflectDmg = 0;
      if (card.atk > 0 && state.player.reflectRatio > 0) {
        reflectDmg += Math.ceil(card.atk * state.player.reflectRatio);
      }
      if (card.atk > 0 && state.player.parry > 0) {
        reflectDmg += state.player.parry;
        state.player.parry = 0;
      }
      if (card.atk > 0 && state.player.thorns > 0) {
        reflectDmg += state.player.thorns;
      }
      if (reflectDmg > 0) {
        const ret = applyDamageToActor(state.rival, reflectDmg, 0, false);
        state.score += ret.hpDamage * 15;
        state.events.push({
          type: 'damage_rival',
          amount: ret.hpDamage,
          label: `COUNTER -${reflectDmg}`,
          color: SUITS.tide.color,
        });
      }

      if (state.player.hp <= 0) {
        state.phase = 'defeat';
        state.causeOfDefeat = `${card.name} (${card.atk} ATK${card.pierce ? ' Pierce' : ''})`;
        state.events.push({ type: 'defeat' });
        state.logLine = `Defeated by ${state.rival.name}'s ${card.name}.`;
        // Keep rival's winning cards visible in rivalIntents for the Defeat screen
        return true;
      }
    }

    if (state.rival.hp <= 0) {
      state.rivalIntents = [];
      finalizeVictory(state, 0);
      return true;
    }
  }

  // Move resolved intents to rival discard
  while (state.rivalIntents.length > 0) {
    state.rival.discardPile.push(state.rivalIntents.shift());
  }

  // Advance to next player turn
  state.turn += 1;
  state.player.ward = 0;
  state.player.parry = 0;
  state.player.thorns = Math.max(0, state.player.thorns - 1);
  state.player.energy = BASE_ENERGY;
  state.player.sunbloomReady = false;
  state.player.pierceThisTurn = false;
  state.player.reflectRatio = 0;
  state.player.suitCounts = { solar: 0, tide: 0, briar: 0, ember: 0 };
  state.player.resonances = {};

  const need = Math.max(0, DRAW_TARGET - state.player.hand.length);
  const drawn = drawCards(state.player.drawPile, state.player.discardPile, state.player.hand, need, MAX_HAND, rng);
  planRivalIntent(state, rng);

  state.events.push({ type: 'deal', count: drawn.length });
  state.logLine = `Turn ${state.turn}: Energy refilled to ${BASE_ENERGY}.`;
  return true;
}
