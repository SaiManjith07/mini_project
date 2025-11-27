# SmartBiz Test Environment Setup

## Quick Start Guide

### 1. Environment Setup
Create a `.env` file in the root directory with your Firebase configuration:

```env
VITE_FIREBASE_API_KEY=your-api-key-here
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=your-app-id
VITE_USE_FIREBASE_EMULATORS=true
```

### 2. Firebase Project Setup
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project or use existing one
3. Enable Firestore Database
4. Go to Project Settings > General > Your apps
5. Add a web app and copy the configuration
6. Update your `.env` file with the actual values

### 3. Deploy Firestore Rules
1. Install Firebase CLI: `npm install -g firebase-tools`
2. Login: `firebase login`
3. Initialize project: `firebase init firestore`
4. Copy the rules from `firestore.rules` to your `firestore.rules` file
5. Deploy: `firebase deploy --only firestore:rules`

### 4. Run the Application
```bash
npm run dev
```

### 5. Test the SmartBiz System
1. Navigate to `http://localhost:5173/dashboard`
2. Click "Test SmartBiz System" button
3. Or go directly to `http://localhost:5173/smartbiz-test`

## Test Features

### ✅ What You Can Test:

1. **User Management**
   - Automatic demo user creation
   - User profile management

2. **Inventory Management**
   - Add inventory items manually
   - Upload Excel/CSV files
   - Update existing quantities
   - Track upload statistics

3. **Sales Recording**
   - Record sales transactions
   - Automatic inventory updates
   - Customer information tracking

4. **Expense Tracking**
   - Add business expenses
   - Category-based organization
   - Vendor tracking

5. **Automated Calculations**
   - Daily profit calculations
   - Weekly/monthly summaries
   - Master table updates
   - Real-time analytics

6. **File Upload**
   - Excel (.xlsx, .xls) support
   - CSV file support
   - Data validation
   - Error handling
   - Template generation

## Sample Data

The system will automatically create sample data when you first access it:
- Demo user account
- Sample inventory items
- Test sales and expense records

## Database Structure

```
users/{userId}/
├── inventory/          # Product inventory
├── sales/             # Sales transactions  
├── expenses/          # Business expenses
├── masterTable/       # Profit calculations
└── summaries/         # Daily summaries
```

## Troubleshooting

### Common Issues:

1. **Firebase Connection Error**
   - Check your `.env` file configuration
   - Verify Firebase project settings
   - Ensure Firestore is enabled

2. **Permission Denied**
   - Deploy Firestore security rules
   - Check authentication setup

3. **File Upload Issues**
   - Ensure file format is supported (.xlsx, .xls, .csv)
   - Check file size limits
   - Verify data format matches template

### Development Mode:
- Uses Firebase emulators for local development
- No real Firebase project needed for testing
- All data is stored locally

## Next Steps

1. **Production Setup**
   - Set up Firebase Authentication
   - Configure production security rules
   - Set up monitoring and analytics

2. **Customization**
   - Modify UI components
   - Add new calculation methods
   - Extend data models

3. **Integration**
   - Connect with external APIs
   - Add payment processing
   - Implement reporting features

## Support

For issues or questions:
1. Check the console for error messages
2. Review the `DATABASE_STRUCTURE.md` documentation
3. Test with Firebase emulators first
4. Verify all dependencies are installed
