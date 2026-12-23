// 게임별 최고 기록. 이 기기의 브라우저에만 저장됩니다.
export function best(name) {
  const key = `ai-web:${name}:best`;
  let value = 0;
  try { value = Number(localStorage.getItem(key)) || 0; } catch { /* 저장이 막힌 브라우저 */ }
  return {
    get: () => value,
    save(n) {
      if (n <= value) return false;
      value = n;
      try { localStorage.setItem(key, n); } catch { /* 이번 방문 동안만 기억합니다 */ }
      return true;
    },
  };
}
