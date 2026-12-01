'use strict';
/* MOTHLIGHT HARVEST — wasps.js
   Amber wasps: the threat. Wave N releases 3 + N of them from the
   screen edges; each wave they fly a little faster and steer a little
   harder toward Pip, weaving with a sine wobble so their paths stay
   readable. Grazing one — passing very close without being stung —
   pays a +5 near-miss bonus, once per pass. */

const WASP_NEAR_MISS = 54;
const WASP_HIT_DIST = 28;

function spawnWave(S) {
  const count = 3 + S.wave;
  for (let i = 0; i < count; i++) {
    const side = Math.floor(Math.random() * 4);
    let x, y;
    if (side === 0) { x = -20; y = 120 + Math.random() * (S.H - 160); }
    else if (side === 1) { x = S.W + 20; y = 120 + Math.random() * (S.H - 160); }
    else if (side === 2) { x = 40 + Math.random() * (S.W - 80); y = 100; }
    else { x = 40 + Math.random() * (S.W - 80); y = S.H + 20; }
    S.wasps.push({
      x, y,
      vx: 0, vy: 0,
      speed: 58 + S.wave * 7 + Math.random() * 14,
      phase: Math.random() * Math.PI * 2,
      angle: 0,
      radius: 14,
      nearMissed: false,
    });
  }
  S.waveActive = true;
}

/* Chase Pip with a sine wobble, and pay near-misses. A wasp that
   gets far away forgets its near-miss, so a second graze can pay. */
function updateWasps(S, dt) {
  const m = S.moth;
  for (const w of S.wasps) {
    const dx = m.x - w.x;
    const dy = m.y - w.y;
    const dist = Math.hypot(dx, dy) || 1;
    const nx = dx / dist, ny = dy / dist;
    /* Wobble perpendicular to the chase direction. */
    const wob = Math.sin(S.time * 3 + w.phase) * 0.55;
    const tx = (nx - ny * wob) * w.speed;
    const ty = (ny + nx * wob) * w.speed;
    w.vx += (tx - w.vx) * Math.min(1, dt * 3.5);
    w.vy += (ty - w.vy) * Math.min(1, dt * 3.5);
    w.x += w.vx * dt;
    w.y += w.vy * dt;
    w.angle = Math.atan2(w.vy, w.vx);

    if (dist < WASP_NEAR_MISS && dist > WASP_HIT_DIST + 4 && !w.nearMissed) {
      w.nearMissed = true;
      S.score += 5;
      AudioSys.nearMiss();
      S.popups.push({
        x: w.x, y: w.y - 18,
        text: 'NEAR MISS +5',
        life: 0.6, maxLife: 0.6,
        size: 16,
        color: '#9fe8ff',
      });
    } else if (dist > 90) {
      w.nearMissed = false;
    }
  }
}

/* Did a wasp sting Pip? Returns the wasp, or null. The moth is safe
   while invulnerable (the 2 seconds after a sting). */
function waspHitsMoth(S) {
  if (S.moth.invuln > 0) return null;
  const m = S.moth;
  for (const w of S.wasps) {
    if (Math.hypot(w.x - m.x, w.y - m.y) < WASP_HIT_DIST + w.radius) return w;
  }
  return null;
}

/* A sting costs one wing: 2 seconds of invulnerability, a hard screen
   shake, a low drone, and half the pulse recharge refunded as mercy —
   then the offending wasp is knocked back so the player can breathe. */
function stingMoth(S, w) {
  const m = S.moth;
  S.lives -= 1;
  m.invuln = 2;
  m.pulseCd = Math.max(0, m.pulseCd - m.pulseMax / 2);
  S.shake = 10;
  AudioSys.hit();
  const dx = m.x - w.x, dy = m.y - w.y;
  const dist = Math.hypot(dx, dy) || 1;
  w.vx = (dx / dist) * 320;
  w.vy = (dy / dist) * 320;
  w.x += (dx / dist) * 30;
  w.y += (dy / dist) * 30;
  for (let i = 0; i < 16; i++) {
    const a = Math.random() * Math.PI * 2;
    S.particles.push({
      x: m.x, y: m.y,
      vx: Math.cos(a) * 120, vy: Math.sin(a) * 120,
      r: 2.5, life: 0.5, maxLife: 0.5,
      color: 'rgba(255, 90, 60, A)',
    });
  }
  S.combo = 1;
  S.comboTimer = 0;
}
