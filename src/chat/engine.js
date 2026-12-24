import { LoggerWithoutDebug, Wllama } from '@wllama/wllama';
import wasm from '@wllama/wllama/esm/wasm/wllama.wasm?url';
import safariWasm from '@wllama/wllama-compat/wasm/wllama.wasm?url';
import { FILE, OPTIONS, SAMPLING, SYSTEM } from './model.js';

const absolute = (path) => new URL(path, document.baseURI).href;

export function createEngine() {
  const llama = new Wllama({ default: absolute(wasm) }, { suppressNativeLog: true, logger: LoggerWithoutDebug });
  llama.setCompat({ wasm: absolute(safariWasm) });
  const url = absolute(FILE);
  const saved = async () => (await llama.modelManager.getModels()).find((m) => m.url === url);

  return {
    // 이 기기에 모델이 이미 저장되어 있는지
    saved: async () => !!(await saved()),
    load: (onProgress, signal) =>
      llama.loadModelFromUrl(url, { ...OPTIONS, signal, progressCallback: ({ loaded, total }) => onProgress(loaded, total) }),
    // onText에는 지금까지 만든 답 전체가 들어갑니다.
    async ask(messages, onText, signal) {
      let text = '';
      const stream = await llama.createChatCompletion({
        ...SAMPLING,
        messages: [{ role: 'system', content: SYSTEM }, ...messages],
        stream: true,
        abortSignal: signal,
      });
      for await (const chunk of stream) {
        const piece = chunk.choices[0]?.delta?.content;
        if (piece) onText(text += piece);
      }
      return text;
    },
    remove: async () => (await saved())?.remove(),
    close: () => llama.exit().catch(() => {}),
  };
}
