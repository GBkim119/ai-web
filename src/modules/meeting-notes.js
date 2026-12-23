import { copy } from '../lib/copy.js';
import { html } from '../lib/html.js';

const PROMPT = `아래 회의 내용을 세 부분으로 나눠 정리해 줘.

1. 결정한 일
2. 할 일 (담당자와 기한을 함께 적기)
3. 아직 정하지 못한 일

회의 내용에 없는 것은 지어내지 말고 "언급 없음"이라고 적어 줘.

[회의 내용]
`;

export default {
  type: 'prompt',
  title: '회의록 정리',
  summary: '회의 내용을 결정한 일, 할 일, 담당자로 나눕니다.',
  color: 'black',
  sample: true,
  date: '2026-12-23',
  art: `<svg class="icon" viewBox="0 0 132 108" aria-hidden="true"><path d="M4 14l8 8 14-16M4 52l8 8 14-16" fill="none" stroke="#ff5a36" stroke-width="8"/><path d="M42 16h86M42 54h64M42 92h76" stroke="#fff" stroke-width="14"/><path d="M6 82h18v18H6z" fill="none" stroke="#cdbdff" stroke-width="6"/></svg>`,
  render(el) {
    el.innerHTML = html`
      <p>복사해서 쓰는 AI 채팅에 붙여 넣고, 맨 아래에 회의 내용을 이어 적으세요.</p>
      <pre>${PROMPT.trim()}</pre>
      <button type="button" class="button">프롬프트 복사</button>`;
    el.querySelector('button').addEventListener('click', (e) => copy(PROMPT, e.currentTarget));
  },
};
