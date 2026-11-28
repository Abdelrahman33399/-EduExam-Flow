export const firebaseConfig = {
  apiKey: 'AIzaSyBHiZ-IXZ2PyJWwB67iJoQBUdlVN9GBSpw',
  authDomain: 'eduexam-flow.firebaseapp.com',
  projectId: 'eduexam-flow',
  storageBucket: 'eduexam-flow.firebasestorage.app',
  messagingSenderId: '928441344779',
  appId: '1:928441344779:web:d292889c155439f832b80e',
  measurementId: 'G-GKR3BT9FQ9',
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId,
);
