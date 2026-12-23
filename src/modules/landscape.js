const scene = `<svg class="flush" viewBox="0 0 400 190" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><circle cx="292" cy="66" r="44" fill="#ff5a36"/><path d="M0 120Q90 50 190 112T400 84V190H0Z" fill="#8e76e8"/><path d="M0 156Q120 92 230 146T400 130V190H0Z" fill="#1f3fff"/><path d="M0 178Q150 140 400 172V190H0Z" fill="#111"/></svg>`;

export default {
  type: 'gallery',
  title: '언덕 위의 해',
  summary: '그림이 올라올 갤러리 자리입니다.',
  color: 'lilac',
  sample: true,
  date: '2026-12-23',
  art: scene,
  render(el) {
    el.innerHTML = '<p>AI로 그린 그림과 그때 쓴 문장을 함께 올리는 자리입니다. 위 그림은 견본으로 그려 둔 것입니다.</p>';
  },
};
