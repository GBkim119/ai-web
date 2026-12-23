// 그림은 SVG로 그려 두고, 처음 한 번만 캔버스 조각으로 바꿔서 씁니다. 원점은 발밑 가운데입니다.
const r = (x, y, w, h, f, q = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="${f}"/>`;
const c = (x, y, R, f) => `<circle cx="${x}" cy="${y}" r="${R}" fill="${f}"/>`;
const p = (d, f) => `<path d="${d}" fill="${f}"/>`;
const INK = '#111';
const YELLOW = '#ffd21f';

const robot = (a, b) => r(-11, -9 - a, 8, 10, INK) + r(3, -9 - b, 8, 10, INK) + r(-15, -26, 30, 19, '#1f3fff', 3) + r(5, -26, 10, 19, '#152cb8', 3) + r(-20, -24, 6, 13, '#fff', 3) + r(14, -24, 6, 13, '#d9d9d9', 3) + r(-18, -50, 36, 26, '#fff', 6) + r(9, -50, 9, 26, '#d9d9d9', 5) + r(-10, -43, 25, 12, INK, 4) + c(-3, -37, 3, YELLOW) + c(8, -37, 3, YELLOW) + r(-1.5, -58, 3, 9, INK) + c(0, -59, 4, '#ff5a36');
const slime = (a, b) => p('M-18 0C-20-22-10-30 0-30S20-22 18 0Z', a) + p('M6-29C16-26 19-15 18 0H8C12-10 12-20 6-29Z', b) + c(-6, -15, 4, '#fff') + c(5, -15, 4, '#fff') + c(-5, -14, 2, INK) + c(6, -14, 2, INK);
const bat = (y) => p(`M0-20C-8-34-24${y - 34}-30${y - 22}C-22-24-18-18-16-12C-10-16-6-14 0-8C6-14 10-16 16-12C18-18 22-24 30${y - 22}C24${y - 34} 8-34 0-20Z`, '#3a3357') + c(0, -19, 10, INK) + p('M-9-25l1-10 7 6ZM9-25l-1-10-7 6Z', INK) + c(-4, -20, 2.6, '#fff') + c(4, -20, 2.6, '#fff');
const golem = (a, b, crown = '') => r(-22, -14, 16, 15, b) + r(6, -14, 16, 15, b) + r(-40, -50, 14, 34, b, 4) + r(26, -50, 14, 34, b, 4) + r(-28, -64, 56, 52, a, 6) + r(14, -64, 14, 52, b, 5) + r(-18, -50, 12, 8, YELLOW) + r(4, -50, 12, 8, YELLOW) + p('M-14-32h26v7h-6v-3h-5v3h-5v-3h-5v3h-5Z', INK) + crown;
const saw = Array.from({ length: 8 }, (_, i) => `<rect x="-3" y="-14" width="6" height="8" fill="#ffd21f" transform="rotate(${i * 45})"/>`).join('') + c(0, 0, 10, YELLOW) + c(0, 0, 4.5, INK);

const box = [-42, -84, 84, 90];
const ART = {
  robot0: [robot(0, 0), 0.62], robot1: [robot(4, 0), 0.62], robot2: [robot(0, 4), 0.62],
  slime: [slime('#1f3fff', '#152cb8'), 0.8],
  runner: [slime('#ff5a36', '#c93d1d'), 0.8],
  bat0: [bat(0), 0.7], bat1: [bat(12), 0.7],
  golem: [golem('#7a62d9', '#5a43b5'), 0.72],
  boss: [golem('#33296b', '#211a48', p('M-22-63v-17l11 8 11-12 11 12 11-8v17Z', YELLOW)), 1.25],
  saw: [saw, 1, [-15, -15, 30, 30]],
  gem: [p('M0-8L6 0 0 8-6 0Z', YELLOW) + p('M0-8L6 0 0 8Z', '#d6a900'), 0.9, [-10, -10, 20, 20]],
  bigGem: [p('M0-8L6 0 0 8-6 0Z', '#ff5a36') + p('M0-8L6 0 0 8Z', '#c93d1d'), 1.3, [-10, -10, 20, 20]],
  heart: [p('M0 9C-14-1-9-11-3-9Q0-8 0-5Q0-8 3-9C9-11 14-1 0 9Z', '#ff5a36'), 1.2, [-14, -14, 28, 28]],
};

const SHARP = 3; // 큰 화면에서도 선명하도록

export function loadSprites() {
  return Promise.all(Object.entries(ART).map(async ([name, [svg, size, [x, y, w, h] = box]]) => {
    const image = new Image();
    image.src = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w * SHARP}" height="${h * SHARP}" viewBox="${x} ${y} ${w} ${h}">${svg}</svg>`)}`;
    await new Promise((ok, no) => { image.onload = ok; image.onerror = no; });
    const make = (white) => {
      const canvas = document.createElement('canvas');
      canvas.width = Math.ceil(w * size * SHARP);
      canvas.height = Math.ceil(h * size * SHARP);
      const ctx = canvas.getContext('2d');
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      if (white) { // 맞았을 때 번쩍이는 그림
        ctx.globalCompositeOperation = 'source-in';
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      return canvas;
    };
    return [name, { image: make(false), lit: make(true), x: x * size, y: y * size, w: w * size, h: h * size }];
  })).then(Object.fromEntries);
}

export const ICONS = {
  blaster: r(-13, -3.5, 26, 7, '#111', 3.5) + r(-4, -11, 17, 5, '#1f3fff', 2.5) + r(-10, 6, 17, 5, '#1f3fff', 2.5),
  orbit: saw,
  bolt: p('M4-16L-10 3H-1L-4 16 10-4H1Z', INK),
  wave: `<circle r="13" fill="none" stroke="#111" stroke-width="3.5" stroke-dasharray="14 6"/><circle r="6" fill="#1f3fff"/>`,
  power: p('M0-15L13 0H6V14H-6V0H-13Z', '#ff5a36'),
  haste: `<circle r="13" fill="#111"/><path d="M0-8V0l6 4" fill="none" stroke="#ffd21f" stroke-width="3.5"/>`,
  speed: p('M-14-11L0 0-14 11ZM1-11L15 0 1 11Z', '#1f3fff'),
  armor: p('M-13-14H13V2C13 10 5 14 0 16C-5 14-13 10-13 2Z', '#1f3fff'),
  magnet: p('M-13-13h9V1a4 4 0 0 0 8 0v-14h9V1a13 13 0 0 1-26 0Z', '#ff5a36') + r(-13, -13, 9, 6, INK) + r(4, -13, 9, 6, INK),
  repair: p('M-5-14H5V-5H14V5H5V14H-5V5H-14V-5H-5Z', '#ff5a36'),
};
