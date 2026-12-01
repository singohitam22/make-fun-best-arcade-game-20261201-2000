'use strict';
/* MOTHLIGHT HARVEST — shots.js
   Staged screenshot scenes, picked with a query parameter:
     ?shot=title  — the title screen
     ?shot=play   — mid-game: score 1250, wave 3, 3 wings, combo x3
     ?shot=play2  — mid-game: score 2480, wave 5, 2 wings, combo x5,
                    a light pulse mid-blast
     ?shot=over   — game over: final score 2480, wave 5, restart prompt
   Without a parameter the game plays normally. Every staged scene is
   fully deterministic (fixed positions, no randomness) and frozen, so
   a screenshot taken of it always shows the same frame. */

function stagePollen(S, spots) {
  S.pollen = spots.map((s, i) => ({
    x: s[0], y: s[1],
    vy: 12,
    phase: i * 1.3,
    golden: !!s[2],
    radius: s[2] ? 12 : 8,
  }));
}

function stageWasps(S, spots) {
  S.wasps = spots.map((s, i) => ({
    x: s[0], y: s[1],
    vx: 0, vy: 0,
    speed: 70,
    phase: i * 1.7,
    angle: Math.PI / 4,
    radius: 14,
    nearMissed: false,
  }));
}

/* Apply one staged scene to the state. Called once at boot, before
   the first frame, when the URL carries ?shot=<name>. */
function applyShot(S, name) {
  S.shot = name;
  S.frozen = true;
  S.time = 1.2;
  S.moth.x = S.W / 2;
  S.moth.y = S.H / 2 + 40;
  S.moth.angle = -Math.PI / 2;
  S.particles = [];
  S.popups = [];

  if (name === 'title') {
    S.state = 'title';
    S.score = 0;
    S.wave = 1;
    S.lives = 3;
    S.combo = 1;
    S.comboTimer = 0;
    S.pollen = [];
    S.wasps = [];
    return;
  }

  if (name === 'play') {
    S.state = 'play';
    S.score = 1250;
    S.wave = 3;
    S.lives = 3;
    S.combo = 3;
    S.comboTimer = 2.5;
    S.moth.pulseCd = 0;
    S.moth.pulseAnim = 0;
    stagePollen(S, [
      [420, 300], [760, 250], [880, 430], [330, 480], [1020, 300, true], [620, 560],
    ]);
    stageWasps(S, [
      [300, 240], [980, 380], [860, 600], [520, 180], [1120, 520],
    ]);
    S.popups.push({
      x: 760, y: 220, text: '+30 x3', life: 0.7, maxLife: 0.7,
      size: 20, color: '#fff3cf',
    });
    return;
  }

  if (name === 'play2') {
    S.state = 'play';
    S.score = 2480;
    S.wave = 5;
    S.lives = 2;
    S.combo = 5;
    S.comboTimer = 3.4;
    S.moth.pulseCd = 0.9;
    S.moth.pulseAnim = 0.55;
    stagePollen(S, [
      [380, 320], [820, 260, true], [950, 480], [300, 560], [1080, 220],
    ]);
    stageWasps(S, [
      [560, 330], [760, 470], [980, 300], [420, 520], [1140, 430], [680, 180],
    ]);
    S.popups.push({
      x: 820, y: 230, text: 'GOLD +250 x5', life: 0.7, maxLife: 0.7,
      size: 26, color: '#ffe27a',
    });
    return;
  }

  if (name === 'over') {
    S.state = 'over';
    S.score = 2480;
    S.wave = 5;
    S.lives = 0;
    S.combo = 1;
    S.comboTimer = 0;
    S.bestCombo = 5;
    stagePollen(S, [[420, 300], [880, 430], [1020, 300, true]]);
    stageWasps(S, [[300, 240], [980, 380]]);
    return;
  }

  /* Unknown ?shot value: ignore it and play normally. */
  S.shot = null;
  S.frozen = false;
}

/* While a scene is frozen the loop still draws every frame (so the
   canvas paints), but update() is skipped: no wasp ever moves, no
   timer ever ticks, and the frame a screenshot catches is the frame
   staged above, every time. */
