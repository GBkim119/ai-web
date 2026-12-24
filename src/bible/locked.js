// 사이트에 잠긴 채로 올라간 메시지 본문. lock.json이 null이면 아직 올리지 않은 것입니다.
import { gunzipSync, strFromU8 } from 'fflate';
import lock from './lock.json';
import { decrypt, unlock } from './vault.js';

export const hasLock = lock !== null;

// 본문 열쇠는 창을 닫으면 사라지는 곳에만 둡니다. 암호는 저장하지 않습니다.
const KEY = 'ai-web:bible:key';
let key = null;
let books;
try { key = sessionStorage.getItem(KEY); } catch { /* 저장이 막힌 브라우저 */ }

export function closeLocked() {
  key = null;
  books = undefined;
  try { sessionStorage.removeItem(KEY); } catch { /* 저장한 것이 없습니다 */ }
}

async function open() {
  const response = await fetch(`${import.meta.env.BASE_URL}bible/message.bin`);
  if (!response.ok) throw new Error(`메시지 본문: ${response.status}`);
  const data = await response.arrayBuffer();
  let plain;
  // 본문을 새로 잠그면 예전 열쇠로는 열리지 않으므로 다시 암호를 받습니다.
  try { plain = await decrypt(lock, key, data); } catch { closeLocked(); return null; }
  return { books: JSON.parse(strFromU8(gunzipSync(plain))) };
}

// 잠겨 있으면 null
export async function loadLocked() {
  if (!key) return null;
  if (!books) {
    const loading = open();
    books = loading;
    loading.catch(() => { if (books === loading) books = undefined; });
  }
  return books;
}

export async function openLocked(password) {
  const found = await unlock(lock, password);
  if (!found) return false;
  key = found;
  books = undefined;
  try { sessionStorage.setItem(KEY, key); } catch { /* 이번 화면에서만 열려 있습니다 */ }
  return true;
}
