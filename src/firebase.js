import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
const firebaseConfig = {
  apiKey: "AIzaSyA6vmLoO1hW0wBXtXKSm597mxZsh6RHyEI",
  authDomain: "infogas-f4890.firebaseapp.com",
  projectId: "infogas-f4890",
  storageBucket: "infogas-f4890.firebasestorage.app",
  messagingSenderId: "670717158757",
  appId: "1:670717158757:web:4fd5ed24b19ba35a7ead8c"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);