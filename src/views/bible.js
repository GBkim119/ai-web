import { findBook } from '../bible/books.js';
import { list } from '../bible/list.js';
import { reader } from '../bible/reader.js';

// 주소: #bible, #bible-<책>-<장>, #bible-<책>-<장>-<절>. 맞지 않으면 undefined
export function bible(name) {
  if (name === 'bible') return list;
  const match = name.match(/^bible-(\w+)-(\d+)(?:-(\d+))?$/);
  const book = match && findBook(match[1]);
  const chapter = Number(match?.[2]);
  if (!book || chapter < 1 || chapter > book.count) return undefined;
  return reader(book, chapter, Number(match[3] ?? 0));
}
