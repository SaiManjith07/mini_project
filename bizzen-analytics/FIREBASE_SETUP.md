# Firebase Project Setup Guide for SmartBiz

## Current Issue
The error `POST https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo-api-key-for-smartbiz-testing 400 (Bad Request)` indicates that Firebase Authentication is not properly configured.

## Step-by-Step Firebase Setup

### 1. Enable Firebase Authentication
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project: `smartbiz-ca5da`
3. Click on **Authentication** in the left sidebar
4. Click **Get Started**
5. Go to **Sign-in method** tab
6. Enable **Email/Password** authentication:
   - Click on **Email/Password**
   - Toggle **Enable** to ON
   - Click **Save**

### 2. Configure Firestore Database
1. In Firebase Console, click **Firestore Database**
2. Click **Create database**
3. Choose **Start in test mode** (for development)
4. Select a location (choose closest to your users)
5. Click **Done**

### 3. Deploy Security Rules
1. Go to **Firestore Database** > **Rules**
2. Replace the default rules with:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can read/write their own data
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
      
      // User subcollections
      match /inventory/{inventoryId} {
        allow read, write: if request.auth != null && request.auth.uid == userId;
      }
      
      match /sales/{saleId} {
        allow read, write: if request.auth != null && request.auth.uid == userId;
      }
      
      match /expenses/{expenseId} {
        allow read, write: if request.auth != null && request.auth.uid == userId;
      }
      
      match /masterTable/{masterId} {
        allow read, write: if request.auth != null && request.auth.uid == userId;
      }
      
      match /summaries/{summaryId} {
        allow read, write: if request.auth != null && request.auth.uid == userId;
      }
    }
  }
}
```

3. Click **Publish**

### 4. Verify Project Configuration
Your Firebase project should have:
- ✅ Project ID: `smartbiz-ca5da`
- ✅ Authentication enabled with Email/Password
- ✅ Firestore Database created
- ✅ Security rules deployed

### 5. Test Authentication
After completing the setup:
1. Try registering a new user
2. Try logging in with existing credentials
3. Check Firebase Console > Authentication > Users to see registered users

## Troubleshooting

### Common Issues:

1. **"Authentication not configured"**
   - Enable Email/Password in Firebase Console
   - Make sure Authentication is set up

2. **"Permission denied"**
   - Deploy Firestore security rules
   - Check if user is authenticated

3. **"Project not found"**
   - Verify project ID in firebase.ts
   - Check Firebase Console project settings

### Verification Steps:
1. Check browser console for Firebase initialization messages
2. Verify project ID matches: `smartbiz-ca5da`
3. Test with a simple registration
4. Check Firebase Console for new users

## Next Steps After Setup:
1. Test user registration
2. Test user login
3. Test SmartBiz dashboard functionality
4. Set up production security rules (if needed)
