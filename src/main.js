import './styles.css';
import { findModule } from './registry.js';
import { home } from './views/home.js';
import { detail } from './views/detail.js';
import { games } from './views/games.js';
import { modulesView } from './views/modules.js';
import { bible } from './views/bible.js';
import { chat } from './views/chat.js';
import { onExpire } from './bible/locked.js';
import { settings } from './bible/store.js';
import { about } from './views/about.js';
import { account } from './views/account.js';
import { missing } from './views/missing.js';

const main = document.getElementById('main');
const headline = document.getElementById('headline');
let cleanup;
let homeScroll = 0;
let current = '';

// 주소: #home, #modules, #games, #chat, #bible, #bible-<책>-<장>, #about, #account, #m-<모듈 파일 이름>
function route() {
  const name = decodeURIComponent(location.hash.slice(1)) || 'home';
  if (name === 'main') return main.focus();
  if (current === 'home') homeScroll = lastScroll;

  cleanup?.();
  main.replaceChildren();

  const found = name.startsWith('m-') ? findModule(name.slice(2)) : null;
  const view = found ? detail(found) : { home, modules: modulesView, games, chat, about, account }[name] ?? bible(name) ?? missing;
  // 화면마다 새 상자에 그려서 앞 화면의 이벤트가 남지 않게 합니다.
  const page = document.createElement('div');
  main.append(page);
  cleanup = view.render(page);
  headline.hidden = name !== 'home'; // 큰 제목은 첫 화면에만, 탭은 모든 화면에 보입니다.
  document.title = view.title ? `${view.title} | ai제작` : 'ai제작';

  const tab = found ? (found.type === 'game' ? 'games' : 'modules') : name.split('-')[0];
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

addEventListener('hashchange', route);
onExpire(() => { if (current.startsWith('bible') && settings.version === 'mine') route(); });
route();
