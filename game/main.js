'use strict';
/* MOTHLIGHT HARVEST — main.js
   Boot, the game loop, input, and the state machine (title / play /
   paused / game over). The other files each own one job — audio,
   drawing, the HUD, the moth, the pollen, the wasps, the staged
   screenshot scenes — and this file wires them together. */

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

/* The whole game state in one object, so every module reads the same
   truth. Arena: one screen, 1280 x 800. */
const S = {
  W: 1280,
  H: 800,
  time: 0,
  state: 'title', /* 'title' | 'play' | 'paused' | 'over' */
  score: 0,
  combo: 1,
  bestCombo: 1,
  comboTimer: 0,
  lives: 3,
  wave: 1,
  waveActive: false,
  waveBreak: 0,
  pollenTimer: 0.5,
  pollen: [],
  wasps: [],
  particles: [],
  popups: [],
  shake: 0,
  moth: null,
  keys: { left: false, right: false, up: false, down: false },
  mouse: { x: 640, y: 400, active: false, movedAt: -10 },
  stars: [],
  flowers: [],
  fireflies: [],
  shot: null,
  frozen: false,
};

/* The garden's fixed scenery: rolled once, so the stars and flowers
   never jump between frames. */
function buildScenery() {
  S.stars = [];
  for (let i = 0; i < 90; i++) {
    S.stars.push({
      x: Math.random() * S.W,
      y: Math.random() * 420,
      r: 0.6 + Math.random() * 1.4,
      tw: 0.6 + Math.random() * 1.8,
      ph: Math.random() * Math.PI * 2,
    });
  }
  S.flowers = [];
  for (let i = 0; i < 14; i++) {
    S.flowers.push({
      x: 30 + (i / 13) * (S.W - 60) + (Math.random() - 0.5) * 30,
      h: 46 + Math.random() * 42,
      ph: Math.random() * Math.PI * 2,
      gold: Math.random() < 0.3,
    });
  }
  S.fireflies = [];
  for (let i = 0; i < 16; i++) {
    S.fireflies.push({
      x: 60 + Math.random() * (S.W - 120),
      y: 120 + Math.random() * (S.H - 260),
      sp: 0.4 + Math.random() * 0.8,
      ph: Math.random() * Math.PI * 2,
    });
  }
}

/* A fresh run: Pip in the middle, score zero, three wings, wave 1. */
function resetGame() {
  S.score = 0;
  S.combo = 1;
  S.bestCombo = 1;
  S.comboTimer = 0;
  S.lives = 3;
  S.wave = 1;
  S.waveActive = false;
  S.waveBreak = 0;
  S.pollenTimer = 0.4;
  S.pollen = [];
  S.wasps = [];
  S.particles = [];
  S.popups = [];
  S.shake = 0;
  S.moth = createMoth(S.W, S.H);
  S.state = 'play';
  for (let i = 0; i < 5; i++) spawnPollen(S, false);
  spawnWave(S);
}

function startWave() {
  spawnWave(S);
}

/* The wave is clear when every wasp is gone: pay +100 x wave, take a
   half-second breath, then release the next, bigger wave. */
function checkWaveClear(dt) {
  if (!S.waveActive) return;
  if (S.wasps.length > 0) return;
  S.waveActive = false;
  const bonus = 100 * S.wave;
  S.score += bonus;
  S.popups.push({
    x: S.W / 2, y: S.H / 2 - 60,
    text: 'WAVE ' + S.wave + ' CLEAR  +' + bonus,
    life: 1.1, maxLife: 1.1,
    size: 30, color: '#ffe27a',
  });
  AudioSys.waveClear();
  S.wave += 1;
  S.waveBreak = 0.9;
}

/* One tick of play: fly, drift, chase, sting, clear, and let the
   particles and popups fade. */
function update(dt) {
  updateMoth(S, dt);
  updatePollen(S, dt);
  updateCombo(S, dt);
  updateWasps(S, dt);

  const stinger = waspHitsMoth(S);
  if (stinger) {
    stingMoth(S, stinger);
    if (S.lives <= 0) {
      S.state = 'over';
      AudioSys.gameOver();
      return;
    }
  }

  if (S.waveBreak > 0) {
    S.waveBreak -= dt;
    if (S.waveBreak <= 0) startWave();
  } else {
    checkWaveClear(dt);
  }

  for (let i = S.particles.length - 1; i >= 0; i--) {
    const p = S.particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 60 * dt;
    p.life -= dt;
    if (p.life <= 0) S.particles.splice(i, 1);
  }
  for (let i = S.popups.length - 1; i >= 0; i--) {
    const p = S.popups[i];
    p.life -= dt;
    if (p.life <= 0) S.popups.splice(i, 1);
  }
  if (S.shake > 0) S.shake = Math.max(0, S.shake - dt * 40);
}

/* One frame: the garden, the pulse ring, the pollen, the wasps, Pip,
   the particles and popups, then the HUD — and the title or
   game-over card when the state calls for it. */
function draw() {
  ctx.save();
  if (S.shake > 0) {
    ctx.translate((Math.random() - 0.5) * S.shake, (Math.random() - 0.5) * S.shake);
  }
  drawBackground(ctx, S);
  drawPulseRing(ctx, S.moth, PULSE_RADIUS);
  for (const p of S.pollen) drawPollen(ctx, p, S.time);
  for (const w of S.wasps) drawWasp(ctx, w, S.time);
  drawMoth(ctx, S.moth, S.time);
  drawParticles(ctx, S.particles);
  drawPopups(ctx, S.popups);
  ctx.restore();

  if (S.state === 'play' || S.state === 'paused') drawHUD(ctx, S);
  if (S.state === 'title') drawTitle(ctx, S);
  else if (S.state === 'over') drawGameOver(ctx, S);
  else if (S.state === 'paused') drawPaused(ctx, S);
}

/* The loop: delta time, clamped so a stalled tab never jumps the
   garden forward. Frozen staged scenes draw but never update. */
let lastTs = 0;
function loop(ts) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.033, Math.max(0, (ts - lastTs) / 1000 || 0));
  lastTs = ts;
  if (!S.frozen) {
    S.time += dt;
    if (S.state === 'play') update(dt);
  }
  draw();
}

/* --- Input ---------------------------------------------------------- */

const KEYMAP = {
  ArrowLeft: 'left', KeyA: 'left',
  ArrowRight: 'right', KeyD: 'right',
  ArrowUp: 'up', KeyW: 'up',
  ArrowDown: 'down', KeyS: 'down',
};

window.addEventListener('keydown', (e) => {
  AudioSys.init();
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) {
    e.preventDefault();
  }
  const dir = KEYMAP[e.code];
  if (dir) {
    S.keys[dir] = true;
    return;
  }
  if (e.code === 'Space') {
    if (S.state === 'title') resetGame();
    else if (S.state === 'play') doPulse(S);
    else if (S.state === 'over') resetGame();
    return;
  }
  if (e.code === 'KeyP') {
    if (S.state === 'play') S.state = 'paused';
    else if (S.state === 'paused') S.state = 'play';
    return;
  }
  if (e.code === 'KeyR') {
    if (S.state === 'over' || S.state === 'paused') resetGame();
    return;
  }
  if (e.code === 'KeyM') {
    const muted = AudioSys.toggleMute();
    S.popups.push({
      x: S.W / 2, y: 140,
      text: muted ? 'SOUND OFF' : 'SOUND ON',
      life: 0.9, maxLife: 0.9, size: 18, color: '#9fe8ff',
    });
  }
});

window.addEventListener('keyup', (e) => {
  const dir = KEYMAP[e.code];
  if (dir) S.keys[dir] = false;
});

canvas.addEventListener('mousemove', (e) => {
  const rect = canvas.getBoundingClientRect();
  S.mouse.x = ((e.clientX - rect.left) / rect.width) * S.W;
  S.mouse.y = ((e.clientY - rect.top) / rect.height) * S.H;
  S.mouse.active = true;
  S.mouse.movedAt = S.time;
});

canvas.addEventListener('mousedown', (e) => {
  AudioSys.init();
  const rect = canvas.getBoundingClientRect();
  S.mouse.x = ((e.clientX - rect.left) / rect.width) * S.W;
  S.mouse.y = ((e.clientY - rect.top) / rect.height) * S.H;
  S.mouse.active = true;
  S.mouse.movedAt = S.time;
  if (S.state === 'title') resetGame();
  else if (S.state === 'play') doPulse(S);
  else if (S.state === 'over') resetGame();
});

/* --- Boot ----------------------------------------------------------- */

buildScenery();
S.moth = createMoth(S.W, S.H);
for (let i = 0; i < 5; i++) spawnPollen(S, false);
spawnWave(S);
S.waveActive = false; /* title screen: wasps wait off-stage, none shown */
S.wasps = [];
S.state = 'title';

/* A staged screenshot scene (?shot=title|play|play2|over) replaces the
   live game with a fixed, frozen frame. */
const shot = new URLSearchParams(window.location.search).get('shot');
if (shot) applyShot(S, shot);

requestAnimationFrame(loop);
