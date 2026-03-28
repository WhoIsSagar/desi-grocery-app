import { initializeApp, getApps, getApp } from 'firebase/app';
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyBufx3M0QEp9t31CVP_ABfENc9bDyf6Ib0",
  authDomain: "desi-grocery-brampton.firebaseapp.com",
  projectId: "desi-grocery-brampton",
  storageBucket: "desi-grocery-brampton.firebasestorage.app",
  messagingSenderId: "320244817067",
  appId: "1:320244817067:web:cffbbc5fc4bd7b8ae9ebee",
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});

export const db = getFirestore(app);

export default app;