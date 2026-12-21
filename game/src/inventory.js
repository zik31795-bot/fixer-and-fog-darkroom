// inventory.js — the found-items bar along the bottom, item icons drawn
// procedurally, selection highlight, and the pickup flight animation.

import { S, ITEMS } from './state.js';
import { box, text, circle, line, rr } from './draw.js';

export const BAR_Y = 622;
const SLOT_W = 150, SLOT_H = 78, SLOT_GAP = 14, SLOTS_X = 300;

export function slotRect(i) {
  return { x: SLOTS_X + i * (SLOT_W + SLOT_GAP), y: BAR_Y + 12, w: SLOT_W, h: SLOT_H };
}

export function drawItemIcon(ctx, item, cx, cy, s = 1) {
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  if (item === 'torch') {
    box(ctx, -9, -4, 18, 34, '#3a2b4d', '#8f7bd8', 4);
    box(ctx, -13, -22, 26, 18, '#241a38', '#8f7bd8', 4);
    circle(ctx, 0, -13, 7, '#c9a7ff');
    ctx.globalAlpha = 0.5; circle(ctx, 0, -13, 13, '#9a6bff'); ctx.globalAlpha = 1;
    line(ctx, -9, 8, 9, 8, '#8f7bd8', 2);
  } else if (item === 'screwdriver') {
    ctx.rotate(-0.6);
    box(ctx, -7, -30, 14, 34, '#b03a2e', '#e88a7a', 6);
    box(ctx, -3, 4, 6, 30, '#c8ccd4', '#7d838f', 2);
    box(ctx, -5, 32, 10, 6, '#9aa0ab', null, 1);
  } else if (item === 'key') {
    ctx.rotate(0.5);
    circle(ctx, 0, -18, 13, null, '#e8b64c', 6);
    line(ctx, 0, -6, 0, 30, '#e8b64c', 7);
    line(ctx, 0, 18, 13, 18, '#e8b64c', 6);
    line(ctx, 0, 29, 10, 29, '#e8b64c', 6);
  } else if (item === 'negative') {
    box(ctx, -26, -18, 52, 36, '#1a1420', '#c9a7ff', 3);
    for (let i = 0; i < 6; i++) { box(ctx, -23 + i * 8, -15, 4, 4, '#e8ddff'); box(ctx, -23 + i * 8, 11, 4, 4, '#e8ddff'); }
    circle(ctx, 0, 0, 8, '#7a4fd0');
    text(ctx, '★', 0, 1, 13, '#ffe9a8');
  }
  ctx.restore();
}

export function drawInventory(ctx, t) {
  // Bar
  const g = ctx.createLinearGradient(0, BAR_Y, 0, 720);
  g.addColorStop(0, '#2a1218'); g.addColorStop(1, '#160a10');
  ctx.fillStyle = g; ctx.fillRect(0, BAR_Y, 1280, 720 - BAR_Y);
  line(ctx, 0, BAR_Y, 1280, BAR_Y, '#8a4a3a', 2);
  text(ctx, 'INVENTORY', 150, BAR_Y + 34, 19, '#e8b64c', 'center', '800');
  text(ctx, 'click item, then target', 150, BAR_Y + 60, 13, '#b98d7a', 'center', '400', 'Georgia, serif');
  text(ctx, S.selected ? `selected: ${ITEMS[S.selected].name}` : 'nothing selected',
       1130, BAR_Y + 50, 15, S.selected ? '#ffd98a' : '#8a6a5e');

  for (let i = 0; i < 4; i++) {
    const r = slotRect(i);
    const item = S.inv[i];
    const selected = item && S.selected === item;
    const pulse = selected ? 0.5 + 0.5 * Math.sin(t * 6) : 0;
    box(ctx, r.x, r.y, r.w, r.h, selected ? '#4a2a1a' : '#221016',
        selected ? `rgba(255,201,90,${0.65 + 0.35 * pulse})` : '#5e3a30', 10, selected ? 3 : 2);
    if (item) {
      drawItemIcon(ctx, item, r.x + r.w / 2, r.y + 30, 0.92);
      text(ctx, ITEMS[item].short, r.x + r.w / 2, r.y + 64, 14,
           item === 'negative' ? '#ffd98a' : '#f3e2d3', 'center', '800');
    } else {
      text(ctx, '· empty ·', r.x + r.w / 2, r.y + r.h / 2, 14, '#5e443c', 'center', '400');
    }
  }

  // Pickup flight: icon arcs from where it was found into its slot.
  if (S.fly) {
    const idx = S.inv.indexOf(S.fly.item);
    const r = slotRect(Math.max(0, idx));
    const p = Math.min(1, S.fly.t / 0.7);
    const ease = 1 - Math.pow(1 - p, 3);
    const x = S.fly.x + (r.x + r.w / 2 - S.fly.x) * ease;
    const y = S.fly.y + (r.y + 30 - S.fly.y) * ease - Math.sin(p * Math.PI) * 90;
    ctx.save(); ctx.globalAlpha = 0.35; circle(ctx, x, y, 26, '#ffcf7a'); ctx.restore();
    drawItemIcon(ctx, S.fly.item, x, y, 1.15 - 0.25 * ease);
    if (p >= 1) S.fly = null;
  }
}
