// 화면을 떠났다 와도 대화가 남습니다. 새로고침하면 지워집니다.
export const history = [];

const LIMIT = 1200; // 글자 수. 모델이 한 번에 읽을 수 있는 양을 넘지 않게 앞의 대화부터 뺍니다.

// 답까지 끝난 앞 대화와 새 질문을 모델에 보낼 모양으로 만듭니다.
export function toMessages(turns, question) {
  const picked = [];
  let used = question.length;
  for (const turn of turns.filter((t) => t.answer).reverse()) {
    used += turn.question.length + turn.answer.length;
    if (used > LIMIT) break;
    picked.unshift({ role: 'user', content: turn.question }, { role: 'assistant', content: turn.answer });
  }
  return [...picked, { role: 'user', content: question }];
}
