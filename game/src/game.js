// Emberfall — game.js
// The state machine: title → playing → paused → game over. Scoring, waves,
// lives, combos, power-ups and collisions all live here.

import { KIND, makeFaller, pickSpawn, updateFaller, makeSpark, updateParticles } from './entities.js';
import { drawFrame } from './render.js';
import { Input } from './input.js';
import { SoundBank } from './audio.js';

export const W = 960;
export const H = 600;
const GROUND_Y = 556;
const KEEPER_Y = 520;
const MAX_LIVES = 3;
const EMBERS_PER_WAVE = 12;

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.input = new Input(canvas);
    this.sounds = new SoundBank();
    this.stars = this.makeStars();
    this.best = this.loadBest();
    this.reset();
    this.last = performance.now();
    this.raf = 0;
    this.shake = 0;
  }

  makeStars() {
    const stars = [];
    for (let i = 0; i < 90; i++) {
      stars.push({
        x: Math.random() * W,
        y: Math.random() * 420,
        r: Math.random() < 0.8 ? 1 : 2,
        a: 0.25 + Math.random() * 0.6,
        tw: Math.random() * Math.PI * 2,
      });
    }
    return stars;
  }

  loadBest() {
    try {
      return Number(window.localStorage.getItem('emberfall-best') || 0) || 0;
    } catch {
      return 0;
    }
  }

  saveBest() {
    try {
      window.localStorage.setItem('emberfall-best', String(this.best));
    } catch {
      // Storage may be unavailable; the score on screen is what matters.
    }
  }

  reset() {
    this.state = 'title'; // title | playing | paused | over
    this.score = 0;
    this.lives = MAX_LIVES;
    this.maxLives = MAX_LIVES;
    this.wave = 1;
    this.caught = 0;
    this.combo = 0;
    this.bestCombo = 0;
    this.multiplier = 1;
    this.bannerT = 0;
    this.slowT = 0;
    this.magnetT = 0;
    this.shield = 0; // remaining blocked hits (0 or 1)
    this.fallers = [];
    this.particles = [];
    this.spawnT = 0;
    this.t = 0;
    this.keeper = { x: W / 2, y: KEEPER_Y, w: 96, speed: 460, shield: 0 };
    this.shake = 0;
  }

  start() {
    this.reset();
    this.state = 'playing';
    this.bannerT = 2.2;
    this.sounds.ensure();
    this.sounds.start();
    this.sounds.wave();
  }

  togglePause() {
    if (this.state === 'playing') this.state = 'paused';
    else if (this.state === 'paused') this.state = 'playing';
  }

  loseLife(reason) {
    if (this.state !== 'playing') return;
    if (reason === 'shard' && this.shield > 0) {
      this.shield = 0;
      this.keeper.shield = 0;
      this.sounds.shieldBreak();
      this.particles.push(...makeSpark(this.keeper.x, this.keeper.y - 10, '#7ad4ff', 22, 240));
      return;
    }
    this.lives -= 1;
    this.combo = 0;
    this.multiplier = 1;
    this.shake = 12;
    this.sounds.shard();
    if (this.lives <= 0) this.gameOver();
  }

  // A dropped ember: no life lost, but the combo breaks.
  registerMiss() {
    if (this.state !== 'playing') return;
    this.combo = 0;
    this.multiplier = 1;
    this.sounds.miss();
  }

  gameOver() {
    this.state = 'over';
    if (this.score > this.best) {
      this.best = this.score;
      this.saveBest();
    }
    this.sounds.gameOver();
    this.particles.push(...makeSpark(this.keeper.x, this.keeper.y - 10, '#ffb52e', 40, 320));
  }

  addScore(base, x, y, color) {
    this.score += base * this.multiplier;
    this.particles.push(...makeSpark(x, y, color, 10, 180));
  }

  collect(f) {
    this.caught += 1;
    this.combo += 1;
    if (this.combo > this.bestCombo) this.bestCombo = this.combo;
    this.multiplier = Math.min(4, 1 + Math.floor(this.combo / 5));
    if (f.kind === KIND.GOLDEN) {
      this.addScore(50, f.x, f.y, '#ffe97a');
      this.sounds.golden();
    } else {
      this.addScore(10, f.x, f.y, '#ffb52e');
      this.sounds.catch(this.combo);
    }
    const wave = 1 + Math.floor(this.caught / EMBERS_PER_WAVE);
    if (wave > this.wave) {
      this.wave = wave;
      this.bannerT = 2.2;
      this.sounds.wave();
    }
  }

  collectPower(f) {
    this.sounds.power();
    this.particles.push(...makeSpark(f.x, f.y, '#7ad4ff', 18, 220));
    if (f.kind === KIND.SHIELD) {
      this.shield = 1;
      this.keeper.shield = 1;
    } else if (f.kind === KIND.SLOW) {
      this.slowT = 6;
    } else if (f.kind === KIND.MAGNET) {
      this.magnetT = 6;
    }
  }

  update(dt) {
    this.t += dt;
    for (const s of this.stars) s.tw += dt * 1.4;
    this.particles = updateParticles(this.particles, dt);
    if (this.bannerT > 0) this.bannerT -= dt;
    if (this.slowT > 0) this.slowT -= dt;
    if (this.magnetT > 0) this.magnetT -= dt;
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 40);

    if (this.state !== 'playing') return;

    // Move the keeper: keyboard first, mouse steers when it moved.
    const axis = this.input.axis();
    if (axis !== 0) {
      this.keeper.x += axis * this.keeper.speed * dt;
      this.input.mouseX = null;
    } else if (this.input.mouseX !== null) {
      const dx = this.input.mouseX - this.keeper.x;
      this.keeper.x += Math.max(-this.keeper.speed * dt, Math.min(this.keeper.speed * dt, dx));
    }
    this.keeper.x = Math.max(48, Math.min(W - 48, this.keeper.x));

    // Spawn: faster and denser every wave.
    const slowFactor = this.slowT > 0 ? 0.55 : 1;
    this.spawnT -= dt;
    if (this.spawnT <= 0) {
      const interval = Math.max(0.32, 1.15 - this.wave * 0.07);
      this.spawnT = interval * (0.75 + Math.random() * 0.5);
      this.fallers.push(makeFaller(pickSpawn(this.wave, this.caught), W, this.wave, slowFactor));
    }

    const kx = this.keeper.x;
    const catchTop = KEEPER_Y - 26;
    const catchHalf = this.keeper.w / 2;
    for (const f of this.fallers) {
      updateFaller(f, dt, this.t, kx, this.magnetT > 0);
      // Caught by the keeper's lantern tray?
      if (!f.dead && f.y > catchTop - 8 && f.y < KEEPER_Y + 14 && Math.abs(f.x - kx) < catchHalf + f.r * 0.5) {
        f.dead = true;
        if (f.kind === KIND.SHARD) this.loseLife('shard');
        else if (f.kind === KIND.EMBER || f.kind === KIND.GOLDEN) this.collect(f);
        else this.collectPower(f);
        continue;
      }
      // Hit the ground: a dropped ember breaks the combo and dims the score;
      // only a void shard can take a life.
      if (!f.dead && f.y >= GROUND_Y - 4) {
        f.dead = true;
        if (f.kind === KIND.EMBER || f.kind === KIND.GOLDEN) {
          this.particles.push(...makeSpark(f.x, GROUND_Y, '#8a6a2f', 8, 120));
          this.registerMiss();
        }
      }
    }
    this.fallers = this.fallers.filter((f) => !f.dead && f.y < H + 30);
  }

  frame(now) {
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    const edges = this.input.consume();
    if (edges.mute) this.sounds.toggleMute();
    if (edges.start) {
      this.sounds.ensure();
      if (this.state === 'title' || this.state === 'over') this.start();
    }
    if (edges.restart && (this.state === 'playing' || this.state === 'over' || this.state === 'paused')) {
      this.start();
    }
    if (edges.pause) this.togglePause();
    this.update(dt);

    const ctx = this.ctx;
    ctx.save();
    if (this.shake > 0) {
      ctx.translate((Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake);
    }
    drawFrame(ctx, this, this.stars);
    ctx.restore();
    this.raf = requestAnimationFrame((t) => this.frame(t));
  }

  run() {
    this.raf = requestAnimationFrame((t) => this.frame(t));
  }

  // A read-only snapshot for the test driver: state, score, lives, wave.
  snapshot() {
    return {
      state: this.state,
      score: this.score,
      lives: this.lives,
      wave: this.wave,
      caught: this.caught,
      combo: this.combo,
      fallers: this.fallers.length,
      best: this.best,
    };
  }
}
