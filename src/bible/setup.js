// 메시지 성경의 암호를 정하는 화면(#bible-lock). 암호는 이 화면 밖으로 나가지 않고 잠금 코드만 나옵니다.
import { html } from '../lib/html.js';
import { createCode } from './vault.js';

const MIN = 14;

function problem(password, again) {
  const text = password.normalize('NFC').trim();
  if ([...text].length < MIN) return `암호가 짧습니다. 띄어쓰기를 포함해 ${MIN}자 이상으로 정해 주세요.`;
  if (/^[\d\s-]+$/.test(text)) return '숫자로만 된 암호는 쉽게 풀립니다. 낱말을 섞어 주세요.';
  if (new Set(text).size < 8) return '같은 글자가 너무 많습니다. 다른 낱말을 섞어 주세요.';
  if (text !== again.normalize('NFC').trim()) return '두 암호가 서로 다릅니다.';
  return '';
}

export const setup = {
  title: '메시지 암호 정하기',
  render(el) {
    el.innerHTML = html`<div class="bible">
      <h1>메시지 암호 정하기</h1>
      <form class="lockform">
        <p>서로 관계없는 낱말 네다섯 개를 이어서 ${MIN}자 이상으로 정하세요. 성경 구절이나 이름, 생일은 쉽게 풀립니다. 암호를 잊으면 찾을 수 없고 새로 정해야 합니다.</p>
        <input type="text" class="skip" name="username" autocomplete="username" value="메시지 성경" tabindex="-1" aria-hidden="true" readonly>
        <label>암호<input type="password" name="password" autocomplete="new-password" required></label>
        <label>암호 한 번 더<input type="password" name="again" autocomplete="new-password" required></label>
        <label class="show"><input type="checkbox" name="show"> 암호 보기</label>
        <button class="button">잠금 코드 만들기</button>
        <p data-status role="status"></p>
      </form>
      <div class="lockcode" hidden>
        <h2>잠금 코드가 나왔습니다</h2>
        <p>아래 코드를 복사해 대화에 붙여 넣어 주세요. 코드에는 암호가 들어 있지 않습니다. 암호는 보내지 마세요.</p>
        <textarea readonly rows="7" aria-label="잠금 코드"></textarea>
        <button type="button" class="button" data-copy>코드 복사</button>
        <p data-copied role="status"></p>
      </div>
    </div>`;
    const form = el.querySelector('form');
    const status = el.querySelector('[data-status]');
    const result = el.querySelector('.lockcode');
    const area = el.querySelector('textarea');
    const { password, again, show } = form.elements;

    show.addEventListener('change', () => { password.type = again.type = show.checked ? 'text' : 'password'; });
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      result.hidden = true;
      status.textContent = problem(password.value, again.value);
      if (status.textContent) return;
      const button = form.querySelector('button');
      button.disabled = true;
      status.textContent = '만드는 중입니다.';
      try {
        area.value = await createCode(password.value);
        status.textContent = '';
        result.hidden = false;
        result.scrollIntoView({ block: 'nearest' });
      } catch (error) {
        console.error('잠금 코드:', error);
        status.textContent = '이 브라우저에서는 만들 수 없습니다. Safari나 Chrome 최신판에서 열어 주세요.';
      }
      button.disabled = false;
    });
    el.querySelector('[data-copy]').addEventListener('click', async () => {
      const said = el.querySelector('[data-copied]');
      try {
        await navigator.clipboard.writeText(area.value);
        said.textContent = '복사했습니다.';
      } catch {
        area.select();
        said.textContent = '코드를 길게 눌러 복사해 주세요.';
      }
    });
  },
};
