// 목록과 읽기 화면이 함께 쓰는 조각
import { html } from '../lib/html.js';
import { VERSIONS } from './text.js';
import { settings, save } from './store.js';
import { importMine } from './mine.js';

export const versionButtons = () => html`
  <div class="choices" role="group" aria-label="번역본">
    ${Object.entries(VERSIONS).map(([id, name]) => html`<button type="button" data-version="${id}" aria-pressed="${settings.version === id}">${name}</button>`)}
  </div>`;

export const importBox = () => html`
  <div class="import">
    <h2>메시지는 내 파일로 읽습니다</h2>
    <p>고른 파일은 이 기기 안에만 저장되고 인터넷에 올라가지 않습니다.</p>
    <label class="button">내 파일 고르기<input type="file" data-import accept=".json,application/json"></label>
    <p data-import-status role="status"></p>
  </div>`;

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
  el.addEventListener('change', async (event) => {
    if (!event.target.matches('[data-import]')) return;
    const [file] = event.target.files;
    if (!file) return;
    const status = el.querySelector('[data-import-status]');
    status.textContent = '파일을 읽는 중입니다.';
    const result = await importMine(file).catch(() => 'wrong');
    if (result === 'wrong') {
      status.textContent = '이 파일은 읽을 수 없습니다. ‘메시지-성경.json’ 파일인지 확인해 주세요.';
      event.target.value = '';
      return;
    }
    await redraw();
    if (result === 'temporary') el.querySelector('[data-notice]').textContent = '이 브라우저에는 저장할 수 없어서, 창을 닫으면 파일을 다시 골라야 합니다.';
  });
}
