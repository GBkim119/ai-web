// 사용자가 고른 성경 파일. 서버로 보내지 않고 이 기기의 IndexedDB에만 둡니다.
import { BOOKS } from './books.js';

const KEY = 'mine';
let cached;

function store(mode, work) {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open('ai-web-bible', 1);
    open.onupgradeneeded = () => open.result.createObjectStore('files');
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const tx = db.transaction('files', mode);
      const request = work(tx.objectStore('files'));
      tx.oncomplete = () => { db.close(); resolve(request.result); };
      tx.onabort = () => { db.close(); reject(tx.error); };
    };
  });
}

export async function loadMine() {
  if (cached === undefined) {
    try { cached = (await store('readonly', (files) => files.get(KEY))) ?? null; } catch { cached = null; }
  }
  return cached;
}

const isItem = (item) => Array.isArray(item) && item.length === 2 && item.every((part) => typeof part === 'string');
const isBook = (chapters, book) => Array.isArray(chapters) && chapters.length === book.count
  && chapters.every((chapter) => Array.isArray(chapter) && chapter.every(isItem));

function readJson(text) {
  let data;
  try { data = JSON.parse(text); } catch { return null; }
  const ok = data?.format === 'ai-web-bible' && data.version === 1 && BOOKS.every((book) => isBook(data.books?.[book.id], book));
  return ok ? data.books : null;
}

// 파일 하나에서 읽은 책들. 읽을 수 없으면 null
async function readFile(file) {
  if (!/\.docx$/i.test(file.name)) return readJson(await file.text());
  const { bookOf, readDocx } = await import('./docx.js');
  const book = bookOf(file.name);
  return book ? { [book.id]: await readDocx(file, book) } : null;
}

// 고른 파일들을 이미 있는 책에 더합니다. { added: 책 수, failed: 못 읽은 파일 이름, saved: 저장 여부 }
export async function importMine(files) {
  const added = {};
  const failed = [];
  for (const file of files) {
    let books = null;
    try { books = await readFile(file); } catch (error) { console.error('성경 파일:', error); }
    if (books) Object.assign(added, books);
    else failed.push(file.name.normalize('NFC'));
  }
  const count = Object.keys(added).length;
  if (!count) return { added: 0, failed, saved: false };

  const before = await loadMine();
  const data = { format: 'ai-web-bible', version: 1, name: '메시지', books: { ...before?.books, ...added } };
  cached = data;
  try {
    await store('readwrite', (all) => all.put(data, KEY));
    navigator.storage?.persist?.().catch(() => {});
    return { added: count, failed, saved: true };
  } catch {
    return { added: count, failed, saved: false };
  }
}

export const countMine = (mine) => BOOKS.filter((book) => mine?.books[book.id]).length;

export async function removeMine() {
  await store('readwrite', (files) => files.delete(KEY));
  cached = null;
}
