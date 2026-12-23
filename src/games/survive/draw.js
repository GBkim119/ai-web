import { saws } from './weapons.js';
import { need } from './engine.js';

const FONT = "'Noto Sans KR','Apple SD Gothic Neo',sans-serif";
export const WIDTH = 360; // 화면 가로를 항상 360으로 봅니다.

export const clock = (t) => `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

export function draw(ctx, view, game, art, stick) {
  const p = game.player;
  const { w, h } = view;
  const at = (o) => [o.x - p.x + w / 2, o.y - p.y + h / 2];
  const put = (name, x, y, { flip = 1, lit = false, turn = 0 } = {}) => {
    const s = art[name];
    ctx.save();
    ctx.translate(x, y);
    if (turn) ctx.rotate(turn);
    if (flip < 0) ctx.scale(-1, 1);
    ctx.drawImage(lit ? s.lit : s.image, s.x, s.y, s.w, s.h);
    ctx.restore();
  };

  floor(ctx, w, h, p);
  for (const g of game.gems) put(g.kind === 'heart' ? 'heart' : g.xp >= 6 ? 'bigGem' : 'gem', ...at(g));

  for (const e of game.effects) if (e.kind === 'wave') {
    const k = 1 - e.life / e.full;
    ctx.globalAlpha = 1 - k;
    ring(ctx, w / 2, h / 2, e.far * k, 10 * (1 - k) + 2, '#fff');
    ctx.globalAlpha = 1;
  }

  ctx.fillStyle = 'rgba(17,17,17,.18)';
  for (const e of game.enemies) { const [x, y] = at(e); oval(ctx, x, y + e.r * 0.8, e.r, e.r * 0.28); }
  oval(ctx, w / 2, h / 2 + 15, 13, 4);

  for (const e of game.enemies) if (e.aim > 0) {
    const [x, y] = at(e);
    ctx.strokeStyle = 'rgba(255,90,54,.45)';
    ctx.lineWidth = e.r * 1.6;
    line(ctx, [[x, y], [x + e.tx * 215, y + e.ty * 215]]);
  }

  const walk = p.moving ? 1 + Math.floor(game.time * 8) % 2 : 0;
  let robot = false;
  const drawRobot = () => {
    robot = true;
    if (p.safe > 0 && !game.over && Math.floor(p.safe * 16) % 2) return;
    put(`robot${walk}`, w / 2, h / 2 + 15, { flip: p.face });
  };
  for (const e of [...game.enemies].sort((a, b) => a.y + a.r - b.y - b.r)) {
    if (!robot && e.y + e.r > p.y + 15) drawRobot();
    const [x, y] = at(e);
    if (x < -60 || x > w + 60 || y < -110 || y > h + 110) continue;
    const name = e.kind === 'bat' ? `bat${Math.floor(e.age * 7) % 2}` : e.kind;
    const hop = e.kind === 'slime' || e.kind === 'runner' ? Math.abs(Math.sin(e.age * 5)) * 3 : 0;
    put(name, x, y + e.r * 0.8 - hop, { flip: e.face, lit: e.flash > 0 });
  }
  if (!robot) drawRobot();
  health(ctx, w / 2 - 17, h / 2 + 22, 34, 5, p.hp / p.maxHp, p.hp / p.maxHp < 0.35 ? '#ff5a36' : '#fff');

  for (const s of saws(game)) put('saw', ...at(s), { turn: game.time * 9 });
  for (const s of game.shots) {
    const [x, y] = at(s);
    const k = 9 / Math.hypot(s.vx, s.vy);
    ctx.lineCap = 'round';
    for (const [width, color] of [[9, '#111'], [5, '#fff']]) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      line(ctx, [[x - s.vx * k, y - s.vy * k], [x + s.vx * k, y + s.vy * k]]);
    }
    ctx.lineCap = 'butt';
  }
  for (const b of game.bullets) {
    const [x, y] = at(b);
    disc(ctx, x, y, b.r + 2, '#111');
    disc(ctx, x, y, b.r - 1, '#ff5a36');
  }
  for (const e of game.effects) {
    const [x, y] = e.kind === 'wave' ? [0, 0] : at(e);
    const k = e.life / e.full;
    if (e.kind === 'pop') ring(ctx, x, y, e.r * (1.6 - k), 5 * k, '#fff');
    if (e.kind === 'bolt') {
      const b = (e.bend - 0.5) * 30;
      const points = [[x + b, y - 190], [x - 11 + b, y - 115], [x + 9, y - 95], [x - 7, y - 40], [x + 8, y - 32], [x, y]];
      ctx.globalAlpha = Math.min(1, k * 2);
      for (const [width, color] of [[11, '#111'], [6, '#ffd21f']]) {
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        line(ctx, points);
      }
      ring(ctx, x, y, 26 * (1.2 - k * 0.4), 4, '#ffd21f');
      ctx.globalAlpha = 1;
    }
  }
  for (const t of game.texts) {
    const [x, y] = at(t);
    text(ctx, t.n, x, y - (0.5 - t.life) * 26, 13, 'center', '#fff', '#111');
  }

  hud(ctx, w, game);
  if (stick) {
    ctx.globalAlpha = 0.55;
    disc(ctx, stick.ox, stick.oy, 42, '#fff');
    ctx.globalAlpha = 1;
    disc(ctx, stick.x, stick.y, 19, '#fff');
    ring(ctx, stick.x, stick.y, 19, 2, 'rgba(17,17,17,.25)');
  }
}

function hud(ctx, w, game) {
  ctx.fillStyle = '#111';
  ctx.fillRect(0, 0, w, 12);
  ctx.fillStyle = '#ffd21f';
  ctx.fillRect(0, 0, w * Math.min(1, game.xp / need(game.level)), 12);
  text(ctx, `Lv ${game.level}`, 14, 34, 17, 'left', '#111', '#cdbdff');
  text(ctx, `${game.kills} 처치`, 14, 54, 13, 'left', '#111', '#cdbdff');
  text(ctx, clock(game.time), w / 2, 36, 24, 'center', '#111', '#cdbdff');
  const boss = game.enemies.find((e) => e.kind === 'boss');
  if (boss) {
    text(ctx, boss.name, w / 2, 66, 14, 'center', '#111', '#cdbdff');
    health(ctx, 70, 78, w - 140, 9, boss.hp / boss.maxHp, '#ff5a36');
  }
}

function floor(ctx, w, h, p) {
  ctx.fillStyle = '#cdbdff';
  ctx.fillRect(0, 0, w, h);
  const cell = 74;
  const left = p.x - w / 2;
  const top = p.y - h / 2;
  for (let i = Math.floor(left / cell) - 1; i * cell < left + w; i++) {
    for (let j = Math.floor(top / cell); j * cell < top + h; j++) {
      const n = Math.abs(Math.sin(i * 127.1 + j * 311.7) * 43758.5) % 1; // 칸마다 늘 같은 무늬
      const x = i * cell + n * 50 - left;
      const y = j * cell + (n * 7 % 1) * 50 - top;
      ctx.fillStyle = '#bba6f7';
      if (n > 0.86) ctx.fillRect(x, y, 26, 26);
      else { ctx.beginPath(); ctx.roundRect(x, y, 20, 6, 3); ctx.fill(); }
    }
  }
}

function text(ctx, s, x, y, size, align, color, outline) {
  ctx.font = `900 ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  if (outline) { ctx.strokeStyle = outline; ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.strokeText(s, x, y); }
  ctx.fillStyle = color;
  ctx.fillText(s, x, y);
}
function health(ctx, x, y, w, h, k, color) {
  ctx.fillStyle = '#111';
  ctx.fillRect(x - 1.5, y - 1.5, w + 3, h + 3);
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w * Math.max(0, k), h);
}
function disc(ctx, x, y, r, color) { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
function ring(ctx, x, y, r, width, color) { ctx.strokeStyle = color; ctx.lineWidth = width; ctx.beginPath(); ctx.arc(x, y, Math.max(0, r), 0, 7); ctx.stroke(); }
function oval(ctx, x, y, rx, ry) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 7); ctx.fill(); }
function line(ctx, points) { ctx.beginPath(); for (const q of points) ctx.lineTo(...q); ctx.stroke(); }
