'use strict';
/* MOTHLIGHT HARVEST — moth.js
   Pip, the lantern moth: movement, the light pulse, invulnerability
   after a hit. Pip flies at 300 px/s with a short acceleration lag so
   the moth feels weighted, never twitchy. */

const MOTH_SPEED = 300;
const PULSE_RADIUS = 110;
const PULSE_COOLDOWN = 1.6;

function createMoth(W, H) {
  return {
    x: W / 2,
    y: H / 2 + 60,
    vx: 0,
    vy: 0,
    angle: -Math.PI / 2,
    radius: 16,
    invuln: 0,
    pulseCd: 0,
    pulseMax: PULSE_COOLDOWN,
    pulseAnim: 0,
    flap: 0,
  };
}

/* Steer Pip. Keyboard wins when held; otherwise, if the pointer moved
   recently, Pip drifts toward it; otherwise Pip coasts to a stop. */
function updateMoth(S, dt) {
  const m = S.moth;
  const k = S.keys;
  let dx = 0, dy = 0;
  if (k.left) dx -= 1;
  if (k.right) dx += 1;
  if (k.up) dy -= 1;
  if (k.down) dy += 1;

  const now = S.time;
  if (dx !== 0 || dy !== 0) {
    const len = Math.hypot(dx, dy);
    const tx = (dx / len) * MOTH_SPEED;
    const ty = (dy / len) * MOTH_SPEED;
    m.vx += (tx - m.vx) * Math.min(1, dt * 10);
    m.vy += (ty - m.vy) * Math.min(1, dt * 10);
    S.mouse.active = false;
  } else if (S.mouse.active && now - S.mouse.movedAt < 0.6) {
    const ddx = S.mouse.x - m.x;
    const ddy = S.mouse.y - m.y;
    const dist = Math.hypot(ddx, ddy);
    if (dist > 8) {
      const sp = Math.min(MOTH_SPEED, dist * 6);
      m.vx += ((ddx / dist) * sp - m.vx) * Math.min(1, dt * 8);
      m.vy += ((ddy / dist) * sp - m.vy) * Math.min(1, dt * 8);
    } else {
      m.vx *= Math.max(0, 1 - dt * 8);
      m.vy *= Math.max(0, 1 - dt * 8);
    }
  } else {
    m.vx *= Math.max(0, 1 - dt * 6);
    m.vy *= Math.max(0, 1 - dt * 6);
  }

  m.x += m.vx * dt;
  m.y += m.vy * dt;
  /* Keep Pip inside the garden, with a soft margin. */
  m.x = Math.max(24, Math.min(S.W - 24, m.x));
  m.y = Math.max(96, Math.min(S.H - 24, m.y));

  const speed = Math.hypot(m.vx, m.vy);
  if (speed > 24) m.angle = Math.atan2(m.vy, m.vx);
  m.flap += dt * speed * 0.02;

  if (m.invuln > 0) m.invuln -= dt;
  if (m.pulseCd > 0) m.pulseCd -= dt;
  if (m.pulseAnim > 0) m.pulseAnim = Math.max(0, m.pulseAnim - dt * 2.2);
}

/* The light pulse: a ring of light that destroys every wasp inside
   PULSE_RADIUS. Each zapped wasp pays +25 x combo. The pulse costs
   1.6 s of recharge, so it is a panic button, not a sword. */
function doPulse(S) {
  const m = S.moth;
  if (S.state !== 'play' || m.pulseCd > 0) return 0;
  m.pulseCd = PULSE_COOLDOWN;
  m.pulseAnim = 1;
  AudioSys.zap();
  S.shake = Math.max(S.shake, 3);

  /* A burst of light motes flying outward from Pip. */
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2;
    S.particles.push({
      x: m.x, y: m.y,
      vx: Math.cos(a) * (140 + Math.random() * 120),
      vy: Math.sin(a) * (140 + Math.random() * 120),
      r: 2.5, life: 0.5, maxLife: 0.5,
      color: 'rgba(255, 220, 120, A)',
    });
  }

  let zapped = 0;
  for (let i = S.wasps.length - 1; i >= 0; i--) {
    const w = S.wasps[i];
    if (Math.hypot(w.x - m.x, w.y - m.y) <= PULSE_RADIUS + w.radius) {
      burstWasp(S, w);
      addScore(S, 25, w.x, w.y, 'ZAP');
      S.wasps.splice(i, 1);
      zapped++;
    }
  }
  return zapped;
}

/* An amber burst when a wasp is destroyed by the pulse. */
function burstWasp(S, w) {
  for (let i = 0; i < 14; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 60 + Math.random() * 160;
    S.particles.push({
      x: w.x, y: w.y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp + 40,
      r: 2 + Math.random() * 2.5, life: 0.6, maxLife: 0.6,
      color: 'rgba(245, 166, 35, A)',
    });
  }
}
