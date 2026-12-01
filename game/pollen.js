'use strict';
/* MOTHLIGHT HARVEST — pollen.js
   Ember pollen: the food. Normal motes pay +10 x combo; rare golden
   motes pay +50 x combo and only ever spawn near a live wasp, so the
   richest pickups ask the player to graze danger. Every pickup feeds
   the combo (x1 up to x5); 4 seconds without a pickup lets it fall
   back to x1. */

const POLLEN_MAX = 12;
const COMBO_WINDOW = 4;
const COMBO_MAX = 5;

/* Spawn one mote. Golden motes hug a random live wasp; normal motes
   drift in anywhere in the open garden. */
function spawnPollen(S, golden) {
  let x, y;
  if (golden && S.wasps.length > 0) {
    const w = S.wasps[Math.floor(Math.random() * S.wasps.length)];
    const a = Math.random() * Math.PI * 2;
    x = w.x + Math.cos(a) * (70 + Math.random() * 60);
    y = w.y + Math.sin(a) * (70 + Math.random() * 60);
  } else {
    x = 60 + Math.random() * (S.W - 120);
    y = 130 + Math.random() * (S.H - 260);
  }
  x = Math.max(30, Math.min(S.W - 30, x));
  y = Math.max(120, Math.min(S.H - 30, y));
  S.pollen.push({
    x, y,
    vy: 10 + Math.random() * 14,
    phase: Math.random() * Math.PI * 2,
    golden: !!golden,
    radius: golden ? 12 : 8,
  });
}

/* Drift, bob, and collect. Collection happens here so the combo and
   the score stay in one place. */
function updatePollen(S, dt) {
  const m = S.moth;
  S.pollenTimer -= dt;
  if (S.pollenTimer <= 0 && S.pollen.length < POLLEN_MAX) {
    S.pollenTimer = 0.55 + Math.random() * 0.45;
    const golden = Math.random() < 0.12;
    spawnPollen(S, golden);
  }

  for (let i = S.pollen.length - 1; i >= 0; i--) {
    const p = S.pollen[i];
    p.y += p.vy * dt;
    p.x += Math.sin(S.time * 1.6 + p.phase) * 18 * dt;
    if (p.y > S.H - 14) {
      p.y = S.H - 14;
      p.vy = -p.vy * 0.4;
    }
    if (Math.hypot(p.x - m.x, p.y - m.y) < p.radius + m.radius + 6) {
      const base = p.golden ? 50 : 10;
      addScore(S, base, p.x, p.y, p.golden ? 'GOLD' : null);
      if (p.golden) AudioSys.golden(S.combo);
      else AudioSys.pickup(S.combo);
      /* A soft puff of light where the mote was eaten. */
      for (let j = 0; j < 8; j++) {
        const a = Math.random() * Math.PI * 2;
        S.particles.push({
          x: p.x, y: p.y,
          vx: Math.cos(a) * 70, vy: Math.sin(a) * 70,
          r: 2, life: 0.4, maxLife: 0.4,
          color: p.golden ? 'rgba(255, 226, 122, A)' : 'rgba(255, 180, 94, A)',
        });
      }
      S.pollen.splice(i, 1);
    }
  }
}

/* Score one pickup: the points are multiplied by the current combo,
   then the combo steps up (capped at x5) and its 4-second window
   restarts. A floating popup shows what was earned. */
function addScore(S, base, x, y, tag) {
  const mult = S.combo;
  const gained = base * mult;
  S.score += gained;
  S.combo = Math.min(COMBO_MAX, S.combo + 1);
  S.bestCombo = Math.max(S.bestCombo, S.combo);
  S.comboTimer = COMBO_WINDOW;
  const label = tag ? tag + ' +' + gained + ' x' + mult : '+' + gained + ' x' + mult;
  S.popups.push({
    x, y,
    text: label,
    life: 0.7, maxLife: 0.7,
    size: tag === 'GOLD' ? 26 : 20,
    color: tag === 'GOLD' ? '#ffe27a' : '#fff3cf',
  });
}

/* The combo window ticks down; when it empties the combo falls back
   to x1 and a dim puff marks the loss, so the loss feels like a loss. */
function updateCombo(S, dt) {
  if (S.comboTimer > 0) {
    S.comboTimer -= dt;
    if (S.comboTimer <= 0 && S.combo > 1) {
      S.combo = 1;
      S.particles.push({
        x: S.moth.x, y: S.moth.y - 20,
        vx: 0, vy: -20, r: 10, life: 0.5, maxLife: 0.5,
        color: 'rgba(150, 150, 170, A)',
      });
    }
  }
}
