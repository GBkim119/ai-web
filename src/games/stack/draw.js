const FILL = ['#1f3fff', '#ff5a36', '#ffffff', '#ffd21f'];
const SIDE = ['#152cb8', '#c93d1d', '#d6cdf0', '#d6a900'];
const ROW = 8; // 블록 높이 (가로 100 기준)

export const colorOf = (i) => i % FILL.length;

export function draw(ctx, w, h, { game, camera, pieces, flash }) {
  const u = w / 100;
  const ground = h - 9 * u;
  const y = (i) => ground - (i + 1 - camera) * ROW * u;

  ctx.fillStyle = '#cdbdff';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#e4dbff';
  circle(ctx, 76 * u, h * 0.3 + camera * u * 0.6, 13 * u);
  hill(ctx, w, h, h * 0.76 + camera * u * 1.6, 9 * u, '#b09cf2');
  hill(ctx, w, h, h * 0.87 + camera * u * 3, -7 * u, '#8e76e8');

  const floor = ground + camera * ROW * u;
  ctx.fillStyle = '#111111';
  if (floor < h) ctx.fillRect(0, floor, w, h - floor);

  game.blocks.forEach((b, i) => { if (y(i) < h) box(ctx, u, b.x, y(i), b.w, colorOf(i)); });
  if (flash > 0) {
    const i = game.blocks.length - 1;
    const b = game.blocks[i];
    ctx.strokeStyle = `rgba(17,17,17,${flash})`;
    ctx.lineWidth = u;
    const grow = (1 - flash) * 5 * u;
    ctx.strokeRect(b.x * u - grow, y(i) - grow, b.w * u + grow * 2, ROW * u + grow * 2);
  }
  for (const p of pieces) box(ctx, u, p.x, y(p.row) + p.fall * u, p.w, p.color);
  if (!game.over) box(ctx, u, game.moving.x, y(game.blocks.length), game.moving.w, colorOf(game.blocks.length));
}

function box(ctx, u, x, top, w, c) {
  ctx.fillStyle = FILL[c];
  ctx.fillRect(x * u, top, w * u, ROW * u + 0.5);
  ctx.fillStyle = SIDE[c];
  ctx.fillRect(x * u, top + ROW * u * 0.74, w * u, ROW * u * 0.26 + 0.5);
}

function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function hill(ctx, w, h, y, bend, color) {
  if (y - Math.abs(bend) > h) return;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, y);
  ctx.bezierCurveTo(w * 0.3, y - bend * 2, w * 0.65, y + bend * 2, w, y - bend);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.fill();
}
