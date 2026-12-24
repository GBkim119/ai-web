import { modules } from '../registry.js';
import { html } from '../lib/html.js';
import { block } from './block.js';

// 게임은 게임 탭에 따로 있으므로 뺍니다. 모두 보는 곳은 전체 탭(home)입니다.
export const modulesView = {
  title: '모듈',
  render(el) {
    el.innerHTML = html`
      <div class="intro"><h1>모듈</h1><p>게임을 뺀 도구, 프롬프트, 그림, 글입니다.</p></div>
      <div class="board">${modules.filter((m) => m.type !== 'game').map(block)}</div>`;
  },
};
