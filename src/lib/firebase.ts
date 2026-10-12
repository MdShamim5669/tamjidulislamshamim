import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAnalytics, isSupported } from 'firebase/analytics';

export const firebaseConfig = {
  apiKey: "AIzaSyCMP-CbDZAm54taTz4KW_5ugKczwwYUR30",
  authDomain: "mdsamim.firebaseapp.com",
  projectId: "mdsamim",
  storageBucket: "mdsamim.firebasestorage.app",
  messagingSenderId: "786483955987",
  appId: "1:786483955987:web:c6fd7c9e4b30ba473ff2e6",
  measurementId: "G-5YLBNRSBW3"
};

// Initialize Firebase safely (avoid multi-initialization in SSR)
export const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

// Initialize Analytics conditionally only in browser
export let analytics: any = null;
if (typeof window !== 'undefined') {
  isSupported().then((supported) => {
    if (supported) {
      analytics = getAnalytics(app);
    }
  });
}

export default app;
