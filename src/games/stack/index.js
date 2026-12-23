import { html } from '../../lib/html.js';
import { best } from '../../lib/best.js';
import { createGame, drop, score, step } from './engine.js';
import { colorOf, draw } from './draw.js';

const record = best('stack');

export function mountStack(el) {
  el.innerHTML = html`
    <div class="stage">
      <canvas tabindex="0" role="img" aria-label="블록 쌓기 게임 화면. 스페이스바로 블록을 놓습니다."></canvas>
      <p class="score" aria-hidden="true">0</p>
      <div class="panel">
        <p class="result" role="status">움직이는 블록을 탭해서 쌓으세요</p>
        <p class="record"></p>
        <button type="button" class="button">시작하기</button>
      </div>
    </div>
    <p>삐져나온 만큼 블록이 잘립니다. 세 번 연속으로 딱 맞추면 블록이 다시 조금 넓어집니다. 컴퓨터에서는 스페이스바로도 할 수 있습니다.</p>`;

  const canvas = el.querySelector('canvas');
  const stage = el.querySelector('.stage');
  const panel = el.querySelector('.panel');
  const button = el.querySelector('button');
  const scoreText = el.querySelector('.score');
  const ctx = canvas.getContext('2d');

  let game = createGame();
  let pieces = [];
  let camera = 0;
  let flash = 0;
  let playing = false;
  let last = 0;
  let frame = 0;
  let timer = 0;
  let size = { w: 0, h: 0 };

  const showRecord = () => { el.querySelector('.record').textContent = record.get() ? `최고 기록 ${record.get()}층` : ''; };

  function paint() {
    if (size.w) draw(ctx, size.w, size.h, { game, camera, pieces, flash });
  }

  function resize() {
    const { width, height } = stage.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, 2);
    size = { w: width, h: height };
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    paint();
  }

  function tick(now) {
    const seconds = Math.min((now - last) / 1000, 0.05); // 다른 앱에 다녀와도 갑자기 건너뛰지 않게 합니다.
    last = now;
    if (playing) step(game, seconds);
    camera += (Math.max(0, game.blocks.length - 6) - camera) * Math.min(1, seconds * 7);
    flash = Math.max(0, flash - seconds * 2.5);
    for (const p of pieces) { p.speed += 260 * seconds; p.fall += p.speed * seconds; }
    pieces = pieces.filter((p) => p.fall < 220);
    paint();
    if (playing || pieces.length) frame = requestAnimationFrame(tick);
    else frame = 0;
  }

  function start() {
    game = createGame();
    pieces = [];
    camera = 0;
    flash = 0;
    playing = true;
    scoreText.textContent = '0';
    panel.hidden = true;
    stage.classList.add('playing');
    canvas.focus({ preventScroll: true });
    stage.scrollIntoView({ block: 'nearest' });
    last = performance.now();
    if (!frame) frame = requestAnimationFrame(tick);
  }

  function place() {
    if (!playing) return;
    const row = game.blocks.length;
    const result = drop(game);
    if (result.cut) pieces.push({ ...result.cut, row, color: colorOf(row), fall: 0, speed: 0 });
    if (result.perfect) flash = 1;
    scoreText.textContent = score(game);
    if (result.missed) finish();
  }

  function finish() {
    playing = false;
    stage.classList.remove('playing');
    const n = score(game);
    const isNew = record.save(n);
    el.querySelector('.result').textContent = isNew ? `${n}층, 새 기록입니다` : `${n}층까지 쌓았습니다`;
    showRecord();
    button.textContent = '다시 하기';
    button.disabled = true; // 연달아 누르던 손가락이 바로 다시 시작하지 않게 합니다.
    panel.hidden = false;
    timer = setTimeout(() => { button.disabled = false; button.focus({ preventScroll: true }); }, 500);
  }

  button.addEventListener('click', start);
  canvas.addEventListener('pointerdown', (e) => { if (e.isPrimary && e.button === 0) place(); });
  canvas.addEventListener('keydown', (e) => {
    if (e.code !== 'Space' || !playing) return;
    e.preventDefault();
    if (!e.repeat) place();
  });

  const watcher = new ResizeObserver(resize);
  watcher.observe(stage);
  showRecord();
  const unwatch = record.watch(showRecord);

  return () => {
    unwatch();
    cancelAnimationFrame(frame);
    clearTimeout(timer);
    watcher.disconnect();
  };
}
