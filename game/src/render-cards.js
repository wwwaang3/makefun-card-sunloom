// Procedural Canvas2D card rendering: geometric color+shape suits, 18 bespoke artworks, unclipped nameplates, faces & backs.

import { SUITS } from './cards.js';

export function roundRectPath(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

export function drawSuitEmblem(ctx, suitId, cx, cy, radius, fillColor, strokeColor = '#2A1E17') {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = fillColor;
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = Math.max(1.4, radius * 0.14);
  ctx.lineJoin = 'round';

  if (suitId === 'solar') {
    ctx.beginPath();
    const spikes = 8;
    for (let i = 0; i < spikes * 2; i += 1) {
      const r = i % 2 === 0 ? radius : radius * 0.44;
      const a = (Math.PI * i) / spikes - Math.PI / 2;
      if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.25, 0, Math.PI * 2);
    ctx.fillStyle = '#FFF9E2';
    ctx.fill();
  } else if (suitId === 'tide') {
    ctx.beginPath();
    ctx.moveTo(0, -radius);
    ctx.bezierCurveTo(radius * 0.85, -radius * 0.1, radius * 0.85, radius * 0.9, 0, radius);
    ctx.bezierCurveTo(-radius * 0.85, radius * 0.9, -radius * 0.85, -radius * 0.1, 0, -radius);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-radius * 0.16, radius * 0.18, radius * 0.34, -0.4, Math.PI * 0.95);
    ctx.strokeStyle = '#EAF6FF';
    ctx.lineWidth = Math.max(1.6, radius * 0.16);
    ctx.stroke();
  } else if (suitId === 'briar') {
    for (let i = 0; i < 3; i += 1) {
      const ang = -Math.PI / 2 + (i === 0 ? 0 : i === 1 ? -1.05 : 1.05);
      const lx = Math.cos(ang) * radius * 0.45;
      const ly = Math.sin(ang) * radius * 0.45;
      ctx.beginPath();
      ctx.ellipse(lx, ly, radius * 0.46, radius * 0.32, ang, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(0, radius * 0.15);
    ctx.lineTo(0, radius * 0.92);
    ctx.strokeStyle = strokeColor;
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(0, -radius);
    ctx.bezierCurveTo(radius * 0.55, -radius * 0.45, radius * 0.95, radius * 0.35, 0, radius);
    ctx.bezierCurveTo(-radius * 0.95, radius * 0.35, -radius * 0.65, -radius * 0.15, -radius * 0.28, -radius * 0.52);
    ctx.bezierCurveTo(-radius * 0.2, -radius * 0.1, 0, -radius * 0.45, 0, -radius);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, radius * 0.34, radius * 0.28, 0, Math.PI * 2);
    ctx.fillStyle = '#FFE39E';
    ctx.fill();
  }
  ctx.restore();
}

function drawClockGear(ctx, cx, cy, r, teeth, fill, stroke) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = fill;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  for (let i = 0; i < teeth * 2; i += 1) {
    const rad = i % 2 === 0 ? r : r * 0.78;
    const a = (Math.PI * i) / teeth;
    if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
    else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.34, 0, Math.PI * 2);
  ctx.fillStyle = '#FAF4E6';
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawCardArt(ctx, card, x, y, w, h) {
  const suit = SUITS[card.suit];
  ctx.save();
  roundRectPath(ctx, x, y, w, h, 7);
  ctx.clip();

  const bg = ctx.createLinearGradient(x, y, x, y + h);
  bg.addColorStop(0, suit.tint);
  bg.addColorStop(1, '#F3E3C2');
  ctx.fillStyle = bg;
  ctx.fillRect(x, y, w, h);

  const cx = x + w / 2;
  const cy = y + h / 2;
  const s = Math.min(w, h) * 0.44;

  // Brass astrolabe calibration circles
  ctx.strokeStyle = 'rgba(154, 108, 36, 0.28)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(cx, cy, s * 0.96, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, s * 0.64, 0, Math.PI * 2);
  ctx.stroke();

  if (card.suit === 'solar') {
    drawClockGear(ctx, cx, cy, s * 0.72, 10, '#F5C452', '#7E4D08');
    if (card.artId === 'sun_needle') {
      ctx.fillStyle = '#FFE48E';
      ctx.strokeStyle = '#2A1E17';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx - s * 0.9, cy + s * 0.4);
      ctx.lineTo(cx + s * 0.95, cy - s * 0.48);
      ctx.lineTo(cx + s * 0.15, cy + s * 0.18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (card.artId === 'gilt_lance') {
      ctx.fillStyle = '#E59A14';
      ctx.strokeStyle = '#2A1E17';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy - s * 1.02);
      ctx.lineTo(cx + s * 0.34, cy + s * 0.52);
      ctx.lineTo(cx, cy + s * 0.22);
      ctx.lineTo(cx - s * 0.34, cy + s * 0.52);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (card.artId === 'pendulum') {
      ctx.strokeStyle = '#2A1E17';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx, y + 4);
      ctx.lineTo(cx + s * 0.35, cy + s * 0.4);
      ctx.stroke();
      ctx.fillStyle = '#FFD15A';
      ctx.beginPath();
      ctx.arc(cx + s * 0.35, cy + s * 0.4, s * 0.32, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (card.artId === 'helio_prism') {
      ctx.fillStyle = '#FFF7D6';
      ctx.strokeStyle = '#2A1E17';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy - s * 0.85);
      ctx.lineTo(cx + s * 0.78, cy + s * 0.65);
      ctx.lineTo(cx - s * 0.78, cy + s * 0.65);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#E59A14';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x + 4, cy);
      ctx.lineTo(cx, cy);
      ctx.lineTo(x + w - 4, cy - s * 0.45);
      ctx.stroke();
    } else {
      drawSuitEmblem(ctx, 'solar', cx, cy, s * 0.86, '#FFD24D', '#6D3E02');
    }
  } else if (card.suit === 'tide') {
    drawClockGear(ctx, cx - s * 0.35, cy - s * 0.25, s * 0.48, 8, '#90C4F8', '#144B82');
    ctx.strokeStyle = '#1F78D1';
    ctx.lineWidth = 2.8;
    for (let wv = -1; wv <= 1; wv += 1) {
      const wy = cy + wv * s * 0.38;
      ctx.beginPath();
      ctx.moveTo(x + 6, wy);
      ctx.bezierCurveTo(cx - s * 0.4, wy - s * 0.35, cx + s * 0.4, wy + s * 0.35, x + w - 6, wy);
      ctx.stroke();
    }
    if (card.artId === 'moonlit_surge') {
      ctx.fillStyle = '#FFF3C4';
      ctx.beginPath();
      ctx.arc(cx + s * 0.36, cy - s * 0.42, s * 0.36, 0, Math.PI * 2);
      ctx.fill();
      drawSuitEmblem(ctx, 'tide', cx - s * 0.1, cy + s * 0.16, s * 0.58, '#1F78D1', '#0B3561');
    } else {
      drawSuitEmblem(ctx, 'tide', cx + s * 0.12, cy + s * 0.05, s * 0.62, '#3C9AF5', '#0D3E72');
    }
  } else if (card.suit === 'briar') {
    drawClockGear(ctx, cx + s * 0.32, cy + s * 0.22, s * 0.52, 9, '#9CE3BA', '#0E5C35');
    ctx.strokeStyle = '#116B3E';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + 8, y + h - 6);
    ctx.quadraticCurveTo(cx, cy - s * 0.5, x + w - 8, y + 8);
    ctx.stroke();
    drawSuitEmblem(ctx, 'briar', cx - s * 0.1, cy - s * 0.05, s * 0.68, '#2AC276', '#0D4A2B');
    if (card.artId === 'heartwood') {
      ctx.strokeStyle = '#8F5824';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy + s * 0.12, s * 0.45, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else {
    drawClockGear(ctx, cx - s * 0.26, cy + s * 0.26, s * 0.52, 8, '#F6A5AC', '#7A1620');
    drawSuitEmblem(ctx, 'ember', cx + s * 0.05, cy - s * 0.04, s * 0.78, '#E64654', '#5A0E16');
    if (card.artId === 'kiln_bellows' || card.artId === 'cinnabar_pyre') {
      ctx.strokeStyle = '#FFD36E';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(cx - s * 0.6, cy + s * 0.6);
      ctx.lineTo(cx + s * 0.65, cy - s * 0.55);
      ctx.stroke();
    }
  }

  ctx.strokeStyle = '#C99A3B';
  ctx.lineWidth = 1.4;
  roundRectPath(ctx, x + 0.7, y + 0.7, w - 1.4, h - 1.4, 6);
  ctx.stroke();
  ctx.restore();
}

export function drawCardBack(ctx, x, y, w, h, angle = 0, scale = 1, accent = '#C99A3B') {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);

  ctx.fillStyle = 'rgba(26, 15, 7, 0.34)';
  roundRectPath(ctx, -w / 2 + 3, -h / 2 + 5, w, h, 10);
  ctx.fill();

  ctx.fillStyle = '#EFE3C8';
  roundRectPath(ctx, -w / 2, -h / 2, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = '#2A1E17';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  ctx.fillStyle = '#2E4F46';
  roundRectPath(ctx, -w / 2 + 6, -h / 2 + 6, w - 12, h - 12, 7);
  ctx.fill();

  ctx.strokeStyle = accent;
  ctx.lineWidth = 1.8;
  roundRectPath(ctx, -w / 2 + 11, -h / 2 + 11, w - 22, h - 22, 5);
  ctx.stroke();

  drawClockGear(ctx, 0, 0, Math.min(w, h) * 0.24, 8, '#D9AF52', '#2A1E17');

  const ox = w * 0.28;
  const oy = h * 0.31;
  const pr = Math.max(4, Math.min(w, h) * 0.075);
  drawSuitEmblem(ctx, 'solar', -ox, -oy, pr, '#E59A14', '#1F140D');
  drawSuitEmblem(ctx, 'tide', ox, -oy, pr, '#1F78D1', '#1F140D');
  drawSuitEmblem(ctx, 'briar', -ox, oy, pr, '#1FA362', '#1F140D');
  drawSuitEmblem(ctx, 'ember', ox, oy, pr, '#D93B48', '#1F140D');

  ctx.restore();
}

export function drawCardFace(ctx, card, opts = {}) {
  const {
    x = 0,
    y = 0,
    w = 136,
    h = 194,
    angle = 0,
    scale = 1,
    playable = true,
    highlighted = false,
    selected = false,
    flipCos = 1,
    hotkey = '',
    dim = false,
  } = opts;

  if (flipCos < 0) {
    drawCardBack(ctx, x, y, w, h, angle, scale * Math.abs(flipCos));
    return;
  }

  const suit = SUITS[card.suit];
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale * Math.max(0.05, Math.abs(flipCos)), scale);

  if (highlighted || selected) {
    ctx.fillStyle = selected ? 'rgba(255, 224, 110, 0.58)' : 'rgba(255, 232, 145, 0.45)';
    roundRectPath(ctx, -w / 2 - 6, -h / 2 - 6, w + 12, h + 12, 14);
    ctx.fill();
  }

  // Warm drop shadow
  ctx.fillStyle = 'rgba(26, 15, 7, 0.34)';
  roundRectPath(ctx, -w / 2 + 4, -h / 2 + 7, w, h, 11);
  ctx.fill();

  // Ivory cardstock
  ctx.fillStyle = '#FAF4E6';
  roundRectPath(ctx, -w / 2, -h / 2, w, h, 11);
  ctx.fill();
  ctx.strokeStyle = highlighted || selected ? '#F2B830' : '#2A1E17';
  ctx.lineWidth = highlighted || selected ? 3.2 : 2.5;
  ctx.stroke();

  // Inner brass trim
  ctx.strokeStyle = '#C99A3B';
  ctx.lineWidth = 1.2;
  roundRectPath(ctx, -w / 2 + 5, -h / 2 + 5, w - 10, h - 10, 8);
  ctx.stroke();

  // Top saturated suit header bar (Cost Gem left + Suit Label center + Geometric Emblem right)
  const headerH = Math.round(h * 0.165);
  const headerTop = -h / 2 + 6;
  ctx.fillStyle = suit.color;
  roundRectPath(ctx, -w / 2 + 6, headerTop, w - 12, headerH, 7);
  ctx.fill();

  const gemR = Math.round(w * 0.128);
  const gemX = -w / 2 + gemR + 5;
  const gemY = headerTop + headerH * 0.5;
  ctx.fillStyle = playable ? '#FFE27A' : '#CFC7B4';
  ctx.strokeStyle = '#2A1E17';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(gemX, gemY, gemR, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#24170F';
  ctx.font = `900 ${Math.round(w * 0.165)}px "Trebuchet MS", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(card.cost), gemX, gemY + 1);

  ctx.fillStyle = '#FFFDF7';
  ctx.font = `900 ${Math.max(9, Math.round(w * 0.082))}px "Trebuchet MS", sans-serif`;
  ctx.fillText(suit.name.toUpperCase(), 0, gemY + 1);

  const embR = Math.round(w * 0.12);
  const embX = w / 2 - embR - 5;
  ctx.fillStyle = '#FFFDF5';
  ctx.strokeStyle = '#2A1E17';
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.arc(embX, gemY, embR, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  drawSuitEmblem(ctx, card.suit, embX, gemY, embR * 0.68, suit.color, '#2A1E17');

  // Dedicated full-width Card Nameplate right below top bar — zero overlapping circles!
  const nameTop = headerTop + headerH + 4;
  const nameH = Math.round(h * 0.12);
  ctx.fillStyle = '#EFE3C8';
  roundRectPath(ctx, -w / 2 + 8, nameTop, w - 16, nameH, 5);
  ctx.fill();
  ctx.strokeStyle = '#C99A3B';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.fillStyle = '#2A1E17';
  ctx.font = `800 ${Math.max(10, Math.round(w * 0.095))}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(card.name, 0, nameTop + nameH * 0.54, w - 22);

  // Center art window
  const artTop = nameTop + nameH + 4;
  const artH = Math.round(h * 0.315);
  drawCardArt(ctx, card, -w / 2 + 9, artTop, w - 18, artH);

  // Bottom bold value & sub-effect strip (generous bottom breathing room at all scales)
  const botTop = artTop + artH + 4;
  const botH = h / 2 - botTop - 8;
  ctx.fillStyle = suit.tint;
  roundRectPath(ctx, -w / 2 + 8, botTop, w - 16, botH, 7);
  ctx.fill();
  ctx.strokeStyle = suit.deep;
  ctx.lineWidth = 1.4;
  ctx.stroke();

  const valFontSize = Math.max(18, Math.round(w * 0.21));
  const lblFontSize = Math.max(10, Math.round(w * 0.09));
  ctx.fillStyle = suit.deep;
  ctx.font = `900 ${valFontSize}px "Trebuchet MS", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(card.badgeValue, -w * 0.15, botTop + botH * 0.31);

  ctx.fillStyle = '#2A1E17';
  ctx.font = `900 ${lblFontSize}px "Trebuchet MS", sans-serif`;
  ctx.fillText(card.badgeLabel, w * 0.18, botTop + botH * 0.3);

  ctx.fillStyle = '#3B2B20';
  ctx.font = `700 ${Math.max(8, Math.round(w * 0.076))}px "Trebuchet MS", sans-serif`;
  ctx.fillText(card.subLabel, 0, botTop + botH * 0.69, w - 20);

  if (dim || !playable) {
    ctx.fillStyle = 'rgba(34, 24, 18, 0.34)';
    roundRectPath(ctx, -w / 2, -h / 2, w, h, 11);
    ctx.fill();
  }

  if (hotkey) {
    ctx.fillStyle = '#2A1E17';
    roundRectPath(ctx, -13, h / 2 - 10, 26, 19, 6);
    ctx.fill();
    ctx.strokeStyle = '#E8BE5A';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.fillStyle = '#FFE48C';
    ctx.font = '800 12px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(hotkey, 0, h / 2 - 0.5);
  }

  ctx.restore();
}
