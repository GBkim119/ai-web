// 저장 칸. 로그인하면 계정에, 아니면 이 기기에만 저장됩니다.
//
//   const progress = createSave('my-game', { initial: { level: 1 } });
//   progress.get();  progress.set({ level: 2 });  progress.watch(() => 다시 그리기);
//
// merge(a, b)를 주면 두 기기의 값이 다를 때 그 결과를 씁니다. 없으면 나중에 저장한 값을 씁니다.
// 로그인 전에 기기에 저장한 값은 로그인할 때 계정으로 옮깁니다.
import { account, updateCloud, watchAccount } from '../account/account.js';

const saves = new Map();
const keyOf = (owner, name) => `ai-web:save:${owner}:${name}`;
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const memory = new Map(); // 저장이 막힌 브라우저에서는 이번 방문 동안만 기억합니다.

function read(owner, name) {
  const key = keyOf(owner, name);
  if (memory.has(key)) return memory.get(key);
  try { return JSON.parse(localStorage.getItem(key)) ?? undefined; } catch { return undefined; }
}

function write(owner, name, entry) {
  const key = keyOf(owner, name);
  try {
    entry ? localStorage.setItem(key, JSON.stringify(entry)) : localStorage.removeItem(key);
    memory.delete(key);
  } catch { memory.set(key, entry); }
}

export function createSave(name, { initial = null, merge } = {}) {
  if (!/^[a-z0-9-]+$/.test(name)) throw new Error(`저장 이름은 영문 소문자, 숫자, -만 됩니다: ${name}`);
  if (saves.has(name)) throw new Error(`이미 쓰는 저장 이름입니다: ${name}`);
  const watchers = new Set();
  const owner = () => account.uid ?? 'guest';
  const tell = () => { for (const fn of watchers) fn(); };
  let running = false;
  let again = false;

  const join = (a, b) => {
    if (!a || !b) return a ?? b;
    if (merge) return { data: merge(a.data, b.data), at: Math.max(a.at, b.at) };
    return a.at >= b.at ? a : b;
  };

  async function sync() {
    if (!account.user) return;
    if (running) { again = true; return; }
    running = true;
    again = false;
    const { uid } = account.user;
    try {
      let guest;
      const result = await updateCloud(name, (server) => {
        guest = read('guest', name);
        const mine = join(read(uid, name), server);
        // merge가 없으면 계정에 있던 값을 지키고, 계정이 비었을 때만 기기 값을 옮깁니다.
        if (mine && !merge) guest = undefined;
        return join(mine, guest);
      });
      if (guest && same(guest, read('guest', name))) write('guest', name);
      const latest = join(read(uid, name), result); // 올리는 사이에 새로 저장했을 수 있습니다.
      if (latest) write(uid, name, latest);
      if (!same(latest, result)) again = true;
      save.error = false;
    } catch (error) {
      console.error(`저장 ${name}:`, error); // 기기에는 남아 있고 다음에 다시 올립니다.
      save.error = true;
    }
    running = false;
    tell();
    if (again) sync();
  }

  const save = {
    error: false,
    get: () => read(owner(), name)?.data ?? initial,
    set(data) {
      write(owner(), name, { data, at: Date.now() });
      tell();
      sync();
    },
    watch(fn) {
      watchers.add(fn);
      return () => watchers.delete(fn);
    },
    sync,
  };

  watchAccount(() => { tell(); sync(); });
  saves.set(name, save);
  return save;
}

export const hasSaveError = () => [...saves.values()].some((s) => s.error);
export const syncAll = () => Promise.all([...saves.values()].map((s) => s.sync()));
addEventListener('online', syncAll);
