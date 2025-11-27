// Firebase Connection Test Component
import React, { useState, useEffect } from 'react';
import { auth, db } from '../lib/firebase';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';

const FirebaseTest: React.FC = () => {
  const [testResults, setTestResults] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const addResult = (message: string, isError: boolean = false) => {
    setTestResults(prev => [...prev, `${isError ? '❌' : '✅'} ${message}`]);
  };

  const testFirebaseConnection = async () => {
    setTestResults([]);
    setLoading(true);

    try {
      // Test 1: Check Firebase initialization
      addResult('Testing Firebase initialization...');
      if (auth && db) {
        addResult('Firebase services initialized successfully');
      } else {
        addResult('Firebase services not initialized', true);
        return;
      }

      // Test 2: Check project configuration
      addResult('Testing project configuration...');
      const projectId = auth.app.options.projectId;
      addResult(`Project ID: ${projectId}`);
      
      if (projectId === 'smartbiz-ca5da') {
        addResult('Correct project ID detected');
      } else {
        addResult(`Wrong project ID: ${projectId}`, true);
      }

      // Test 3: Test authentication (create test user)
      addResult('Testing authentication...');
      const testEmail = `test-${Date.now()}@example.com`;
      const testPassword = 'testpassword123';

      try {
        const userCredential = await createUserWithEmailAndPassword(auth, testEmail, testPassword);
        addResult('Test user created successfully');
        
        // Test 4: Test Firestore write
        addResult('Testing Firestore write...');
        await setDoc(doc(db, 'test', userCredential.user.uid), {
          test: true,
          timestamp: new Date().toISOString()
        });
        addResult('Firestore write successful');

        // Test 5: Test Firestore read
        addResult('Testing Firestore read...');
        const docSnap = await getDoc(doc(db, 'test', userCredential.user.uid));
        if (docSnap.exists()) {
          addResult('Firestore read successful');
        } else {
          addResult('Firestore read failed', true);
        }

        // Clean up test user
        addResult('Cleaning up test data...');
        await userCredential.user.delete();
        addResult('Test cleanup completed');

      } catch (authError: any) {
        addResult(`Authentication test failed: ${authError.code}`, true);
        addResult(`Error message: ${authError.message}`, true);
        
        if (authError.code === 'auth/configuration-not-found') {
          addResult('SOLUTION: Enable Email/Password authentication in Firebase Console', true);
        } else if (authError.code === 'auth/project-not-found') {
          addResult('SOLUTION: Check your Firebase project configuration', true);
        }
      }

    } catch (error: any) {
      addResult(`Test failed: ${error.message}`, true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <Card>
        <CardHeader>
          <CardTitle>Firebase Connection Test</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button 
            onClick={testFirebaseConnection} 
            disabled={loading}
            className="w-full"
          >
            {loading ? 'Testing...' : 'Run Firebase Tests'}
          </Button>
          
          {testResults.length > 0 && (
            <div className="space-y-2">
              <h3 className="font-semibold">Test Results:</h3>
              <div className="bg-gray-100 p-4 rounded-lg max-h-96 overflow-y-auto">
                {testResults.map((result, index) => (
                  <div key={index} className="text-sm font-mono">
                    {result}
                  </div>
                ))}
              </div>
            </div>
          )}
          
          <div className="text-sm text-gray-600">
            <p><strong>What this test does:</strong></p>
            <ul className="list-disc list-inside space-y-1">
              <li>Checks Firebase initialization</li>
              <li>Verifies project configuration</li>
              <li>Tests authentication (creates temporary user)</li>
              <li>Tests Firestore read/write operations</li>
              <li>Cleans up test data</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default FirebaseTest;
