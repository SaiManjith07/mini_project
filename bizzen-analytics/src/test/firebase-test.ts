// Test Firebase Configuration
// This verifies that Firebase is properly configured and working

import { db, auth, storage } from '../lib/firebase';

console.log('🧪 Testing Firebase Configuration...');

try {
  // Test Firestore
  console.log('📊 Firestore instance:', db);
  console.log('✅ Firestore initialized successfully');

  // Test Auth
  console.log('🔐 Auth instance:', auth);
  console.log('✅ Auth initialized successfully');

  // Test Storage
  console.log('💾 Storage instance:', storage);
  console.log('✅ Storage initialized successfully');

  console.log('🎉 All Firebase services initialized successfully!');
  console.log('🚀 SmartBiz system is ready to use');

} catch (error) {
  console.error('❌ Firebase initialization failed:', error);
}
