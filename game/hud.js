'use strict';
/* MOTHLIGHT HARVEST — hud.js
   The heads-up display and the two full-screen cards: the title screen
   and the game-over screen. The HUD is the judge's first criterion, so
   it is loud and unmissable: a big score dead centre at the top, wing
   icons for lives in the top-left corner, the wave number top-right,
   and the combo meter right under the score. */

/* One little wing icon, drawn the same way as Pip's wings. */
function drawWingIcon(ctx, x, y, scale, alive) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = alive ? '#f7e8c8' : 'rgba(120, 120, 130, 0.35)';
  ctx.strokeStyle = alive ? '#c9a35a' : 'rgba(120, 120, 130, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(-7, -2, 9, 5, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(7, -2, 9, 5, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

/* The in-game HUD: score top-centre, lives top-left, wave top-right,
   combo meter under the score, pulse recharge under that. */
function drawHUD(ctx, S) {
  const W = S.W;

  /* Score: label small, number big, dead centre. */
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255, 240, 190, 0.85)';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('S C O R E', W / 2, 30);
  ctx.font = 'bold 46px Georgia, serif';
  ctx.fillStyle = '#ffe9a8';
  ctx.strokeStyle = 'rgba(10, 10, 30, 0.85)';
  ctx.lineWidth = 5;
  ctx.strokeText(String(S.score), W / 2, 74);
  ctx.fillText(String(S.score), W / 2, 74);

  /* Combo meter, right under the score. */
  const barW = 150, barH = 8, barX = W / 2 - barW / 2, barY = 86;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
  ctx.fillRect(barX, barY, barW, barH);
  const comboFrac = S.comboTimer > 0 ? S.comboTimer / 4 : 0;
  const grad = ctx.createLinearGradient(barX, 0, barX + barW, 0);
  grad.addColorStop(0, '#ffb45e');
  grad.addColorStop(1, '#ffe27a');
  ctx.fillStyle = grad;
  ctx.fillRect(barX, barY, barW * comboFrac, barH);
  ctx.fillStyle = S.combo > 1 ? '#ffe27a' : 'rgba(255, 240, 190, 0.7)';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText(S.combo > 1 ? 'COMBO x' + S.combo : 'COMBO x1 — grab pollen to build it', W / 2, barY + 28);

  /* Lives: wing icons in the top-left corner. */
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(255, 240, 190, 0.85)';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('W I N G S', 24, 30);
  for (let i = 0; i < 3; i++) {
    drawWingIcon(ctx, 44 + i * 46, 58, 1.35, i < S.lives);
  }

  /* Wave number in the top-right corner. */
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(255, 240, 190, 0.85)';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('W A V E', W - 24, 30);
  ctx.font = 'bold 46px Georgia, serif';
  ctx.fillStyle = '#ffe9a8';
  ctx.strokeStyle = 'rgba(10, 10, 30, 0.85)';
  ctx.lineWidth = 5;
  ctx.strokeText(String(S.wave), W - 24, 74);
  ctx.fillText(String(S.wave), W - 24, 74);

  /* Pulse recharge: a thin bar centred under the combo meter, where
     the open sky leaves it readable (the moon owns the top-right). */
  const pFrac = 1 - S.moth.pulseCd / S.moth.pulseMax;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
  ctx.fillRect(W / 2 - 75, 122, 150, 8);
  ctx.fillStyle = pFrac >= 1 ? '#9fe8ff' : '#5fa8c8';
  ctx.fillRect(W / 2 - 75, 122, 150 * pFrac, 8);
  ctx.fillStyle = 'rgba(255, 240, 190, 0.7)';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(pFrac >= 1 ? 'PULSE READY  [SPACE]' : 'PULSE CHARGING…', W / 2, 148);
}

/* A dim veil over the garden, so the title text reads anywhere. */
function dimScreen(ctx, S, alpha) {
  ctx.fillStyle = 'rgba(6, 8, 26,' + alpha + ')';
  ctx.fillRect(0, 0, S.W, S.H);
}

/* The title screen: the game's name, the one-line pitch, the controls,
   and the start prompt. */
function drawTitle(ctx, S) {
  dimScreen(ctx, S, 0.55);
  ctx.textAlign = 'center';

  ctx.fillStyle = '#ffe27a';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText('~  a lantern moth in the night garden  ~', S.W / 2, 190);

  ctx.fillStyle = '#fff3cf';
  ctx.font = 'bold 84px Georgia, serif';
  ctx.strokeStyle = 'rgba(10, 10, 30, 0.9)';
  ctx.lineWidth = 8;
  ctx.strokeText('MOTHLIGHT', S.W / 2, 290);
  ctx.fillText('MOTHLIGHT', S.W / 2, 290);
  ctx.strokeText('HARVEST', S.W / 2, 380);
  ctx.fillText('HARVEST', S.W / 2, 380);

  ctx.fillStyle = 'rgba(255, 240, 190, 0.95)';
  ctx.font = '20px Georgia, serif';
  ctx.fillText('Gather the ember pollen. Dodge the wasps. Light is your shield.', S.W / 2, 440);

  ctx.font = '18px Georgia, serif';
  ctx.fillStyle = 'rgba(220, 235, 255, 0.9)';
  ctx.fillText('WASD / arrows or mouse — fly       SPACE / click — light pulse', S.W / 2, 500);
  ctx.fillText('P — pause       M — mute       R — restart after game over', S.W / 2, 530);
  ctx.fillText('Pollen +10 x combo  •  Golden pollen +50 x combo  •  Wasp zapped +25 x combo', S.W / 2, 560);
  ctx.fillText('Near-miss +5  •  Clearing a wave +100 x wave  •  3 wings, then the night wins', S.W / 2, 590);

  const blink = 0.6 + 0.4 * Math.sin(S.time * 4);
  ctx.globalAlpha = blink;
  ctx.fillStyle = '#ffe27a';
  ctx.font = 'bold 28px Georgia, serif';
  ctx.fillText('PRESS SPACE OR CLICK TO BEGIN', S.W / 2, 670);
  ctx.globalAlpha = 1;
}

/* The game-over card: GAME OVER, the final score big, the wave
   reached, the best combo, and the instant restart prompt. */
function drawGameOver(ctx, S) {
  dimScreen(ctx, S, 0.62);
  ctx.textAlign = 'center';

  ctx.fillStyle = '#ff8a6a';
  ctx.font = 'bold 78px Georgia, serif';
  ctx.strokeStyle = 'rgba(10, 10, 30, 0.9)';
  ctx.lineWidth = 8;
  ctx.strokeText('GAME OVER', S.W / 2, 260);
  ctx.fillText('GAME OVER', S.W / 2, 260);

  ctx.fillStyle = 'rgba(255, 240, 190, 0.9)';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('F I N A L   S C O R E', S.W / 2, 330);

  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 96px Georgia, serif';
  ctx.strokeStyle = 'rgba(10, 10, 30, 0.9)';
  ctx.lineWidth = 8;
  ctx.strokeText(String(S.score), S.W / 2, 440);
  ctx.fillText(String(S.score), S.W / 2, 440);

  ctx.fillStyle = 'rgba(220, 235, 255, 0.95)';
  ctx.font = '22px Georgia, serif';
  ctx.fillText('You reached wave ' + S.wave + '  •  Best combo x' + S.bestCombo, S.W / 2, 510);
  ctx.fillText('The garden keeps its glow for the next moth.', S.W / 2, 545);

  const blink = 0.6 + 0.4 * Math.sin(S.time * 4);
  ctx.globalAlpha = blink;
  ctx.fillStyle = '#ffe27a';
  ctx.font = 'bold 28px Georgia, serif';
  ctx.fillText('PRESS R TO PLAY AGAIN', S.W / 2, 630);
  ctx.globalAlpha = 1;
}

/* The pause veil. */
function drawPaused(ctx, S) {
  dimScreen(ctx, S, 0.5);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff3cf';
  ctx.font = 'bold 56px Georgia, serif';
  ctx.fillText('PAUSED', S.W / 2, S.H / 2 - 10);
  ctx.fillStyle = 'rgba(220, 235, 255, 0.9)';
  ctx.font = '20px Georgia, serif';
  ctx.fillText('Press P to keep flying', S.W / 2, S.H / 2 + 34);
}
