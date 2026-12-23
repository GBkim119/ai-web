// 적의 능력치와 나오는 순서. 시간은 초, 길이는 화면 가로 360 기준입니다.
export const KINDS = {
  slime: { hp: 12, speed: 34, r: 13, hit: 8, xp: 1 },
  runner: { hp: 16, speed: 54, r: 13, hit: 10, xp: 2 },
  bat: { hp: 7, speed: 74, r: 10, hit: 6, xp: 1, sway: true },
  golem: { hp: 95, speed: 25, r: 21, hit: 18, xp: 8, heavy: true },
  boss: { hp: 1, speed: 30, r: 38, hit: 22, xp: 0, heavy: true },
};

export const BOSSES = [
  { at: 90, hp: 480, bullets: 8, name: '골렘 대장' },
  { at: 200, hp: 1700, bullets: 11, name: '골렘 장군' },
  { at: 320, hp: 8000, bullets: 14, dash: true, last: true, name: '골렘 왕' },
];

const MIX = [
  { from: 0, kinds: ['slime'] },
  { from: 25, kinds: ['slime', 'slime', 'bat'] },
  { from: 60, kinds: ['slime', 'bat', 'runner'] },
  { from: 110, kinds: ['slime', 'bat', 'runner', 'runner', 'golem'] },
  { from: 220, kinds: ['bat', 'runner', 'runner', 'golem'] },
];
const CROWD = 130; // 한 번에 나와 있을 수 있는 적
const SWARM_EVERY = 40;

export function add(game, kind, x, y, extra = {}) {
  const k = KINDS[kind];
  const hp = (extra.hp ?? k.hp * (1 + game.time / 120));
  game.enemies.push({ ...k, kind, x, y, kx: 0, ky: 0, flash: 0, saw: 0, age: game.random() * 6, face: 1, ...extra, hp, maxHp: hp });
}

// 화면 바로 바깥의 한 점
export function edge(game) {
  const { w, h } = game.view;
  const x = w / 2 + 26;
  const y = h / 2 + 30;
  const along = game.random() * 2 - 1;
  const side = game.random() * (x + y) < y ? [game.random() < 0.5 ? -x : x, along * y] : [along * x, game.random() < 0.5 ? -y : y];
  return [game.player.x + side[0], game.player.y + side[1]];
}

export function spawn(game, dt) {
  const boss = game.enemies.some((e) => e.kind === 'boss');
  const rate = (0.95 + game.time * 0.0135) * (boss ? 0.55 : 1);
  game.spawnIn -= dt * rate;
  const kinds = MIX.findLast((m) => m.from <= game.time).kinds;
  while (game.spawnIn <= 0) {
    game.spawnIn += 1;
    if (game.enemies.length < CROWD) add(game, kinds[Math.floor(game.random() * kinds.length)], ...edge(game));
  }

  if (game.time >= game.swarmAt) {
    game.swarmAt += SWARM_EVERY;
    const n = 10 + Math.floor(game.time / 25);
    const far = Math.hypot(game.view.w, game.view.h) / 2 + 20;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      add(game, 'bat', game.player.x + Math.cos(a) * far, game.player.y + Math.sin(a) * far);
    }
  }

  const next = BOSSES[game.bosses];
  if (next && game.time >= next.at) {
    game.bosses++;
    add(game, 'boss', game.player.x, game.player.y - game.view.h / 2 - 50, { ...next, shootIn: 2.5, dashIn: 5, aim: 0, rush: 0 });
  }
}

export function moveEnemies(game, dt) {
  const { player: p, enemies, view } = game;
  for (const e of enemies) {
    e.age += dt;
    e.flash = Math.max(0, e.flash - dt);
    e.saw -= dt;
    let dx = p.x - e.x;
    let dy = p.y - e.y;
    // 멀리 뒤처진 적은 다시 앞쪽에서 나옵니다.
    if (Math.abs(dx) > view.w * 0.5 + 130 || Math.abs(dy) > view.h * 0.5 + 130) {
      [e.x, e.y] = edge(game);
      dx = p.x - e.x;
      dy = p.y - e.y;
    }
    const d = Math.hypot(dx, dy) || 1;
    let vx = (dx / d) * e.speed;
    let vy = (dy / d) * e.speed;
    if (e.sway) {
      const s = Math.sin(e.age * 4) * 40;
      vx += (-dy / d) * s;
      vy += (dx / d) * s;
    }
    if (e.kind === 'boss') [vx, vy] = bossMove(game, e, dx / d, dy / d, vx, vy, dt);
    e.face = dx < 0 ? -1 : 1;
    e.x += (vx + e.kx) * dt;
    e.y += (vy + e.ky) * dt;
    const slow = Math.exp(-7 * dt);
    e.kx *= slow;
    e.ky *= slow;
  }
  // 서로 겹치지 않게 밀어냅니다.
  for (let i = 0; i < enemies.length; i++) {
    const a = enemies[i];
    for (let j = i + 1; j < enemies.length; j++) {
      const b = enemies[j];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const gap = (a.r + b.r) * 0.85;
      const dd = dx * dx + dy * dy;
      if (dd >= gap * gap || dd === 0) continue;
      const d = Math.sqrt(dd);
      const push = (gap - d) / d * 0.25;
      const wa = a.heavy ? 0.2 : 1;
      const wb = b.heavy ? 0.2 : 1;
      a.x -= dx * push * wa;
      a.y -= dy * push * wa;
      b.x += dx * push * wb;
      b.y += dy * push * wb;
    }
  }
}

function bossMove(game, e, nx, ny, vx, vy, dt) {
  e.shootIn -= dt;
  if (e.shootIn <= 0) {
    e.shootIn = 3.2;
    const turn = game.random() * 6;
    for (let i = 0; i < e.bullets; i++) {
      const a = turn + (i / e.bullets) * Math.PI * 2;
      game.bullets.push({ x: e.x, y: e.y, vx: Math.cos(a) * 85, vy: Math.sin(a) * 85, r: 6, life: 5 });
    }
  }
  if (!e.dash) return [vx, vy];
  if (e.rush > 0) {
    e.rush -= dt;
    return [e.tx * 260, e.ty * 260];
  }
  if (e.aim > 0) { // 돌진하기 전에 멈춰서 방향을 보여 줍니다.
    e.aim -= dt;
    if (e.aim <= 0) e.rush = 0.75;
    return [0, 0];
  }
  e.dashIn -= dt;
  if (e.dashIn <= 0) {
    e.dashIn = 5;
    e.aim = 0.8;
    e.tx = nx;
    e.ty = ny;
  }
  return [vx, vy];
}
