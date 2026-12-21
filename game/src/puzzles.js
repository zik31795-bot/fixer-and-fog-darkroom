// puzzles.js — the three-lock chain, its solutions, item use, and hints.
//
// Chain:  (1) four drying prints carry circled digits in plain sight; the
//         order they dried is the keypad-safe code.
//         (2) the safe holds a UV torch; under UV, numbers glow on the wall
//         above the film cabinet — the rotary-dial sequence.
//         (3) the cabinet holds a brass key (and the master negative). The
//         door is chained AND padlocked: a screwdriver from the sink trays
//         removes the chain plate, the key opens the padlock.

import { S, toast, addScore, currentStage, DIFFICULTIES } from './state.js';
import { sfx } from './audio.js';

export const PRINT_DIGITS = [4, 1, 8, 2];            // left → right on the line
export const SAFE_CODE = PRINT_DIGITS.join('');       // "4182"
export const DIAL_SEQUENCE = [12, 30, 7];             // UV wall numbers
export const DIAL_MAX = 39;

export function pickup(item, x, y) {
  if (S.inv.includes(item)) return;
  S.inv.push(item);
  S.fly = { item, x, y, t: 0 };
  S.lastActionAt = S.elapsed;
  sfx.pickup();
}

export function touch() { S.lastActionAt = S.elapsed; }

// ---- Lock 1: keypad safe -------------------------------------------------
export function keypadPress(digit) {
  if (S.flags.safeOpen || S.keypadLockout > 0) return;
  if (digit === 'C') { S.keypadEntry = ''; sfx.click(); return; }
  if (S.keypadEntry.length >= 4) return;
  S.keypadEntry += digit;
  sfx.beep(Number(digit));
  if (S.keypadEntry.length === 4) {
    if (S.keypadEntry === SAFE_CODE) {
      S.flags.safeOpen = true;
      S.solvedAt.safe = S.elapsed;
      addScore(250); touch(); sfx.clunk();
      toast('CLUNK. The safe swings open — a UV torch glows inside. (+250)');
    } else {
      S.keypadAttempts++;
      addScore(-25);
      S.shakeUntil = performance.now() / 1000 + 0.45;
      sfx.buzz();
      if (S.keypadAttempts % 3 === 0) {
        S.keypadLockout = 10; addScore(-100); sfx.alarm();
        toast('ALARM! Three wrong codes — keypad locked for 10s. (−125)');
      } else {
        toast(`Wrong code. The safe buzzes its contempt. (−25, attempt ${S.keypadAttempts})`);
      }
      S.keypadEntry = '';
    }
  }
}

// ---- Lock 2: rotary dial cabinet -----------------------------------------
export function dialTurn(delta) {
  if (S.flags.cabinetOpen) return;
  S.dial.value = (S.dial.value + delta + DIAL_MAX + 1) % (DIAL_MAX + 1);
  sfx.tick();
}

export function dialSet() {
  if (S.flags.cabinetOpen) return;
  const want = DIAL_SEQUENCE[S.dial.step];
  if (S.dial.value === want) {
    S.dial.step++;
    sfx.ratchet(); touch();
    if (S.dial.step === DIAL_SEQUENCE.length) {
      S.flags.cabinetOpen = true;
      S.solvedAt.cabinet = S.elapsed;
      addScore(350); sfx.clunk();
      toast('The dial cabinet pops open: a brass key… and the master negative. (+350)');
    } else {
      toast(`A tumbler falls. ${S.dial.step} of ${DIAL_SEQUENCE.length} stops set.`);
    }
  } else {
    S.dial.step = 0;
    addScore(-25);
    S.shakeUntil = performance.now() / 1000 + 0.45;
    sfx.buzz();
    toast('Wrong stop — the dial spins back to zero progress. (−25)');
  }
}

// ---- Item use -------------------------------------------------------------
export function useItemOn(item, target) {
  const f = S.flags;
  if (item === 'torch' && (target === 'cabinet' || target === 'wall')) {
    f.uvOn = !f.uvOn; touch();
    if (f.uvOn) { sfx.uv(); toast('Violet light… numbers bloom on the wall above the cabinet: 12 → 30 → 7'); }
    else toast('UV torch off. The wall forgets its secret.');
    return true;
  }
  if (item === 'screwdriver' && target === 'plate') {
    if (f.plateOff) { toast('The chain plate is already off.'); return true; }
    f.plateOff = true; S.solvedAt.plate = S.elapsed;
    addScore(150); touch(); sfx.screw(); setTimeout(() => sfx.chain(), 450);
    toast('Four screws out. The chain slithers to the floor. (+150)');
    return true;
  }
  if (item === 'key' && target === 'padlock') {
    if (f.padlockOpen) { toast('The padlock already hangs open.'); return true; }
    f.padlockOpen = true; S.solvedAt.padlock = S.elapsed;
    addScore(200); touch(); sfx.clunk();
    toast('The brass key turns like it was born for this. Padlock open. (+200)');
    return true;
  }
  if (item === 'negative') { toast('The master negative: one frame, worth a fortune to the right buyer.'); return true; }
  return false;
}

export function doorReady() { return S.flags.plateOff && S.flags.padlockOpen; }

export function escape() {
  const withNeg = S.inv.includes('negative');
  S.ending = withNeg ? 'negative' : 'clean';
  const limit = DIFFICULTIES[S.difficulty].limit;
  const timeBonus = limit ? Math.round((limit - S.elapsed) * 1.5) : Math.max(0, 600 - Math.round(S.elapsed));
  addScore(500 + timeBonus + (withNeg ? 300 : 0));
  if (S.difficulty === 'rush') S.score *= 2;
  S.screen = 'win'; S.zoom = null;
  sfx.creak(); setTimeout(() => sfx.win(), 500);
}

// ---- Progressive hints (deeper each press, priced by difficulty) ---------
const HINTS = {
  1: [
    'The drying prints are numbered in plain sight. Photographers label what matters.',
    'Four prints, four circled digits, left to right. The caption under the line is the instruction.',
    `The code is the digits in drying order: ${PRINT_DIGITS.join(' · ')}. Type it on the safe keypad.`,
  ],
  2: [
    'The safe gave you a light that shows what the safelight hides. Select it, use it on the cabinet wall.',
    'Under UV, three numbers glow above the dial cabinet. Turn the dial to each, press SET after each.',
    `The sequence is ${DIAL_SEQUENCE.join(' → ')}. Arrow keys turn the dial; Enter sets a stop.`,
  ],
  3: [
    'The door has two restraints. One wants a key; the other wants a tool. Check the sink trays.',
    'Screwdriver (under the developing tray) on the chain plate. Brass key on the padlock. Select item, click target.',
    'In the door close-up: select SCREWDRIVER, click the plate; select BRASS KEY, click the padlock; then OPEN.',
  ],
  4: ['Just open the door. Take the negative first if you want the rich ending.'],
};

export function giveHint() {
  const stage = currentStage();
  const list = HINTS[stage];
  const idx = Math.min(S.hintLevel, list.length - 1);
  const cost = DIFFICULTIES[S.difficulty].hintCost;
  if (cost) addScore(-cost);
  S.hintsUsed++; S.hintLevel++;
  touch(); sfx.click();
  toast(`HINT${cost ? ` (−${cost})` : ''}: ${list[idx]}`, 6);
}
