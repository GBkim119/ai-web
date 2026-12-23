import { html, raw } from '../../lib/html.js';
import { best } from '../../lib/best.js';
import { createGame, pick, step } from './engine.js';
import { controls } from './controls.js';
import { WIDTH, clock, draw } from './draw.js';
import { ICONS, loadSprites } from './sprites.js';
import { MAX, info } from './skills.js';

const TICK = 1 / 60;

export function mountSurvive(el) {
  const bestTime = best('survive-time');
  const bestKills = best('survive-kills');
  el.innerHTML = html`
    <div class="stage tall">
      <canvas tabindex="0" role="img" aria-label="몰려오는 적 버티기 게임 화면. 방향키로 움직입니다."></canvas>
      <button type="button" class="pause" aria-label="일시정지" hidden><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 3h4v14H4zM12 3h4v14h-4z" fill="currentColor"/></svg></button>
      <div class="panel"></div>
    </div>
    <p>적을 처치하면 나오는 보석을 모아 레벨을 올리세요. 1분 30초와 3분 20초에 골렘이 나오고, 5분 20초에 나오는 골렘 왕을 쓰러뜨리면 이깁니다. 컴퓨터에서는 방향키나 WASD로 움직이고 P로 멈춥니다.</p>`;

  const stage = el.querySelector('.stage');
  const canvas = el.querySelector('canvas');
  const panel = el.querySelector('.panel');
  const pauseButton = el.querySelector('.pause');
  const ctx = canvas.getContext('2d');
  const view = { w: WIDTH, h: 580 };

  let game = createGame({ view });
  let state = 'ready'; // ready, play, choose, pause, over
  let art = null;
  let scale = 1;
  let last = 0;
  let spare = 0;
  let frame = 0;
  let timer = 0;
  let gone = false;
  const pad = controls(canvas, { active: () => state === 'play', scale: () => scale });

  const paint = () => { if (art) draw(ctx, view, game, art, state === 'play' ? pad.stick() : null); };

  function resize() {
    const { width, height } = stage.getBoundingClientRect();
    if (!width) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    scale = width / WIDTH;
    view.h = height / scale;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(scale * dpr, 0, 0, scale * dpr, 0, 0);
    paint();
  }

  function setState(next) {
    state = next;
    const playing = state === 'play';
    if (!playing) pad.release();
    stage.classList.toggle('playing', playing);
    pauseButton.hidden = !playing;
    panel.hidden = playing;
    clearTimeout(timer);
    if (!playing) return paint();
    canvas.focus({ preventScroll: true });
    last = performance.now();
    spare = 0;
    if (!frame) frame = requestAnimationFrame(tick);
  }

  // 조이스틱을 쓰던 손가락이 바로 버튼을 누르지 않도록 잠깐 막아 둡니다.
  function show(content, wait) {
    panel.innerHTML = content;
    const buttons = [...panel.querySelectorAll('button')];
    if (!wait) return;
    for (const b of buttons) b.disabled = true;
    timer = setTimeout(() => {
      for (const b of buttons) b.disabled = false;
      buttons[0]?.focus({ preventScroll: true });
    }, wait);
  }

  const icon = (id) => raw(`<svg viewBox="-18 -18 36 36" aria-hidden="true">${ICONS[id]}</svg>`);
  const record = () => (bestTime.get() ? `최고 기록 ${clock(bestTime.get())}, ${bestKills.get()} 처치` : '');

  function ready() {
    setState('ready');
    show(html`<p class="result" role="status">화면을 끌어 움직이세요. 공격은 자동입니다</p><p>${record()}</p><button type="button" class="button" data-do="start">시작하기</button>`);
  }

  function choose() {
    setState('choose');
    const first = !Object.keys(game.skills).length;
    show(html`<p class="result" role="status">${first ? '첫 무기를 고르세요' : '능력을 하나 고르세요'}</p>
      <div class="picks">${game.choices.map((id) => {
        const s = info(game, id);
        return html`<button type="button" data-pick="${id}">${icon(id)}<span><b>${s.name}</b>${s.level > 0 && html` <small>${s.level === 1 ? '새로 얻기' : s.level === MAX ? '최고 단계' : `${s.level}단계`}</small>`}<br>${s.text}</span></button>`;
      })}</div>`, first ? 250 : 450);
  }

  function pause() {
    if (state !== 'play') return;
    setState('pause');
    show(html`<p class="result" role="status">잠시 멈췄습니다</p>
      <ul class="owned">${Object.entries(game.skills).map(([id, level]) => html`<li>${icon(id)}<span>${info({ skills: {} }, id).name} ${level}</span></li>`)}</ul>
      <button type="button" class="button" data-do="resume">계속하기</button>`);
    panel.querySelector('button').focus({ preventScroll: true });
  }

  function finish() {
    setState('over');
    const newTime = bestTime.save(Math.floor(game.time));
    const newKills = bestKills.save(game.kills);
    show(html`<p class="result" role="status">${game.won ? '골렘 왕을 쓰러뜨렸습니다!' : `${clock(game.time)} 동안 버텼습니다`}</p>
      <p>레벨 ${game.level}, ${game.kills} 처치${game.won && `, ${clock(game.time)}`}</p>
      <p>${newTime || newKills ? '새 기록입니다' : record()}</p>
      <button type="button" class="button" data-do="start">다시 하기</button>`, 700);
  }

  function start() {
    game = createGame({ view });
    paint();
    stage.scrollIntoView({ block: 'center' });
    choose();
  }

  function tick(now) {
    frame = 0;
    if (state !== 'play') return;
    spare = Math.min(spare + (now - last) / 1000, 0.1);
    last = now;
    while (spare >= TICK && !game.over && !game.choices) {
      step(game, pad.move(), TICK);
      spare -= TICK;
    }
    paint();
    if (game.over) finish();
    else if (game.choices) choose();
    else frame = requestAnimationFrame(tick);
  }

  panel.addEventListener('click', (e) => {
    const button = e.target.closest('button');
    if (!button) return;
    if (button.dataset.do === 'start') start();
    else if (button.dataset.do === 'resume') setState('play');
    else if (state === 'choose') {
      pick(game, button.dataset.pick);
      if (game.choices) choose();
      else setState('play');
    }
  });
  pauseButton.addEventListener('click', pause);
  const key = (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.code === 'KeyP') state === 'pause' ? setState('play') : pause();
    if (state === 'choose' && /^Digit[123]$/.test(e.code)) panel.querySelectorAll('button')[e.code.at(-1) - 1]?.click();
  };
  const hide = () => { if (document.hidden) pause(); };
  document.addEventListener('keydown', key);
  document.addEventListener('visibilitychange', hide);
  const watcher = new ResizeObserver(resize);
  watcher.observe(stage);

  loadSprites().then((sprites) => {
    if (gone) return;
    art = sprites;
    ready();
    paint();
  }).catch((error) => {
    console.error('게임 그림:', error);
    show(html`<p class="result" role="status">그림을 불러오지 못했습니다. 화면을 새로 열어 주세요</p>`);
  });

  return () => {
    gone = true;
    state = 'over';
    cancelAnimationFrame(frame);
    clearTimeout(timer);
    watcher.disconnect();
    document.removeEventListener('keydown', key);
    document.removeEventListener('visibilitychange', hide);
  };
}
