// Emberfall — render.js
// Every pixel of the game is drawn here on the canvas: the cavern sky, the
// lantern keeper, the falling embers and shards, the HUD and the screens.
// All art is vector shapes drawn in code — nothing is loaded from a file.

import { KIND } from './entities.js';

const W = 960;
const H = 600;
const GROUND_Y = 556;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawStarfield(ctx, stars) {
  for (const s of stars) {
    const tw = 0.45 + 0.55 * Math.abs(Math.sin(s.tw));
    ctx.globalAlpha = tw * s.a;
    ctx.fillStyle = '#cdd8ff';
    ctx.fillRect(s.x, s.y, s.r, s.r);
  }
  ctx.globalAlpha = 1;
}

function drawBackground(ctx, t, stars) {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#0b0716');
  sky.addColorStop(0.55, '#171029');
  sky.addColorStop(1, '#241633');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  drawStarfield(ctx, stars);

  // Distant cavern silhouettes.
  ctx.fillStyle = '#120b22';
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= W; x += 60) {
    ctx.lineTo(x, GROUND_Y - 40 - 26 * Math.abs(Math.sin(x * 0.011 + 1.7)));
  }
  ctx.lineTo(W, GROUND_Y);
  ctx.closePath();
  ctx.fill();

  // The glowing ground the embers fall toward.
  const glow = ctx.createLinearGradient(0, GROUND_Y - 26, 0, H);
  glow.addColorStop(0, 'rgba(255, 140, 40, 0.20)');
  glow.addColorStop(1, 'rgba(255, 140, 40, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, GROUND_Y - 26, W, 26);
  ctx.fillStyle = '#2c1f45';
  ctx.fillRect(0, GROUND_Y, W, H - GROUND_Y);
  ctx.fillStyle = '#ff9a2e';
  ctx.fillRect(0, GROUND_Y, W, 2);
}

function drawKeeper(ctx, keeper, t) {
  const bob = Math.sin(t * 3) * 2;
  const x = keeper.x;
  const y = keeper.y + bob;
  ctx.save();
  ctx.translate(x, y);

  // Warm halo.
  const halo = ctx.createRadialGradient(0, -6, 4, 0, -6, 64);
  halo.addColorStop(0, 'rgba(255, 190, 80, 0.5)');
  halo.addColorStop(1, 'rgba(255, 190, 80, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, -6, 64, 0, Math.PI * 2);
  ctx.fill();

  // Little spirit body: a hooded wisp.
  ctx.fillStyle = '#ffe9b0';
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.quadraticCurveTo(20, -28, 18, -4);
  ctx.quadraticCurveTo(16, 12, 0, 12);
  ctx.quadraticCurveTo(-16, 12, -18, -4);
  ctx.quadraticCurveTo(-20, -28, 0, -34);
  ctx.fill();

  // Eyes.
  ctx.fillStyle = '#241633';
  ctx.beginPath();
  ctx.arc(-6, -14, 2.6, 0, Math.PI * 2);
  ctx.arc(6, -14, 2.6, 0, Math.PI * 2);
  ctx.fill();

  // The lantern it carries: a brass cage with a bright flame.
  ctx.fillStyle = '#8a6a2f';
  roundRect(ctx, -30, -2, 60, 8, 3);
  ctx.fill();
  ctx.fillStyle = '#c9a227';
  ctx.fillRect(-26, -22, 4, 20);
  ctx.fillRect(22, -22, 4, 20);
  ctx.fillRect(-28, -24, 56, 4);
  const flame = ctx.createRadialGradient(0, -12, 1, 0, -12, 12);
  flame.addColorStop(0, '#fff6c9');
  flame.addColorStop(0.55, '#ffb52e');
  flame.addColorStop(1, 'rgba(255, 90, 20, 0)');
  ctx.fillStyle = flame;
  ctx.beginPath();
  ctx.arc(0, -12, 11 + Math.sin(t * 9) * 1.5, 0, Math.PI * 2);
  ctx.fill();

  // Aegis shield ring while the shield power-up lasts.
  if (keeper.shield > 0) {
    ctx.strokeStyle = 'rgba(120, 220, 255, 0.85)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -10, 44 + Math.sin(t * 5) * 2, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawEmber(ctx, f, t) {
  const pulse = 1 + Math.sin(t * 6 + f.swayPhase) * 0.12;
  const r = f.r * pulse;
  const gold = f.kind === KIND.GOLDEN;
  const glow = ctx.createRadialGradient(f.x, f.y, 1, f.x, f.y, r * 2.6);
  glow.addColorStop(0, gold ? 'rgba(255, 230, 120, 0.85)' : 'rgba(255, 160, 60, 0.8)');
  glow.addColorStop(1, 'rgba(255, 120, 20, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(f.x, f.y, r * 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = gold ? '#ffe97a' : '#ffb52e';
  ctx.beginPath();
  ctx.arc(f.x, f.y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff6c9';
  ctx.beginPath();
  ctx.arc(f.x - r * 0.25, f.y - r * 0.25, r * 0.45, 0, Math.PI * 2);
  ctx.fill();
  if (gold) {
    ctx.strokeStyle = '#fff6c9';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + f.angle;
      ctx.moveTo(f.x + Math.cos(a) * (r + 4), f.y + Math.sin(a) * (r + 4));
      ctx.lineTo(f.x + Math.cos(a) * (r + 11), f.y + Math.sin(a) * (r + 11));
    }
    ctx.stroke();
  }
}

function drawShard(ctx, f) {
  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.rotate(f.angle);
  const glow = ctx.createRadialGradient(0, 0, 1, 0, 0, 34);
  glow.addColorStop(0, 'rgba(170, 80, 255, 0.5)');
  glow.addColorStop(1, 'rgba(170, 80, 255, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7a3fd4';
  ctx.beginPath();
  ctx.moveTo(0, -18);
  ctx.lineTo(11, -4);
  ctx.lineTo(8, 12);
  ctx.lineTo(0, 18);
  ctx.lineTo(-8, 12);
  ctx.lineTo(-11, -4);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#c9a2ff';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, -18);
  ctx.lineTo(0, 18);
  ctx.moveTo(-11, -4);
  ctx.lineTo(11, -4);
  ctx.stroke();
  ctx.restore();
}

function drawPowerup(ctx, f, t) {
  const colors = { [KIND.SHIELD]: '#7ad4ff', [KIND.SLOW]: '#8dff9e', [KIND.MAGNET]: '#ff8fd4' };
  const labels = { [KIND.SHIELD]: 'A', [KIND.SLOW]: 'S', [KIND.MAGNET]: 'M' };
  const color = colors[f.kind] || '#ffffff';
  const bob = Math.sin(t * 4 + f.swayPhase) * 2;
  ctx.save();
  ctx.translate(f.x, f.y + bob);
  const glow = ctx.createRadialGradient(0, 0, 1, 0, 0, 30);
  glow.addColorStop(0, color);
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = 0.45;
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#0b0716';
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, 0, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.font = 'bold 15px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(labels[f.kind] || '?', 0, 1);
  ctx.restore();
}

function drawParticles(ctx, parts) {
  for (const p of parts) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawLanternIcon(ctx, x, y, lit) {
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = lit ? 1 : 0.25;
  const g = ctx.createRadialGradient(0, 0, 1, 0, 0, 12);
  g.addColorStop(0, '#ffb52e');
  g.addColorStop(1, 'rgba(255, 120, 20, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffe9b0';
  ctx.beginPath();
  ctx.arc(0, 0, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawHUD(ctx, s) {
  // Score at the top, centred, big and bright.
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.font = 'bold 30px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#ffe9b0';
  ctx.fillText(String(s.score).padStart(6, '0'), W / 2, 12);
  ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#9d8fc0';
  ctx.fillText('S C O R E', W / 2, 44);

  // Lives counted in the top-left corner as little lanterns.
  ctx.textAlign = 'left';
  ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#9d8fc0';
  ctx.fillText('L I V E S', 16, 14);
  for (let i = 0; i < s.maxLives; i++) {
    drawLanternIcon(ctx, 30 + i * 30, 44, i < s.lives);
  }

  // Wave number in the top-right corner.
  ctx.textAlign = 'right';
  ctx.font = 'bold 30px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#ffe9b0';
  ctx.fillText(String(s.wave), W - 16, 12);
  ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#9d8fc0';
  ctx.textAlign = 'right';
  ctx.fillText('W A V E', W - 16, 44);
  ctx.textAlign = 'center';

  // Combo + active power-up timers, under the score.
  if (s.combo >= 3) {
    ctx.font = 'bold 16px "Trebuchet MS", sans-serif';
    ctx.fillStyle = s.combo >= 10 ? '#ff8fd4' : '#ffd76a';
    ctx.fillText(`COMBO x${s.multiplier}  (${s.combo})`, W / 2, 62);
  }
  const timers = [];
  if (s.slowT > 0) timers.push(`SLOW ${Math.ceil(s.slowT)}s`);
  if (s.magnetT > 0) timers.push(`MAGNET ${Math.ceil(s.magnetT)}s`);
  if (s.shield > 0) timers.push('AEGIS');
  if (timers.length > 0) {
    ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
    ctx.fillStyle = '#7ad4ff';
    ctx.fillText(timers.join('   '), W / 2, 84);
  }

  // Wave banner, fading in the middle of the screen.
  if (s.bannerT > 0) {
    ctx.globalAlpha = Math.min(1, s.bannerT);
    ctx.font = 'bold 44px "Trebuchet MS", sans-serif';
    ctx.fillStyle = '#ffe9b0';
    ctx.fillText(`WAVE ${s.wave}`, W / 2, 200);
    ctx.font = 'bold 16px "Trebuchet MS", sans-serif';
    ctx.fillStyle = '#c9a2ff';
    ctx.fillText('faster embers — sharper shards', W / 2, 252);
    ctx.globalAlpha = 1;
  }
}

function drawPanel(ctx, lines) {
  ctx.fillStyle = 'rgba(7, 5, 16, 0.82)';
  roundRect(ctx, 180, 108, 600, 384, 16);
  ctx.fill();
  ctx.strokeStyle = '#3a2b5c';
  ctx.lineWidth = 2;
  ctx.stroke();
  for (const line of lines) {
    ctx.textAlign = line.align || 'center';
    ctx.font = line.font;
    ctx.fillStyle = line.color;
    ctx.fillText(line.text, line.x ?? W / 2, line.y);
  }
}

export function drawTitle(ctx, t, best) {
  ctx.save();
  ctx.globalAlpha = 0.85 + 0.15 * Math.sin(t * 2);
  ctx.font = 'bold 64px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffb52e';
  ctx.fillText('EMBERFALL', W / 2, 128);
  ctx.restore();

  ctx.textAlign = 'center';
  ctx.font = 'bold 20px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#c9a2ff';
  ctx.fillText('Keeper of the Last Light', W / 2, 196);

  ctx.font = '15px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#e8ddff';
  ctx.fillText('Catch the falling embers to feed your lantern.', W / 2, 252);
  ctx.fillText('Dodge the void shards — three hits and the lantern goes out.', W / 2, 276);
  ctx.fillText('A dropped ember breaks your combo. Golden embers are worth 50 but fall fast.', W / 2, 300);
  ctx.fillStyle = '#7ad4ff';
  ctx.fillText('A = aegis shield   •   S = slow spore   •   M = magnet bloom', W / 2, 332);

  ctx.font = 'bold 18px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#ffe9b0';
  const blink = 0.6 + 0.4 * Math.sin(t * 4);
  ctx.globalAlpha = blink;
  ctx.fillText('— PRESS ENTER OR CLICK TO PLAY —', W / 2, 396);
  ctx.globalAlpha = 1;

  ctx.font = '14px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#9d8fc0';
  ctx.fillText('Move:  ← →  or  A D  or mouse  •  P pause  •  M mute', W / 2, 440);
  if (best > 0) {
    ctx.fillStyle = '#ffd76a';
    ctx.fillText(`Best score: ${best}`, W / 2, 468);
  }
}

export function drawGameOver(ctx, s) {
  ctx.fillStyle = 'rgba(7, 5, 16, 0.66)';
  ctx.fillRect(0, 0, W, H);
  drawPanel(ctx, [
    { text: 'GAME OVER', font: 'bold 56px "Trebuchet MS", sans-serif', color: '#ff7a6e', y: 150 },
    { text: 'the lantern has gone out', font: 'italic 17px "Trebuchet MS", sans-serif', color: '#9d8fc0', y: 214 },
    { text: 'FINAL SCORE', font: 'bold 13px "Trebuchet MS", sans-serif', color: '#9d8fc0', y: 262 },
    { text: String(s.score), font: 'bold 64px "Trebuchet MS", sans-serif', color: '#ffe9b0', y: 282 },
    { text: `Wave ${s.wave}  •  ${s.caught} embers caught  •  best combo x${s.bestCombo}`, font: '15px "Trebuchet MS", sans-serif', color: '#e8ddff', y: 360 },
    { text: s.score >= s.best && s.score > 0 ? '★ NEW BEST SCORE ★' : `Best score: ${s.best}`, font: 'bold 16px "Trebuchet MS", sans-serif', color: '#ffd76a', y: 392 },
    { text: 'PRESS ENTER TO PLAY AGAIN', font: 'bold 17px "Trebuchet MS", sans-serif', color: '#ffe9b0', y: 440 },
  ]);
}

export function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(7, 5, 16, 0.6)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.font = 'bold 48px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#ffe9b0';
  ctx.fillText('PAUSED', W / 2, 260);
  ctx.font = '16px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#9d8fc0';
  ctx.fillText('press P to keep playing', W / 2, 318);
}

export function drawFrame(ctx, s, stars) {
  drawBackground(ctx, s.t, stars);
  for (const f of s.fallers) {
    if (f.kind === KIND.SHARD) drawShard(ctx, f);
    else if (f.kind === KIND.EMBER || f.kind === KIND.GOLDEN) drawEmber(ctx, f, s.t);
    else drawPowerup(ctx, f, s.t);
  }
  drawParticles(ctx, s.particles);
  if (s.state !== 'over') drawKeeper(ctx, s.keeper, s.t);
  drawHUD(ctx, s);
  if (s.state === 'title') drawTitle(ctx, s.t, s.best);
  if (s.state === 'over') drawGameOver(ctx, s);
  if (s.state === 'paused') drawPaused(ctx);
}
