// 로그인 상태. 화면과 저장 모듈은 이 파일만 봅니다.
import { firebaseConfig } from './config.js';

const LAST = 'ai-web:last-uid';
const watchers = new Set();
let cloud = null;

export const enabled = !!firebaseConfig;
export const account = {
  user: null,
  status: enabled ? 'loading' : 'off', // off, loading, ready, failed
  uid: null, // 확인이 끝나기 전에는 지난번에 로그인한 계정으로 봅니다.
};
if (enabled) {
  try { account.uid = localStorage.getItem(LAST); } catch { /* 저장이 막힌 브라우저 */ }
}

const tell = () => { for (const fn of watchers) fn(account); };

export function watchAccount(fn) {
  watchers.add(fn);
  return () => watchers.delete(fn);
}

function remember(uid) {
  account.uid = uid;
  try { uid ? localStorage.setItem(LAST, uid) : localStorage.removeItem(LAST); } catch { /* 이번 방문 동안만 기억합니다 */ }
}

export async function startAccount() {
  if (!enabled || cloud) return;
  account.status = 'loading';
  tell();
  try {
    const { connect } = await import('./firebase.js');
    cloud = connect(firebaseConfig);
    cloud.watch((user) => {
      account.user = user && { uid: user.uid, name: user.displayName || user.email, email: user.email };
      account.status = 'ready';
      remember(user?.uid ?? null);
      tell();
    });
  } catch (error) {
    console.error('로그인 준비 실패:', error);
    account.status = 'failed';
    tell();
  }
}

// 팝업이 막히지 않도록 누른 즉시 불러야 합니다.
export const signIn = () => cloud.signIn();
export const signOut = () => cloud.signOut();
export const updateCloud = (name, change) => cloud.update(account.user.uid, name, change);
