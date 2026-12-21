// zoom-art.js — close-up inspection panels for every hotspot: the prints,
// keypad safe, rotary dial, chained door, sink, chart, and enlarger.

import { S, toast } from './state.js';
import { PRINT_DIGITS, DIAL_SEQUENCE, keypadPress, dialTurn, dialSet, pickup, useItemOn, doorReady, escape } from './puzzles.js';
import { box, text, line, circle, glow, grad } from './draw.js';
import { button } from './ui.js';
import { drawPrint, drawPadlock, drawChain } from './room-art.js';
import { drawItemIcon } from './inventory.js';
import { sfx } from './audio.js';

const PX = 230, PY = 78, PW = 820, PH = 524;

export function drawZoom(ctx, t) {
  if (!S.zoom) return;
  ctx.fillStyle = 'rgba(8,2,6,0.66)';
  ctx.fillRect(0, 54, 1280, 568);
  const now = performance.now() / 1000;
  const shake = now < S.shakeUntil ? Math.sin(now * 70) * 7 : 0;
  ctx.save();
  ctx.translate(shake, 0);
  box(ctx, PX, PY, PW, PH, '#241118', '#c9973f', 16, 2.5);
  box(ctx, PX, PY, PW, 52, '#331824', null, 16);
  ctx.fillRect(PX, PY + 36, PW, 16);
  const titles = {
    prints: 'THE DRYING PRINTS', safe: '🔒 KEYPAD SAFE', dial: '🔒 ROTARY DIAL CABINET',
    door: '🔒 THE CHAINED DOOR', sink: 'DEVELOPING SINK', chart: 'DEVELOPING CHART',
    enlarger: 'THE ENLARGER',
  };
  text(ctx, titles[S.zoom], PX + 28, PY + 27, 22, '#ffd98a', 'left', '900');
  button(ctx, PX + PW - 58, PY + 8, 42, 36, '✕', () => { S.zoom = null; sfx.click(); }, { size: 17, id: 'close-zoom' });
  ({ prints: zoomPrints, safe: zoomSafe, dial: zoomDial, door: zoomDoor,
     sink: zoomSink, chart: zoomChart, enlarger: zoomEnlarger })[S.zoom](ctx, t);
  ctx.restore();
}

function zoomPrints(ctx, t) {
  S.flags.printsRead = true;
  line(ctx, PX + 60, PY + 104, PX + PW - 60, PY + 96, '#c9a87a', 2.5);
  const scenes = ['door', 'stairs', 'window', 'key'];
  PRINT_DIGITS.forEach((d, i) => {
    const x = PX + 78 + i * 176;
    box(ctx, x + 66, PY + 92, 14, 22, '#c9973f', '#7a5a20', 2);
    drawPrint(ctx, x, PY + 112, 146, 186, d, scenes[i], Math.sin(t * 0.9 + i * 1.3) * 0.015);
  });
  text(ctx, 'Four prints from tonight, still damp. Someone circled a digit on each — in red grease pencil.',
       640, PY + 338, 18, '#f3e2d3', 'center', '400');
  box(ctx, 400, PY + 362, 480, 44, '#170c10', '#8a4a3a', 8);
  text(ctx, '“THE ORDER THEY DRIED IS THE ORDER THEY OPEN”', 640, PY + 385, 19, '#ffd98a', 'center', '800');
  text(ctx, 'Left to right, as they hang. That is the whole trick — it was never hidden.',
       640, PY + 438, 16, '#c9a88e', 'center', '400');
}

function zoomSafe(ctx, t) {
  const f = S.flags;
  // safe body, left
  box(ctx, PX + 70, PY + 96, 330, 360, '#23262e', '#0e0f13', 14, 3);
  box(ctx, PX + 88, PY + 114, 294, 324, '#2e323c', '#454b58', 10, 2);
  if (f.safeOpen) {
    box(ctx, PX + 118, PY + 150, 234, 220, '#0c0a14', '#5e4a8a', 8, 2);
    if (!f.torchTaken) {
      glow(ctx, PX + 235, PY + 245, 95, '#9a6bff', 0.6 + 0.15 * Math.sin(t * 4));
      drawItemIcon(ctx, 'torch', PX + 235, PY + 248, 2.0);
      button(ctx, PX + 140, PY + 388, 190, 46, 'Take UV torch', () => {
        f.torchTaken = true; pickup('torch', PX + 235, PY + 248);
        toast('UV torch in hand. Select it, then click the film cabinet wall.');
      }, { id: 'take-torch' });
    } else {
      text(ctx, 'Empty, but for a smell', PX + 235, PY + 240, 17, '#8a7a9a', 'center', '400');
      text(ctx, 'of ozone and secrets.', PX + 235, PY + 266, 17, '#8a7a9a', 'center', '400');
    }
    text(ctx, '✓ OPEN', PX + 235, PY + 132, 18, '#5ee88a', 'center', '900');
  } else {
    circle(ctx, PX + 190, PY + 276, 52, '#1c1f26', '#8a93a4', 5);
    for (let i = 0; i < 3; i++) {
      const a = i * Math.PI * 2 / 3;
      line(ctx, PX + 190, PY + 276, PX + 190 + Math.cos(a) * 47, PY + 276 + Math.sin(a) * 47, '#8a93a4', 7);
    }
    circle(ctx, PX + 190, PY + 276, 13, '#454b58', '#8a93a4', 2);
    text(ctx, 'FOUR DIGITS.', PX + 235, PY + 396, 17, '#c9a88e', 'center', '800');
    text(ctx, 'The prints know them.', PX + 235, PY + 422, 15, '#8a6a5e', 'center', '400');
  }
  // keypad, right
  const kx = PX + 470, ky = PY + 96;
  box(ctx, kx, ky, 280, 360, '#14161c', '#454b58', 12, 2);
  const locked = S.keypadLockout > 0;
  box(ctx, kx + 24, ky + 22, 232, 56, f.safeOpen ? '#12351e' : locked ? '#4a1410' : '#2c1410', '#454b58', 6);
  text(ctx, f.safeOpen ? '✓ OPEN' : locked ? `LOCKED ${Math.ceil(S.keypadLockout)}s`
       : (S.keypadEntry.split('').join(' ') || '· · · ·').padEnd(7, '·'),
       kx + 140, ky + 51, 30, f.safeOpen ? '#5ee88a' : '#ff9a7a', 'center', '900', 'monospace');
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'DEL'];
  keys.forEach((k, i) => {
    const bx = kx + 24 + (i % 3) * 80, by = ky + 94 + Math.floor(i / 3) * 64;
    button(ctx, bx, by, 72, 56, k, () => {
      if (k === 'DEL') { S.keypadEntry = S.keypadEntry.slice(0, -1); sfx.click(); }
      else keypadPress(k);
    }, { size: 24, disabled: f.safeOpen || locked, id: `key-${k}` });
  });
  text(ctx, `attempts: ${S.keypadAttempts} · keyboard works too`, kx + 140, ky + 386, 14, '#8a6a5e', 'center', '400');
}

function zoomDial(ctx, t) {
  const f = S.flags;
  const cx = PX + 250, cy = PY + 272, r = 138;
  if (f.cabinetOpen) {
    box(ctx, PX + 70, PY + 96, 360, 360, '#120c14', '#5e4a8a', 12, 2);
    for (let i = 0; i < 3; i++) circle(ctx, PX + 150 + i * 100, PY + 170, 34, '#3a4250', '#8a93a4', 3);
    text(ctx, 'FILM CANISTERS', PX + 250, PY + 224, 14, '#8a7a9a', 'center', '800');
    if (!f.keyTaken) {
      glow(ctx, PX + 165, PY + 320, 62, '#e8b64c', 0.55);
      drawItemIcon(ctx, 'key', PX + 165, PY + 320, 1.7);
      button(ctx, PX + 85, PY + 386, 160, 46, 'Take brass key', () => {
        f.keyTaken = true; pickup('key', PX + 165, PY + 320);
        toast('Brass key. The padlock on the door just got nervous.');
      }, { id: 'take-key', size: 15 });
    }
    if (!f.negTaken) {
      glow(ctx, PX + 335, PY + 320, 62, '#9a6bff', 0.5);
      drawItemIcon(ctx, 'negative', PX + 335, PY + 320, 1.7);
      button(ctx, PX + 255, PY + 386, 160, 46, 'Take negative ★', () => {
        f.negTaken = true; pickup('negative', PX + 335, PY + 320);
        toast('Master negative pocketed. Rich ending armed. (+300 if you escape)');
      }, { id: 'take-negative', size: 15 });
    }
    if (f.keyTaken && f.negTaken)
      text(ctx, 'Cabinet bare. Door next.', PX + 250, PY + 330, 17, '#c9a88e', 'center', '400');
  } else {
    circle(ctx, cx, cy, r + 16, '#171a20', '#8a93a4', 4);
    circle(ctx, cx, cy, r, '#e9dcc8', '#57402a', 3);
    for (let n = 0; n < 40; n++) {
      const a = -Math.PI / 2 + n / 40 * Math.PI * 2;
      const big = n % 5 === 0;
      line(ctx, cx + Math.cos(a) * (r - (big ? 22 : 12)), cy + Math.sin(a) * (r - (big ? 22 : 12)),
           cx + Math.cos(a) * (r - 4), cy + Math.sin(a) * (r - 4), '#4a2c1c', big ? 3.5 : 1.5);
      if (n % 5 === 0)
        text(ctx, String(n), cx + Math.cos(a) * (r - 42), cy + Math.sin(a) * (r - 42), 19, '#4a2c1c', 'center', '900');
    }
    const va = -Math.PI / 2 + S.dial.value / 40 * Math.PI * 2;
    line(ctx, cx, cy, cx + Math.cos(va) * (r - 30), cy + Math.sin(va) * (r - 30), '#b03a2e', 7);
    circle(ctx, cx, cy, 22, '#2e323c', '#8a93a4', 3);
    text(ctx, String(S.dial.value), cx, cy + 2, 22, '#ffd98a', 'center', '900', 'monospace');
    // fixed marker at top
    ctx.beginPath();
    ctx.moveTo(cx - 13, cy - r - 34); ctx.lineTo(cx + 13, cy - r - 34); ctx.lineTo(cx, cy - r - 12);
    ctx.closePath(); ctx.fillStyle = '#ffd98a'; ctx.fill();
  }
  // right column: instructions + controls
  const rx = PX + 486;
  if (f.uvOn && !f.cabinetOpen) {
    glow(ctx, rx + 140, PY + 140, 110, '#7a4fd0', 0.4);
    ctx.save(); ctx.shadowColor = '#b98aff'; ctx.shadowBlur = 14;
    text(ctx, DIAL_SEQUENCE.join('  →  '), rx + 140, PY + 138, 38, '#d9c2ff', 'center', '900');
    ctx.restore();
    text(ctx, 'glowing above the cabinet', rx + 140, PY + 172, 14, '#b98aff', 'center', '400');
  } else if (!f.cabinetOpen) {
    text(ctx, 'Three stops. No numbers', rx + 140, PY + 128, 17, '#c9a88e', 'center', '400');
    text(ctx, 'written anywhere you can see…', rx + 140, PY + 154, 17, '#c9a88e', 'center', '400');
    if (S.inv.includes('torch'))
      button(ctx, rx + 30, PY + 178, 220, 44, '🔦 Shine UV torch', () => useItemOn('torch', 'cabinet'), { id: 'shine-uv', size: 16 });
  }
  DIAL_SEQUENCE.forEach((n, i) => {
    const done = f.cabinetOpen || i < S.dial.step;
    circle(ctx, rx + 78 + i * 62, PY + 252, 20, done ? '#1e4a2a' : '#2a1c20', done ? '#5ee88a' : '#8a4a3a', 2.5);
    text(ctx, done ? '✓' : '?', rx + 78 + i * 62, PY + 253, 19, done ? '#5ee88a' : '#c9a88e', 'center', '900');
    void n;
  });
  text(ctx, f.cabinetOpen ? 'cabinet open ✓' : `stop ${Math.min(3, S.dial.step + 1)} of 3 — dial at ${S.dial.value}`,
       rx + 140, PY + 292, 16, '#f3e2d3', 'center', '700');
  button(ctx, rx + 10, PY + 318, 80, 56, '◀ −1', () => dialTurn(-1), { disabled: f.cabinetOpen, id: 'dial-minus', size: 18 });
  button(ctx, rx + 100, PY + 318, 80, 56, 'SET ✓', () => dialSet(), { disabled: f.cabinetOpen, id: 'dial-set', size: 17, fill: '#5e3a1e' });
  button(ctx, rx + 190, PY + 318, 80, 56, '+1 ▶', () => dialTurn(1), { disabled: f.cabinetOpen, id: 'dial-plus', size: 18 });
  button(ctx, rx + 10, PY + 386, 80, 42, '−5', () => dialTurn(-5), { disabled: f.cabinetOpen, id: 'dial-minus5', size: 15 });
  button(ctx, rx + 190, PY + 386, 80, 42, '+5', () => dialTurn(5), { disabled: f.cabinetOpen, id: 'dial-plus5', size: 15 });
  text(ctx, '← → turn · Enter sets', rx + 140, PY + 452, 14, '#8a6a5e', 'center', '400');
  void t;
}

function zoomDoor(ctx, t) {
  const f = S.flags;
  // door slab
  box(ctx, PX + 90, PY + 84, 360, 396, '#4a2e22', '#2c1a12', 8, 3);
  for (let i = 0; i < 5; i++) line(ctx, PX + 90 + i * 72, PY + 84, PX + 90 + i * 72, PY + 480, 'rgba(0,0,0,0.3)', 3);
  box(ctx, PX + 140, PY + 110, 260, 130, '#9fc4d8', '#2c1a12', 5, 3);
  grad(ctx, PX + 140, PY + 110, 260, 130, [[0, 'rgba(220,240,250,0.9)'], [1, 'rgba(120,160,190,0.9)']]);
  text(ctx, 'DARKROOM — DO NOT OPEN', PX + 270, PY + 176, 19, 'rgba(40,30,40,0.8)', 'center', '900');
  circle(ctx, PX + 416, PY + 330, 11, '#c9973f', '#7a5a20', 2);
  if (!f.plateOff) {
    drawChain(ctx, PX + 96, PY + 292, PX + 444, PY + 322, 34);
    box(ctx, PX + 84, PY + 268, 40, 64, '#3a4250', '#8a93a4', 4, 2.5);
    [[PX + 95, PY + 280], [PX + 113, PY + 280], [PX + 95, PY + 320], [PX + 113, PY + 320]]
      .forEach(([x, y]) => { circle(ctx, x, y, 5, '#c8ccd4', '#5a6270', 1); line(ctx, x - 3, y, x + 3, y, '#3a4250', 2); });
    button(ctx, PX + 74, PY + 258, 60, 84, '', () => {
      if (S.selected === 'screwdriver') useItemOn('screwdriver', 'plate');
      else { sfx.click(); toast(S.inv.includes('screwdriver')
        ? 'Select the SCREWDRIVER in your inventory, then click the plate.'
        : 'A steel plate, four screws. You need a screwdriver — check the sink trays.'); }
    }, { invisible: true, hoverLabel: 'chain plate (4 screws)', id: 'plate-target' });
  } else {
    drawChain(ctx, PX + 120, PY + 466, PX + 420, PY + 470, 5);
    text(ctx, 'chain down ✓', PX + 270, PY + 440, 15, '#8fd8c8', 'center', '700');
  }
  drawPadlock(ctx, PX + 270, PY + 330, 1.7, f.padlockOpen);
  button(ctx, PX + 224, PY + 282, 92, 104, '', () => {
    if (S.selected === 'key') useItemOn('key', 'padlock');
    else { sfx.click(); toast(S.inv.includes('key')
      ? 'Select the BRASS KEY in your inventory, then click the padlock.'
      : 'A heavy padlock. Its key is locked up somewhere in this room.'); }
  }, { invisible: true, hoverLabel: 'padlock', id: 'padlock-target' });

  // right column: checklist + open
  const rx = PX + 510;
  text(ctx, 'TWO RESTRAINTS', rx + 130, PY + 128, 18, '#ffd98a', 'center', '900');
  const rows = [
    [f.plateOff, 'Chain plate unscrewed', 'screwdriver → plate'],
    [f.padlockOpen, 'Padlock unlocked', 'brass key → padlock'],
  ];
  rows.forEach(([done, label, how], i) => {
    const y = PY + 176 + i * 74;
    circle(ctx, rx + 24, y, 15, done ? '#1e4a2a' : '#2a1c20', done ? '#5ee88a' : '#8a4a3a', 2.5);
    text(ctx, done ? '✓' : '🔒', rx + 24, y + 1, 15, done ? '#5ee88a' : '#ff9a7a', 'center', '900');
    text(ctx, label, rx + 52, y - 8, 17, '#f3e2d3', 'left', '700');
    text(ctx, how, rx + 52, y + 16, 14, '#c9a88e', 'left', '400');
  });
  text(ctx, S.selected ? `holding: ${S.selected}` : 'select an item below, then click its target',
       rx + 130, PY + 338, 15, S.selected ? '#ffd98a' : '#c9a88e', 'center', '700');
  if (doorReady()) {
    glow(ctx, rx + 130, PY + 404, 120, '#ffcf7a', 0.4 + 0.15 * Math.sin(t * 5));
    button(ctx, rx + 10, PY + 374, 240, 60, '🚪 OPEN THE DOOR', () => escape(),
           { id: 'open-door', size: 19, fill: '#7a2e1e' });
    if (!S.inv.includes('negative') && !f.negTaken)
      text(ctx, '(the master negative is still in the cabinet…)', rx + 130, PY + 456, 14, '#b98aff', 'center', '400');
  } else {
    button(ctx, rx + 10, PY + 374, 240, 60, '🚪 Door won’t budge', () => {
      sfx.buzz(); toast('Chain, padlock, or both still hold. The door laughs in oak.');
    }, { id: 'door-stuck', size: 17 });
  }
}

function zoomSink(ctx, t) {
  const trays = [['#8e3b2e', 'DEVELOPER', '6:15'], ['#c9862e', 'STOP BATH', '0:30'], ['#2e7a72', 'FIXER', '4:00']];
  trays.forEach(([c, label, time], i) => {
    const x = PX + 70 + i * 238;
    box(ctx, x, PY + 190, 214, 130, '#1c242e', '#4a5a6a', 10, 2.5);
    ctx.save(); ctx.globalAlpha = 0.8 + 0.2 * Math.sin(t * 2.4 + i * 2.1);
    box(ctx, x + 12, PY + 204, 190, 82, c, null, 8);
    ctx.restore();
    text(ctx, label, x + 107, PY + 240, 18, 'rgba(255,240,220,0.95)', 'center', '900');
    text(ctx, time, x + 107, PY + 268, 15, 'rgba(255,240,220,0.8)', 'center', '700', 'monospace');
    // a print ghosting up in the developer
    if (i === 0) { ctx.save(); ctx.globalAlpha = 0.35; box(ctx, x + 60, PY + 214, 92, 62, '#e9dcc8', null, 3); ctx.restore(); }
  });
  line(ctx, 640, PY + 190, 640, PY + 130, '#8a93a4', 9);
  ctx.strokeStyle = '#8a93a4'; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.arc(662, PY + 130, 22, Math.PI, 0); ctx.stroke();
  text(ctx, 'Three trays, still warm. The fixer is already turning — that is your clock.',
       640, PY + 366, 17, '#f3e2d3', 'center', '400');
  if (!S.flags.screwTaken) {
    glow(ctx, 640, PY + 424, 70, '#ffe9a8', 0.45 + 0.15 * Math.sin(t * 5));
    drawItemIcon(ctx, 'screwdriver', 520, PY + 424, 1.5);
    text(ctx, 'Something glints under the middle tray’s rim…', 640, PY + 404, 16, '#ffd98a', 'center', '700');
    button(ctx, 560, PY + 424, 220, 46, 'Take screwdriver', () => {
      S.flags.screwTaken = true; pickup('screwdriver', 520, PY + 424);
      toast('Screwdriver. Four screws on the door plate just became a formality.');
    }, { id: 'take-screwdriver', size: 16 });
  } else {
    text(ctx, 'Trays, tongs, and the smell of vinegar. Nothing else hiding here.',
         640, PY + 424, 16, '#c9a88e', 'center', '400');
  }
}

function zoomChart(ctx) {
  S.flags.chartRead = true;
  box(ctx, PX + 190, PY + 84, 440, 330, '#e3d3b4', '#8a6a52', 6, 2);
  text(ctx, 'DEVELOPING CHART', 640, PY + 128, 30, '#4a2c1c', 'center', '900');
  const rows = [['DEVELOPER', '6:15'], ['STOP BATH', '0:30'], ['FIXER', '4:00'], ['WASH', '9:45'], ['DRY', 'overnight']];
  rows.forEach(([a, b], i) => {
    text(ctx, a, PX + 240, PY + 186 + i * 42, 19, '#5e3a28', 'left', '700');
    text(ctx, b, PX + 580, PY + 186 + i * 42, 19, '#8e2418', 'right', '800', 'monospace');
    line(ctx, PX + 232, PY + 204 + i * 42, PX + 588, PY + 204 + i * 42, 'rgba(94,58,40,0.35)', 1.5);
  });
  text(ctx, 'Pencilled at the bottom: “times are for film, not for doors.”',
       640, PY + 452, 17, '#c9a88e', 'center', '400');
  text(ctx, 'A red herring, then. The room hides its numbers elsewhere — in plain sight.',
       640, PY + 480, 16, '#8a6a5e', 'center', '400');
}

function zoomEnlarger(ctx, t) {
  box(ctx, PX + 300, PY + 110, 26, 250, '#1c1f26', '#454b58', 5);
  box(ctx, PX + 238, PY + 128, 150, 84, '#2e323c', '#454b58', 12, 2);
  glow(ctx, PX + 313, PY + 240, 80, '#ff8a4a', 0.35 + 0.08 * Math.sin(t * 9));
  ctx.beginPath();
  ctx.moveTo(PX + 288, PY + 212); ctx.lineTo(PX + 338, PY + 212);
  ctx.lineTo(PX + 420, PY + 372); ctx.lineTo(PX + 206, PY + 372);
  ctx.closePath(); ctx.fillStyle = 'rgba(255,120,80,0.14)'; ctx.fill();
  box(ctx, PX + 196, PY + 372, 234, 16, '#e9dcc8', '#8a6a52', 3);
  box(ctx, PX + 180, PY + 388, 266, 18, '#23262e', '#454b58', 4);
  box(ctx, PX + 420, PY + 150, 74, 46, '#23262e', '#454b58', 6);
  text(ctx, '0:07', PX + 457, PY + 174, 20, '#ff9a7a', 'center', '800', 'monospace');
  text(ctx, 'The last print you made is still in the easel: a door, a staircase, a window, a key.',
       640, PY + 448, 17, '#f3e2d3', 'center', '400');
  text(ctx, 'You photographed your own way out and hung it up to dry. Poetic. Useless. Wait —',
       640, PY + 476, 16, '#c9a88e', 'center', '400');
}
