// 메시지 본문을 잠가서 사이트에 올릴 파일을 만듭니다. 잠그지 않은 본문은 저장소에 넣지 마세요.
//   node scripts/lock-message.mjs <잠금 코드> <메시지-성경.json 경로>
import { readFileSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { seal } from '../src/bible/vault.js';

const [code, source] = process.argv.slice(2);
const { books } = JSON.parse(readFileSync(source, 'utf8'));
const { lock, data } = await seal(code, gzipSync(JSON.stringify(books), { level: 9 }));
writeFileSync(new URL('../public/bible/message.bin', import.meta.url), data);
writeFileSync(new URL('../src/bible/lock.json', import.meta.url), `${JSON.stringify(lock, null, 2)}\n`);
console.log(`${Object.keys(books).length}권, ${data.length}바이트`);
