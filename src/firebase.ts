import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyDbMv0I9mWZr_4QL5H1iMj2nDZkqdQhlIA",
  authDomain: "college-event-permission.firebaseapp.com",
  projectId: "college-event-permission",
  storageBucket: "college-event-permission.firebasestorage.app",
  messagingSenderId: "233453593239",
  appId: "1:233453593239:web:82d29a3193ac75a8c47fd2"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
