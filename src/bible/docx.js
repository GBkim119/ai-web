// 워드 파일(docx) 한 권을 { id, chapters }로 바꿉니다. chapters의 모양은 README에 있습니다.
import { strFromU8, unzipSync } from 'fflate';
import { BOOKS } from './books.js';

const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const CHAPTER = /^(?:[가-힣]{1,7}\s+)?(?:제\s*)?(\d+)\s*[장편](?:\s*[\d０-９]+\s*[독돋])?$/;
const VERSES = /^(\d+)(?:\s*[-~–—‐‑−]\s*(\d+))?\s*절?$/;
const LEAD = /^(\d+(?:\s*[-~–—‐‑−]\s*\d+)?)\s+(?=\D)/;

const label = (match) => match[1] + (match[2] ? `-${match[2]}` : '');
const isVerse = (item) => item && item[0] !== 'h';

// "창세기.docx", "아가서.docx", "예레미야 애가 (1).docx"
export function bookOf(fileName) {
  const name = fileName.normalize('NFC').replace(/\.docx$/i, '').replace(/\s*\(\d+\)$|\s+\d+$/, '').replace(/\s/g, '');
  return BOOKS.find(({ title }) => title === name || `${title}서` === name);
}

function linesOf(bytes) {
  const files = unzipSync(bytes, { filter: (file) => file.name === 'word/document.xml' });
  const xml = new DOMParser().parseFromString(strFromU8(files['word/document.xml']), 'application/xml');
  return [...xml.getElementsByTagNameNS(W, 'p')].flatMap((paragraph) => {
    let text = '';
    for (const node of paragraph.getElementsByTagNameNS(W, '*')) {
      if (node.localName === 't') text += node.textContent;
      else if (node.localName === 'br' || node.localName === 'cr') text += '\n';
      else if (node.localName === 'tab') text += '\t';
    }
    return text.split('\n');
  }).map((line) => line.normalize('NFC').replace(/[\u2002\u2003\u00a0]/g, ' ').trim()).filter((line) => line && !/^탭 \d+$/.test(line));
}

export function parseLines(lines, book) {
  const all = [...lines];
  if (book.count === 1 && !all.some((line) => CHAPTER.test(line))) {
    all.splice(VERSES.test(all[1]) && !VERSES.test(all[0]) ? 1 : 0, 0, '1장');
  }
  const chapters = [];
  let chapter;
  let before = []; // 다음 장 앞에 놓인 소제목

  all.forEach((line, i) => {
    let match = line.match(CHAPTER);
    if (match) {
      if (Number(match[1]) !== chapters.length + 1) throw new Error(`${book.title}: ${line}`);
      chapter = before.map((text) => ['h', text]);
      chapters.push(chapter);
      before = [];
      return;
    }
    if (!chapter) {
      if (line.replace(/\s/g, '') !== book.title) before.push(line);
      return;
    }
    match = line.match(VERSES);
    if (match) { chapter.push([label(match), '']); return; }

    const current = chapter.at(-1);
    match = line.match(LEAD);
    if (match) {
      const verses = label(match[1].match(VERSES));
      const last = Number(chapter.findLast(isVerse)?.[0].split('-').at(-1) ?? 0);
      if (parseInt(verses, 10) === last + 1) { chapter.push([verses, line.slice(match[0].length)]); return; }
    }

    const next = all[i + 1] ?? '';
    const waiting = isVerse(current) && !current[1]; // 절 번호 바로 다음 줄은 언제나 본문
    const isHeading = !waiting && line.length <= 45 && (VERSES.test(next) || CHAPTER.test(next)) && !/[.!?,”’"…:;]$/.test(line);
    if (isHeading && CHAPTER.test(next)) before.push(line);
    else if (isHeading || !isVerse(current)) chapter.push(['h', line]);
    else current[1] += (current[1] ? '\n' : '') + line;
  });

  if (chapters.length !== book.count) throw new Error(`${book.title}: ${chapters.length}장`);
  return chapters.map((items) => items.map(([verses, text]) => (
    // 본문 없이 번호만 있으면 소제목입니다(잠언의 서른 가지 교훈).
    verses !== 'h' && !text && !verses.includes('-') ? ['h', verses] : [verses, text.replace(/ {2,}/g, ' ')]
  )));
}

export const readDocx = async (file, book) => parseLines(linesOf(new Uint8Array(await file.arrayBuffer())), book);
