// main.js — boot, render loop, mouse/keyboard routing, screenshot states.
// Fixer & Fog: a one-room darkroom escape. Three locks, chained clues.

import { S, W, H, resetGame, toast, DIFFICULTIES, ITEMS } from './state.js';
import { drawRoom, HOTSPOTS } from './room-art.js';
import { drawZoom } from './zoom-art.js';
import { drawInventory, slotRect, BAR_Y } from './inventory.js';
import { buttons, clearButtons, drawHUD, drawTitle, drawSettlement, drawToast } from './ui.js';
import { giveHint, keypadPress, dialTurn, dialSet, useItemOn } from './puzzles.js';
import { ensureAudio, setMuted, sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W; canvas.height = H;

function fitCanvas() {
  const scale = Math.min(innerWidth / W, innerHeight / H);
  canvas.style.width = `${W * scale}px`;
  canvas.style.height = `${H * scale}px`;
  canvas.style.left = `${(innerWidth - W * scale) / 2}px`;
  canvas.style.top = `${(innerHeight - H * scale) / 2}px`;
}
addEventListener('resize', fitCanvas);
fitCanvas();

const handlers = {
  start() {
    ensureAudio(S.muted);
    resetGame(S.difficulty);
    S.screen = 'play';
    sfx.click();
    toast('Chained in. Safelight on. Start with what hangs in plain sight.');
  },
  restart() { handlers.start(); },
  toTitle() { resetGame(S.difficulty); S.screen = 'title'; sfx.click(); },
  setDifficulty(k) { S.difficulty = k; ensureAudio(S.muted); sfx.click(); },
  hint() { if (S.screen === 'play') giveHint(); },
  mute() {
    S.muted = !S.muted;
    ensureAudio(S.muted); setMuted(S.muted);
    toast(S.muted ? 'Sound off. The hum remains in your head.' : 'Sound on.');
  },
};

function toGame(e) {
  const r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H };
}

canvas.addEventListener('pointermove', (e) => {
  S.mouse = toGame(e);
  S.hover = null;
  if (S.screen === 'play' && !S.zoom) {
    for (const h of HOTSPOTS) {
      if (S.mouse.x >= h.x && S.mouse.x <= h.x + h.w && S.mouse.y >= h.y && S.mouse.y <= h.y + h.h) {
        S.hover = h.id; break;
      }
    }
  }
});

canvas.addEventListener('pointerdown', (e) => {
  ensureAudio(S.muted);
  const p = toGame(e);
  S.mouse = p;
  // Buttons first (last drawn = topmost).
  for (let i = buttons.length - 1; i >= 0; i--) {
    const b = buttons[i];
    if (!b.disabled && p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
      b.action();
      return;
    }
  }
  if (S.screen !== 'play') return;
  // Inventory selection.
  if (p.y >= BAR_Y) {
    for (let i = 0; i < S.inv.length; i++) {
      const r = slotRect(i);
      if (p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h) {
        const item = S.inv[i];
        S.selected = S.selected === item ? null : item;
        sfx.click();
        toast(S.selected ? `${ITEMS[item].name} selected — click its target.` : 'Item put away.');
        return;
      }
    }
    return;
  }
  if (S.zoom) return;
  // Room hotspots. Using the UV torch on the cabinet wall is a room action.
  for (const h of HOTSPOTS) {
    if (p.x >= h.x && p.x <= h.x + h.w && p.y >= h.y && p.y <= h.y + h.h) {
      if (S.selected === 'torch' && h.id === 'cabinet' && !S.flags.uvOn) { useItemOn('torch', 'cabinet'); return; }
      S.zoom = h.zoom;
      sfx.click();
      return;
    }
  }
});

addEventListener('keydown', (e) => {
  ensureAudio(S.muted);
  const k = e.key;
  if (k === 'm' || k === 'M') { handlers.mute(); return; }
  if (S.screen === 'title') {
    if (k === 'Enter' || k === ' ') handlers.start();
    if (k === '1') handlers.setDifficulty('relaxed');
    if (k === '2') handlers.setDifficulty('standard');
    if (k === '3') handlers.setDifficulty('rush');
    return;
  }
  if (S.screen === 'win' || S.screen === 'timeout') {
    if (k === 'r' || k === 'R' || k === 'Enter') handlers.restart();
    return;
  }
  if (k === 'Escape') { S.zoom = null; S.selected = null; return; }
  if (k === 'h' || k === 'H') { handlers.hint(); return; }
  if (k === 'r' || k === 'R') { handlers.restart(); return; }
  if (S.zoom === 'safe' && /^[0-9]$/.test(k)) { keypadPress(k); return; }
  if (S.zoom === 'safe' && k === 'Backspace') { S.keypadEntry = S.keypadEntry.slice(0, -1); return; }
  if (S.zoom === 'dial') {
    if (k === 'ArrowLeft') { dialTurn(e.shiftKey ? -5 : -1); e.preventDefault(); return; }
    if (k === 'ArrowRight') { dialTurn(e.shiftKey ? 5 : 1); e.preventDefault(); return; }
    if (k === 'Enter') { dialSet(); return; }
  }
  if (!S.zoom && /^[1-7]$/.test(k)) {
    const h = HOTSPOTS[Number(k) - 1];
    if (h) { S.zoom = h.zoom; sfx.click(); }
  }
});

// --- deterministic screenshot states (?shot=cover|title|keypad|win) ---
function applyShot(name) {
  resetGame('standard');
  if (name === 'title') { S.screen = 'title'; return; }
  S.screen = 'play';
  if (name === 'cover') {
    // Mid-game: safe open, UV reveal lit, three items found, door still chained.
    S.flags.safeOpen = S.flags.torchTaken = S.flags.screwTaken = true;
    S.flags.uvOn = true;
    S.inv = ['torch', 'screwdriver'];
    S.selected = 'torch';
    S.elapsed = 222; S.score = 1475; S.dial.value = 12; S.dial.step = 1;
    toast('Violet numbers bloom above the cabinet: 12 → 30 → 7', 9999);
  } else if (name === 'keypad') {
    S.inv = ['screwdriver'];
    S.flags.screwTaken = true;
    S.elapsed = 74; S.score = 985;
    S.keypadEntry = '41';
    S.zoom = 'safe';
    toast('Two digits in. The prints are still watching.', 9999);
  } else if (name === 'win') {
    S.flags = { ...S.flags, safeOpen: true, torchTaken: true, screwTaken: true,
      cabinetOpen: true, keyTaken: true, negTaken: true, plateOff: true,
      padlockOpen: true, uvOn: true };
    S.inv = ['torch', 'screwdriver', 'key', 'negative'];
    S.elapsed = 347; S.score = 2380; S.ending = 'negative';
    S.screen = 'win';
  }
}
const shot = new URLSearchParams(location.search).get('shot');
if (shot) applyShot(shot);

// Exposed for headless playtests (state + geometry, no shortcuts).
window.__game = { S, HOTSPOTS, slotRect, buttons };

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const t = now / 1000;
  if (S.screen === 'play' && !shot) {
    S.elapsed += dt;
    if (S.fly) S.fly.t += dt;
    if (S.keypadLockout > 0) S.keypadLockout = Math.max(0, S.keypadLockout - dt);
    const limit = DIFFICULTIES[S.difficulty].limit;
    if (limit && S.elapsed >= limit) {
      S.screen = 'timeout'; S.ending = 'timeout'; S.zoom = null;
      sfx.lose();
    }
  } else if (S.fly) S.fly.t += dt;

  clearButtons();
  ctx.fillStyle = '#12060a';
  ctx.fillRect(0, 0, W, H);
  drawRoom(ctx, t);
  if (S.screen === 'title') drawTitle(ctx, t, handlers);
  if (S.screen === 'win' || S.screen === 'timeout') drawSettlement(ctx, t, handlers);
  if (S.zoom && S.screen === 'play') drawZoom(ctx, t);
  drawInventory(ctx, t);
  drawHUD(ctx, t, handlers);
  drawToast(ctx);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
