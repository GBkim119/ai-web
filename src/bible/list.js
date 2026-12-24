import { html, raw } from '../lib/html.js';
import { BOOKS, GROUPS, findBook, link } from './books.js';
import { settings } from './store.js';
import { closeLocked, hasLock } from './locked.js';
import { countMine, removeMine } from './mine.js';
import { loadMessage } from './text.js';
import { findPlace, search } from './search.js';
import { connect, credit, messageBox, versionButtons } from './parts.js';

const icon = raw('<svg viewBox="0 0 72 56" aria-hidden="true"><path fill="#111" d="M0 6q20-8 36 4 16-12 36-4v44q-20-8-36 4Q20 42 0 50z"/><path fill="#fff" d="M5 10q16-5 28 4v32q-13-8-28-3zM67 10q-16-5-28 4v32q13-8 28-3z"/></svg>');

const chapters = (book) => html`<div class="chapters">${Array.from({ length: book.count }, (_, i) => html`<a href="${link(book, i + 1)}" aria-label="${book.title} ${i + 1}장">${i + 1}</a>`)}</div>`;

const marked = (text, query) => text.split(query).map((part, i) => html`${i > 0 && html`<mark>${query}</mark>`}${part}`);

export const list = {
  title: '성경',
  render(el) {
    const last = findBook(settings.last?.book);
    let part = last?.part ?? '구약';
    let open = '';
    let query = '';
    let timer;
    let turn = 0;

    const books = () => html`
      <div class="choices" role="group" aria-label="구약과 신약">
        ${['구약', '신약'].map((name) => html`<button type="button" data-part="${name}" aria-pressed="${part === name}">${name}</button>`)}
      </div>
      ${GROUPS.filter((group) => group.part === part).map((group) => html`
        <h2>${group.name}</h2>
        <div class="books">${group.books.map((book) => html`<button type="button" data-book="${book.id}" aria-expanded="${open === book.id}">${book.title}</button>${open === book.id && chapters(book)}`)}</div>`)}`;

    const drawBooks = () => { el.querySelector('[data-books]').innerHTML = books(); };

    async function drawHits() {
      const mine = ++turn;
      const box = el.querySelector('[data-hits]');
      const word = query.trim();
      el.querySelector('[data-books]').hidden = !!word;
      if (!word) { box.innerHTML = ''; return; }
      const place = findPlace(word);
      const go = place && html`<a class="hit" href="${place.href}"><b>${place.title} 열기</b></a>`;
      if (settings.version === 'mine' && !(await loadMessage())) {
        if (mine === turn) box.innerHTML = html`${go}<p>메시지를 열면 메시지에서도 찾을 수 있습니다.</p>`;
        return;
      }
      box.innerHTML = html`${go}<p role="status">찾는 중입니다.</p>`;
      let result;
      try { result = await search(settings.version, word); } catch {
        if (mine === turn) box.innerHTML = html`${go}<p role="status">본문을 받지 못했습니다. 인터넷 연결을 확인하고 다시 찾아 주세요.</p>`;
        return;
      }
      if (mine !== turn) return;
      const { found, total } = result;
      box.innerHTML = html`${go}
        <h2 role="status">찾은 구절 ${total.toLocaleString('ko')}개${total > found.length && html` 중 앞의 ${found.length}개`}</h2>
        ${found.map((hit) => html`<a class="hit" href="${hit.href}"><b>${hit.title}</b><span>${marked(hit.text, word)}</span></a>`)}`;
    }

    async function draw() {
      const mine = settings.version === 'mine' ? await loadMessage().catch(() => null) : null;
      const count = countMine(mine);
      const start = last ? { book: last, chapter: settings.last.chapter } : { book: BOOKS[0], chapter: 1 };
      el.innerHTML = html`<div class="bible">
        <h1>성경</h1>
        <a class="resume" href="${link(start.book, start.chapter)}"><span>${last ? '이어 읽기' : '처음부터 읽기'}<strong>${start.book.title} ${start.chapter}장</strong></span>${icon}</a>
        ${versionButtons()}
        <p data-notice role="status"></p>
        ${settings.version === 'mine' && count < BOOKS.length && messageBox(count ? `메시지 ${count}권이 들어 있습니다` : undefined)}
        <input type="search" value="${query}" placeholder="낱말이나 주소, 예: 사랑, 요 3:16" aria-label="성경 검색" enterkeyhint="search">
        <div data-hits></div>
        <div data-books>${books()}</div>
        ${credit()}
        ${settings.version === 'mine' && mine && html`<p class="credit"><button type="button" data-remove>${hasLock ? '메시지 잠그기' : '이 기기에서 메시지 파일 지우기'}</button></p>`}
      </div>`;
      if (query) await drawHits();
    }

    connect(el, draw);
    const click = async (event) => {
      const button = event.target.closest('button');
      if (!button) return;
      const { part: nextPart, book } = button.dataset;
      if (nextPart) {
        part = nextPart;
        open = '';
        drawBooks();
        el.querySelector(`[data-part="${part}"]`).focus();
      } else if (book) {
        open = open === book ? '' : book;
        drawBooks();
        el.querySelector(`[data-book="${book}"]`).focus({ preventScroll: true });
      } else if ('remove' in button.dataset) {
        if (hasLock) closeLocked();
        else await removeMine();
        draw();
      }
    };
    const input = (event) => {
      if (event.target.type !== 'search') return;
      query = event.target.value;
      clearTimeout(timer);
      timer = setTimeout(drawHits, 250);
    };
    el.addEventListener('click', click);
    el.addEventListener('input', input);
    draw();
    return () => { clearTimeout(timer); turn += 1; };
  },
};
