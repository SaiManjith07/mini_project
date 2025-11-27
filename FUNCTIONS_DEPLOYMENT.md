# Firebase Cloud Functions Deployment Guide

> 📖 **Related Documentation**: 
> - [Main Project README](./README.md) - Complete project overview
> - [Firebase Setup Guide](./FIREBASE_SETUP_GUIDE.md) - Firebase configuration
> - [Solution Summary](./SOLUTION-SUMMARY.md) - Implementation overview

## Prerequisites
1. Install Firebase CLI: `npm install -g firebase-tools`
2. Login to Firebase: `firebase login`
3. Initialize Firebase project: `firebase init` (if not already done)

## Setup Instructions

### 1. Install Dependencies
```bash
cd functions
npm install
```

### 2. Build Functions
```bash
npm run build
```

### 3. Deploy Functions
```bash
# Deploy all functions
firebase deploy --only functions

# Or deploy specific function
firebase deploy --only functions:updateMasterTable
```

## Function Details

### `updateMasterTable`
- **Trigger**: Any document change in `users/{userId}/sales`, `users/{userId}/expenses`, or `users/{userId}/inventory`
- **Purpose**: Automatically calculates and updates master table with:
  - Today's sales
  - Yesterday's sales  
  - Weekly sales
  - Monthly sales
  - Total revenue
  - Total expenses
  - Total profit
  - Inventory value
  - Inventory cost

### `recalculateAllMasterTables`
- **Trigger**: Document creation in `admin/trigger/{docId}`
- **Purpose**: Manually recalculate all users' master tables

## Master Table Structure
```
users/{userId}/masterTable/{YYYY-MM-DD}
{
  userId: string,
  date: Date,
  todaySales: number,
  yesterdaySales: number,
  weeklySales: number,
  monthlySales: number,
  totalRevenue: number,
  totalExpenses: number,
  totalProfit: number,
  totalInventoryValue: number,
  totalInventoryCost: number,
  inventoryCount: number,
  updatedAt: Date,
  createdAt: Date
}
```

## Summary Structure
```
users/{userId}/summaries/current
{
  userId: string,
  lastUpdated: Date,
  totalRevenue: number,
  totalExpenses: number,
  totalProfit: number,
  totalInventoryValue: number,
  totalInventoryCost: number,
  inventoryCount: number,
  todaySales: number,
  yesterdaySales: number,
  weeklySales: number,
  monthlySales: number
}
```

## Testing
1. Add a sales record in your app
2. Check Firebase Console → Firestore → `users/{userId}/masterTable/{today}`
3. Verify calculations are correct

## Troubleshooting
- Check Firebase Console → Functions → Logs for errors
- Ensure Firestore security rules allow function access
- Verify all collections exist before testing
