// 사이트에 잠긴 채로 올라간 메시지 본문. lock.json이 null이면 아직 올리지 않은 것입니다.
import { gunzipSync, strFromU8 } from 'fflate';
import lock from './lock.json';
import { decrypt, unlock } from './vault.js';

export const hasLock = lock !== null;

// 암호는 저장하지 않고, 본문 열쇠만 연 날짜와 함께 이 기기에 둡니다. 날짜가 바뀌면 지우고 다시 암호를 받습니다.
const KEY = 'ai-web:bible:key';
const today = () => new Date().toDateString();
let opened = null; // { key, day }
let canSave = true;
let books;

export function closeLocked() {
  opened = null;
  books = undefined;
  try { localStorage.removeItem(KEY); } catch { /* 저장한 것이 없습니다 */ }
}

// 오늘 연 열쇠. 없거나 날짜가 지났으면 null
function currentKey() {
  // 다른 창에서 열거나 잠근 것도 따르도록 매번 저장된 값을 봅니다.
  if (canSave) try { opened = JSON.parse(localStorage.getItem(KEY)); } catch { /* 저장이 막힌 브라우저 */ }
  if (opened?.day === today()) return opened.key;
  closeLocked();
  return null;
}

// 화면을 켜 둔 채 날짜가 바뀌었으면, 돌아왔을 때 알려 줍니다.
export function onExpire(callback) {
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && opened && !currentKey()) callback();
  });
}

async function open(key) {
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
  const key = currentKey();
  if (!key) return null;
  if (!books) {
    const loading = open(key);
    books = loading;
    loading.catch(() => { if (books === loading) books = undefined; });
  }
  return books;
}

export async function openLocked(password) {
  const found = await unlock(lock, password);
  if (!found) return false;
  opened = { key: found, day: today() };
  books = undefined;
  try { localStorage.setItem(KEY, JSON.stringify(opened)); } catch { canSave = false; /* 이번 화면에서만 열려 있습니다 */ }
  return true;
}
