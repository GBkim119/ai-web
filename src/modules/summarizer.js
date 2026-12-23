export default {
  type: 'tool',
  title: '긴 글 요약기',
  summary: '글을 붙여 넣으면 세 줄로 줄여 줍니다.',
  color: 'blue',
  wide: true,
  pinned: true,
  sample: true,
  date: '2026-12-23',
  art: `<svg viewBox="0 0 320 300" aria-hidden="true"><rect x="20" y="10" width="170" height="230" rx="6" fill="#fff"/><path d="M42 44h126M42 68h110M42 92h126M42 116h92M42 140h126M42 164h118M42 188h126M42 212h70" stroke="#b9c4ff" stroke-width="12"/><rect x="134" y="140" width="176" height="150" rx="6" fill="#ff5a36"/><path d="M156 179h130M156 215h104M156 251h120" stroke="#fff" stroke-width="18"/></svg>`,
  render(el) {
    el.innerHTML = '<p>요약 기능은 아직 연결하지 않았습니다. 지금은 모듈이 들어갈 자리만 보여 줍니다.</p>';
  },
};
