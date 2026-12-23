import { html } from '../lib/html.js';

export const missing = {
  title: '없는 화면',
  render(el) {
    el.innerHTML = html`
      <article class="page">
        <h1>찾는 화면이 없습니다</h1>
        <p>주소가 바뀌었거나 지워진 모듈입니다.</p>
        <p><a href="#home">모듈 전체 보기</a></p>
      </article>`;
  },
};
