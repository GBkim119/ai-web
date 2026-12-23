// src/modules 안의 파일을 모두 읽어 목록으로 만듭니다. 새 모듈을 등록하는 코드는 따로 없습니다.
export const TYPES = { game: '게임', tool: '도구', prompt: '프롬프트', gallery: '갤러리', post: '글' };
export const COLORS = ['blue', 'black', 'lilac', 'orange', 'yellow'];

const files = import.meta.glob('./modules/*.js', { eager: true, import: 'default' });

function problem(m) {
  if (!m) return 'export default가 없습니다';
  if (!m.title || !m.summary) return 'title과 summary가 필요합니다';
  if (!Object.hasOwn(TYPES, m.type)) return `type은 ${Object.keys(TYPES).join(', ')} 중 하나여야 합니다`;
  if (!COLORS.includes(m.color)) return `color는 ${COLORS.join(', ')} 중 하나여야 합니다`;
  if (typeof m.render !== 'function') return 'render(el) 함수가 필요합니다';
  return '';
}

export const modules = Object.entries(files)
  .map(([path, m]) => ({ path, m, id: path.split('/').pop().replace('.js', '') }))
  .filter(({ path, m }) => {
    const why = problem(m);
    if (why) console.error(`${path}: ${why}`);
    return !why;
  })
  .map(({ m, id }) => ({ ...m, id }))
  .sort((a, b) =>
    Number(!!b.pinned) - Number(!!a.pinned)
    || (b.date ?? '').localeCompare(a.date ?? '')
    || a.id.localeCompare(b.id));

export const findModule = (id) => modules.find((m) => m.id === id);
