import { TYPES, modules } from '../registry.js';
import { html, raw } from '../lib/html.js';
import { block } from './block.js';

export const detail = (m) => ({
  title: m.title,
  render(el) {
    const isGame = m.type === 'game';
    const others = modules.filter((o) => o.id !== m.id).slice(0, 3);
    el.innerHTML = html`
      <a class="back" href="${isGame ? '#games' : '#modules'}">${isGame ? '← 게임 전체' : '← 모듈 전체'}</a>
      <article>
        ${isGame ? html`<h1 class="game-title">${m.title}</h1>` : html`<div class="hero ${m.color}">
          <div class="words">
            <p class="kind">${TYPES[m.type]}${m.sample && html`<span class="sample">예시</span>`}</p>
            <h1>${m.title}</h1>
            <p>${m.summary}</p>
          </div>
          ${m.art && raw(m.art)}
        </div>`}
        <div class="body"></div>
      </article>
      ${others.length > 0 && html`<h2 class="more">다른 모듈</h2><div class="board small">${others.map((o) => block({ ...o, art: '', wide: false }))}</div>`}`;
    const body = el.querySelector('.body');
    try {
      return m.render(body); // 함수를 돌려주면 화면을 떠날 때 부릅니다.
    } catch (error) {
      console.error(`모듈 ${m.id}:`, error);
      body.innerHTML = '<p>이 모듈을 여는 중에 문제가 생겼습니다. 다른 모듈은 그대로 쓸 수 있습니다.</p>';
    }
  },
});
