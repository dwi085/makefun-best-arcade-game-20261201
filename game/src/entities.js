// Emberfall — entities.js
// Everything that falls from the sky: embers to catch, shards to dodge,
// rare golden embers, power-ups, and the sparks they leave behind.

export const KIND = {
  EMBER: 'ember',
  GOLDEN: 'golden',
  SHARD: 'shard',
  SHIELD: 'shield',
  SLOW: 'slow',
  MAGNET: 'magnet',
};

const rand = (a, b) => a + Math.random() * (b - a);

export function makeFaller(kind, width, wave, slowFactor) {
  const baseSpeed = 85 + wave * 14;
  const f = {
    kind,
    x: rand(30, width - 30),
    y: -24,
    vy: baseSpeed * rand(0.85, 1.25) * slowFactor,
    swayPhase: rand(0, Math.PI * 2),
    swayAmp: rand(6, 22),
    swayFreq: rand(1.2, 2.6),
    spin: rand(-2.4, 2.4),
    angle: rand(0, Math.PI * 2),
    r: 12,
    dead: false,
    // Golden embers zig-zag hard and fall fast: worth the risk.
    zigzag: kind === KIND.GOLDEN,
    born: performance.now(),
  };
  if (kind === KIND.GOLDEN) {
    f.vy = baseSpeed * 1.7 * slowFactor;
    f.r = 14;
    f.swayAmp = 46;
    f.swayFreq = 3.4;
  }
  if (kind === KIND.SHARD) {
    f.vy = baseSpeed * 1.12 * slowFactor;
    f.r = 15;
  }
  if (kind === KIND.SHIELD || kind === KIND.SLOW || kind === KIND.MAGNET) {
    f.vy = baseSpeed * 0.6 * slowFactor;
    f.r = 15;
  }
  return f;
}

// Decide what spawns next, given the wave. Shards get common as waves rise;
// a power-up drifts down about once a wave.
export function pickSpawn(wave, caught) {
  const roll = Math.random();
  const shardChance = Math.min(0.18 + wave * 0.035, 0.46);
  if (roll < shardChance) return KIND.SHARD;
  if (roll < shardChance + 0.055) return KIND.GOLDEN;
  if (caught > 0 && caught % 14 === 0 && roll < shardChance + 0.055 + 0.05) {
    const powers = [KIND.SHIELD, KIND.SLOW, KIND.MAGNET];
    return powers[Math.floor(Math.random() * powers.length)];
  }
  return KIND.EMBER;
}

export function updateFaller(f, dt, t, magnetX, magnetActive) {
  f.y += f.vy * dt;
  f.angle += f.spin * dt;
  const sway = Math.sin(t * f.swayFreq + f.swayPhase) * f.swayAmp;
  f.x += sway * dt * (f.zigzag ? 2.2 : 1);
  // A magnet bloom pulls nearby embers toward the keeper.
  if (magnetActive && (f.kind === KIND.EMBER || f.kind === KIND.GOLDEN)) {
    const dx = magnetX - f.x;
    f.x += Math.max(-260, Math.min(260, dx * 2.4)) * dt;
  }
  if (f.x < 14) f.x = 14;
  if (f.x > 946) f.x = 946;
}

export function makeSpark(x, y, color, count, speed) {
  const parts = [];
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = rand(speed * 0.3, speed);
    parts.push({
      x,
      y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v - 40,
      life: rand(0.35, 0.8),
      maxLife: 0.8,
      color,
      r: rand(1.5, 3.5),
    });
  }
  return parts;
}

export function updateParticles(parts, dt) {
  for (const p of parts) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 260 * dt;
    p.life -= dt;
  }
  return parts.filter((p) => p.life > 0);
}
