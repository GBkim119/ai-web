// 모델을 바꾸려면 public/ai/에 조각 파일을 넣고 이 값을 고칩니다. README의 'AI 대화' 참고.
export const NAME = 'LFM2.5 350M (Liquid AI)';
export const FILE = 'ai/lfm2.5-350m-00001-of-00005.gguf';
export const SIZE_MB = 229;
export const SYSTEM = '당신은 친절한 한국어 도우미입니다. 한국어로 짧고 정확하게 답하세요.';
export const OPTIONS = { n_ctx: 2048, n_batch: 256, n_ubatch: 256, n_parallel: 1, reasoning: false };
export const SAMPLING = { max_tokens: 400, temperature: 0.1, top_k: 50, repeat_penalty: 1.05 }; // 모델 제작사 권장값
