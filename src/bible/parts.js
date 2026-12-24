// 목록과 읽기 화면이 함께 쓰는 조각
import { html } from '../lib/html.js';
import { VERSIONS } from './text.js';
import { settings, save } from './store.js';
import { importMine } from './mine.js';
import { hasLock, openLocked } from './locked.js';

export const versionButtons = () => html`
  <div class="choices" role="group" aria-label="번역본">
    ${Object.entries(VERSIONS).map(([id, name]) => html`<button type="button" data-version="${id}" aria-pressed="${settings.version === id}">${name}</button>`)}
  </div>`;

const importBox = (title = '메시지는 내 파일로 읽습니다') => html`
  <div class="import">
    <h2>${title}</h2>
    <p>워드 파일(창세기.docx처럼 책 이름으로 된 파일)이나 메시지-성경.json을 고르세요. 여러 개를 한 번에 골라도 됩니다. 고른 파일은 이 기기 안에만 저장되고 인터넷에 올라가지 않습니다.</p>
    <label class="button">내 파일 고르기<input type="file" data-import multiple></label>
    <p data-import-status role="status"></p>
  </div>`;

const unlockBox = () => html`
  <form class="import" data-unlock>
    <h2>암호를 넣으면 메시지가 열립니다</h2>
    <p>한 번 열면 오늘은 다시 묻지 않습니다.</p>
    <input type="text" class="skip" name="username" autocomplete="username" value="메시지 성경" tabindex="-1" aria-hidden="true" readonly>
    <input type="password" name="password" autocomplete="current-password" aria-label="메시지 암호" required>
    <button class="button">열기</button>
    <p data-unlock-status role="status"></p>
  </form>`;

// 메시지 본문이 없을 때 보여 줄 상자
export const messageBox = (title) => (hasLock ? unlockBox() : importBox(title));

export const credit = () => (settings.version === 'krv'
  ? html`<p class="credit">본문: 성경전서 개역한글판, 대한성서공회</p>`
  : '');

// 번역본 단추와 파일 고르기를 연결합니다. 바뀌면 redraw를 부릅니다.
export function connect(el, redraw) {
  el.addEventListener('click', async (event) => {
    const version = event.target.closest('[data-version]')?.dataset.version;
    if (!version || version === settings.version) return;
    save({ version });
    await redraw();
    el.querySelector(`[data-version="${version}"]`)?.focus({ preventScroll: true });
  });
  el.addEventListener('submit', async (event) => {
    if (!event.target.matches('[data-unlock]')) return;
    event.preventDefault();
    const { password } = event.target.elements;
    const button = event.target.querySelector('button');
    const status = el.querySelector('[data-unlock-status]');
    button.disabled = true;
    status.textContent = '여는 중입니다.';
    try {
      if (await openLocked(password.value)) { await redraw(); return; }
      status.textContent = '암호가 맞지 않습니다.';
      password.select();
    } catch (error) {
      console.error('메시지 열기:', error);
      status.textContent = '메시지를 열지 못했습니다. 인터넷 연결을 확인해 주세요.';
    }
    button.disabled = false;
  });
  el.addEventListener('change', async (event) => {
    if (!event.target.matches('[data-import]')) return;
    const files = [...event.target.files];
    if (!files.length) return;
    const status = el.querySelector('[data-import-status]');
    status.textContent = '파일을 읽는 중입니다.';
    const { added, failed, saved } = await importMine(files);
    const notes = [];
    if (added) notes.push(`${added}권을 넣었습니다.`);
    if (failed.length) notes.push(`읽지 못한 파일: ${failed.join(', ')}. 파일 이름이 책 이름과 같은지 확인해 주세요.`);
    if (added && !saved) notes.push('이 브라우저에는 저장할 수 없어서, 창을 닫으면 파일을 다시 골라야 합니다.');
    if (!added) {
      status.textContent = notes.join(' ');
      event.target.value = '';
      return;
    }
    await redraw();
    const notice = el.querySelector('[data-notice]');
    if (notice) notice.textContent = notes.join(' ');
  });
}
