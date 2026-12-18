// Tabletop surface, Rival & Player HUD medallions, Telegraphed Intents, Center Silk Loom, Fanned Hand, and Guide Overlay.

import { SUITS } from './cards.js';
import { getIntentSummary } from './opponent-ai.js';
import { drawCardBack, drawCardFace, drawSuitEmblem, roundRectPath } from './render-cards.js';

export const VIEW_W = 1280;
export const VIEW_H = 720;

export function drawTableBackdrop(ctx, anim) {
  const wood = ctx.createLinearGradient(0, 0, VIEW_W, VIEW_H);
  wood.addColorStop(0, '#B97A40');
  wood.addColorStop(0.5, '#9C622E');
  wood.addColorStop(1, '#7D4A1F');
  ctx.fillStyle = wood;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  ctx.strokeStyle = 'rgba(65, 34, 12, 0.14)';
  ctx.lineWidth = 2;
  for (let y = 12; y < VIEW_H; y += 22) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(400, y + 6, 860, y - 6, VIEW_W, y + 2);
    ctx.stroke();
  }

  const pad = 16;
  const matGrad = ctx.createRadialGradient(640, 345, 70, 640, 355, 680);
  matGrad.addColorStop(0, '#448F7D');
  matGrad.addColorStop(0.55, '#2E6F62');
  matGrad.addColorStop(1, '#1F4D44');
  ctx.fillStyle = matGrad;
  roundRectPath(ctx, pad, pad, VIEW_W - pad * 2, VIEW_H - pad * 2, 18);
  ctx.fill();

  ctx.strokeStyle = '#DFB65D';
  ctx.lineWidth = 3;
  roundRectPath(ctx, pad + 3, pad + 3, VIEW_W - pad * 2 - 6, VIEW_H - pad * 2 - 6, 16);
  ctx.stroke();

  ctx.save();
  roundRectPath(ctx, pad + 4, pad + 4, VIEW_W - pad * 2 - 8, VIEW_H - pad * 2 - 8, 15);
  ctx.clip();
  ctx.strokeStyle = 'rgba(255, 245, 212, 0.045)';
  ctx.lineWidth = 1;
  for (let x = 24; x < VIEW_W; x += 28) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, VIEW_H);
    ctx.stroke();
  }
  for (let y = 24; y < VIEW_H; y += 28) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW_W, y);
    ctx.stroke();
  }

  ctx.strokeStyle = 'rgba(245, 210, 122, 0.16)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(640, 365, 360, 145, 0, 0, Math.PI * 2);
  ctx.stroke();

  for (let i = 0; i < anim.sunmotes.length; i += 1) {
    const m = anim.sunmotes[i];
    ctx.fillStyle = 'rgba(255, 236, 168, 0.36)';
    ctx.beginPath();
    ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  const corners = [
    [16, 16, 1, 1],
    [VIEW_W - 16, 16, -1, 1],
    [16, VIEW_H - 16, 1, -1],
    [VIEW_W - 16, VIEW_H - 16, -1, -1],
  ];
  for (let i = 0; i < corners.length; i += 1) {
    const [cx, cy, sx, sy] = corners[i];
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(sx, sy);
    ctx.fillStyle = '#D9AF52';
    ctx.strokeStyle = '#5E3D12';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(42, 0);
    ctx.lineTo(42, 12);
    ctx.lineTo(12, 12);
    ctx.lineTo(12, 42);
    ctx.lineTo(0, 42);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#6D4714';
    ctx.beginPath();
    ctx.arc(7, 7, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export function drawButton(ctx, hitList, id, x, y, w, h, label, bgTop, bgBot, borderCol, textCol, fontSize = 18, hovered = false) {
  ctx.save();
  if (hovered) {
    ctx.fillStyle = 'rgba(255, 224, 120, 0.35)';
    roundRectPath(ctx, x - 4, y - 4, w + 8, h + 8, 13);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(24, 14, 7, 0.32)';
  roundRectPath(ctx, x + 2, y + 4, w, h, 10);
  ctx.fill();

  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, bgTop);
  g.addColorStop(1, bgBot);
  ctx.fillStyle = g;
  roundRectPath(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = hovered ? '#FFE68F' : borderCol;
  ctx.lineWidth = hovered ? 3 : 2.2;
  ctx.stroke();

  ctx.fillStyle = textCol;
  ctx.font = `800 ${fontSize}px "Trebuchet MS", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2 + 1);
  ctx.restore();

  if (hitList) hitList.push({ id, x, y, w, h });
}

function drawHpBar(ctx, x, y, w, h, hp, maxHp, barColor) {
  ctx.fillStyle = '#241812';
  roundRectPath(ctx, x, y, w, h, h / 2);
  ctx.fill();
  const ratio = Math.max(0, Math.min(1, hp / Math.max(1, maxHp)));
  if (ratio > 0) {
    ctx.fillStyle = barColor;
    roundRectPath(ctx, x + 2, y + 2, Math.max(10, (w - 4) * ratio), h - 4, (h - 4) / 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#DFB65D';
  ctx.lineWidth = 1.6;
  roundRectPath(ctx, x, y, w, h, h / 2);
  ctx.stroke();
}

function drawRivalMedallion(ctx, state) {
  const x = 24;
  const y = 20;
  const w = 326;
  const h = 88;

  ctx.fillStyle = 'rgba(250, 244, 230, 0.96)';
  roundRectPath(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = '#2A1E17';
  ctx.lineWidth = 2.6;
  ctx.stroke();

  drawSuitEmblem(ctx, state.rival.suit, x + 32, y + 34, 19, state.rival.accent, '#2A1E17');

  ctx.fillStyle = '#2A1E17';
  ctx.font = '800 17px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(state.rival.name, x + 58, y + 22);

  drawHpBar(ctx, x + 58, y + 40, 180, 21, state.rival.hp, state.rival.maxHp, '#D93B48');
  ctx.fillStyle = '#2A1E17';
  ctx.font = '900 22px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`${state.rival.hp}/${state.rival.maxHp}`, x + w - 14, y + 51);

  if (state.rival.ward > 0) {
    ctx.fillStyle = '#1F78D1';
    roundRectPath(ctx, x + 58, y + 66, 90, 17, 6);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 11px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`WARD ${state.rival.ward}`, x + 103, y + 75);
  }
  ctx.fillStyle = '#5B4434';
  ctx.font = '700 12px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`Rival Hand: ${state.rival.hand.length}`, x + w - 14, y + 74);
}

function drawScoreMedallion(ctx, state) {
  const x = 930;
  const y = 20;
  const w = 326;
  const h = 88;

  ctx.fillStyle = 'rgba(250, 244, 230, 0.96)';
  roundRectPath(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = '#2A1E17';
  ctx.lineWidth = 2.6;
  ctx.stroke();

  ctx.fillStyle = '#7A541C';
  ctx.font = '800 12px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('SCORE', x + 16, y + 18);

  ctx.fillStyle = '#2A1E17';
  ctx.font = '900 28px "Trebuchet MS", sans-serif';
  ctx.fillText(String(state.score), x + 16, y + 43);

  ctx.fillStyle = '#E59A14';
  roundRectPath(ctx, x + 148, y + 13, 86, 25, 8);
  ctx.fill();
  ctx.fillStyle = '#2A1E17';
  ctx.font = '900 14px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`TURN ${state.turn}`, x + 191, y + 26);

  const buttons = state.hitBoxes.buttons;
  const hov = state.hoveredActionId;
  drawButton(ctx, buttons, 'toggle_guide', x + 14, y + 57, 96, 24, '[H] GUIDE', '#4D8B7C', '#34685B', '#2A1E17', '#FFFDF5', 11, hov === 'toggle_guide');
  drawButton(ctx, buttons, 'toggle_mute', x + 116, y + 57, 98, 24, state.muted ? '[M] MUTED' : '[M] SOUND', '#4D8B7C', '#34685B', '#2A1E17', '#FFFDF5', 11, hov === 'toggle_mute');
  drawButton(ctx, buttons, 'reset_duel', x + 220, y + 57, 92, 24, '[R] RESET', '#C4534B', '#96352E', '#2A1E17', '#FFFDF5', 11, hov === 'reset_duel');
}

function drawRivalHandAndIntents(ctx, state, anim, showIntents = true) {
  const count = state.rival.hand.length;
  const startAngle = -0.18;
  const step = count > 1 ? 0.36 / (count - 1) : 0;
  for (let i = 0; i < count; i += 1) {
    const t = count > 1 ? i / (count - 1) - 0.5 : 0;
    const cx = 640 + t * 175;
    const cy = 54 + Math.abs(t) * 12;
    const angle = startAngle + i * step;
    drawCardBack(ctx, cx, cy, 74, 102, angle, 1, state.rival.accent);
  }

  const intents = state.rivalIntents;
  const summary = getIntentSummary(intents);

  if (showIntents) {
    ctx.fillStyle = 'rgba(34, 21, 13, 0.88)';
    roundRectPath(ctx, 430, 110, 420, 24, 12);
    ctx.fill();
    ctx.strokeStyle = '#E59A14';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.fillStyle = '#FFE48C';
    ctx.font = '800 13px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`RIVAL INTENT:  ${summary.label}`, 640, 123);

    const spacing = 122;
    const baseX = 640 - ((intents.length - 1) * spacing) / 2;
    for (let i = 0; i < intents.length; i += 1) {
      drawCardFace(ctx, intents[i], {
        x: baseX + i * spacing,
        y: 204,
        w: 98,
        h: 134,
        playable: true,
        time: anim.time,
      });
    }
  }

  if (state.rival.drawPile.length > 0) {
    drawCardBack(ctx, 1148, 192, 74, 100, -0.05, 1, state.rival.accent);
  }
  ctx.fillStyle = 'rgba(250, 244, 230, 0.92)';
  roundRectPath(ctx, 1094, 248, 108, 22, 8);
  ctx.fill();
  ctx.fillStyle = '#2A1E17';
  ctx.font = '800 12px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`RIVAL DECK: ${state.rival.drawPile.length}`, 1148, 260);
}

function drawCenterLoom(ctx, state, anim, showActiveTable = true) {
  const x = 260;
  const y = 286;
  const w = 760;
  const h = 178;

  ctx.fillStyle = 'rgba(26, 67, 58, 0.56)';
  roundRectPath(ctx, x, y, w, h, 16);
  ctx.fill();
  ctx.strokeStyle = 'rgba(232, 190, 90, 0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();

  if (state.loom.length === 0) {
    if (showActiveTable) {
      ctx.fillStyle = 'rgba(255, 244, 210, 0.8)';
      ctx.font = '700 16px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('CENTER SUNLOOM — Play cards to weave Suit Resonance & Cross-Suit Combos', 640, y + h / 2);
    }
  } else {
    const count = state.loom.length;
    const spacing = Math.min(134, 680 / Math.max(1, count));
    const startX = 640 - ((count - 1) * spacing) / 2;

    // Silk combo beam & unobstructed badge inside top lane of Center Loom (y = 292..314)
    for (let i = 1; i < count; i += 1) {
      const entry = state.loom[i];
      if (!entry.synergy) continue;
      const x1 = startX + (i - 1) * spacing;
      const x2 = startX + i * spacing;
      const mx = (x1 + x2) / 2;
      const my = y + 18;

      ctx.save();
      ctx.strokeStyle = entry.synergy.glow;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(x1, y + 100);
      ctx.quadraticCurveTo(mx, my + 8, x2, y + 100);
      ctx.stroke();

      ctx.fillStyle = entry.synergy.color;
      roundRectPath(ctx, mx - 64, my - 11, 128, 22, 11);
      ctx.fill();
      ctx.strokeStyle = '#2A1E17';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 11px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${entry.synergy.name} • ${entry.synergy.badge}`, mx, my);
      ctx.restore();
    }

    for (let i = 0; i < count; i += 1) {
      const entry = state.loom[i];
      const la = anim.loomAnim[entry.card.uid];
      const flipCos = la ? Math.cos((1 - la.flip) * Math.PI * 0.42) : 1;
      drawCardFace(ctx, entry.card, {
        x: startX + i * spacing,
        y: y + 102,
        w: 98,
        h: 134,
        flipCos,
        playable: true,
        highlighted: Boolean(entry.synergy),
        time: anim.time,
      });
    }
  }

  // Active turn status pills neatly in left column outside Loom
  if (!showActiveTable) return;
  const activeBuffs = [];
  if (state.player.sunbloomReady) activeBuffs.push({ text: 'SUNBLOOM: 2x NEXT ATK', col: '#E59A14' });
  if (state.player.pierceThisTurn) activeBuffs.push({ text: 'EMBER: PIERCE WARD', col: '#D93B48' });
  if (state.player.reflectRatio > 0) activeBuffs.push({ text: 'MIRROR: 50% REFLECT', col: '#1F78D1' });
  if (state.player.parry > 0) activeBuffs.push({ text: `PARRY: ${state.player.parry}`, col: '#1F78D1' });
  for (let i = 0; i < activeBuffs.length; i += 1) {
    const b = activeBuffs[i];
    const by = y + 14 + i * 30;
    ctx.fillStyle = b.col;
    roundRectPath(ctx, 24, by, 218, 24, 8);
    ctx.fill();
    ctx.strokeStyle = '#2A1E17';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 12px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(b.text, 133, by + 13);
  }
}

function drawPlayerMedallion(ctx, state) {
  const x = 24;
  const y = 496;
  const w = 236;
  const h = 200;

  ctx.fillStyle = 'rgba(250, 244, 230, 0.97)';
  roundRectPath(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = '#2A1E17';
  ctx.lineWidth = 2.6;
  ctx.stroke();

  ctx.fillStyle = '#2A1E17';
  ctx.font = '800 16px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('WEAVER', x + 16, y + 22);

  ctx.fillStyle = '#1E7E4E';
  ctx.font = '900 24px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`${state.player.hp}/${state.player.maxHp}`, x + w - 14, y + 22);
  drawHpBar(ctx, x + 16, y + 38, w - 32, 20, state.player.hp, state.player.maxHp, '#23A562');

  ctx.fillStyle = state.player.ward > 0 ? '#1F78D1' : '#C9C1B0';
  roundRectPath(ctx, x + 16, y + 66, 98, 24, 7);
  ctx.fill();
  ctx.fillStyle = state.player.ward > 0 ? '#FFFFFF' : '#4E433A';
  ctx.font = '800 13px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`WARD ${state.player.ward}`, x + 65, y + 79);

  ctx.fillStyle = state.player.thorns > 0 ? '#1FA362' : '#C9C1B0';
  roundRectPath(ctx, x + 122, y + 66, 98, 24, 7);
  ctx.fill();
  ctx.fillStyle = state.player.thorns > 0 ? '#FFFFFF' : '#4E433A';
  ctx.fillText(`THORN ${state.player.thorns}`, x + 171, y + 79);

  ctx.fillStyle = '#7A541C';
  ctx.font = '800 12px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('ENERGY', x + 16, y + 109);

  ctx.fillStyle = '#2A1E17';
  ctx.font = '900 22px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`${state.player.energy}/${state.player.maxEnergy}`, x + w - 16, y + 109);

  for (let i = 0; i < 6; i += 1) {
    const gx = x + 28 + i * 31;
    const gy = y + 134;
    const filled = i < state.player.energy;
    ctx.fillStyle = filled ? '#F5B82E' : '#DDD4C0';
    ctx.strokeStyle = '#2A1E17';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(gx, gy, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  const suitOrder = ['solar', 'tide', 'briar', 'ember'];
  for (let i = 0; i < suitOrder.length; i += 1) {
    const sid = suitOrder[i];
    const suit = SUITS[sid];
    const cnt = state.player.suitCounts[sid] ?? 0;
    const active = Boolean(state.player.resonances[sid]);
    const sx = x + 36 + i * 52;
    const sy = y + 172;
    if (active) {
      ctx.fillStyle = suit.bright;
      ctx.beginPath();
      ctx.arc(sx, sy, 18, 0, Math.PI * 2);
      ctx.fill();
    }
    drawSuitEmblem(ctx, sid, sx - 8, sy, 10, suit.color, '#2A1E17');
    ctx.fillStyle = active ? suit.deep : '#3A2B20';
    ctx.font = '900 13px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(active ? '★' : `${cnt}`, sx + 5, sy + 1);
  }
}

function drawPlayerHand(ctx, state, anim) {
  const hand = state.player.hand;
  const count = hand.length;
  const cardW = 132;
  const cardH = 184;
  const maxSpan = 620;
  const spacing = count > 1 ? Math.min(144, maxSpan / (count - 1)) : 0;
  const baseX = 648 - ((count - 1) * spacing) / 2;

  for (let i = 0; i < count; i += 1) {
    const card = hand[i];
    const t = count > 1 ? i / (count - 1) - 0.5 : 0;
    const spring = anim.handSpring[card.uid] ?? 0;
    const isSelected = i === state.selectedHandIndex;
    const isHovered = i === state.hoveredHandIndex;
    const playable = card.cost <= state.player.energy;

    const cx = baseX + i * spacing + (isHovered || isSelected ? 0 : t * 8);
    const cy = 594 + Math.abs(t) * 16 - spring * 24;
    const angle = (t * 0.12) * (1 - spring * 0.85);
    const scale = 1 + spring * 0.09;

    if (isHovered || isSelected) {
      state.hitBoxes.handCards.push({ index: i, x: cx - (cardW * scale) / 2, y: cy - (cardH * scale) / 2, w: cardW * scale, h: cardH * scale, z: 2 });
    } else {
      drawCardFace(ctx, card, {
        x: cx,
        y: cy,
        w: cardW,
        h: cardH,
        angle,
        scale,
        playable,
        highlighted: false,
        selected: false,
        hotkey: String(i + 1),
        time: anim.time,
      });
      state.hitBoxes.handCards.push({ index: i, x: cx - cardW / 2, y: cy - cardH / 2, w: cardW, h: cardH, z: 1 });
    }
  }

  for (let i = 0; i < count; i += 1) {
    if (i !== state.hoveredHandIndex && i !== state.selectedHandIndex) continue;
    const card = hand[i];
    const t = count > 1 ? i / (count - 1) - 0.5 : 0;
    const spring = anim.handSpring[card.uid] ?? 1;
    const playable = card.cost <= state.player.energy;
    const cx = baseX + i * spacing;
    const cy = 594 + Math.abs(t) * 16 - spring * 24;
    const scale = 1 + spring * 0.09;
    drawCardFace(ctx, card, {
      x: cx,
      y: cy,
      w: cardW,
      h: cardH,
      angle: 0,
      scale,
      playable,
      highlighted: i === state.hoveredHandIndex,
      selected: i === state.selectedHandIndex,
      hotkey: String(i + 1),
      time: anim.time,
    });
  }
}

function drawPlayerControls(ctx, state) {
  const x = 1040;
  const y = 496;

  if (state.player.drawPile.length > 0) {
    drawCardBack(ctx, x + 108, y + 54, 78, 108, 0.04, 1, '#E59A14');
    drawCardBack(ctx, x + 104, y + 50, 78, 108, -0.02, 1, '#E59A14');
  }
  ctx.fillStyle = 'rgba(250, 244, 230, 0.94)';
  roundRectPath(ctx, x + 12, y + 108, 192, 24, 8);
  ctx.fill();
  ctx.fillStyle = '#2A1E17';
  ctx.font = '800 12px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`DECK: ${state.player.drawPile.length}   •   DISC: ${state.player.discardPile.length}`, x + 108, y + 120);

  drawButton(
    ctx,
    state.hitBoxes.buttons,
    'end_turn',
    x + 6,
    y + 140,
    206,
    56,
    'END TURN  [E]',
    '#F0B538',
    '#C98314',
    '#2A1E17',
    '#24160C',
    19,
    state.hoveredActionId === 'end_turn',
  );
}

function drawEffects(ctx, anim) {
  for (let i = 0; i < anim.particles.length; i += 1) {
    const p = anim.particles[i];
    const alpha = Math.max(0, 1 - p.age / p.life);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  for (let i = 0; i < anim.popups.length; i += 1) {
    const pop = anim.popups[i];
    const alpha = Math.max(0, 1 - Math.max(0, pop.age - 0.5) / 0.65);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = `900 ${Math.round(24 * pop.scale)}px "Trebuchet MS", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.strokeStyle = '#24160C';
    ctx.lineWidth = 5;
    ctx.strokeText(pop.text, pop.x, pop.y);
    ctx.fillStyle = pop.color;
    ctx.fillText(pop.text, pop.x, pop.y);
    ctx.restore();
  }
}

function drawGuideOverlay(ctx, state) {
  if (!state.guideOpen) return;
  ctx.save();
  ctx.fillStyle = 'rgba(20, 14, 10, 0.72)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  const bx = 250;
  const by = 115;
  const bw = 780;
  const bh = 490;
  ctx.fillStyle = '#FAF4E6';
  roundRectPath(ctx, bx, by, bw, bh, 18);
  ctx.fill();
  ctx.strokeStyle = '#D9AF52';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = '#2A1E17';
  ctx.font = '900 26px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('SUNLOOM GUILD WEAVING GUIDE', 640, by + 38);

  const lines = [
    ['SUIT RESONANCE (2+ same suit in 1 turn):', '#8F5814'],
    ['• Solar (Amber Sunburst): +3 Bonus Strike   • Tide (Sapphire Wave): +4 Ward & Draw 1', '#2A1E17'],
    ['• Briar (Emerald Leaf): +3 HP & +1 Energy   • Ember (Crimson Flame): Attacks Ignore Ward', '#2A1E17'],
    [' ', '#2A1E17'],
    ['WOVEN CROSS-SUIT SYNERGIES (Play in adjacent order):', '#8F5814'],
    ['• Briar -> Solar  (SUNBLOOM): Doubles your next Attack value', '#2A1E17'],
    ['• Tide  -> Ember  (STEAMFLARE): Shatters Rival Ward & deals +3 damage', '#2A1E17'],
    ['• Ember -> Briar  (ASHROOT): Gain +2 Energy & Draw 1 card', '#2A1E17'],
    ['• Solar -> Tide   (MIRROR PRISM): Reflects 50% of Rival telegraphed Attack', '#2A1E17'],
    [' ', '#2A1E17'],
    ['CONTROLS: Click cards or press 1-6 • Left/Right + Enter • [E] End Turn • [H] Close', '#1F6D48'],
  ];

  ctx.textAlign = 'left';
  for (let i = 0; i < lines.length; i += 1) {
    ctx.fillStyle = lines[i][1];
    ctx.font = i === 0 || i === 4 ? '800 16px "Trebuchet MS", sans-serif' : '600 15px "Trebuchet MS", sans-serif';
    ctx.fillText(lines[i][0], bx + 42, by + 88 + i * 32);
  }

  drawButton(ctx, state.hitBoxes.buttons, 'toggle_guide', 540, by + bh - 62, 200, 44, 'CLOSE GUIDE [H]', '#1FA362', '#136D40', '#2A1E17', '#FFFFFF', 16, state.hoveredActionId === 'toggle_guide');
  ctx.restore();
}

export function drawTable(ctx, state, anim, drawHand = true) {
  ctx.save();
  if (anim.shakeAmt > 0.2) {
    const sx = Math.sin(anim.time * 55) * anim.shakeAmt;
    const sy = Math.cos(anim.time * 47) * anim.shakeAmt * 0.6;
    ctx.translate(sx, sy);
  }

  drawTableBackdrop(ctx, anim);
  drawRivalMedallion(ctx, state);
  drawScoreMedallion(ctx, state);
  drawRivalHandAndIntents(ctx, state, anim, drawHand);
  drawCenterLoom(ctx, state, anim, drawHand);
  drawPlayerMedallion(ctx, state);
  if (drawHand) drawPlayerHand(ctx, state, anim);
  drawPlayerControls(ctx, state);
  if (drawHand) drawEffects(ctx, anim);
  drawGuideOverlay(ctx, state);
  ctx.restore();
}
