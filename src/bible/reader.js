import { html } from '../lib/html.js';
import { link, step } from './books.js';
import { loadBook, VERSIONS } from './text.js';
import { marksOf, save, saveMarks, settings } from './store.js';
import { connect, credit, messageBox, versionButtons } from './parts.js';

const turnLink = (to, text) => (to ? html`<a class="button" href="${link(to.book, to.chapter)}">${text}<small>${to.book.title} ${to.chapter}장</small></a>` : html`<span></span>`);

export const reader = (book, chapter, verse) => ({
  title: `${book.title} ${chapter}장`,
  render(el) {
    let items = [];
    let marks = new Set();
    let target = verse;
    let left = false;
    save({ last: { book: book.id, chapter } });

    const line = (item, i) => (item.heading
      ? html`<h2>${item.heading}</h2>`
      : html`<button type="button" data-item="${i}" aria-pressed="${marks.has(item.first)}"><sup>${item.label}</sup>${item.text}</button>`);

    async function draw() {
      const { version } = settings;
      let body;
      let ready = false;
      try {
        const chapters = await loadBook(version, book);
        if (left || version !== settings.version) return;
        items = chapters?.[chapter - 1] ?? [];
        marks = marksOf(version, book, chapter);
        ready = !!chapters;
        body = chapters ? items.map(line) : messageBox(`${book.title} 메시지 파일을 골라 주세요`);
      } catch (error) {
        if (left) return;
        console.error('성경 본문:', error);
        body = html`<p>본문을 받지 못했습니다. 인터넷 연결을 확인해 주세요.</p><button type="button" class="button" data-retry>다시 받기</button>`;
      }
      el.innerHTML = html`<div class="bible">
        <div class="readbar">
          <a href="#bible" aria-label="책 목록으로">‹ <strong>${book.title} ${chapter}장</strong></a>
          <button type="button" data-size="-2" aria-label="글자 작게">가−</button>
          <button type="button" data-size="2" aria-label="글자 크게">가+</button>
        </div>
        <h1 class="skip">${book.title} ${chapter}장, ${VERSIONS[version]}</h1>
        ${versionButtons()}
        <p data-notice role="status"></p>
        <article class="scripture" style="--size:${settings.size}px">${body}</article>
        <div class="turn">${turnLink(step(book, chapter, -1), '이전')}${turnLink(step(book, chapter, 1), '다음')}</div>
        ${ready && credit()}
        <div class="marktools" hidden><span role="status"></span><button type="button" data-copy>복사</button><button type="button" data-clear>표시 지우기</button></div>
      </div>`;
      if (target && ready) {
        const i = items.findIndex((item) => item.first <= target && target <= item.last);
        const found = el.querySelector(`[data-item="${i}"]`);
        found?.classList.add('found');
        found?.scrollIntoView({ block: 'center' });
        target = 0;
      }
    }

    const tools = () => el.querySelector('.marktools');
    const say = (text) => { tools().querySelector('span').textContent = text; };

    function showMarks() {
      for (const button of el.querySelectorAll('[data-item]')) button.setAttribute('aria-pressed', marks.has(items[button.dataset.item].first));
      tools().hidden = !marks.size;
      say(`${marks.size}곳 표시됨`);
      saveMarks(marks, settings.version, book, chapter);
    }

    async function copy() {
      const text = items.filter((item) => marks.has(item.first)).map((item) => `${book.title} ${chapter}:${item.label} ${item.text}`).join('\n');
      try {
        await navigator.clipboard.writeText(text);
        say('복사했습니다');
      } catch {
        say('복사하지 못했습니다');
      }
    }

    connect(el, draw);
    el.addEventListener('click', (event) => {
      const button = event.target.closest('button');
      if (!button) return;
      const { item, size } = button.dataset;
      if (item) {
        const { first } = items[item];
        if (!marks.delete(first)) marks.add(first);
        showMarks();
      } else if (size) {
        save({ size: Math.min(31, Math.max(15, settings.size + Number(size))) });
        el.querySelector('.scripture').style.setProperty('--size', `${settings.size}px`);
      } else if ('copy' in button.dataset) copy();
      else if ('clear' in button.dataset) { marks.clear(); showMarks(); }
      else if ('retry' in button.dataset) draw();
    });
    draw();
    return () => { left = true; };
  },
});
