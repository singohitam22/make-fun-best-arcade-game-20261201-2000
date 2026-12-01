'use strict';
/* MOTHLIGHT HARVEST — render.js
   Everything the player sees is drawn from code: the night garden
   (sky gradient, moon, stars, moonflowers, drifting fireflies) and
   every sprite (moth, wasp, pollen, particles, score popups).
   No images, no fonts from outside, no network. */

/* Draw the night-garden backdrop. `S` carries the precomputed stars,
   flowers and fireflies so the layout never flickers between frames. */
function drawBackground(ctx, S) {
  const W = S.W, H = S.H, t = S.time;

  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#0a0e2a');
  sky.addColorStop(0.55, '#12233d');
  sky.addColorStop(1, '#0d2b1e');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  /* The moon, high on the right, with a soft halo. */
  const moonX = W - 150, moonY = 110;
  const halo = ctx.createRadialGradient(moonX, moonY, 10, moonX, moonY, 130);
  halo.addColorStop(0, 'rgba(255, 246, 200, 0.35)');
  halo.addColorStop(1, 'rgba(255, 246, 200, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(moonX - 130, moonY - 130, 260, 260);
  ctx.fillStyle = '#fff6c8';
  ctx.beginPath();
  ctx.arc(moonX, moonY, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(210, 195, 140, 0.5)';
  ctx.beginPath();
  ctx.arc(moonX - 14, moonY - 8, 8, 0, Math.PI * 2);
  ctx.arc(moonX + 12, moonY + 14, 6, 0, Math.PI * 2);
  ctx.fill();

  /* Twinkling stars. */
  for (const s of S.stars) {
    const a = 0.35 + 0.65 * Math.abs(Math.sin(t * s.tw + s.ph));
    ctx.fillStyle = 'rgba(255, 255, 230,' + a.toFixed(3) + ')';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }

  /* Moonflowers along the bottom: soft glowing petals on stems. */
  for (const f of S.flowers) {
    const sway = Math.sin(t * 0.7 + f.ph) * 4;
    ctx.strokeStyle = 'rgba(90, 160, 110, 0.8)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(f.x, H);
    ctx.quadraticCurveTo(f.x + sway, H - f.h * 0.6, f.x + sway * 2, H - f.h);
    ctx.stroke();
    const cx = f.x + sway * 2, cy = H - f.h;
    for (let p = 0; p < 5; p++) {
      const ang = (p / 5) * Math.PI * 2 + f.ph;
      ctx.fillStyle = f.gold ? 'rgba(255, 214, 120, 0.85)' : 'rgba(190, 220, 255, 0.75)';
      ctx.beginPath();
      ctx.ellipse(cx + Math.cos(ang) * 11, cy + Math.sin(ang) * 11, 9, 5, ang, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.arc(cx, cy, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  /* Fireflies drifting through the dark, purely decorative. */
  for (const f of S.fireflies) {
    const fx = f.x + Math.sin(t * f.sp + f.ph) * 26;
    const fy = f.y + Math.cos(t * f.sp * 0.8 + f.ph) * 18;
    const a = 0.25 + 0.55 * Math.abs(Math.sin(t * 1.4 + f.ph * 2));
    ctx.fillStyle = 'rgba(200, 255, 150,' + a.toFixed(3) + ')';
    ctx.beginPath();
    ctx.arc(fx, fy, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
}

/* Pip, the lantern moth. Wings flap; the body glows warm amber.
   While invulnerable after a hit, Pip blinks. */
function drawMoth(ctx, m, t) {
  ctx.save();
  ctx.translate(m.x, m.y);
  ctx.rotate(m.angle + Math.PI / 2);

  if (m.invuln > 0 && Math.floor(t * 14) % 2 === 0) ctx.globalAlpha = 0.35;

  /* Warm lantern glow around the body. */
  const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 46);
  glow.addColorStop(0, 'rgba(255, 200, 90, 0.5)');
  glow.addColorStop(1, 'rgba(255, 200, 90, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, 46, 0, Math.PI * 2);
  ctx.fill();

  /* Wings, flapping. */
  const flap = Math.sin(t * 22 + m.flap) * 0.45;
  ctx.fillStyle = '#f7e8c8';
  ctx.strokeStyle = '#c9a35a';
  ctx.lineWidth = 1.5;
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.rotate(side * (0.5 + flap));
    ctx.beginPath();
    ctx.ellipse(side * 15, -4, 17, 9, side * 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(side * 12, 8, 12, 7, side * 0.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  /* Wing spots. */
  ctx.fillStyle = '#e8a34c';
  ctx.beginPath();
  ctx.arc(-15, -6, 3, 0, Math.PI * 2);
  ctx.arc(15, -6, 3, 0, Math.PI * 2);
  ctx.fill();

  /* Fuzzy body and head. */
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath();
  ctx.ellipse(0, 2, 6, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a06a33';
  ctx.beginPath();
  ctx.arc(0, -12, 6, 0, Math.PI * 2);
  ctx.fill();

  /* Antennae with glowing tips. */
  ctx.strokeStyle = '#c9a35a';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-3, -16);
  ctx.quadraticCurveTo(-10, -26, -14, -30);
  ctx.moveTo(3, -16);
  ctx.quadraticCurveTo(10, -26, 14, -30);
  ctx.stroke();
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath();
  ctx.arc(-14, -30, 2.5, 0, Math.PI * 2);
  ctx.arc(14, -30, 2.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/* An amber wasp: striped body, fast-blurring wings, a stinger.
   The stripes and the hot orange glow make the threat readable at a
   glance, even at the edge of the screen. */
function drawWasp(ctx, w, t) {
  ctx.save();
  ctx.translate(w.x, w.y);
  ctx.rotate(w.angle + Math.PI / 2);

  const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 34);
  glow.addColorStop(0, 'rgba(255, 140, 40, 0.4)');
  glow.addColorStop(1, 'rgba(255, 140, 40, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, 34, 0, Math.PI * 2);
  ctx.fill();

  /* Wings, a fast blur. */
  const flap = Math.sin(t * 46 + w.phase) * 0.5;
  ctx.fillStyle = 'rgba(230, 240, 255, 0.55)';
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.rotate(side * (0.6 + flap));
    ctx.beginPath();
    ctx.ellipse(side * 10, -8, 12, 5, side * 0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  /* Striped amber body. */
  ctx.fillStyle = '#f5a623';
  ctx.beginPath();
  ctx.ellipse(0, 0, 8, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2b1c08';
  ctx.beginPath();
  ctx.ellipse(0, -4, 8, 3.4, 0, 0, Math.PI * 2);
  ctx.ellipse(0, 4, 8, 3.4, 0, 0, Math.PI * 2);
  ctx.fill();

  /* Head, eyes, stinger. */
  ctx.fillStyle = '#2b1c08';
  ctx.beginPath();
  ctx.arc(0, -15, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ff5a3c';
  ctx.beginPath();
  ctx.arc(-2.5, -16, 1.8, 0, Math.PI * 2);
  ctx.arc(2.5, -16, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2b1c08';
  ctx.beginPath();
  ctx.moveTo(-3, 14);
  ctx.lineTo(3, 14);
  ctx.lineTo(0, 22);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

/* A mote of ember pollen. Normal pollen glows soft gold; golden
   pollen is bigger, brighter, and ringed, so it reads as rare. */
function drawPollen(ctx, p, t) {
  const pulse = 1 + Math.sin(t * 5 + p.phase) * 0.15;
  const r = (p.golden ? 11 : 7) * pulse;
  const glow = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, r * 3.2);
  const core = p.golden ? '255, 215, 90' : '255, 170, 80';
  glow.addColorStop(0, 'rgba(' + core + ', 0.85)');
  glow.addColorStop(1, 'rgba(' + core + ', 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(p.x, p.y, r * 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = p.golden ? '#ffe27a' : '#ffb45e';
  ctx.beginPath();
  ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.beginPath();
  ctx.arc(p.x - r * 0.3, p.y - r * 0.3, r * 0.3, 0, Math.PI * 2);
  ctx.fill();
  if (p.golden) {
    ctx.strokeStyle = 'rgba(255, 226, 122, 0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(p.x, p.y, r + 6, 0, Math.PI * 2);
    ctx.stroke();
  }
}

/* The expanding ring of a light pulse, fading as it travels out. */
function drawPulseRing(ctx, m, maxR) {
  if (m.pulseAnim <= 0) return;
  const prog = 1 - m.pulseAnim;
  const r = 12 + prog * maxR;
  ctx.strokeStyle = 'rgba(255, 220, 120,' + (m.pulseAnim * 0.9).toFixed(3) + ')';
  ctx.lineWidth = 3 + m.pulseAnim * 4;
  ctx.beginPath();
  ctx.arc(m.x, m.y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 240, 180,' + (m.pulseAnim * 0.5).toFixed(3) + ')';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(m.x, m.y, r * 0.85, 0, Math.PI * 2);
  ctx.stroke();
}

/* Light motes, amber shards and fading puffs. */
function drawParticles(ctx, particles) {
  for (const pt of particles) {
    const a = Math.max(0, pt.life / pt.maxLife);
    ctx.fillStyle = pt.color.replace('A', a.toFixed(3));
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, Math.max(0.5, pt.r * a), 0, Math.PI * 2);
    ctx.fill();
  }
}

/* Floating score popups: "+10 x3" rises, grows slightly, fades. */
function drawPopups(ctx, popups) {
  for (const p of popups) {
    const a = Math.max(0, p.life / p.maxLife);
    const scale = 1 + (1 - a) * 0.1;
    ctx.save();
    ctx.translate(p.x, p.y - (1 - a) * 34);
    ctx.scale(scale, scale);
    ctx.globalAlpha = a;
    ctx.font = 'bold ' + p.size + 'px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = p.color;
    ctx.strokeStyle = 'rgba(10, 10, 30, 0.8)';
    ctx.lineWidth = 3;
    ctx.strokeText(p.text, 0, 0);
    ctx.fillText(p.text, 0, 0);
    ctx.restore();
  }
}
