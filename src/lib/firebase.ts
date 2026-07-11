import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyBBIMnCnVSJ0JLEzhO-wnEz7hwyY5cvuRQ",
  authDomain: "gen-lang-client-0797148073.firebaseapp.com",
  projectId: "gen-lang-client-0797148073",
  storageBucket: "gen-lang-client-0797148073.firebasestorage.app",
  messagingSenderId: "855229218616",
  appId: "1:855229218616:web:c2ee95c7aa94f2b29d8bcd"
};

// Initialize Firebase
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Use the specific custom firestoreDatabaseId using getFirestore
const db = getFirestore(app, "ai-studio-controlefinancei-7ce8ef95-0da0-4906-a088-5f46b6916c01");

const auth = getAuth(app);

export { app, db, auth };

