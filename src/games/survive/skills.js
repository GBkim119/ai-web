// 레벨업 때 고르는 무기와 능력. 새 능력은 여기에 추가하고, 무기라면 weapons.js에 동작을 만듭니다.
export const MAX = 5;

export const SKILLS = {
  blaster: { name: '레이저', weapon: true, text: ['가까운 적을 쏩니다', '피해가 커집니다', '두 발씩 쏩니다', '적을 하나 꿰뚫습니다', '세 발씩, 둘을 꿰뚫습니다'] },
  orbit: { name: '도는 톱니', weapon: true, text: ['톱니 2개가 주위를 돕니다', '피해가 커집니다', '톱니가 3개가 됩니다', '톱니가 4개가 됩니다', '톱니가 5개가 됩니다'] },
  bolt: { name: '번개', weapon: true, text: ['적 하나에게 번개가 칩니다', '번개가 두 번 칩니다', '피해가 커집니다', '번개가 세 번 칩니다', '번개가 네 번 칩니다'] },
  wave: { name: '충격파', weapon: true, text: ['주위의 적을 밀어냅니다', '피해가 커집니다', '더 넓게 퍼집니다', '더 자주 터집니다', '더 넓고 강해집니다'] },
  power: { name: '강한 출력', text: Array(MAX).fill('모든 피해 +15%') },
  haste: { name: '빠른 충전', text: Array(MAX).fill('공격 간격 -8%') },
  speed: { name: '빠른 바퀴', text: Array(MAX).fill('이동 속도 +8%') },
  armor: { name: '튼튼한 몸', text: Array(MAX).fill('최대 체력 +20, 체력 20 회복') },
  magnet: { name: '자석', text: Array(MAX).fill('보석을 더 멀리서 끌어옵니다') },
};

export const REPAIR = 'repair';
const WEAPON_LIMIT = 3; // 판마다 조합이 달라지도록 무기는 셋까지만

export function info(game, id) {
  if (id === REPAIR) return { name: '수리', text: '체력을 40 회복합니다', level: 0 };
  const level = (game.skills[id] ?? 0) + 1;
  return { name: SKILLS[id].name, text: SKILLS[id].text[level - 1], level };
}

export function offer(game) {
  const owned = Object.keys(game.skills);
  const weapons = owned.filter((id) => SKILLS[id].weapon).length;
  const pool = Object.keys(SKILLS).filter((id) => {
    if (!weapons) return SKILLS[id].weapon; // 첫 선택은 무기
    if ((game.skills[id] ?? 0) >= MAX) return false;
    return owned.includes(id) || !SKILLS[id].weapon || weapons < WEAPON_LIMIT;
  });
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(game.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.length ? pool.slice(0, 3) : [REPAIR];
}

export function learn(game, id) {
  const p = game.player;
  if (id === REPAIR) p.hp = Math.min(p.maxHp, p.hp + 40);
  else game.skills[id] = (game.skills[id] ?? 0) + 1;
  if (id === 'armor') { p.maxHp += 20; p.hp += 20; }
}
