# Firebase Setup Guide for SmartBiz ERP

> 📖 **Related Documentation**: 
> - [Main Project README](./README.md) - Complete project overview
> - [Solution Summary](./SOLUTION-SUMMARY.md) - Implementation overview
> - [Functions Deployment](./FUNCTIONS_DEPLOYMENT.md) - Cloud Functions setup

## ✅ Firebase Configuration Updated

Your Firebase configuration has been successfully updated with the new credentials:

### New Project Details:
- **Project ID**: `miniproject-ca998`
- **Auth Domain**: `miniproject-ca998.firebaseapp.com`
- **Previous credentials**: Commented out but preserved

## 🔧 Next Steps Required

### 1. Deploy Firestore Rules

You need to deploy the Firestore rules to your new Firebase project:

```bash
# Navigate to your project root
cd C:\Users\HP\Desktop\miniproject

# Login to Firebase (if not already logged in)
firebase login

# Set the active project to your new project
firebase use miniproject-ca998

# Deploy Firestore rules
firebase deploy --only firestore:rules
```

### 2. Enable Required Services

In your Firebase Console (https://console.firebase.google.com/project/miniproject-ca998):

#### Enable Authentication:
1. Go to **Authentication** → **Sign-in method**
2. Enable **Email/Password** authentication
3. Optionally enable **Google** sign-in

#### Enable Firestore Database:
1. Go to **Firestore Database**
2. Click **Create database**
3. Choose **Start in test mode** (or production mode)
4. Select a location for your database

#### Enable Storage (if needed):
1. Go to **Storage**
2. Click **Get started**
3. Choose **Start in test mode**
4. Select a location for your storage

### 3. Update Firestore Rules (Alternative Method)

If you prefer to update rules through the Firebase Console:

1. Go to **Firestore Database** → **Rules**
2. Replace the existing rules with the content from `firestore.rules` file:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users collection - only authenticated users can access their own data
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
    
    // Global collections (if using top-level collections instead of subcollections)
    match /inventory/{inventoryId} {
      allow read, write: if request.auth != null && 
        resource.data.userId == request.auth.uid;
    }
    
    match /sales/{saleId} {
      allow read, write: if request.auth != null && 
        resource.data.userId == request.auth.uid;
    }
    
    match /expenses/{expenseId} {
      allow read, write: if request.auth != null && 
        resource.data.userId == request.auth.uid;
    }
    
    match /masterTable/{masterId} {
      allow read, write: if request.auth != null && 
        resource.data.userId == request.auth.uid;
    }
    
    match /userSummaries/{summaryId} {
      allow read, write: if request.auth != null && 
        resource.data.userId == request.auth.uid;
    }
  }
}
```

3. Click **Publish**

### 4. Test the Connection

After completing the setup:

1. **Start your development server**:
   ```bash
   cd bizzen-analytics
   npm run dev
   ```

2. **Check browser console** for Firebase initialization messages:
   ```
   🚀 SmartBiz Firebase initialized with new project!
   📊 Project ID: miniproject-ca998
   🔐 Auth Domain: miniproject-ca998.firebaseapp.com
   ```

3. **Test authentication** by registering a new user
4. **Test data operations** by uploading Excel files

### 5. Deploy to Production (Optional)

If you want to deploy your app to Firebase Hosting:

```bash
# Build the project
cd bizzen-analytics
npm run build

# Deploy to Firebase Hosting
cd ..
firebase deploy --only hosting
```

## 🔍 Troubleshooting

### Common Issues:

1. **Authentication not working**: Make sure Email/Password is enabled in Firebase Console
2. **Database access denied**: Verify Firestore rules are deployed correctly
3. **CORS errors**: Check that your domain is added to authorized domains in Firebase Console
4. **Build errors**: Make sure all dependencies are installed (`npm install`)

### Verification Steps:

1. Check Firebase Console → Project Settings → General tab for correct project ID
2. Verify Authentication → Users tab shows registered users
3. Check Firestore Database → Data tab for uploaded data
4. Monitor browser console for any Firebase-related errors

## 📞 Support

If you encounter any issues:
1. Check the browser console for error messages
2. Verify Firebase Console settings
3. Ensure all services are properly enabled
4. Test with a fresh user registration

Your SmartBiz application is now configured with the new Firebase project!
