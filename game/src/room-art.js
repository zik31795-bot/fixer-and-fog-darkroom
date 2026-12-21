// room-art.js — the whole darkroom in one frame, drawn procedurally.
// Red safelight over teal shadow; three locks, the plain-sight clue, and
// every hotspot are legible in a single screenshot.

import { S } from './state.js';
import { PRINT_DIGITS, DIAL_SEQUENCE } from './puzzles.js';
import { box, text, line, circle, grad, glow, rr, seeded } from './draw.js';
import { drawItemIcon } from './inventory.js';

export const HOTSPOTS = [
  { id: 'prints',   zoom: 'prints',   x: 330,  y: 104, w: 500, h: 186, label: 'Drying prints — a clue in plain sight' },
  { id: 'safe',     zoom: 'safe',     x: 52,   y: 326, w: 214, h: 284, label: 'Keypad safe 🔒' },
  { id: 'cabinet',  zoom: 'dial',     x: 834,  y: 258, w: 188, h: 352, label: 'Film cabinet — rotary dial 🔒' },
  { id: 'door',     zoom: 'door',     x: 1060, y: 124, w: 180, h: 486, label: 'Chained door 🔒' },
  { id: 'sink',     zoom: 'sink',     x: 556,  y: 348, w: 262, h: 262, label: 'Developing sink & trays' },
  { id: 'chart',    zoom: 'chart',    x: 88,   y: 122, w: 164, h: 172, label: 'Developing chart' },
  { id: 'enlarger', zoom: 'enlarger', x: 296,  y: 296, w: 248, h: 314, label: 'The enlarger' },
];

function plaque(ctx, x, y, str) {
  ctx.font = '800 13px Georgia, serif';
  const w = ctx.measureText(str).width + 18;
  box(ctx, x - w / 2, y - 11, w, 22, 'rgba(38,20,14,0.88)', '#c9973f', 5, 1.5);
  text(ctx, str, x, y + 1, 13, '#ffd98a', 'center', '800');
}

function poly(ctx, pts, fill) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  ctx.fillStyle = fill; ctx.fill();
}

export function drawRoom(ctx, t) {
  const f = S.flags;
  // --- shell: ceiling, walls, floor (one-point perspective) ---
  poly(ctx, [[0, 54], [1280, 54], [1010, 84], [270, 84]], '#1c0d12');
  poly(ctx, [[0, 54], [270, 84], [270, 500], [0, 622]], '#2e1620');
  poly(ctx, [[1280, 54], [1010, 84], [1010, 500], [1280, 622]], '#331824');
  grad(ctx, 270, 84, 740, 416, [[0, '#4a2430'], [0.6, '#3c1c28'], [1, '#2c141e']]);
  poly(ctx, [[0, 622], [270, 500], [1010, 500], [1280, 622]], '#241016');
  // floor boards converging
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2;
  for (let i = 0; i <= 10; i++) {
    ctx.beginPath();
    ctx.moveTo(270 + i * 74, 500);
    ctx.lineTo(i * 128, 622);
    ctx.stroke();
  }
  line(ctx, 270, 500, 1010, 500, 'rgba(0,0,0,0.5)', 3);
  // rug
  poly(ctx, [[470, 612], [560, 528], [760, 528], [880, 612]], '#5e2430');
  poly(ctx, [[500, 604], [578, 538], [742, 538], [846, 604]], '#6e2c38');
  // pipes + vent
  line(ctx, 270, 96, 1010, 96, '#54303a', 7);
  line(ctx, 270, 108, 1010, 108, '#40242e', 5);
  box(ctx, 940, 150, 56, 40, '#2c141e', '#54303a', 3);
  for (let i = 0; i < 4; i++) line(ctx, 946, 158 + i * 8, 990, 158 + i * 8, '#54303a', 3);

  // window blinds on left wall, cold moonlight slit
  box(ctx, 118, 300, 96, 120, '#101c26', '#54303a', 4);
  for (let i = 0; i < 8; i++) line(ctx, 122, 312 + i * 14, 210, 306 + i * 14, '#2c4256', 5);
  glow(ctx, 166, 360, 90, '#7ab8e8', 0.16);

  // --- safelight lamp, flickering ---
  const flick = 0.9 + 0.1 * Math.sin(t * 23) * Math.sin(t * 7.3);
  line(ctx, 640, 54, 640, 92, '#1a0c10', 4);
  poly(ctx, [[606, 118], [674, 118], [654, 92], [626, 92]], '#3a141c');
  circle(ctx, 640, 122, 13, '#ff5a3c');
  glow(ctx, 640, 130, 430 * flick, '#ff3b26', 0.30);
  glow(ctx, 640, 130, 180, '#ff7a4a', 0.35);

  drawChart(ctx);
  drawPrints(ctx, t);
  drawSafe(ctx, t);
  drawEnlarger(ctx, t);
  drawSink(ctx, t);
  drawCabinet(ctx, t);
  drawDoor(ctx, t);

  // dust motes in the red light
  const rnd = seeded(7);
  ctx.fillStyle = 'rgba(255,190,150,0.5)';
  for (let i = 0; i < 46; i++) {
    const x = 120 + rnd() * 1040, y0 = 90 + rnd() * 480;
    const y = y0 + Math.sin(t * 0.4 + i * 1.7) * 9;
    ctx.globalAlpha = 0.12 + 0.2 * Math.abs(Math.sin(t * 0.6 + i));
    ctx.fillRect(x + Math.sin(t * 0.25 + i) * 12, y, 2, 2);
  }
  ctx.globalAlpha = 1;

  // vignette
  const v = ctx.createRadialGradient(640, 340, 320, 640, 340, 820);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(5,0,4,0.55)');
  ctx.fillStyle = v; ctx.fillRect(0, 54, 1280, 568);

  // hover outline + label
  if (S.hover && !S.zoom && S.screen === 'play') {
    const h = HOTSPOTS.find((o) => o.id === S.hover);
    if (h) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255,217,138,0.9)'; ctx.lineWidth = 2.5;
      ctx.setLineDash([8, 6]); ctx.lineDashOffset = -t * 30;
      rr(ctx, h.x, h.y, h.w, h.h, 12); ctx.stroke();
      ctx.restore();
      const lx = Math.min(1130, Math.max(150, S.mouse.x));
      ctx.font = '700 16px Georgia, serif';
      const w = ctx.measureText(h.label).width + 26;
      box(ctx, lx - w / 2, S.mouse.y - 46, w, 30, 'rgba(20,8,12,0.92)', '#c9973f', 8, 1.5);
      text(ctx, h.label, lx, S.mouse.y - 30, 16, '#ffe9c9');
    }
  }
  void f;
}

// --- the clue in plain sight: four drying prints, circled digits ---
const PRINT_SCENES = ['door', 'stairs', 'window', 'key'];
export function drawPrint(ctx, x, y, w, h, digit, scene, sway) {
  ctx.save();
  ctx.translate(x + w / 2, y);
  ctx.rotate(sway);
  box(ctx, -w / 2, 0, w, h, '#e9dcc8', '#8a6a52', 2, 1.5);
  const ix = -w / 2 + 8, iy = 8, iw = w - 16, ih = h - 34;
  grad(ctx, ix, iy, iw, ih, [[0, '#31404e'], [1, '#141c26']]);
  ctx.save();
  ctx.beginPath(); ctx.rect(ix, iy, iw, ih); ctx.clip();
  ctx.fillStyle = '#c8d4de';
  if (scene === 'door') {
    ctx.fillRect(ix + iw * 0.34, iy + ih * 0.14, iw * 0.32, ih * 0.86);
    ctx.fillStyle = '#141c26'; ctx.fillRect(ix + iw * 0.40, iy + ih * 0.22, iw * 0.20, ih * 0.30);
    circle(ctx, ix + iw * 0.60, iy + ih * 0.58, 3.5, '#141c26');
  } else if (scene === 'stairs') {
    for (let i = 0; i < 6; i++) ctx.fillRect(ix + i * iw * 0.15, iy + ih - (i + 1) * ih * 0.15, iw * 0.17, ih * 0.15);
    circle(ctx, ix + iw * 0.82, iy + ih * 0.18, iw * 0.09, '#e8eef4');
  } else if (scene === 'window') {
    ctx.fillRect(ix + iw * 0.22, iy + ih * 0.12, iw * 0.56, ih * 0.62);
    ctx.fillStyle = '#141c26';
    ctx.fillRect(ix + iw * 0.47, iy + ih * 0.12, 4, ih * 0.62);
    ctx.fillRect(ix + iw * 0.22, iy + ih * 0.40, iw * 0.56, 4);
    circle(ctx, ix + iw * 0.66, iy + ih * 0.26, iw * 0.07, '#141c26');
  } else {
    ctx.strokeStyle = '#c8d4de'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(ix + iw * 0.36, iy + ih * 0.36, iw * 0.16, 0, Math.PI * 2); ctx.stroke();
    line(ctx, ix + iw * 0.47, iy + ih * 0.47, ix + iw * 0.78, iy + ih * 0.78, '#c8d4de', 6);
    line(ctx, ix + iw * 0.66, iy + ih * 0.66, ix + iw * 0.80, iy + ih * 0.56, '#c8d4de', 5);
  }
  ctx.restore();
  // circled digit, bottom-right of the paper — impossible to miss
  circle(ctx, w / 2 - 17, h - 15, 13, 'rgba(255,244,220,0.95)', '#b03a2e', 2.5);
  text(ctx, String(digit), w / 2 - 17, h - 14, 19, '#8e2418', 'center', '900');
  ctx.restore();
}

function drawPrints(ctx, t) {
  ctx.strokeStyle = '#c9a87a'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(318, 122);
  ctx.quadraticCurveTo(575, 146, 832, 116);
  ctx.stroke();
  const xs = [342, 466, 590, 714];
  xs.forEach((x, i) => {
    const sway = Math.sin(t * 0.9 + i * 1.3) * 0.022;
    const y = 126 + Math.sin((x - 318) / 514 * Math.PI) * 10;
    box(ctx, x + 44, y - 9, 10, 16, '#c9973f', '#7a5a20', 2); // clothespin
    drawPrint(ctx, x, y, 104, 132, PRINT_DIGITS[i], PRINT_SCENES[i], sway);
  });
  plaque(ctx, 580, 282, '“THE ORDER THEY DRIED IS THE ORDER THEY OPEN”');
}

function drawChart(ctx) {
  box(ctx, 96, 130, 148, 156, '#e3d3b4', '#8a6a52', 3);
  text(ctx, 'DEVELOPING', 170, 150, 16, '#4a2c1c', 'center', '900');
  text(ctx, 'CHART', 170, 170, 16, '#4a2c1c', 'center', '900');
  const rows = [['DEV', '6:15'], ['STOP', '0:30'], ['FIX', '4:00'], ['WASH', '9:45']];
  rows.forEach(([a, b], i) => {
    text(ctx, a, 118, 198 + i * 21, 14, '#5e3a28', 'left', '700');
    text(ctx, b, 224, 198 + i * 21, 14, '#8e2418', 'right', '800');
    line(ctx, 108, 207 + i * 21, 232, 207 + i * 21, 'rgba(94,58,40,0.35)', 1);
  });
  text(ctx, 'mind the fog!', 170, 276, 12, '#8e2418', 'center', '700');
}

// --- Lock 1: keypad safe ---
function drawSafe(ctx, t) {
  const f = S.flags;
  box(ctx, 60, 336, 198, 270, '#23262e', '#0e0f13', 10, 3);
  box(ctx, 72, 348, 174, 246, '#2e323c', '#454b58', 8, 2);
  // hinges + handle wheel
  box(ctx, 66, 380, 14, 34, '#171a20', '#454b58', 3);
  box(ctx, 66, 520, 14, 34, '#171a20', '#454b58', 3);
  circle(ctx, 118, 472, 30, '#1c1f26', '#8a93a4', 4);
  for (let i = 0; i < 3; i++) {
    const a = i * Math.PI * 2 / 3 + (f.safeOpen ? 0.7 : 0);
    line(ctx, 118, 472, 118 + Math.cos(a) * 27, 472 + Math.sin(a) * 27, '#8a93a4', 5);
  }
  circle(ctx, 118, 472, 8, '#454b58', '#8a93a4', 2);
  if (f.safeOpen) {
    box(ctx, 84, 362, 66, 150, '#14101e', '#5e4a8a', 5);
    line(ctx, 88, 412, 146, 412, '#3a2f52', 3);
    line(ctx, 88, 462, 146, 462, '#3a2f52', 3);
    circle(ctx, 104, 396, 11, '#2c3442', '#5a6270', 2);
    circle(ctx, 130, 446, 11, '#2c3442', '#5a6270', 2);
    if (!f.torchTaken) {
      glow(ctx, 117, 437, 52, '#9a6bff', 0.55 + 0.15 * Math.sin(t * 4));
      drawItemIcon(ctx, 'torch', 117, 440, 1.1);
    }
    circle(ctx, 228, 372, 6, '#5ee88a');
    text(ctx, 'OPEN', 206, 372, 13, '#5ee88a', 'center', '800');
  }
  // keypad, readable in the room view
  box(ctx, 166, 398, 72, 150, '#14161c', '#454b58', 6, 2);
  box(ctx, 174, 406, 56, 22, f.safeOpen ? '#12351e' : '#2c1410', '#454b58', 3);
  text(ctx, f.safeOpen ? '✓ 4182' : (S.keypadEntry.padEnd(4, '·')), 202, 418, 14,
       f.safeOpen ? '#5ee88a' : '#ff9a7a', 'center', '800', 'monospace');
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '↵'];
  keys.forEach((k, i) => {
    const kx = 174 + (i % 3) * 20, ky = 436 + Math.floor(i / 3) * 26;
    box(ctx, kx, ky, 16, 20, '#262a33', '#4a505e', 3, 1);
    text(ctx, k, kx + 8, ky + 11, 12, '#d8dee8', 'center', '700', 'monospace');
  });
  plaque(ctx, 159, 322, f.safeOpen ? 'KEYPAD SAFE ✓ OPEN' : '🔒 KEYPAD SAFE');
}

// --- enlarger (flavour + story) ---
function drawEnlarger(ctx, t) {
  box(ctx, 306, 478, 228, 128, '#2c1a20', '#170c10', 6, 2);       // counter
  box(ctx, 300, 466, 240, 16, '#4a2c34', '#170c10', 4);
  box(ctx, 330, 496, 70, 96, '#241419', '#3c222c', 4);
  box(ctx, 440, 496, 70, 96, '#241419', '#3c222c', 4);
  circle(ctx, 392, 544, 5, '#c9973f'); circle(ctx, 448, 544, 5, '#c9973f');
  box(ctx, 398, 300, 16, 168, '#1c1f26', '#454b58', 4);            // column
  box(ctx, 352, 452, 120, 14, '#23262e', '#454b58', 4);            // baseboard
  box(ctx, 356, 440, 112, 12, '#e9dcc8', '#8a6a52', 2);            // paper
  poly(ctx, [[382, 372], [430, 372], [462, 440], [362, 440]], 'rgba(255,120,80,0.13)');
  box(ctx, 368, 316, 76, 44, '#2e323c', '#454b58', 8, 2);           // head
  poly(ctx, [[386, 360], [426, 360], [416, 380], [396, 380]], '#1c1f26');
  circle(ctx, 406, 382, 7, '#ffb27a');
  glow(ctx, 406, 392, 60, '#ff8a4a', 0.3 + 0.06 * Math.sin(t * 9));
  box(ctx, 444, 330, 30, 20, '#23262e', '#454b58', 4);             // timer
  text(ctx, '0:07', 459, 341, 12, '#ff9a7a', 'center', '800', 'monospace');
  plaque(ctx, 420, 548, 'ENLARGER');
}

// --- sink, trays, bottles; the screwdriver hides here ---
function drawSink(ctx, t) {
  // bottle shelf
  box(ctx, 566, 424, 240, 10, '#3c222c', '#170c10', 3);
  const bottles = [['#7a3b2e', 'DEV'], ['#2e5e5a', 'STOP'], ['#6e5a2e', 'FIX'], ['#4a2e5e', 'TONER']];
  bottles.forEach(([c, label], i) => {
    const x = 582 + i * 58;
    box(ctx, x, 372, 34, 52, c, 'rgba(0,0,0,0.5)', 5, 1.5);
    box(ctx, x + 11, 360, 12, 14, '#1c1f26', null, 2);
    box(ctx, x + 4, 388, 26, 20, '#e9dcc8', null, 2);
    text(ctx, label, x + 17, 399, 9, '#4a2c1c', 'center', '900');
  });
  // counter + trays
  box(ctx, 560, 492, 252, 114, '#26303a', '#12181e', 6, 2);
  box(ctx, 554, 478, 264, 18, '#3a4754', '#12181e', 4);
  const trays = [['#8e3b2e', 'DEV'], ['#c9862e', 'STOP'], ['#2e7a72', 'FIX']];
  trays.forEach(([c, label], i) => {
    const x = 566 + i * 82;
    box(ctx, x, 448, 76, 34, '#1c242e', '#4a5a6a', 5, 2);
    const shimmer = 0.75 + 0.25 * Math.sin(t * 2.4 + i * 2.1);
    ctx.save(); ctx.globalAlpha = shimmer;
    box(ctx, x + 5, 453, 66, 20, c, null, 4);
    ctx.restore();
    text(ctx, label, x + 38, 464, 11, 'rgba(255,240,220,0.9)', 'center', '900');
  });
  // faucet
  line(ctx, 686, 478, 686, 428, '#8a93a4', 7);
  ctx.strokeStyle = '#8a93a4'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(700, 428, 14, Math.PI, 0); ctx.stroke();
  line(ctx, 714, 428, 714, 444, '#8a93a4', 6);
  if (!S.flags.screwTaken) {
    // a glint under the middle tray's rim
    const glint = 0.5 + 0.5 * Math.sin(t * 5);
    ctx.save(); ctx.globalAlpha = glint;
    text(ctx, '✦', 648, 492, 20, '#ffe9a8');
    ctx.restore();
    drawItemIcon(ctx, 'screwdriver', 648, 500, 0.55);
  }
  plaque(ctx, 686, 342, 'DEVELOPING SINK');
}

// --- Lock 2: rotary-dial film cabinet (+ UV reveal above it) ---
function drawCabinet(ctx, t) {
  const f = S.flags;
  if (f.uvOn) {
    glow(ctx, 928, 262, 120, '#7a4fd0', 0.4);
    ctx.save();
    ctx.shadowColor = '#b98aff'; ctx.shadowBlur = 16;
    text(ctx, DIAL_SEQUENCE.join(' → '), 928, 262, 30, '#d9c2ff', 'center', '900');
    ctx.restore();
    text(ctx, '✦ under UV ✦', 928, 234, 13, '#b98aff', 'center', '700');
  }
  box(ctx, 842, 306, 172, 300, '#2a2018', '#140e08', 8, 3);
  box(ctx, 854, 318, 148, 276, '#38291c', '#57402a', 6, 2);
  for (let i = 0; i < 5; i++) line(ctx, 862, 348 + i * 52, 994, 348 + i * 52, 'rgba(0,0,0,0.35)', 3);
  // film canisters on shelves (visible through slats when open)
  if (f.cabinetOpen) {
    box(ctx, 866, 330, 124, 180, '#120c14', '#5e4a8a', 5);
    for (let i = 0; i < 3; i++) circle(ctx, 892 + i * 36, 366, 15, '#3a4250', '#8a93a4', 2);
    if (!f.keyTaken) { glow(ctx, 906, 448, 40, '#e8b64c', 0.5); drawItemIcon(ctx, 'key', 906, 448, 0.95); }
    if (!f.negTaken) { glow(ctx, 954, 448, 40, '#9a6bff', 0.45); drawItemIcon(ctx, 'negative', 954, 448, 0.95); }
    text(ctx, 'OPEN', 928, 540, 15, '#5ee88a', 'center', '900');
  }
  // the dial itself, big and readable
  const cx = 928, cy = 442, r = 56;
  circle(ctx, cx, cy, r + 9, '#171a20', '#8a93a4', 3);
  circle(ctx, cx, cy, r, '#e9dcc8', '#57402a', 2);
  for (let n = 0; n < 40; n += 2) {
    const a = -Math.PI / 2 + n / 40 * Math.PI * 2;
    const big = n % 10 === 0;
    line(ctx, cx + Math.cos(a) * (r - (big ? 13 : 8)), cy + Math.sin(a) * (r - (big ? 13 : 8)),
         cx + Math.cos(a) * (r - 3), cy + Math.sin(a) * (r - 3), '#4a2c1c', big ? 3 : 1.5);
    if (big) text(ctx, String(n), cx + Math.cos(a) * (r - 24), cy + Math.sin(a) * (r - 24), 14, '#4a2c1c', 'center', '900');
  }
  const va = -Math.PI / 2 + S.dial.value / 40 * Math.PI * 2;
  line(ctx, cx, cy, cx + Math.cos(va) * (r - 16), cy + Math.sin(va) * (r - 16), '#b03a2e', 5);
  circle(ctx, cx, cy, 11, '#2e323c', '#8a93a4', 2);
  poly(ctx, [[cx - 8, cy - r - 20], [cx + 8, cy - r - 20], [cx, cy - r - 6]], '#ffd98a');
  text(ctx, String(S.dial.value), cx, cy + r + 26, 17, '#ffd98a', 'center', '900', 'monospace');
  // sequence progress pips
  DIAL_SEQUENCE.forEach((_, i) => {
    circle(ctx, cx - 22 + i * 22, cy + r + 48, 7,
           f.cabinetOpen || i < S.dial.step ? '#5ee88a' : '#3a2c22', '#c9973f', 1.5);
  });
  plaque(ctx, 928, 296, f.cabinetOpen ? 'DIAL CABINET ✓ OPEN' : '🔒 DIAL CABINET');
}

// --- Lock 3: chained + padlocked door ---
export function drawPadlock(ctx, x, y, s, open) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.strokeStyle = '#aab2c0'; ctx.lineWidth = 7;
  ctx.beginPath();
  if (open) ctx.arc(10, -16, 15, Math.PI * 0.9, Math.PI * 2.15);
  else ctx.arc(0, -14, 15, Math.PI, 0);
  ctx.stroke();
  box(ctx, -22, -14, 44, 38, '#c9973f', '#7a5a20', 6, 2);
  box(ctx, -22, -14, 44, 10, '#e0b45c', null, 5);
  circle(ctx, 0, 2, 6, '#3a2a10');
  box(ctx, -2.5, 2, 5, 12, '#3a2a10', null, 2);
  ctx.restore();
}

export function drawChain(ctx, x1, y1, x2, y2, sag = 26) {
  const n = 16;
  for (let i = 0; i <= n; i++) {
    const p = i / n;
    const x = x1 + (x2 - x1) * p;
    const y = y1 + (y2 - y1) * p + Math.sin(p * Math.PI) * sag;
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.atan2(y2 - y1, x2 - x1) + (i % 2 ? 0.5 : -0.2));
    ctx.strokeStyle = '#9aa2b2'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(0, 0, 8, 5, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
}

function drawDoor(ctx, t) {
  const f = S.flags;
  box(ctx, 1064, 128, 172, 478, '#1e1210', '#0e0808', 6, 3);
  box(ctx, 1078, 142, 144, 450, '#4a2e22', '#2c1a12', 4, 2);
  for (let i = 0; i < 4; i++) line(ctx, 1078 + i * 36, 142, 1078 + i * 36, 592, 'rgba(0,0,0,0.3)', 3);
  // frosted glass with cold light and a passing shadow
  box(ctx, 1096, 162, 108, 150, '#9fc4d8', '#2c1a12', 4, 3);
  grad(ctx, 1096, 162, 108, 150, [[0, 'rgba(220,240,250,0.85)'], [1, 'rgba(120,160,190,0.85)']]);
  line(ctx, 1150, 162, 1150, 312, '#2c1a12', 5);
  line(ctx, 1096, 237, 1204, 237, '#2c1a12', 5);
  text(ctx, 'DARKROOM', 1150, 196, 17, 'rgba(40,30,40,0.75)', 'center', '900');
  text(ctx, 'DO NOT OPEN', 1150, 272, 14, 'rgba(142,36,24,0.85)', 'center', '900');
  glow(ctx, 1150, 237, 110, '#bfe0f2', 0.22);
  // handle
  circle(ctx, 1196, 420, 9, '#c9973f', '#7a5a20', 2);
  box(ctx, 1188, 420, 8, 34, '#c9973f', '#7a5a20', 3);
  if (!f.plateOff) {
    drawChain(ctx, 1078, 356, 1222, 392, 30);
    box(ctx, 1072, 340, 26, 44, '#3a4250', '#8a93a4', 3, 2); // chain plate
    [[1079, 348], [1091, 348], [1079, 376], [1091, 376]].forEach(([x, y]) => circle(ctx, x, y, 3, '#c8ccd4'));
  } else {
    drawChain(ctx, 1086, 596, 1210, 600, 4); // chain on the floor
  }
  drawPadlock(ctx, 1150, 408, 1.15, f.padlockOpen);
  if (f.plateOff && f.padlockOpen) {
    const pulse = 0.6 + 0.4 * Math.sin(t * 5);
    ctx.save(); ctx.globalAlpha = pulse;
    box(ctx, 1082, 586, 136, 7, '#ffe9a8', null, 3);
    ctx.restore();
    plaque(ctx, 1150, 348, '✦ DOOR FREE — OPEN IT ✦');
  } else {
    plaque(ctx, 1150, 116, '🔒 CHAINED DOOR');
  }
}
