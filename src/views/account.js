import { account, signIn, signOut, startAccount, watchAccount } from '../account/account.js';
import { hasSaveError, syncAll } from '../lib/save.js';
import { html } from '../lib/html.js';

const PROBLEMS = {
  'auth/popup-closed-by-user': '로그인 창이 닫혔습니다. 다시 눌러 주세요.',
  'auth/cancelled-popup-request': '',
  'auth/popup-blocked': '로그인 창이 막혔습니다. 팝업을 허용하거나 Safari 또는 Chrome에서 열어 주세요.',
  'auth/network-request-failed': '인터넷에 연결되지 않았습니다. 연결한 뒤 다시 눌러 주세요.',
  'auth/unauthorized-domain': '이 주소가 Firebase의 승인된 도메인에 없습니다.',
};

const signedIn = ({ name, email }) => html`
  <p><strong>${name}</strong><br>${email}</p>
  <p>게임 기록이 이 계정에 저장됩니다. 다른 기기에서도 같은 계정으로 로그인하면 이어집니다.</p>
  <button type="button" class="button" data-do="out">로그아웃</button>`;

const signedOut = html`
  <p>구글 계정으로 로그인하면 게임 기록이 계정에 저장되어 다른 기기에서도 이어집니다. 로그인하지 않아도 모두 쓸 수 있고, 그때는 이 기기에만 저장됩니다.</p>
  <button type="button" class="button" data-do="in">구글로 로그인</button>`;

const failed = html`
  <p>로그인 기능을 불러오지 못했습니다. 기록은 이 기기에 저장됩니다.</p>
  <button type="button" class="button" data-do="retry">다시 시도</button>`;

export const accountView = {
  title: '내 계정',
  render(el) {
    el.innerHTML = html`<article class="page"><h1>내 계정</h1><div class="account"></div><p class="problem" role="status"></p></article>`;
    const box = el.querySelector('.account');
    const problem = el.querySelector('.problem');

    function draw() {
      const { user, status } = account;
      box.innerHTML = user ? signedIn(user)
        : status === 'ready' ? signedOut
        : status === 'loading' ? '<p>로그인 상태를 확인하고 있습니다.</p>'
        : status === 'failed' ? failed
        : '<p>로그인은 아직 준비 중입니다. 기록은 이 기기에 저장됩니다.</p>';
    }

    const actions = {
      in: signIn,
      retry: startAccount,
      async out() {
        await syncAll();
        if (hasSaveError() && !confirm('아직 계정에 올리지 못한 기록이 있습니다. 이 기기에서 다시 로그인하면 올라갑니다. 로그아웃할까요?')) return;
        await signOut();
      },
    };

    box.addEventListener('click', async (e) => {
      const action = actions[e.target.dataset.do];
      if (!action) return;
      problem.textContent = '';
      try {
        await action();
      } catch (error) {
        console.error('계정:', error);
        problem.textContent = PROBLEMS[error.code] ?? '처리하지 못했습니다. 잠시 뒤 다시 눌러 주세요.';
      }
    });

    draw();
    return watchAccount(draw);
  },
};
