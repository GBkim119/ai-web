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
const isBook = (book, chapters) => Array.isArray(book) && book.length === chapters.count
  && book.every((chapter) => Array.isArray(chapter) && chapter.every(isItem));

function check(text) {
  let data;
  try { data = JSON.parse(text); } catch { return null; }
  const ok = data?.format === 'ai-web-bible' && data.version === 1 && BOOKS.every((book) => isBook(data.books?.[book.id], book));
  return ok ? data : null;
}

// 저장까지 되면 'saved', 이번 방문에만 쓸 수 있으면 'temporary', 다른 파일이면 'wrong'
export async function importMine(file) {
  const data = check(await file.text());
  if (!data) return 'wrong';
  cached = data;
  try {
    await store('readwrite', (files) => files.put(data, KEY));
    navigator.storage?.persist?.().catch(() => {});
    return 'saved';
  } catch {
    return 'temporary';
  }
}

export async function removeMine() {
  await store('readwrite', (files) => files.delete(KEY));
  cached = null;
}
