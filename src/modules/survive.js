import { mountSurvive } from '../games/survive/index.js';

const slime = (x, y, a, b) => `<g transform="translate(${x} ${y})"><path d="M-36 0C-40-44-20-60 0-60S40-44 36 0Z" fill="${a}"/><path d="M12-58C32-52 38-30 36 0H16C24-20 24-40 12-58Z" fill="${b}"/><circle cx="-12" cy="-30" r="8" fill="#fff"/><circle cx="10" cy="-30" r="8" fill="#fff"/><circle cx="-10" cy="-28" r="4"/><circle cx="12" cy="-28" r="4"/></g>`;

export default {
  type: 'game',
  title: '몰려오는 적 버티기',
  summary: '피하기만 하면 공격은 자동입니다. 능력을 골라 골렘 왕까지 버티세요.',
  color: 'lilac',
  wide: true,
  pinned: true,
  date: '2026-12-23',
  art: `<svg viewBox="0 0 320 300" aria-hidden="true">${slime(48, 110, '#ff5a36', '#c93d1d')}${slime(278, 130, '#1f3fff', '#152cb8')}${slime(44, 276, '#1f3fff', '#152cb8')}${slime(276, 290, '#ff5a36', '#c93d1d')}<circle cx="160" cy="165" r="104" fill="none" stroke="#fff" stroke-width="8" stroke-dasharray="120 43"/><g transform="translate(160 235) scale(2.3)"><path d="M-11-9h8V1h-8zM3-9h8V1H3z"/><path d="M-15-26h30v19h-30z" fill="#1f3fff"/><path d="M5-26h10v19H5z" fill="#152cb8"/><rect x="-20" y="-24" width="6" height="13" rx="3" fill="#fff"/><rect x="14" y="-24" width="6" height="13" rx="3" fill="#d9d9d9"/><rect x="-18" y="-50" width="36" height="26" rx="6" fill="#fff"/><rect x="-12" y="-43" width="25" height="12" rx="4"/><circle cx="-5" cy="-37" r="3" fill="#ffd21f"/><circle cx="6" cy="-37" r="3" fill="#ffd21f"/><path d="M-1.5-58h3v9h-3z"/><circle cy="-59" r="4" fill="#ff5a36"/></g></svg>`,
  render: mountSurvive,
};
