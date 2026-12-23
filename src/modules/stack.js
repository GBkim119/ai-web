import { mountStack } from '../games/stack/index.js';

export default {
  type: 'game',
  title: '블록 쌓기',
  summary: '타이밍을 맞춰 탭하면 블록이 한 층씩 올라갑니다.',
  color: 'yellow',
  wide: true,
  pinned: true,
  date: '2026-12-23',
  art: `<svg viewBox="0 0 320 300" aria-hidden="true"><path d="M30 246h230v50H30z" fill="#111"/><path d="M50 196h190v50H50z" fill="#1f3fff"/><path d="M50 232h190v14H50z" fill="#152cb8"/><path d="M72 146h168v50H72z" fill="#ff5a36"/><path d="M72 182h168v14H72z" fill="#c93d1d"/><path d="M72 96h140v50H72z" fill="#fff"/><path d="M72 132h140v14H72z" fill="#d9d9d9"/><path d="M150 16h140v50H150z" fill="#1f3fff"/><path d="M150 52h140v14H150z" fill="#152cb8"/><path d="M130 41H84M104 21L84 41l20 20" fill="none" stroke="#111" stroke-width="9"/></svg>`,
  render: mountStack,
};
