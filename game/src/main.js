// SUNLOOM entry module: initializes canvas, audio, state, input, animations, and shot staging.

import './cards.js';
import './deck.js';
import './combos.js';
import './opponent-ai.js';
import './rules.js';
import { createGameState, SCREEN_DEFEAT, SCREEN_PLAY, SCREEN_TITLE, SCREEN_VICTORY } from './state.js';
import { consumeEvents, createAnimState, stepAnimations } from './animations.js';
import { createAudio } from './audio.js';
import './render-cards.js';
import { drawTable, VIEW_H, VIEW_W } from './render-table.js';
import { drawDefeatScreen, drawTitleScreen, drawVictoryScreen } from './render-screens.js';
import { attachInput } from './input.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 20261218;

const canvas = document.getElementById('game');
const statusEl = document.getElementById('status');
const ctx = canvas.getContext('2d');

const state = createGameState(seed);
const anim = createAnimState();
const audio = createAudio();

function announce(text) {
  statusEl.textContent = text;
}

function resizeCanvas() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const cw = window.innerWidth;
  const ch = window.innerHeight;
  canvas.width = Math.max(1, Math.round(cw * dpr));
  canvas.height = Math.max(1, Math.round(ch * dpr));
}

function renderFrame() {
  const cw = canvas.width;
  const ch = canvas.height;
  const scale = Math.min(cw / VIEW_W, ch / VIEW_H);
  const ox = (cw - VIEW_W * scale) / 2;
  const oy = (ch - VIEW_H * scale) / 2;

  ctx.save();
  ctx.fillStyle = '#3D2614';
  ctx.fillRect(0, 0, cw, ch);
  ctx.translate(ox, oy);
  ctx.scale(scale, scale);

  state.hitBoxes.buttons = [];
  state.hitBoxes.handCards = [];

  if (state.screen === SCREEN_TITLE) {
    drawTitleScreen(ctx, state, anim);
  } else if (state.screen === SCREEN_PLAY) {
    drawTable(ctx, state, anim, true);
  } else if (state.screen === SCREEN_VICTORY) {
    drawVictoryScreen(ctx, state, anim);
  } else if (state.screen === SCREEN_DEFEAT) {
    drawDefeatScreen(ctx, state, anim);
  }
  ctx.restore();
}

resizeCanvas();
window.addEventListener('resize', resizeCanvas);

// Expose read-only state snapshot for automated verification & accessibility diagnostics.
window.__sunloomState = () => ({
  screen: state.screen,
  phase: state.phase,
  turn: state.turn,
  score: state.score,
  playerHp: state.player.hp,
  playerWard: state.player.ward,
  playerEnergy: state.player.energy,
  playerHandCount: state.player.hand.length,
  rivalHp: state.rival.hp,
  rivalWard: state.rival.ward,
  rivalHandCount: state.rival.hand.length,
  rivalIntentCount: state.rivalIntents.length,
  loomCount: state.loom.length,
  combosWoven: state.combosWoven,
});

if (shotName) {
  stageShot(shotName, state, anim);
  let frames = 0;
  function paintShot() {
    renderFrame();
    frames += 1;
    if (frames < 2) {
      requestAnimationFrame(paintShot);
    } else {
      window.__shotReady = true;
    }
  }
  requestAnimationFrame(paintShot);
} else {
  attachInput(canvas, state, audio, announce);
  announce('SUNLOOM loaded. Choose a rival and press Enter or click Play Duel.');
  let lastTs = performance.now();
  function loop(now) {
    requestAnimationFrame(loop);
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
    lastTs = now;
    consumeEvents(state, anim, audio);
    stepAnimations(state, anim, dt);
    renderFrame();
  }
  requestAnimationFrame(loop);
}
