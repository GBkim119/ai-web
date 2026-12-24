import { modules } from '../registry.js';
import { html } from '../lib/html.js';
import { block } from './block.js';

export const home = {
  render(el) {
    el.innerHTML = html`
      <div class="board">
        ${modules.map(block)}
        <div class="block empty">
          <svg viewBox="0 0 80 80" width="72" height="72" aria-hidden="true"><path d="M40 8V72M8 40H72" stroke="#1f3fff" stroke-width="12"/></svg>
          <div><h2>다음 모듈 자리</h2><p>새로 만들면 블록 하나가 여기에 붙습니다.</p></div>
        </div>
      </div>`;
  },
};
