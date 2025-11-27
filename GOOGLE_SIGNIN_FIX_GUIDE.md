# Google Sign-in Fix Guide for Vercel Deployment

## Problem
After deployment to Vercel, Google Sign-in is failing with authentication errors.

## Root Cause
The Vercel deployment domain is not authorized in Firebase Console for Google Sign-in.

## Solution Steps

### 1. Get Your Vercel Domain
Your Vercel deployment URL should be something like:
- `https://bizzen-analytics-3tli61gd9-k-pavan-kumars-projects.vercel.app`
- Or your custom domain if configured

### 2. Add Domain to Firebase Console

1. **Go to Firebase Console**: https://console.firebase.google.com/
2. **Select your project**: `miniproject-ca998`
3. **Navigate to Authentication**:
   - Click on "Authentication" in the left sidebar
   - Click on "Sign-in method" tab
4. **Configure Google Provider**:
   - Click on "Google" provider
   - Make sure it's enabled
5. **Add Authorized Domains**:
   - Scroll down to "Authorized domains"
   - Click "Add domain"
   - Add your Vercel domain: `bizzen-analytics-3tli61gd9-k-pavan-kumars-projects.vercel.app`
   - Also add: `vercel.app` (for all Vercel subdomains)
   - Click "Save"

### 3. Verify Environment Variables in Vercel

1. **Go to Vercel Dashboard**: https://vercel.com/dashboard
2. **Select your project**: `bizzen-analytics`
3. **Go to Settings** → **Environment Variables**
4. **Verify these variables are set**:
   ```
   VITE_FIREBASE_API_KEY=AIzaSyDwNIvdP3cPR20vF9tK0y8VsHgtds_gwTk
   VITE_FIREBASE_AUTH_DOMAIN=miniproject-ca998.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=miniproject-ca998
   VITE_FIREBASE_STORAGE_BUCKET=miniproject-ca998.firebasestorage.app
   VITE_FIREBASE_MESSAGING_SENDER_ID=772871306201
   VITE_FIREBASE_APP_ID=1:772871306201:web:d7e6690d605701d99837c8
   VITE_FIREBASE_MEASUREMENT_ID=G-MVH0TNYS7R
   ```

### 4. Redeploy After Changes

After adding the domain to Firebase:
1. **Redeploy your Vercel app** (it should auto-deploy from GitHub)
2. **Or trigger manual deployment** in Vercel dashboard

### 5. Test Google Sign-in

1. **Open your Vercel URL**
2. **Try Google Sign-in**
3. **Check browser console** for detailed error messages
4. **Look for these specific error codes**:
   - `auth/unauthorized-domain` - Domain not authorized
   - `auth/operation-not-allowed` - Google provider not enabled
   - `auth/configuration-not-found` - Firebase config issue

## Common Issues & Solutions

### Issue 1: "Unauthorized Domain"
**Solution**: Add your Vercel domain to Firebase authorized domains

### Issue 2: "Operation Not Allowed"
**Solution**: Enable Google provider in Firebase Console

### Issue 3: "Configuration Not Found"
**Solution**: Check environment variables in Vercel

### Issue 4: "Popup Blocked"
**Solution**: Allow popups in browser settings

## Debugging Steps

1. **Check Browser Console**:
   - Open Developer Tools (F12)
   - Look for Firebase initialization logs
   - Check for Google Sign-in error details

2. **Verify Firebase Config**:
   - Look for logs starting with "🔧 Firebase Config:"
   - Ensure all values are present

3. **Test in Incognito Mode**:
   - Sometimes browser extensions interfere
   - Test in private/incognito window

## Expected Console Logs (Success)

When working correctly, you should see:
```
🔧 Firebase Config: { apiKey: "AIzaSyDwNI...", authDomain: "miniproject-ca998.firebaseapp.com", ... }
✅ Firebase app initialized successfully
✅ Firebase services initialized successfully
🔐 Attempting Google Sign-in...
🔧 Auth Domain: miniproject-ca998.firebaseapp.com
🔧 Project ID: miniproject-ca998
✅ Google Sign-in successful: user@example.com
```

## Expected Console Logs (Error)

When failing, you'll see:
```
❌ Google Sign-in error: FirebaseError: ...
❌ Error code: auth/unauthorized-domain
❌ Error message: This domain is not authorized for OAuth operations
```

## Quick Fix Commands

If you need to quickly redeploy:
```bash
# Commit any pending changes
git add .
git commit -m "fix: Improve Google Sign-in error handling"
git push origin main

# Vercel will auto-deploy from GitHub
```

## Contact Information

If issues persist:
- Check Firebase Console logs
- Verify Vercel environment variables
- Test with different browsers
- Check network connectivity

---

**Last Updated**: January 2025
**Status**: Ready for deployment
