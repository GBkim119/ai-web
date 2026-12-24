import { html, raw } from '../lib/html.js';
import { history, toMessages } from '../chat/history.js';
import { NAME, SIZE_MB } from '../chat/model.js';

const EXAMPLES = ['비 오는 날 집에서 할 만한 일 추천해줘', '친구에게 보낼 생일 축하 메시지 써줘', '"내일 만나요"를 영어로 번역해줘'];
const TRYING = 'ai-chat-loading'; // 불러오다가 브라우저가 화면을 닫았는지 알아보는 표시

// 답에 섞여 나오는 **굵게** 표시만 바꿉니다.
const answerHtml = (text) => raw(html`${text}`.text.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>'));

const turnHtml = ({ question, answer, note }) => html`
  <div class="turnpair">
    <p class="ask">${question}</p>
    <div class="answer">${answer ? answerHtml(answer) : !note && '생각하는 중…'}${note && html`<small>${note}</small>`}</div>
  </div>`;

export const chat = {
  title: 'AI 대화',
  render(el) {
    el.innerHTML = html`
      <div class="chat">
        <h1>AI 대화</h1>
        <div class="import" data-start></div>
        <div class="talk" role="log" aria-label="대화" hidden></div>
        <div class="choices" data-examples hidden>${EXAMPLES.map((q) => html`<button type="button">${q}</button>`)}</div>
        <form class="askform" hidden>
          <label class="skip" for="question">질문</label>
          <textarea id="question" rows="1" maxlength="500" placeholder="질문을 적어 보세요" enterkeyhint="send"></textarea>
          <button class="button">보내기</button>
        </form>
        <p class="credit">작은 AI라서 사실과 다른 답을 자주 합니다. 중요한 내용은 꼭 따로 확인하세요. 질문과 답은 이 기기 안에서만 처리하고 어디에도 보내지 않습니다. 모델: ${NAME}, <a href="ai/LICENSE.txt">사용 조건</a>
          <br><button type="button" data-clear hidden>대화 지우기</button><button type="button" data-remove hidden>이 기기에서 AI 파일 지우기</button></p>
      </div>`;

    const $ = (selector) => el.querySelector(selector);
    const start = $('[data-start]');
    const talk = $('.talk');
    const examples = $('[data-examples]');
    const form = $('.askform');
    const input = $('textarea');
    const send = $('.askform .button');
    const clear = $('[data-clear]');
    const remove = $('[data-remove]');
    let engine;
    let gone = false;
    let ready = false;
    let working = null; // 답을 만드는 동안의 AbortController
    const leaving = new AbortController();

    async function getEngine() {
      engine ??= (await import('../chat/engine.js')).createEngine();
      return engine;
    }

    function drawStart(saved, problem) {
      start.hidden = false;
      start.innerHTML = html`
        <h2>${saved ? 'AI가 이 기기에 저장되어 있습니다' : '처음 한 번 AI를 내려받습니다'}</h2>
        ${problem && html`<p role="alert"><b>${problem}</b></p>`}
        <p>${saved ? '내려받지 않고 바로 켭니다.' : `약 ${SIZE_MB}MB라서 와이파이에서 받는 것이 좋습니다. 다음부터는 받지 않고 바로 켭니다.`}</p>
        <button type="button" class="button">${saved ? 'AI 켜기' : `AI 내려받기 (${SIZE_MB}MB)`}</button>`;
      start.querySelector('button').addEventListener('click', load);
    }

    function drawTalk() {
      talk.innerHTML = html`${history.map(turnHtml)}`;
      talk.hidden = !history.length;
      clear.hidden = !history.length || !!working;
      examples.hidden = !ready || history.length > 0;
      form.hidden = !ready;
      send.textContent = working ? '멈추기' : '보내기';
    }

    async function load() {
      start.innerHTML = '<h2>AI를 준비하고 있습니다</h2><p data-state aria-live="polite">준비 중…</p><progress max="1" aria-label="내려받은 정도"></progress>';
      const state = start.querySelector('[data-state]');
      const bar = start.querySelector('progress');
      try {
        const ai = await getEngine();
        await ai.load((loaded, total) => {
          const done = loaded >= total;
          if (done) localStorage.setItem(TRYING, '1');
          state.textContent = done ? '다 받았습니다. AI를 켜는 중…' : `${Math.round(loaded / 1e6)}MB / ${Math.round(total / 1e6)}MB`;
          done ? bar.removeAttribute('value') : bar.value = loaded / total;
        }, leaving.signal);
        if (gone) return;
        ready = true;
        start.hidden = true;
        remove.hidden = false;
        drawTalk();
        input.focus({ preventScroll: true });
      } catch (error) {
        if (gone) return;
        console.error('AI 불러오기:', error);
        const saved = await engine?.saved().catch(() => false);
        drawStart(saved, saved
          ? '이 기기에서 AI를 켜지 못했습니다. 다른 탭과 앱을 닫고 다시 해 보세요.'
          : '내려받지 못했습니다. 인터넷 연결과 저장 공간을 확인해 주세요. 다시 누르면 받던 곳부터 이어서 받습니다.');
      } finally {
        localStorage.removeItem(TRYING);
      }
    }

    async function ask(question) {
      const turn = { question, answer: '', note: '' };
      const messages = toMessages(history, question);
      history.push(turn);
      working = new AbortController();
      localStorage.setItem(TRYING, '1');
      drawTalk();
      const box = talk.lastElementChild.querySelector('.answer');
      box.scrollIntoView({ block: 'end' });
      try {
        await engine.ask(messages, (text) => {
          // 답의 끝을 보고 있을 때만 따라 내려갑니다. 위로 올려 읽는 중이면 그대로 둡니다.
          const following = box.getBoundingClientRect().bottom < innerHeight;
          turn.answer = text;
          box.innerHTML = answerHtml(text);
          if (following) box.scrollIntoView({ block: 'end' });
        }, working.signal);
        if (!turn.answer) turn.note = '답을 만들지 못했습니다. 다르게 물어봐 주세요.';
      } catch (error) {
        if (working.signal.aborted) turn.note = '여기서 멈췄습니다.';
        else {
          console.error('AI 답변:', error);
          turn.note = '답을 만들다가 문제가 생겼습니다. 다시 물어봐 주세요.';
        }
      } finally {
        working = null;
        localStorage.removeItem(TRYING);
        if (!gone) drawTalk();
      }
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (working) return working.abort();
      const question = input.value.trim();
      if (!question) return;
      input.value = '';
      ask(question);
    });
    input.addEventListener('keydown', (e) => {
      // 한글을 조합하는 중의 Enter는 글자를 끝내는 키라서 보내지 않습니다.
      if (e.key !== 'Enter' || e.shiftKey || e.isComposing || e.keyCode === 229) return;
      e.preventDefault();
      if (!working) form.requestSubmit();
    });
    examples.addEventListener('click', (e) => {
      const button = e.target.closest('button');
      if (button && !working) ask(button.textContent);
    });
    clear.addEventListener('click', () => { history.length = 0; drawTalk(); });
    remove.addEventListener('click', async () => {
      working?.abort();
      ready = false;
      remove.hidden = true;
      drawTalk();
      await engine.close();
      await engine.remove();
      engine = undefined;
      if (!gone) drawStart(false);
    });

    const crashed = localStorage.getItem(TRYING);
    localStorage.removeItem(TRYING);
    const problem = crashed && '지난번에 AI를 쓰다가 화면이 닫혔습니다. 이 기기의 메모리가 부족할 수 있습니다.';
    start.innerHTML = '<p>확인하는 중…</p>';
    drawTalk();
    getEngine().then((ai) => ai.saved()).catch(() => false).then((saved) => {
      if (gone) return;
      remove.hidden = !saved;
      drawStart(saved, problem);
    });

    return () => {
      gone = true;
      leaving.abort();
      working?.abort();
      engine?.close();
    };
  },
};
