// 읽던 곳, 글자 크기, 번역본, 표시한 절. 이 기기의 브라우저에만 저장됩니다.
const KEY = 'ai-web:bible';
const saved = { version: 'krv', size: 19, last: null, marks: {} };
try { Object.assign(saved, JSON.parse(localStorage.getItem(KEY))); } catch { /* 저장이 막힌 브라우저 */ }

export const settings = saved;

export function save(changes) {
  Object.assign(saved, changes);
  try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch { /* 이번 방문 동안만 기억합니다 */ }
}

const place = (version, book, chapter) => `${version}:${book.id}:${chapter}`;

export const marksOf = (...at) => new Set(saved.marks[place(...at)]);

export function saveMarks(marks, ...at) {
  const all = { ...saved.marks };
  if (marks.size) all[place(...at)] = [...marks];
  else delete all[place(...at)];
  save({ marks: all });
}
