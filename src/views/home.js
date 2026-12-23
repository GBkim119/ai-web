import { TYPES, modules } from '../registry.js';
import { html } from '../lib/html.js';
import { block } from './block.js';

let picked = 'all'; // 모듈을 보고 돌아와도 고른 종류가 남습니다.

const used = Object.keys(TYPES).filter((t) => modules.some((m) => m.type === t));

function draw(el) {
  const list = modules.filter((m) => picked === 'all' || m.type === picked);
  el.querySelector('.board').innerHTML = html`
    ${list.map(block)}
    <div class="block empty">
      <svg viewBox="0 0 80 80" width="72" height="72" aria-hidden="true"><path d="M40 8V72M8 40H72" stroke="#1f3fff" stroke-width="12"/></svg>
      <div><h2>다음 모듈 자리</h2><p>새로 만들면 블록 하나가 여기에 붙습니다.</p></div>
    </div>`;
  for (const b of el.querySelectorAll('[data-type]')) b.setAttribute('aria-pressed', b.dataset.type === picked);
}

export const home = {
  render(el) {
    el.innerHTML = html`
      <div class="intro">
        <h1>AI 도구와 게임을 한&nbsp;판에 모았습니다</h1>
        <div class="filters" role="group" aria-label="모듈 종류">
          ${['all', ...used].map((t) => html`<button type="button" data-type="${t}">${TYPES[t] ?? '전체'}</button>`)}
        </div>
      </div>
      <div class="board"></div>`;
    el.querySelector('.filters').addEventListener('click', (e) => {
      const button = e.target.closest('[data-type]');
      if (!button) return;
      picked = button.dataset.type;
      draw(el);
    });
    draw(el);
  },
};
