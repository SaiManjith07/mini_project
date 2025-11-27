# SmartBiz Inventory Management System - Firebase Database Structure

## Overview
This document outlines the Firebase database structure for the SmartBiz inventory management system. The system uses Firestore with a user-centric subcollection approach for optimal security and performance.

## Database Structure

### 1. Users Collection (`users`)
**Purpose**: Store user authentication and profile information
**Structure**:
```typescript
{
  id: string,
  username: string,
  email: string,
  password: string, // Note: Use Firebase Auth in production
  profile: {
    firstName: string,
    lastName: string,
    businessName?: string,
    phone?: string,
    address?: string
  },
  createdAt: Date,
  updatedAt: Date
}
```

### 2. User Subcollections
Each user has their own subcollections for data isolation and security:

#### 2.1 Inventory Subcollection (`users/{userId}/inventory`)
**Purpose**: Track inventory items per user
**Structure**:
```typescript
{
  id: string,
  userId: string,
  productName: string,
  sku?: string,
  category: string,
  currentQuantity: number,
  minQuantity: number,
  maxQuantity: number,
  costPrice: number,
  sellingPrice: number,
  supplier?: string,
  description?: string,
  createdAt: Date,
  updatedAt: Date,
  lastUploadedQuantity?: number,
  uploadDate?: Date
}
```

#### 2.2 Sales Subcollection (`users/{userId}/sales`)
**Purpose**: Record daily sales transactions
**Structure**:
```typescript
{
  id: string,
  userId: string,
  productId: string,
  productName: string,
  quantitySold: number,
  unitPrice: number,
  totalAmount: number,
  customerName?: string,
  customerPhone?: string,
  paymentMethod: 'cash' | 'card' | 'transfer' | 'credit',
  notes?: string,
  saleDate: Date,
  createdAt: Date,
  updatedAt: Date
}
```

#### 2.3 Expenses Subcollection (`users/{userId}/expenses`)
**Purpose**: Track business expenses
**Structure**:
```typescript
{
  id: string,
  userId: string,
  productId?: string,
  productName?: string,
  category: string,
  description: string,
  amount: number,
  expenseDate: Date,
  vendor?: string,
  receiptNumber?: string,
  notes?: string,
  createdAt: Date,
  updatedAt: Date
}
```

#### 2.4 Master Table Subcollection (`users/{userId}/masterTable`)
**Purpose**: Store calculated profit and tracking data
**Structure**:
```typescript
{
  id: string, // Format: {productId}_{YYYY-MM-DD}
  userId: string,
  productId: string,
  productName: string,
  date: Date,
  dailySales: {
    quantity: number,
    revenue: number
  },
  dailyExpenses: {
    amount: number,
    categories: Record<string, number>
  },
  inventoryCost: number,
  inventoryQuantity: number,
  grossProfit: number,
  netProfit: number,
  weeklySales: number,
  weeklyExpenses: number,
  weeklyProfit: number,
  monthlySales: number,
  monthlyExpenses: number,
  monthlyProfit: number,
  createdAt: Date,
  updatedAt: Date
}
```

#### 2.5 User Summaries Subcollection (`users/{userId}/summaries`)
**Purpose**: Store daily user-level summaries
**Structure**:
```typescript
{
  id: string, // Format: YYYY-MM-DD
  userId: string,
  date: Date,
  totalSales: number,
  totalExpenses: number,
  totalProfit: number,
  totalInventoryValue: number,
  totalInventoryQuantity: number,
  lowStockItems: number,
  yesterdaySales: number,
  yesterdayExpenses: number,
  yesterdayProfit: number,
  lastWeekSales: number,
  lastWeekExpenses: number,
  lastWeekProfit: number,
  lastMonthSales: number,
  lastMonthExpenses: number,
  lastMonthProfit: number,
  monthlyUploadedQuantity: number,
  createdAt: Date,
  updatedAt: Date
}
```

## Key Features

### 1. Automated Calculations
- Master table updates automatically when sales, expenses, or inventory changes
- Daily, weekly, and monthly calculations for all metrics
- Real-time profit calculations per product

### 2. Excel/CSV Upload Support
- Upload inventory data via Excel (.xlsx, .xls) or CSV files
- Update existing products instead of creating duplicates
- Track monthly upload quantities
- Validation and error handling

### 3. Security
- User-based data isolation using subcollections
- Firestore security rules ensure users can only access their own data
- Authentication required for all operations

### 4. Performance Optimizations
- Denormalized data for faster queries (product names in sales/expenses)
- Indexed fields for efficient date range queries
- Batch operations for bulk updates

## Usage Examples

### Adding a New User
```typescript
const userId = await UserService.createUser({
  username: 'john_doe',
  email: 'john@example.com',
  password: 'hashed_password',
  profile: {
    firstName: 'John',
    lastName: 'Doe',
    businessName: 'John\'s Store'
  }
});
```

### Adding Inventory Item
```typescript
const itemId = await InventoryService.addInventoryItem(userId, {
  productName: 'Laptop',
  category: 'Electronics',
  currentQuantity: 10,
  minQuantity: 2,
  maxQuantity: 50,
  costPrice: 800,
  sellingPrice: 1200
});
```

### Recording a Sale
```typescript
const saleId = await SalesService.addSalesRecord(userId, {
  productId: itemId,
  productName: 'Laptop',
  quantitySold: 1,
  unitPrice: 1200,
  totalAmount: 1200,
  paymentMethod: 'card',
  saleDate: new Date()
});

// This automatically triggers master table calculations
await CalculationService.triggerCalculations(userId, new Date());
```

### Uploading Excel/CSV Data
```typescript
const result = await UploadService.uploadInventoryData(userId, file, true);
console.log(`Processed: ${result.processed}, Updated: ${result.updated}, Created: ${result.created}`);
```

## Environment Setup

1. Create a `.env` file with your Firebase configuration:
```env
VITE_FIREBASE_API_KEY=your-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=your-app-id
```

2. Deploy Firestore rules from `firestore.rules`

3. Set up Firebase Authentication (recommended for production)

## File Structure
```
src/
├── types/
│   └── database.ts          # TypeScript interfaces
├── lib/
│   └── firebase.ts          # Firebase configuration
├── services/
│   ├── index.ts            # Service exports
│   ├── database.ts         # CRUD operations
│   ├── calculations.ts     # Business logic calculations
│   └── upload.ts           # Excel/CSV upload handling
└── firestore.rules         # Security rules
```

This structure provides a scalable, secure, and efficient inventory management system with automated calculations and comprehensive tracking capabilities.
