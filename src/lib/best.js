// 게임별 최고 기록. 기기마다 다르면 높은 쪽을 남깁니다.
import { createSave } from './save.js';

// 로그인 기능이 생기기 전에 기기에 저장한 기록을 새 자리로 옮깁니다.
function moveOld(name) {
  try {
    const old = `ai-web:${name}:best`;
    const data = Number(localStorage.getItem(old));
    if (data) localStorage.setItem(`ai-web:save:guest:${name}-best`, JSON.stringify({ data, at: Date.now() }));
    localStorage.removeItem(old);
  } catch { /* 저장이 막힌 브라우저 */ }
}

export function best(name) {
  moveOld(name);
  const save = createSave(`${name}-best`, { initial: 0, merge: Math.max });
  return {
    get: save.get,
    watch: save.watch,
    save(n) {
      if (n <= save.get()) return false;
      save.set(n);
      return true;
    },
  };
}
