import { BOOKS, link } from './books.js';
import { loadBook } from './text.js';

const LIMIT = 100;

// "요 3:16", "요한복음 3장", "창1" 같은 주소를 읽습니다.
export function findPlace(query) {
  const match = query.replace(/\s+/g, '').match(/^(\d?[가-힣]+?)(\d+)(?:(?:장|편|:)(?:(\d+)절?)?)?$/);
  if (!match) return null;
  const book = BOOKS.find(({ title, short }) => title === match[1] || short === match[1]);
  const chapter = Number(match[2]);
  if (!book || chapter < 1 || chapter > book.count) return null;
  return { href: link(book, chapter, match[3]), title: `${book.title} ${chapter}장${match[3] ? ` ${match[3]}절` : ''}` };
}

export async function search(version, query) {
  const books = await Promise.all(BOOKS.map((book) => loadBook(version, book)));
  const found = [];
  let total = 0;
  books.forEach((chapters, b) => chapters?.forEach((items, c) => items.forEach(({ text, label, first }) => {
    if (!text?.includes(query)) return;
    total += 1;
    if (found.length < LIMIT) found.push({ title: `${BOOKS[b].title} ${c + 1}:${label}`, href: link(BOOKS[b], c + 1, first), text });
  })));
  return { found, total };
}
