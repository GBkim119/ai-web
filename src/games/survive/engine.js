import { moveEnemies, spawn } from './enemies.js';
import { attack } from './weapons.js';
import { learn, offer } from './skills.js';

export function createGame({ random = Math.random, view = { w: 360, h: 580 } } = {}) {
  const game = {
    random, view, time: 0, kills: 0, level: 1, xp: 0, over: false, won: false,
    player: { x: 0, y: 0, r: 11, hp: 100, maxHp: 100, safe: 0, face: 1, moving: false },
    skills: {}, wait: {}, bonus: 0, choices: null,
    enemies: [], shots: [], bullets: [], gems: [], texts: [], effects: [],
    spawnIn: 0, swarmAt: 40, bosses: 0,
  };
  game.choices = offer(game);
  return game;
}

export const need = (level) => 2 + level * 4 + Math.floor(level * level * 0.45);

export function pick(game, id) {
  learn(game, id);
  game.choices = null;
  levelUp(game);
}

function levelUp(game) {
  if (game.choices) return;
  if (game.bonus > 0) game.bonus--;
  else if (game.xp >= need(game.level)) {
    game.xp -= need(game.level);
    game.level++;
  } else return;
  game.choices = offer(game);
}

// move는 길이가 1 이하인 방향입니다. 선택할 것이 있으면 시간이 멈춥니다.
export function step(game, move, dt) {
  if (game.over || game.choices) return;
  const p = game.player;
  game.time += dt;
  p.safe = Math.max(0, p.safe - dt);
  p.moving = Math.hypot(move.x, move.y) > 0.05;
  const speed = 92 * (1 + 0.08 * (game.skills.speed ?? 0));
  p.x += move.x * speed * dt;
  p.y += move.y * speed * dt;
  if (Math.abs(move.x) > 0.05) p.face = Math.sign(move.x);

  spawn(game, dt);
  moveEnemies(game, dt);
  attack(game, dt);
  clearDead(game);
  touch(game, dt);
  collect(game, dt);
  for (const list of ['texts', 'effects']) {
    for (const t of game[list]) t.life -= dt;
    game[list] = game[list].filter((t) => t.life > 0);
  }
  if (!game.over) levelUp(game);
}

function clearDead(game) {
  for (const e of game.enemies) {
    if (e.hp > 0) continue;
    game.kills++;
    game.effects.push({ kind: 'pop', x: e.x, y: e.y, r: e.r, life: 0.25, full: 0.25 });
    if (e.kind === 'boss') {
      game.bullets = [];
      if (e.last) { game.over = true; game.won = true; }
      else {
        game.bonus += 2; // 보스 보상: 능력을 두 번 고릅니다.
        game.gems.push({ kind: 'heart', x: e.x, y: e.y });
      }
    } else if (game.random() < 0.012) game.gems.push({ kind: 'heart', x: e.x, y: e.y });
    else game.gems.push({ kind: 'gem', x: e.x, y: e.y, xp: e.xp });
  }
  game.enemies = game.enemies.filter((e) => e.hp > 0);
  // 줍지 않은 보석이 너무 많으면 오래된 것끼리 합칩니다.
  while (game.gems.length > 160) {
    const i = game.gems.findIndex((g) => g.kind === 'gem');
    const [old] = game.gems.splice(i, 1);
    game.gems.findLast((g) => g.kind === 'gem').xp += old.xp;
  }
}

function damage(game, n) {
  const p = game.player;
  if (p.safe > 0 || game.over) return;
  p.hp = Math.max(0, p.hp - n);
  p.safe = 0.6;
  if (p.hp === 0) game.over = true;
}

function touch(game, dt) {
  const p = game.player;
  for (const e of game.enemies) if (Math.hypot(e.x - p.x, e.y - p.y) < e.r * 0.85 + p.r) damage(game, e.hit * (1 + game.time / 500));
  for (const b of game.bullets) {
    b.life -= dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    if (Math.hypot(b.x - p.x, b.y - p.y) < b.r + p.r - 2) { b.life = 0; damage(game, 12); }
  }
  game.bullets = game.bullets.filter((b) => b.life > 0);
}

function collect(game, dt) {
  const p = game.player;
  const reach = 42 + 24 * (game.skills.magnet ?? 0);
  game.gems = game.gems.filter((g) => {
    const dx = p.x - g.x;
    const dy = p.y - g.y;
    const d = Math.hypot(dx, dy) || 1;
    if (d < reach) g.pulled = true;
    if (g.pulled) {
      const go = Math.min(d, 300 * dt);
      g.x += (dx / d) * go;
      g.y += (dy / d) * go;
    }
    if (d > 16) return true;
    if (g.kind === 'heart') p.hp = Math.min(p.maxHp, p.hp + 25);
    else game.xp += g.xp;
    return false;
  });
}
