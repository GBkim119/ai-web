import { html } from '../lib/html.js';

// 구글 로그인을 연결하기 전까지 보여 주는 안내 화면입니다.
export const account = {
  title: '로그인',
  render(el) {
    el.innerHTML = html`
      <article class="page">
        <h1>로그인</h1>
        <p><strong>아직 로그인할 수 없습니다.</strong> 구글 계정 로그인을 준비하고 있습니다.</p>
        <p>로그인하지 않아도 모든 메뉴를 쓸 수 있습니다. 게임 최고 기록은 지금 쓰는 기기에만 저장됩니다.</p>
      </article>`;
  },
};
