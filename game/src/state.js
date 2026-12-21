// state.js — one mutable game state, difficulty table, scoring, and reset.
// Every other module reads/writes this object; nothing else owns game truth.

export const W = 1280, H = 720;

export const DIFFICULTIES = {
  relaxed:  { label: 'RELAXED',  limit: 0,   hintCost: 0,  blurb: 'No clock. Hints are free.' },
  standard: { label: 'STANDARD', limit: 600, hintCost: 50, blurb: '10:00 before the fixer fogs.' },
  rush:     { label: 'RUSH',     limit: 360, hintCost: 100, blurb: '6:00. Hints sting. Glory doubles.' },
};

export const ITEMS = {
  torch:      { name: 'UV Torch',       short: 'UV TORCH' },
  screwdriver:{ name: 'Screwdriver',    short: 'SCREWDRIVER' },
  key:        { name: 'Brass Key',      short: 'BRASS KEY' },
  negative:   { name: 'Master Negative',short: 'NEGATIVE ★' },
};

export function freshState(difficulty = 'standard') {
  return {
    screen: 'title',            // title | play | win | timeout
    difficulty,
    elapsed: 0,                 // seconds in play
    score: 1000,
    inv: [],                    // item ids, in pickup order
    selected: null,             // selected inventory item id
    flags: {
      safeOpen: false, torchTaken: false, screwTaken: false,
      cabinetOpen: false, keyTaken: false, negTaken: false,
      plateOff: false, padlockOpen: false, uvOn: false,
      chartRead: false, printsRead: false,
    },
    zoom: null,                 // prints | safe | dial | door | sink | chart | enlarger
    keypadEntry: '',
    keypadAttempts: 0,
    keypadLockout: 0,           // seconds remaining after 3 wrong codes
    dial: { value: 0, step: 0 },// rotary dial position + sequence progress
    hintsUsed: 0,
    hintLevel: 0,               // progressive hint depth for current stage
    lastActionAt: 0,            // elapsed time of last meaningful action (stall detection)
    toast: '', toastUntil: 0,
    shakeUntil: 0,
    fly: null,                  // {item, x, y, t} pickup flight animation
    ending: null,               // clean | negative | timeout
    muted: false,
    hover: null,                // hovered hotspot id
    mouse: { x: 0, y: 0 },
    solvedAt: {},               // stage -> elapsed seconds (settlement breakdown)
  };
}

export const S = freshState();

export function resetGame(difficulty) {
  const muted = S.muted;
  Object.assign(S, freshState(difficulty || S.difficulty));
  S.muted = muted;
}

export function toast(msg, seconds = 3.2) {
  S.toast = msg;
  S.toastUntil = performance.now() / 1000 + seconds;
  const el = document.getElementById('status');
  if (el) el.textContent = msg;
}

export function addScore(n) { S.score = Math.max(0, S.score + n); }

export function fmtTime(sec) {
  sec = Math.max(0, Math.ceil(sec));
  return `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
}

// Which puzzle stage the player is on — drives hints and the objective line.
export function currentStage() {
  const f = S.flags;
  if (!f.safeOpen) return 1;
  if (!f.cabinetOpen) return 2;
  if (!f.padlockOpen || !f.plateOff) return 3;
  return 4;
}

export const OBJECTIVES = {
  1: 'Objective: open the keypad safe. Something in plain sight knows the code.',
  2: 'Objective: open the dial cabinet. The safe gave you a way to see the unseen.',
  3: 'Objective: defeat the chained door — plate and padlock both.',
  4: 'Objective: walk out. (The master negative is optional… and valuable.)',
};
