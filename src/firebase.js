import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyA0v_9yrivquI8gDl5uN00JyFdWfZf0Ago",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "neighbourhood-2c848.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "neighbourhood-2c848",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "neighbourhood-2c848.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "65773574056",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:65773574056:web:fd3f9f23b4855456876f9d",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "G-7G3KHFTWHY"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
