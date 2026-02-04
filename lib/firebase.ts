import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth, setPersistence, browserLocalPersistence } from "firebase/auth";
import { getStorage } from "firebase/storage";

export const firebaseConfig = {
  apiKey: "AIzaSyBUhBD0jnJ1Mu4tOCLb9876aTz3sgLgztk",
  authDomain: "masquewebs-1360f.firebaseapp.com",
  projectId: "masquewebs-1360f",
  storageBucket: "masquewebs-1360f.firebasestorage.app",
  messagingSenderId: "945862469402",
  appId: "1:945862469402:web:8d5a590b1b0910bfbeaea3",
  measurementId: "G-7D3ENFFVK3"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);

// Force persistence to LOCAL so admins stay logged in after refresh
setPersistence(auth, browserLocalPersistence).catch((error) => {
  console.error("Error enabling persistence:", error);
});