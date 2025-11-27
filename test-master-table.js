import { initializeApp } from "firebase/app";
import { getFirestore, collection, addDoc, doc, setDoc } from "firebase/firestore";
import { auth } from "./src/lib/firebase";

// Test script to trigger master table calculation
const firebaseConfig = {
  apiKey: "AIzaSyBFo-l3eqygnttDNaTYve09ivyk2Z0emyM",
  authDomain: "smartbiz-ca5da.firebaseapp.com",
  projectId: "smartbiz-ca5da",
  storageBucket: "smartbiz-ca5da.firebasestorage.app",
  messagingSenderId: "323166012088",
  appId: "1:323166012088:web:cf354596c956d9bfcfaa4d",
  measurementId: "G-LEQ0YFN5F8"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function testMasterTableCalculation() {
  try {
    // Sign in with a test user (replace with actual user)
    console.log("Testing master table calculation...");
    
    // Add a test sale to trigger the function
    const testSale = {
      productName: "Test Product",
      sku: "TEST001",
      quantitySold: 5,
      unitPrice: 25.00,
      totalRevenue: 125.00,
      profit: 50.00,
      customerName: "Test Customer",
      paymentMethod: "cash",
      date: new Date(),
      notes: "Test sale for master table calculation"
    };

    // Add to sales collection (this should trigger the Cloud Function)
    const salesRef = collection(db, `users/test-user-id/sales`);
    await addDoc(salesRef, testSale);
    
    console.log("✅ Test sale added - Cloud Function should trigger automatically");
    console.log("Check Firebase Console → Firestore → users/test-user-id/masterTable");
    
  } catch (error) {
    console.error("❌ Error testing master table:", error);
  }
}

// Run the test
testMasterTableCalculation();
