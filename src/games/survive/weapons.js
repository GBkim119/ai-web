const BLASTER = { n: [1, 1, 2, 2, 3], dmg: [10, 15, 15, 20, 26], wait: [0.5, 0.46, 0.46, 0.42, 0.36], pierce: [0, 0, 0, 1, 2] };
const ORBIT = { n: [2, 2, 3, 4, 5], dmg: [10, 16, 19, 23, 30], far: [50, 54, 58, 62, 68] };
const BOLT = { n: [1, 2, 2, 3, 4], dmg: [22, 24, 36, 42, 54], wait: [1.1, 1.1, 1, 1, 0.9] };
const WAVE = { dmg: [13, 20, 25, 30, 44], far: [72, 78, 96, 102, 125], wait: [1.9, 1.8, 1.7, 1.25, 1.15] };

export const sawCount = (level) => ORBIT.n[level - 1];
export function saws(game) {
  const level = game.skills.orbit;
  if (!level) return [];
  const n = sawCount(level);
  const far = ORBIT.far[level - 1];
  return Array.from({ length: n }, (_, i) => {
    const a = game.time * 3 + (i / n) * Math.PI * 2;
    return { x: game.player.x + Math.cos(a) * far, y: game.player.y + Math.sin(a) * far };
  });
}

export function hurt(game, e, amount, push = 0) {
  if (e.hp <= 0) return;
  const p = game.player;
  const dmg = amount * (1 + 0.15 * (game.skills.power ?? 0)) * (0.9 + game.random() * 0.2);
  e.hp -= dmg;
  e.flash = 0.09;
  if (push) {
    const d = Math.hypot(e.x - p.x, e.y - p.y) || 1;
    const k = push * (e.heavy ? 0.25 : 1);
    e.kx += ((e.x - p.x) / d) * k;
    e.ky += ((e.y - p.y) / d) * k;
  }
  if (game.texts.length < 40) game.texts.push({ x: e.x, y: e.y - e.r - 8, n: Math.round(dmg), life: 0.5 });
}

const seen = (game, e) => Math.abs(e.x - game.player.x) < game.view.w / 2 + e.r && Math.abs(e.y - game.player.y) < game.view.h / 2 + e.r;

export function attack(game, dt) {
  const { skills, player: p, enemies, wait } = game;
  const quick = 1 - 0.08 * (skills.haste ?? 0);
  const ready = (id, seconds) => {
    wait[id] = (wait[id] ?? 0.3) - dt;
    if (wait[id] > 0) return false;
    wait[id] = seconds * quick;
    return true;
  };

  if (skills.blaster) {
    const i = skills.blaster - 1;
    let near = null;
    let min = Infinity;
    for (const e of enemies) {
      const d = Math.hypot(e.x - p.x, e.y - p.y) - e.r;
      if (d < min && seen(game, e)) { min = d; near = e; }
    }
    if (near && ready('blaster', BLASTER.wait[i])) {
      const aim = Math.atan2(near.y - p.y, near.x - p.x);
      for (let k = 0; k < BLASTER.n[i]; k++) {
        const a = aim + (k - (BLASTER.n[i] - 1) / 2) * 0.16;
        game.shots.push({ x: p.x, y: p.y, vx: Math.cos(a) * 340, vy: Math.sin(a) * 340, r: 5, dmg: BLASTER.dmg[i], pierce: BLASTER.pierce[i], life: 1.1, met: [] });
      }
    }
  }

  if (skills.orbit) {
    for (const s of saws(game)) for (const e of enemies) {
      if (e.saw <= 0 && Math.hypot(e.x - s.x, e.y - s.y) < e.r + 11) {
        e.saw = 0.4 * quick;
        hurt(game, e, ORBIT.dmg[skills.orbit - 1], 130);
      }
    }
  }

  if (skills.bolt) {
    const i = skills.bolt - 1;
    const targets = enemies.filter((e) => seen(game, e));
    if (targets.length && ready('bolt', BOLT.wait[i])) {
      for (let k = 0; k < BOLT.n[i]; k++) {
        const t = targets[Math.floor(game.random() * targets.length)];
        game.effects.push({ kind: 'bolt', x: t.x, y: t.y, life: 0.22, full: 0.22, bend: game.random() });
        for (const e of enemies) if (Math.hypot(e.x - t.x, e.y - t.y) < 26 + e.r) hurt(game, e, BOLT.dmg[i]);
      }
    }
  }

  if (skills.wave) {
    const i = skills.wave - 1;
    if (ready('wave', WAVE.wait[i])) {
      game.effects.push({ kind: 'wave', far: WAVE.far[i], life: 0.35, full: 0.35 });
      for (const e of enemies) if (Math.hypot(e.x - p.x, e.y - p.y) < WAVE.far[i] + e.r) hurt(game, e, WAVE.dmg[i], 230);
    }
  }

  for (const s of game.shots) {
    s.life -= dt;
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    for (const e of enemies) {
      if (e.hp <= 0 || s.met.includes(e) || Math.hypot(e.x - s.x, e.y - s.y) > e.r + s.r) continue;
      hurt(game, e, s.dmg, 60);
      s.met.push(e);
      if (s.met.length > s.pierce) { s.life = 0; break; }
    }
  }
  game.shots = game.shots.filter((s) => s.life > 0);
}
