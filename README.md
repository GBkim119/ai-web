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

## 온라인에 올리기

`main`에 올리면 GitHub Actions가 빌드해서 GitHub Pages에 올립니다. 처음 한 번은 저장소의 Settings > Pages > Source를 "GitHub Actions"로 바꿔야 합니다.

GitHub Pages에는 서버가 없습니다. API 키를 코드에 넣으면 누구나 볼 수 있으니 넣지 마세요.
