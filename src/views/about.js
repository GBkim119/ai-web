import { html } from '../lib/html.js';

export const about = {
  title: '소개',
  render(el) {
    el.innerHTML = html`
      <article class="page">
        <h1>소개</h1>
        <p>ai제작은 AI로 만든 것과 AI를 쓰는 방법을 모아 두는 곳입니다.</p>
        <p>도구, 게임, 프롬프트, 그림, 글이 각각 블록 하나로 올라옵니다. 블록을 누르면 바로 써 보거나 읽을 수 있습니다.</p>
        <p><a href="#home">모듈 보러 가기</a></p>
      </article>`;
  },
};
