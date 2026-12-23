// 블록 쌓기의 규칙. 화면과 무관해서 따로 시험할 수 있습니다. 가로 길이는 0~100 단위입니다.
const START = 46;
const PERFECT = 1.6; // 이만큼까지 어긋나면 딱 맞은 것으로 봅니다.
const EDGE = 12;

export function createGame() {
  const g = { blocks: [{ x: (100 - START) / 2, w: START }], moving: null, streak: 0, over: false };
  g.moving = next(g);
  return g;
}

export const score = (g) => g.blocks.length - 1;

function next(g) {
  const { w } = g.blocks.at(-1);
  const fromLeft = g.blocks.length % 2 === 1;
  return { x: fromLeft ? -EDGE : 100 + EDGE - w, w, dir: fromLeft ? 1 : -1 };
}

export function step(g, seconds) {
  if (g.over) return;
  const m = g.moving;
  const speed = Math.min(48 + score(g) * 1.8, 120);
  const min = -EDGE;
  const max = 100 + EDGE - m.w;
  m.x += m.dir * speed * seconds;
  if (m.x >= max) { m.x = max; m.dir = -1; }
  if (m.x <= min) { m.x = min; m.dir = 1; }
}

// 돌려주는 값: { perfect, cut } 또는 놓쳤을 때 { missed, cut }
export function drop(g) {
  if (g.over) return null;
  const below = g.blocks.at(-1);
  const m = g.moving;
  const off = m.x - below.x;

  if (Math.abs(off) <= PERFECT) {
    g.streak += 1;
    // 세 번 연속으로 맞히면 조금 넓어집니다.
    const w = g.streak % 3 === 0 ? Math.min(below.w + 5, START) : below.w;
    g.blocks.push({ x: below.x - (w - below.w) / 2, w });
    g.moving = next(g);
    return { perfect: true, cut: null };
  }

  g.streak = 0;
  const w = below.w - Math.abs(off);
  if (w <= 0) {
    g.over = true;
    return { missed: true, cut: { x: m.x, w: m.w } };
  }
  g.blocks.push({ x: Math.max(m.x, below.x), w });
  const cut = off > 0 ? { x: below.x + below.w, w: off } : { x: m.x, w: -off };
  g.moving = next(g);
  return { perfect: false, cut };
}
