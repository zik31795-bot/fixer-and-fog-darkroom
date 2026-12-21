// ui.js — HUD, title screen, win/timeout settlement, toasts, and the
// button registry every screen draws into (main.js routes clicks to it).

import { S, DIFFICULTIES, fmtTime, OBJECTIVES, currentStage } from './state.js';
import { box, text, line, glow, circle } from './draw.js';
import { drawItemIcon } from './inventory.js';

export const buttons = [];
export function clearButtons() { buttons.length = 0; }

export function button(ctx, x, y, w, h, label, action, opts = {}) {
  const hover = S.mouse.x >= x && S.mouse.x <= x + w && S.mouse.y >= y && S.mouse.y <= y + h;
  if (!opts.invisible) {
    box(ctx, x, y, w, h,
        opts.disabled ? '#2a1c20' : hover ? '#6e3a26' : (opts.fill || '#47251e'),
        opts.disabled ? '#4a3438' : hover ? '#ffd98a' : '#c9973f',
        opts.r ?? 10, hover ? 2.5 : 1.5);
    text(ctx, label, x + w / 2, y + h / 2 + 1, opts.size || 17,
         opts.disabled ? '#7a5e58' : (opts.color || '#ffe9c9'), 'center', '800');
  } else if (hover && opts.hoverLabel) {
    text(ctx, opts.hoverLabel, x + w / 2, y - 14, 15, '#ffd98a', 'center', '800');
  }
  buttons.push({ x, y, w, h, action, disabled: !!opts.disabled, id: opts.id || label });
}

export function drawHUD(ctx, t, handlers) {
  const g = ctx.createLinearGradient(0, 0, 0, 54);
  g.addColorStop(0, '#2a1218'); g.addColorStop(1, '#1c0d12');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 54);
  line(ctx, 0, 54, 1280, 54, '#8a4a3a', 2);
  text(ctx, 'FIXER & FOG', 24, 28, 21, '#ffd98a', 'left', '900');
  text(ctx, 'the night darkroom', 196, 29, 14, '#b98d7a', 'left', '400');

  const diff = DIFFICULTIES[S.difficulty];
  const remaining = diff.limit ? diff.limit - S.elapsed : null;
  const urgent = remaining !== null && remaining < 60;
  text(ctx, '⏱', 470, 28, 20, '#e8b64c');
  text(ctx, remaining !== null ? fmtTime(remaining) : fmtTime(S.elapsed), 512, 28, 24,
       urgent && Math.sin(t * 8) > 0 ? '#ff6a4a' : '#ffe9c9', 'left', '900', 'monospace');
  text(ctx, diff.limit ? 'until the fog' : 'elapsed', 592, 29, 13, '#b98d7a', 'left', '400');

  text(ctx, 'SCORE', 716, 28, 14, '#b98d7a', 'left', '800');
  text(ctx, String(S.score), 772, 28, 24, '#ffd98a', 'left', '900', 'monospace');
  text(ctx, diff.label, 902, 28, 14, '#8fd8c8', 'left', '800');

  // Hint button glows after 45s without progress — help only when stalled.
  const stalled = S.screen === 'play' && S.elapsed - S.lastActionAt > 45;
  if (stalled) glow(ctx, 1032, 27, 52, '#ffd98a', 0.35 + 0.2 * Math.sin(t * 5));
  button(ctx, 988, 9, 88, 36, stalled ? '💡 HINT!' : '💡 Hint', handlers.hint, { size: 15 });
  button(ctx, 1086, 9, 52, 36, S.muted ? '🔇' : '🔊', handlers.mute, { size: 16 });
  button(ctx, 1148, 9, 108, 36, '↻ Restart', handlers.restart, { size: 15 });

  if (S.screen === 'play' && !S.zoom) {
    text(ctx, OBJECTIVES[currentStage()], 640, 76, 16, 'rgba(255,233,201,0.92)', 'center', '700');
  }
}

export function drawToast(ctx) {
  const now = performance.now() / 1000;
  if (!S.toast || now > S.toastUntil) return;
  ctx.font = '700 17px Georgia, serif';
  const w = Math.min(1060, ctx.measureText(S.toast).width + 44);
  const y = S.zoom ? 556 : 566;
  box(ctx, 640 - w / 2, y, w, 40, 'rgba(16,6,10,0.94)', '#c9973f', 12, 1.5);
  text(ctx, S.toast, 640, y + 21, 17, '#ffe9c9');
}

export function drawTitle(ctx, t, handlers) {
  ctx.fillStyle = 'rgba(10,2,6,0.72)';
  ctx.fillRect(0, 54, 1280, 568);
  glow(ctx, 640, 210, 340, '#ff3b26', 0.4);
  text(ctx, 'FIXER & FOG', 640, 168, 76, '#ffd98a', 'center', '900');
  text(ctx, '— THE NIGHT DARKROOM —', 640, 222, 22, '#ff9a7a', 'center', '800');
  const story = [
    'You stayed late to print one last frame. Someone chained the darkroom door,',
    'killed the white light, and left you the safelight, three locks,',
    'and whatever the room is willing to confess.',
  ];
  story.forEach((s, i) => text(ctx, s, 640, 268 + i * 26, 18, '#f3e2d3', 'center', '400'));

  text(ctx, 'CHOOSE YOUR CLOCK', 640, 368, 15, '#b98d7a', 'center', '800');
  const keys = Object.keys(DIFFICULTIES);
  keys.forEach((k, i) => {
    const d = DIFFICULTIES[k];
    const x = 290 + i * 240;
    const sel = S.difficulty === k;
    button(ctx, x, 388, 220, 64, '', () => handlers.setDifficulty(k),
           { fill: sel ? '#6e3a26' : '#33202a', id: `diff-${k}` });
    text(ctx, d.label, x + 110, 410, 19, sel ? '#ffd98a' : '#e8d8c8', 'center', '900');
    text(ctx, d.blurb, x + 110, 436, 13, '#c9a88e', 'center', '400');
  });

  button(ctx, 490, 478, 300, 62, '▶  ENTER THE DARKROOM', handlers.start,
         { size: 20, fill: '#7a2e1e', id: 'start' });
  text(ctx, 'Click objects to inspect · select an item, then click its target · keys 1–7 inspect, H hint, Esc close, M mute',
       640, 572, 15, '#c9a88e', 'center', '400');
  text(ctx, 'Three locks. One clue in plain sight. One negative worth stealing.',
       640, 598, 15, '#8fd8c8', 'center', '700');
  void t;
}

export function drawSettlement(ctx, t, handlers) {
  const win = S.screen === 'win';
  ctx.fillStyle = win ? 'rgba(24,16,4,0.78)' : 'rgba(10,2,6,0.82)';
  ctx.fillRect(0, 54, 1280, 568);
  if (win) glow(ctx, 640, 240, 380, '#ffcf7a', 0.45);
  const titles = {
    negative: 'ESCAPED — WITH THE NEGATIVE ★',
    clean: 'ESCAPED INTO THE NIGHT',
    timeout: 'THE FIXER FOGGED',
  };
  text(ctx, titles[S.ending] || titles.timeout, 640, 150, 48, win ? '#ffd98a' : '#ff9a7a', 'center', '900');
  const lines = win
    ? (S.ending === 'negative'
        ? ['Cold air, wet pavement, and one frame of film burning a hole in your pocket.',
           'Whoever chained that door will want it back. Let them knock.']
        : ['Cold air, wet pavement, safelight still burning behind you.',
           'The master negative stays in the cabinet. Clean hands, empty pockets.'])
    : ['The chemistry turned, the prints greyed, and the room kept its secrets.',
       'Shake the tray. Try the chain again.'];
  lines.forEach((s, i) => text(ctx, s, 640, 202 + i * 26, 18, '#f3e2d3', 'center', '400'));

  // stats card
  box(ctx, 440, 268, 400, 196, 'rgba(28,14,18,0.95)', '#c9973f', 14, 2);
  const rows = [
    ['Time in the dark', fmtTime(S.elapsed)],
    ['Difficulty', DIFFICULTIES[S.difficulty].label],
    ['Wrong codes / stops', String(S.keypadAttempts)],
    ['Hints taken', String(S.hintsUsed)],
    ['Master negative', S.inv.includes('negative') ? '★ in your pocket' : 'left behind'],
  ];
  rows.forEach(([a, b], i) => {
    text(ctx, a, 472, 300 + i * 32, 16, '#c9a88e', 'left', '400');
    text(ctx, b, 808, 300 + i * 32, 16, '#ffe9c9', 'right', '800');
  });
  text(ctx, 'FINAL SCORE', 640, 492, 15, '#b98d7a', 'center', '800');
  text(ctx, String(S.score), 640, 528, 46, '#ffd98a', 'center', '900', 'monospace');

  button(ctx, 400, 560, 220, 52, '↻ Play again', handlers.restart, { size: 18, id: 'again' });
  button(ctx, 660, 560, 220, 52, 'Change clock', handlers.toTitle, { size: 18, id: 'totitle' });
  void circle; void t;
}
