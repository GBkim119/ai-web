import './styles.css';
import { enabled, startAccount, watchAccount } from './account/account.js';
import { findModule } from './registry.js';
import { home } from './views/home.js';
import { detail } from './views/detail.js';
import { games } from './views/games.js';
import { about } from './views/about.js';
import { accountView } from './views/account.js';
import { missing } from './views/missing.js';

const main = document.getElementById('main');
let cleanup;
let homeScroll = 0;
let current = '';

// 주소: #home, #games, #about, #account, #m-<모듈 파일 이름>
function route() {
  const name = decodeURIComponent(location.hash.slice(1)) || 'home';
  if (name === 'main') return main.focus();
  if (current === 'home') homeScroll = lastScroll;

  cleanup?.();
  main.replaceChildren();

  const found = name.startsWith('m-') ? findModule(name.slice(2)) : null;
  const view = found ? detail(found) : { home, games, about, account: accountView }[name] ?? missing;
  cleanup = view.render(main);
  document.title = view.title ? `${view.title} | ai제작` : 'ai제작';

  const tab = found ? (found.type === 'game' ? 'games' : 'home') : name;
  for (const link of document.querySelectorAll('[data-nav]')) {
    const on = link.dataset.nav === tab;
    on ? link.setAttribute('aria-current', 'page') : link.removeAttribute('aria-current');
  }

  if (current) main.focus({ preventScroll: true });
  current = name;
  scrollTo(0, name === 'home' ? homeScroll : 0);
}

let lastScroll = 0;
addEventListener('scroll', () => { if (current === 'home' && isHome()) lastScroll = scrollY; }, { passive: true });
const isHome = () => ['', '#home'].includes(location.hash);

const accountLink = document.querySelector('[data-nav=account]');
accountLink.hidden = !enabled;
watchAccount(({ uid }) => { accountLink.textContent = uid ? '내 계정' : '로그인'; });

addEventListener('hashchange', route);
route();
startAccount();
