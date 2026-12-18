// Mouse and keyboard input handling with logical 1280x720 coordinate mapping.

import { VIEW_H, VIEW_W } from './render-table.js';
import {
  advanceToNextRival,
  beginMatch,
  endTurnAction,
  playCardAction,
  SCREEN_DEFEAT,
  SCREEN_PLAY,
  SCREEN_TITLE,
  SCREEN_VICTORY,
} from './state.js';

function pointInBox(px, py, box) {
  return px >= box.x && px <= box.x + box.w && py >= box.y && py <= box.y + box.h;
}

function toLogicalCoords(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / Math.max(1, rect.width)) * VIEW_W,
    y: ((clientY - rect.top) / Math.max(1, rect.height)) * VIEW_H,
  };
}

function findHoveredButton(state, x, y) {
  const buttons = state.hitBoxes.buttons;
  for (let i = buttons.length - 1; i >= 0; i -= 1) {
    if (pointInBox(x, y, buttons[i])) return buttons[i];
  }
  return null;
}

function findHoveredHandCard(state, x, y) {
  const cards = [...state.hitBoxes.handCards].sort((a, b) => (a.z ?? 1) - (b.z ?? 1) || a.index - b.index);
  for (let i = cards.length - 1; i >= 0; i -= 1) {
    if (pointInBox(x, y, cards[i])) return cards[i].index;
  }
  return -1;
}

export function attachInput(canvas, state, audio, onAnnounce) {
  function handleAction(btn) {
    if (!btn) return;
    audio.unlock();
    if (btn.id.startsWith('select_rival_')) {
      state.selectedRivalId = btn.rivalId;
      audio.playClick();
      onAnnounce(`Selected ${btn.rivalId}.`);
    } else if (btn.id === 'start_duel') {
      audio.playClick();
      beginMatch(state, state.selectedRivalId);
      onAnnounce(`Duel started against ${state.rival.name}.`);
    } else if (btn.id === 'end_turn') {
      audio.playClick();
      endTurnAction(state);
      onAnnounce(state.logLine);
    } else if (btn.id === 'toggle_guide') {
      audio.playClick();
      state.guideOpen = !state.guideOpen;
    } else if (btn.id === 'toggle_mute') {
      state.muted = !state.muted;
      audio.setMuted(state.muted);
      if (!state.muted) audio.playClick();
    } else if (btn.id === 'reset_duel' || btn.id === 'play_again' || btn.id === 'rematch') {
      audio.playClick();
      beginMatch(state, state.selectedRivalId);
      onAnnounce(`Rematch started against ${state.rival.name}.`);
    } else if (btn.id === 'next_rival') {
      audio.playClick();
      advanceToNextRival(state);
      onAnnounce(`Facing next rival: ${state.rival.name}.`);
    } else if (btn.id === 'to_title') {
      audio.playClick();
      state.screen = SCREEN_TITLE;
      state.phase = 'title';
      onAnnounce('Returned to Title Screen.');
    }
  }

  function updateHover(x, y) {
    state.pointerX = x;
    state.pointerY = y;
    const btn = findHoveredButton(state, x, y);
    state.hoveredActionId = btn ? btn.id : '';
    if (state.screen === SCREEN_PLAY && !state.guideOpen && !btn) {
      state.hoveredHandIndex = findHoveredHandCard(state, x, y);
    } else {
      state.hoveredHandIndex = -1;
    }
    canvas.style.cursor = btn || state.hoveredHandIndex >= 0 ? 'pointer' : 'default';
  }

  canvas.addEventListener('pointermove', (e) => {
    const pt = toLogicalCoords(canvas, e.clientX, e.clientY);
    updateHover(pt.x, pt.y);
  });

  canvas.addEventListener('pointerdown', (e) => {
    audio.unlock();
    const pt = toLogicalCoords(canvas, e.clientX, e.clientY);
    updateHover(pt.x, pt.y);
    const btn = findHoveredButton(state, pt.x, pt.y);
    if (btn) {
      handleAction(btn);
      return;
    }
    if (state.screen === SCREEN_PLAY && !state.guideOpen) {
      const idx = findHoveredHandCard(state, pt.x, pt.y);
      if (idx >= 0) {
        if (playCardAction(state, idx)) {
          onAnnounce(state.logLine);
        } else {
          audio.playClick();
        }
      }
    }
  });

  window.addEventListener('keydown', (e) => {
    audio.unlock();
    const key = e.key.toLowerCase();

    if (key === 'm') {
      state.muted = !state.muted;
      audio.setMuted(state.muted);
      return;
    }
    if (key === 'h' && state.screen === SCREEN_PLAY) {
      state.guideOpen = !state.guideOpen;
      audio.playClick();
      return;
    }
    if (key === 'r' && state.screen !== SCREEN_TITLE) {
      audio.playClick();
      beginMatch(state, state.selectedRivalId);
      onAnnounce(`Rematch started against ${state.rival.name}.`);
      return;
    }
    if (key === 't' && state.screen === SCREEN_DEFEAT) {
      audio.playClick();
      state.screen = SCREEN_TITLE;
      state.phase = 'title';
      return;
    }

    if (state.screen === SCREEN_TITLE) {
      if (key === 'enter' || key === ' ') {
        e.preventDefault();
        audio.playClick();
        beginMatch(state, state.selectedRivalId);
        onAnnounce(`Duel started against ${state.rival.name}.`);
      } else if (key === 'arrowleft' || key === 'arrowright') {
        const order = ['pip', 'maren', 'alder'];
        const cur = order.indexOf(state.selectedRivalId);
        const next = (cur + (key === 'arrowright' ? 1 : 2)) % 3;
        state.selectedRivalId = order[next];
        audio.playClick();
      }
      return;
    }

    if (state.screen === SCREEN_VICTORY) {
      if (key === 'enter' || key === ' ') {
        e.preventDefault();
        audio.playClick();
        advanceToNextRival(state);
      }
      return;
    }

    if (state.screen === SCREEN_DEFEAT) {
      if (key === 'enter' || key === ' ') {
        e.preventDefault();
        audio.playClick();
        beginMatch(state, state.selectedRivalId);
      }
      return;
    }

    if (state.screen === SCREEN_PLAY && !state.guideOpen) {
      if (key >= '1' && key <= '6') {
        const idx = Number(key) - 1;
        if (idx < state.player.hand.length) {
          state.selectedHandIndex = idx;
          if (playCardAction(state, idx)) onAnnounce(state.logLine);
        }
      } else if (key === 'arrowleft' && state.player.hand.length > 0) {
        state.selectedHandIndex = state.selectedHandIndex <= 0 ? state.player.hand.length - 1 : state.selectedHandIndex - 1;
        audio.playClick();
      } else if (key === 'arrowright' && state.player.hand.length > 0) {
        state.selectedHandIndex = (state.selectedHandIndex + 1) % state.player.hand.length;
        audio.playClick();
      } else if ((key === 'enter' || key === ' ') && state.selectedHandIndex >= 0) {
        e.preventDefault();
        if (playCardAction(state, state.selectedHandIndex)) onAnnounce(state.logLine);
      } else if (key === 'e') {
        audio.playClick();
        endTurnAction(state);
        onAnnounce(state.logLine);
      }
    }
  });
}
