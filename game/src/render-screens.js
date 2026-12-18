// Title Screen, Victory Screen, and Defeat Screen renderers for SUNLOOM.

import { getShowcaseCards, RIVALS, SUITS } from './cards.js';
import { drawCardFace, drawSuitEmblem, roundRectPath } from './render-cards.js';
import { drawButton, drawTable, drawTableBackdrop, VIEW_H, VIEW_W } from './render-table.js';

export function drawTitleScreen(ctx, state, anim) {
  drawTableBackdrop(ctx, anim);

  const crestW = 680;
  const crestX = (VIEW_W - crestW) / 2;
  ctx.fillStyle = 'rgba(250, 244, 230, 0.96)';
  roundRectPath(ctx, crestX, 24, crestW, 108, 16);
  ctx.fill();
  ctx.strokeStyle = '#D9AF52';
  ctx.lineWidth = 3.5;
  ctx.stroke();

  drawSuitEmblem(ctx, 'solar', crestX + 56, 78, 26, SUITS.solar.color, '#2A1E17');
  drawSuitEmblem(ctx, 'ember', crestX + crestW - 56, 78, 26, SUITS.ember.color, '#2A1E17');

  ctx.fillStyle = '#2A1E17';
  ctx.font = '900 54px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SUNLOOM', 640, 68);

  ctx.fillStyle = '#8C5916';
  ctx.font = '800 14px "Trebuchet MS", sans-serif';
  ctx.fillText('SUNLIT BOTANICAL-CLOCKWORK TACTICAL CARD DUEL', 640, 108);

  const showcase = getShowcaseCards();
  const cardW = 164;
  const cardH = 228;
  for (let i = 0; i < showcase.length; i += 1) {
    const t = i - 1.5;
    const cx = 640 + t * 212;
    const cy = 262 + Math.abs(t) * 14 + Math.sin(anim.time * 1.8 + i) * 3;
    const angle = t * 0.055;
    drawCardFace(ctx, showcase[i], {
      x: cx,
      y: cy,
      w: cardW,
      h: cardH,
      angle,
      playable: true,
      highlighted: false,
      time: anim.time,
    });
  }

  ctx.fillStyle = 'rgba(26, 20, 14, 0.86)';
  roundRectPath(ctx, 130, 398, 1020, 36, 10);
  ctx.fill();
  ctx.strokeStyle = '#DFB65D';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.fillStyle = '#FFE89E';
  ctx.font = '800 14px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(
    '1. Play 2+ Same Suit -> RESONANCE    •    2. Chain Suits (Briar→Solar, Tide→Ember, Ember→Briar, Solar→Tide) -> SILK COMBO    •    3. Counter Telegraphed Intent',
    640,
    417,
  );

  const rw = 310;
  const rh = 110;
  const rGap = 24;
  const rStartX = 640 - (3 * rw + 2 * rGap) / 2;
  for (let i = 0; i < RIVALS.length; i += 1) {
    const r = RIVALS[i];
    const rx = rStartX + i * (rw + rGap);
    const ry = 454;
    const selected = state.selectedRivalId === r.id;
    const hovered = state.hoveredActionId === `select_rival_${r.id}`;

    ctx.fillStyle = selected ? '#FFF6DD' : 'rgba(250, 244, 230, 0.92)';
    roundRectPath(ctx, rx, ry, rw, rh, 12);
    ctx.fill();
    ctx.strokeStyle = selected ? '#E59A14' : hovered ? '#FFE38A' : '#2A1E17';
    ctx.lineWidth = selected ? 3.8 : 2.4;
    ctx.stroke();

    drawSuitEmblem(ctx, r.suit, rx + 40, ry + 55, 22, r.accent, '#2A1E17');

    ctx.fillStyle = '#2A1E17';
    ctx.font = '800 18px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(r.name, rx + 74, ry + 32);

    ctx.fillStyle = r.accent;
    ctx.font = '800 12px "Trebuchet MS", sans-serif';
    ctx.fillText(`TIER ${r.tier}  •  ${r.title.toUpperCase()}`, rx + 74, ry + 56);

    ctx.fillStyle = '#4B3A2D';
    ctx.font = '600 13px "Trebuchet MS", sans-serif';
    ctx.fillText(r.style, rx + 74, ry + 80);

    if (selected) {
      ctx.fillStyle = '#E59A14';
      roundRectPath(ctx, rx + rw - 88, ry - 11, 78, 22, 11);
      ctx.fill();
      ctx.fillStyle = '#2A1E17';
      ctx.font = '900 11px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('SELECTED', rx + rw - 49, ry + 1);
    }

    state.hitBoxes.buttons.push({ id: `select_rival_${r.id}`, rivalId: r.id, x: rx, y: ry, w: rw, h: rh });
  }

  drawButton(
    ctx,
    state.hitBoxes.buttons,
    'start_duel',
    460,
    592,
    360,
    72,
    'PLAY DUEL  [ENTER]',
    '#28B870',
    '#147A47',
    '#FFE27A',
    '#FFFFFF',
    25,
    state.hoveredActionId === 'start_duel',
  );

  drawButton(
    ctx,
    state.hitBoxes.buttons,
    'toggle_mute',
    1094,
    36,
    144,
    38,
    state.muted ? '[M] MUTED' : '[M] SOUND ON',
    '#4D8B7C',
    '#34685B',
    '#2A1E17',
    '#FFFDF5',
    13,
    state.hoveredActionId === 'toggle_mute',
  );
}

export function drawVictoryScreen(ctx, state, anim) {
  drawTable(ctx, state, anim, false);

  ctx.fillStyle = 'rgba(255, 232, 145, 0.2)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  // Flanking showcase of Player's winning woven cards if present
  const loomCards = state.loom.slice(-2);
  if (loomCards.length > 0) {
    drawCardFace(ctx, loomCards[0].card, { x: 205, y: 365, w: 112, h: 154, angle: -0.07, playable: true, highlighted: true });
  }
  if (loomCards.length > 1) {
    drawCardFace(ctx, loomCards[1].card, { x: 1075, y: 365, w: 112, h: 154, angle: 0.07, playable: true, highlighted: true });
  }

  for (let i = 0; i < anim.confetti.length; i += 1) {
    const c = anim.confetti[i];
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.rotate(c.rot);
    ctx.fillStyle = c.color;
    ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
    ctx.restore();
  }

  const mw = 540;
  const mh = 404;
  const mx = (VIEW_W - mw) / 2;
  const my = 178;

  ctx.fillStyle = 'rgba(28, 17, 10, 0.42)';
  roundRectPath(ctx, mx + 6, my + 10, mw, mh, 18);
  ctx.fill();

  ctx.fillStyle = '#FAF4E6';
  roundRectPath(ctx, mx, my, mw, mh, 18);
  ctx.fill();
  ctx.strokeStyle = '#E59A14';
  ctx.lineWidth = 4;
  ctx.stroke();

  const ribW = 450;
  const ribX = 640 - ribW / 2;
  const g = ctx.createLinearGradient(ribX, my - 26, ribX, my + 46);
  g.addColorStop(0, '#27B56E');
  g.addColorStop(1, '#147244');
  ctx.fillStyle = g;
  roundRectPath(ctx, ribX, my - 26, ribW, 72, 14);
  ctx.fill();
  ctx.strokeStyle = '#FFE07A';
  ctx.lineWidth = 3.2;
  ctx.stroke();

  drawSuitEmblem(ctx, 'solar', ribX + 46, my + 10, 20, '#FFE07A', '#2A1E17');
  drawSuitEmblem(ctx, 'briar', ribX + ribW - 46, my + 10, 20, '#85F2B8', '#2A1E17');

  ctx.fillStyle = '#FFFDF5';
  ctx.font = '900 40px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('VICTORY', 640, my + 11);

  ctx.fillStyle = '#7A541C';
  ctx.font = '800 15px "Trebuchet MS", sans-serif';
  ctx.fillText(`${state.rival.name.toUpperCase()} DEFEATED`, 640, my + 70);

  ctx.fillStyle = '#FFF2CC';
  roundRectPath(ctx, mx + 44, my + 92, mw - 88, 74, 12);
  ctx.fill();
  ctx.strokeStyle = '#D9AF52';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#8C5916';
  ctx.font = '800 13px "Trebuchet MS", sans-serif';
  ctx.fillText('FINAL SCORE', 640, my + 112);
  ctx.fillStyle = '#2A1E17';
  ctx.font = '900 40px "Trebuchet MS", sans-serif';
  ctx.fillText(String(state.score), 640, my + 144);

  const stats = [
    ['Turns Played', String(state.turn)],
    ['Remaining HP', `${state.player.hp} / ${state.player.maxHp}`],
    ['Combos Woven', String(state.combosWoven)],
    ['Signature Combo', state.bestCombo],
  ];
  for (let i = 0; i < stats.length; i += 1) {
    const sy = my + 190 + i * 30;
    ctx.fillStyle = '#4B3A2D';
    ctx.font = '700 15px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(stats[i][0], mx + 56, sy);
    ctx.fillStyle = '#2A1E17';
    ctx.font = '900 15px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(stats[i][1], mx + mw - 56, sy);
  }

  drawButton(ctx, state.hitBoxes.buttons, 'next_rival', mx + 32, my + mh - 70, 224, 52, 'NEXT RIVAL  [ENTER]', '#28B870', '#147A47', '#2A1E17', '#FFFFFF', 17, state.hoveredActionId === 'next_rival');
  drawButton(ctx, state.hitBoxes.buttons, 'play_again', mx + mw - 256, my + mh - 70, 224, 52, 'PLAY AGAIN  [R]', '#E59A14', '#A66A04', '#2A1E17', '#24160C', 17, state.hoveredActionId === 'play_again');
}

export function drawDefeatScreen(ctx, state, anim) {
  drawTable(ctx, state, anim, false);

  ctx.fillStyle = 'rgba(22, 18, 28, 0.36)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  // Showcase Rival's winning intent cards cleanly flanking the Defeat ledger
  const winningCards = state.rivalIntents.slice(0, 2);
  if (winningCards.length > 0) {
    drawCardFace(ctx, winningCards[0], { x: 205, y: 365, w: 112, h: 154, angle: -0.07, playable: true, highlighted: true });
  }
  if (winningCards.length > 1) {
    drawCardFace(ctx, winningCards[1], { x: 1075, y: 365, w: 112, h: 154, angle: 0.07, playable: true, highlighted: true });
  }

  const mw = 540;
  const mh = 404;
  const mx = (VIEW_W - mw) / 2;
  const my = 178;

  ctx.fillStyle = 'rgba(16, 10, 14, 0.5)';
  roundRectPath(ctx, mx + 6, my + 10, mw, mh, 18);
  ctx.fill();

  ctx.fillStyle = '#FAF4E6';
  roundRectPath(ctx, mx, my, mw, mh, 18);
  ctx.fill();
  ctx.strokeStyle = '#D93B48';
  ctx.lineWidth = 4;
  ctx.stroke();

  const ribW = 450;
  const ribX = 640 - ribW / 2;
  const g = ctx.createLinearGradient(ribX, my - 26, ribX, my + 46);
  g.addColorStop(0, '#DF4250');
  g.addColorStop(1, '#961E29');
  ctx.fillStyle = g;
  roundRectPath(ctx, ribX, my - 26, ribW, 72, 14);
  ctx.fill();
  ctx.strokeStyle = '#FFD1D6';
  ctx.lineWidth = 3;
  ctx.stroke();

  drawSuitEmblem(ctx, 'ember', ribX + 46, my + 10, 20, '#FFD1D6', '#4E0E15');
  drawSuitEmblem(ctx, 'ember', ribX + ribW - 46, my + 10, 20, '#FFD1D6', '#4E0E15');

  ctx.fillStyle = '#FFFDF5';
  ctx.font = '900 40px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('DEFEAT', 640, my + 11);

  ctx.fillStyle = '#8B1A24';
  ctx.font = '800 15px "Trebuchet MS", sans-serif';
  ctx.fillText(`OUTWOVEN BY ${state.rival.name.toUpperCase()}`, 640, my + 70);

  ctx.fillStyle = '#FDE7E9';
  roundRectPath(ctx, mx + 44, my + 92, mw - 88, 74, 12);
  ctx.fill();
  ctx.strokeStyle = '#D93B48';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#8B1A24';
  ctx.font = '800 13px "Trebuchet MS", sans-serif';
  ctx.fillText('FINAL SCORE', 640, my + 112);
  ctx.fillStyle = '#2A1E17';
  ctx.font = '900 40px "Trebuchet MS", sans-serif';
  ctx.fillText(String(state.score), 640, my + 144);

  const stats = [
    ['Turns Survived', String(state.turn)],
    ['Rival Remaining HP', `${state.rival.hp} / ${state.rival.maxHp}`],
    ['Best Combo', state.bestCombo],
    ['Fell To', state.causeOfDefeat || 'Rival Strike'],
  ];
  for (let i = 0; i < stats.length; i += 1) {
    const sy = my + 190 + i * 30;
    ctx.fillStyle = '#4B3A2D';
    ctx.font = '700 15px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(stats[i][0], mx + 52, sy);
    ctx.fillStyle = i === 3 ? '#8B1A24' : '#2A1E17';
    ctx.font = '900 15px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(stats[i][1], mx + mw - 52, sy);
  }

  drawButton(ctx, state.hitBoxes.buttons, 'rematch', mx + 32, my + mh - 70, 224, 52, 'REMATCH  [ENTER]', '#D93B48', '#961E29', '#2A1E17', '#FFFFFF', 17, state.hoveredActionId === 'rematch');
  drawButton(ctx, state.hitBoxes.buttons, 'to_title', mx + mw - 256, my + mh - 70, 224, 52, 'TITLE SCREEN  [T]', '#E59A14', '#A66A04', '#2A1E17', '#24160C', 17, state.hoveredActionId === 'to_title');
}
