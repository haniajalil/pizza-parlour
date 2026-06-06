import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyAjhcLR2LH6BkazLX2wVHxgNBxidKv7sQo",
  authDomain: "pizza-parlour-3993f.firebaseapp.com",
  projectId: "pizza-parlour-3993f",
  storageBucket: "pizza-parlour-3993f.firebasestorage.app",
  messagingSenderId: "443178750517",
  appId: "1:443178750517:web:1d20c061bdbe96a0e2d77c",
  measurementId: "G-TQRR3DWLXS"
};

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });