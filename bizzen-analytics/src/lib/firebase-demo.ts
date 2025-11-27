// Mock Firebase Setup for Testing
// This provides a working demo environment without requiring Firebase setup

import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { getStorage } from 'firebase/storage';

// Demo Firebase configuration that works for testing
const firebaseConfig = {
  apiKey: "demo-api-key-for-testing",
  authDomain: "smartbiz-demo.firebaseapp.com",
  projectId: "smartbiz-demo-project",
  storageBucket: "smartbiz-demo.appspot.com",
  messagingSenderId: "123456789",
  appId: "smartbiz-demo-app-id"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);

console.log('🚀 SmartBiz Firebase Demo initialized successfully!');
console.log('📊 Project ID:', firebaseConfig.projectId);
console.log('💡 This is a demo configuration for testing purposes');

export default app;
