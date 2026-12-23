export default {
  type: 'post',
  title: '처음 만드는 AI 챗봇, 어디서 시작할까',
  summary: '만들기 전에 정해 두면 좋은 세 가지입니다.',
  color: 'orange',
  sample: true,
  date: '2026-12-23',
  art: `<svg class="icon" viewBox="0 0 132 108" aria-hidden="true"><path d="M0 0h92v52H30L14 68V52H0z" fill="#fff"/><path d="M40 44h92v46h-14v18l-18-18H40z" fill="#111"/><path d="M60 67h10M81 67h10M102 67h10" stroke="#ff5a36" stroke-width="10"/></svg>`,
  render(el) {
    el.innerHTML = `
      <h2>한 가지 일만 정하기</h2>
      <p>무엇이든 답하는 챗봇보다 한 가지를 잘하는 챗봇이 만들기도 쉽고 확인하기도 쉽습니다. “영업시간과 위치를 알려 주는 챗봇”처럼 한 문장으로 적어 보세요.</p>
      <h2>모를 때 할 말 정하기</h2>
      <p>답을 모르는데도 그럴듯하게 말하는 것이 가장 큰 문제입니다. 모르면 모른다고 말하고 어디에 물어보면 되는지 알려 주도록 미리 적어 둡니다.</p>
      <h2>질문 열 개로 시험하기</h2>
      <p>실제로 받을 만한 질문을 열 개 적고, 지시문을 고칠 때마다 같은 질문으로 다시 확인합니다.</p>`;
  },
};
