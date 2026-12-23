// 화면 어디든 누르고 끌면 그 자리에 조이스틱이 생깁니다. 컴퓨터에서는 방향키나 WASD.
const KEYS = {
  ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0],
  ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1],
};
const REACH = 42;

export function controls(canvas, { active, scale }) {
  const keys = new Set();
  let stick = null;

  const point = (e) => {
    const box = canvas.getBoundingClientRect();
    return [(e.clientX - box.left) / scale(), (e.clientY - box.top) / scale()];
  };
  canvas.addEventListener('pointerdown', (e) => {
    if (!active() || stick || e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
    const [x, y] = point(e);
    stick = { id: e.pointerId, ox: x, oy: y, x, y };
  });
  canvas.addEventListener('pointermove', (e) => {
    if (stick?.id !== e.pointerId) return;
    [stick.x, stick.y] = point(e);
    const dx = stick.x - stick.ox;
    const dy = stick.y - stick.oy;
    const d = Math.hypot(dx, dy);
    if (d > REACH) { // 손가락이 멀어지면 조이스틱이 따라옵니다.
      stick.ox = stick.x - (dx / d) * REACH;
      stick.oy = stick.y - (dy / d) * REACH;
    }
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    canvas.addEventListener(type, (e) => { if (stick?.id === e.pointerId) stick = null; });
  }
  canvas.addEventListener('keydown', (e) => {
    if (!KEYS[e.code] || !active() || e.metaKey || e.ctrlKey || e.altKey) return;
    e.preventDefault();
    keys.add(e.code);
  });
  canvas.addEventListener('keyup', (e) => keys.delete(e.code));
  canvas.addEventListener('blur', () => keys.clear());

  return {
    stick: () => stick,
    release() { stick = null; keys.clear(); },
    move() {
      let x = 0;
      let y = 0;
      for (const k of keys) { x += KEYS[k][0]; y += KEYS[k][1]; }
      if (stick) {
        x = (stick.x - stick.ox) / (REACH * 0.6);
        y = (stick.y - stick.oy) / (REACH * 0.6);
      }
      const d = Math.hypot(x, y);
      return d > 1 ? { x: x / d, y: y / d } : { x, y };
    },
  };
}
