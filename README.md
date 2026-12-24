# ai제작

AI 도구, 게임, 프롬프트, 그림, 글을 블록으로 올리는 사이트입니다.

    npm install
    npm run dev      # 개발
    npm run build    # dist/ 에 결과물

## 모듈 추가

`src/modules/`에 파일 하나를 만들면 첫 화면에 블록이 생깁니다. 파일 이름이 주소가 됩니다 (`my-tool.js` → `#m-my-tool`).

```js
export default {
  type: 'tool',            // game, tool, prompt, gallery, post
  title: '제목',
  summary: '한 줄 설명',
  color: 'blue',           // blue, black, lilac, orange, yellow
  date: '2026-12-23',      // 새것이 앞에 옵니다
  wide: false,             // 넓은 블록
  pinned: false,           // 맨 앞에 고정
  sample: false,           // '예시' 표시
  art: '<svg ...></svg>',  // 그림 (없어도 됩니다)
  render(el) { el.innerHTML = '<p>내용</p>'; },  // 함수를 돌려주면 화면을 떠날 때 부릅니다
};
```

게임은 `src/games/<이름>/`에 만들고 모듈 파일의 `render`에 연결합니다 (`src/modules/stack.js` 참고).

사용자가 적은 글자를 화면에 넣을 때는 `src/lib/html.js`의 `html`을 쓰세요.

## 성경

- 코드는 `src/bible/`, 주소는 `#bible`, `#bible-<책>-<장>`(예: `#bible-jhn-3`)입니다.
- 개역한글 본문은 `public/bible/krv/<책>.json`입니다. `[장][절]` 배열이고, 빈 글자는 앞 절에 합쳐진 절입니다. 출처는 성경전서 개역한글판(대한성서공회), 디지털 본문은 [crizin/bible-db](https://github.com/crizin/bible-db)입니다. 본문은 고치지 마세요.
- 메시지 성경은 저작권이 있어 이 저장소에 넣지 않습니다. 사용자가 고른 파일(책 이름으로 된 docx 여러 개, 또는 json)을 그 기기의 IndexedDB에만 저장합니다. docx는 `src/bible/docx.js`가 읽습니다. json 모양은 `{ format: 'ai-web-bible', version: 1, books: { gen: [[["h", "소제목"], ["1-2", "본문"]]] } }`입니다.
- 메시지를 암호로 여는 방식: `#bible-lock`에서 암호를 정하면 잠금 코드가 나옵니다(암호는 들어 있지 않음). `node scripts/lock-message.mjs <잠금 코드> <메시지-성경.json 경로>`가 잠긴 본문 `public/bible/message.bin`과 `src/bible/lock.json`을 만듭니다. 한 번 열면 기기 시간으로 그날 자정까지 열려 있습니다. `lock.json`이 `null`이면 파일 고르기가 나옵니다. 잠그지 않은 본문과 암호는 커밋하지 마세요.

## AI 대화

- 주소는 `#chat`, 화면은 `src/views/chat.js`, 모델을 다루는 코드는 `src/chat/`입니다. 서버 없이 방문자의 브라우저에서 [wllama](https://github.com/ngxson/wllama)로 돌립니다. 받은 모델은 그 기기에 저장됩니다.
- 모델은 [LFM2.5-350M](https://huggingface.co/LiquidAI/LFM2.5-350M-GGUF) Q4_K_M(229MB)입니다. GitHub는 100MB가 넘는 파일을 받지 않아 `public/ai/`에 GGUF 조각 5개로 나눠 넣었습니다. 내용은 바꾸지 않았고, 사용 조건(LFM Open License)은 `public/ai/LICENSE.txt`입니다. 이 파일은 함께 두세요.
- 모델을 바꾸려면 `llama-gguf-split --split --split-max-size 48M`으로 나눠 `public/ai/`에 넣고 `src/chat/model.js`를 고칩니다. iPhone Safari는 500MB 정도까지만 쓸 수 있습니다. 모델 파일은 지워도 저장소 기록에 남으니 자주 바꾸지 마세요.

## 온라인에 올리기

`main`에 올리면 GitHub Actions가 빌드해서 GitHub Pages에 올립니다. 처음 한 번은 저장소의 Settings > Pages > Source를 "GitHub Actions"로 바꿔야 합니다.

GitHub Pages에는 서버가 없습니다. API 키를 코드에 넣으면 누구나 볼 수 있으니 넣지 마세요.
