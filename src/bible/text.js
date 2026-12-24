// 번역본마다 다른 자료를 같은 모양으로 바꿉니다: { label, first, text } 또는 { heading }
import { hasLock, loadLocked } from './locked.js';
import { loadMine } from './mine.js';

export const VERSIONS = { krv: '개역한글', mine: '메시지' };

export const loadMessage = hasLock ? loadLocked : loadMine;

const books = new Map();

function krv(id) {
  if (!books.has(id)) {
    const loading = fetch(`${import.meta.env.BASE_URL}bible/krv/${id}.json`).then((response) => {
      if (!response.ok) throw new Error(`${id}: ${response.status}`);
      return response.json();
    });
    loading.catch(() => books.delete(id));
    books.set(id, loading);
  }
  return books.get(id);
}

// 앞 절에 합쳐진 절은 빈 글자로 들어 있어서 "12-13"처럼 묶습니다.
function krvItems(verses) {
  const items = [];
  verses.forEach((text, i) => {
    if (text) items.push({ first: i + 1, last: i + 1, text });
    else items.at(-1).last = i + 1;
  });
  return items.map((item) => ({ ...item, label: item.first === item.last ? `${item.first}` : `${item.first}-${item.last}` }));
}

function mineItems(chapter) {
  return chapter.map(([label, text]) => {
    if (label === 'h') return { heading: text };
    const [first, last = first] = label.split('-').map(Number);
    return { label, text, first, last };
  });
}

// 본문이 아직 없으면(메시지가 잠겨 있거나 파일을 고르지 않은 책) null
export async function loadBook(version, book) {
  if (version === 'krv') return (await krv(book.id)).map(krvItems);
  const mine = await loadMessage();
  return mine?.books[book.id]?.map(mineItems) ?? null;
}
