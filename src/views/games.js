import { modules } from '../registry.js';
import { html } from '../lib/html.js';
import { block } from './block.js';

export const games = {
  title: '게임',
  render(el) {
    const list = modules.filter((m) => m.type === 'game');
    el.innerHTML = html`
      <div class="intro"><h1>게임</h1><p>설치 없이 휴대폰과 컴퓨터에서 바로 할 수 있습니다.</p></div>
      <div class="board">
        ${list.map(block)}
        <div class="block empty"><h2>다음 게임 자리</h2><p>새 게임을 만들면 여기에 붙습니다.</p></div>
      </div>`;
  },
};
