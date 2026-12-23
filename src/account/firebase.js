// Firebase를 직접 쓰는 유일한 파일입니다. 필요할 때만 따로 내려받습니다.
import { initializeApp } from 'firebase/app';
import { GoogleAuthProvider, connectAuthEmulator, getAuth, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import { connectFirestoreEmulator, doc, getFirestore, runTransaction } from 'firebase/firestore/lite';

export function connect(config) {
  const app = initializeApp(config);
  const auth = getAuth(app);
  const db = getFirestore(app);
  auth.languageCode = 'ko';

  if (import.meta.env.VITE_EMULATOR) {
    connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
    connectFirestoreEmulator(db, '127.0.0.1', 8080);
  }

  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });

  return {
    watch: (fn) => onAuthStateChanged(auth, fn),
    signIn: () => signInWithPopup(auth, provider),
    signOut: () => signOut(auth),

    // 서버 값을 읽어 change(서버 값)의 결과로 바꿉니다. 두 기기가 동시에 저장해도 서로 덮어쓰지 않습니다.
    update(uid, name, change) {
      const ref = doc(db, 'users', uid, 'saves', name);
      return runTransaction(db, async (tx) => {
        const found = (await tx.get(ref)).data();
        const before = found && { data: JSON.parse(found.json), at: found.at };
        const after = change(before);
        if (after && JSON.stringify(after) !== JSON.stringify(before)) {
          tx.set(ref, { json: JSON.stringify(after.data), at: after.at });
        }
        return after;
      });
    },
  };
}
