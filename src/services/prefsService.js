import { doc, onSnapshot, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from './firebase';

export function watchPrefs(uid, callback) {
  return onSnapshot(
    doc(db, 'prefs', uid),
    (snap) => callback(snap.exists() ? snap.data() : null),
    () => callback(null),
  );
}

export function savePrefs(uid, { theme, mode }) {
  return setDoc(doc(db, 'prefs', uid), { theme, mode, updatedAt: serverTimestamp() });
}
