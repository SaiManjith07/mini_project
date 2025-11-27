// Firebase Database Types for SmartBiz Inventory Management System

export interface User {
  id: string;
  username: string;
  email: string;
  password: string; // Note: In production, use Firebase Auth instead
  profile: {
    firstName: string;
    lastName: string;
    businessName?: string;
    phone?: string;
    address?: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

export interface InventoryItem {
  id: string;
  userId: string;
  productName: string;
  sku?: string;
  category: string;
  currentQuantity: number;
  minQuantity: number; // Reorder level
  maxQuantity: number;
  costPrice: number; // Cost per unit
  sellingPrice: number; // Selling price per unit
  supplier?: string;
  description?: string;
  imageUrl?: string; // Product image URL
  imagePath?: string; // Local image path
  createdAt: Date;
  updatedAt: Date;
  lastUploadedQuantity?: number; // Track quantity uploaded this month
  uploadDate?: Date; // When last uploaded via Excel/CSV
}

export interface SalesRecord {
  id: string;
  userId: string;
  productId: string; // Reference to InventoryItem
  productName: string; // Denormalized for easier queries
  quantitySold: number;
  unitPrice: number;
  totalAmount: number;
  customerName?: string;
  customerPhone?: string;
  paymentMethod: 'cash' | 'card' | 'transfer' | 'credit';
  notes?: string;
  saleDate: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface ExpenseRecord {
  id: string;
  userId: string;
  productId?: string; // Optional - can be general expense
  productName?: string; // Denormalized
  category: string; // e.g., 'supplies', 'rent', 'utilities', 'marketing'
  description: string;
  amount: number;
  expenseDate: Date;
  vendor?: string;
  receiptNumber?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface MasterTableRecord {
  id: string;
  userId: string;
  productId: string;
  productName: string;
  date: Date; // Daily record
  
  // Sales calculations
  dailySales: {
    quantity: number;
    revenue: number;
  };
  
  // Expense calculations
  dailyExpenses: {
    amount: number;
    categories: Record<string, number>; // Category-wise breakdown
  };
  
  // Inventory calculations
  inventoryCost: number; // Cost of goods sold
  inventoryQuantity: number; // Current stock level
  
  // Profit calculations
  grossProfit: number; // Revenue - Cost of goods sold
  netProfit: number; // Gross profit - expenses
  
  // Summary calculations
  weeklySales: number;
  weeklyExpenses: number;
  weeklyProfit: number;
  
  monthlySales: number;
  monthlyExpenses: number;
  monthlyProfit: number;
  
  createdAt: Date;
  updatedAt: Date;
}

export interface UserSummary {
  id: string;
  userId: string;
  date: Date; // Daily summary
  
  // Overall calculations
  totalSales: number;
  totalExpenses: number;
  totalProfit: number;
  
  // Inventory summary
  totalInventoryValue: number;
  totalInventoryQuantity: number;
  lowStockItems: number; // Count of items below min quantity
  
  // Time-based summaries
  yesterdaySales: number;
  yesterdayExpenses: number;
  yesterdayProfit: number;
  
  lastWeekSales: number;
  lastWeekExpenses: number;
  lastWeekProfit: number;
  
  lastMonthSales: number;
  lastMonthExpenses: number;
  lastMonthProfit: number;
  
  // Upload tracking
  monthlyUploadedQuantity: number; // Total quantity uploaded this month
  
  createdAt: Date;
  updatedAt: Date;
}

// Database collection paths
export const COLLECTIONS = {
  USERS: 'users',
  INVENTORY: 'inventory',
  SALES: 'sales',
  EXPENSES: 'expenses',
  MASTER_TABLE: 'masterTable',
  USER_SUMMARIES: 'userSummaries',
} as const;

// Firebase subcollection structure
export const SUBCOLLECTIONS = {
  USER_INVENTORY: (userId: string) => `users/${userId}/inventory`,
  USER_SALES: (userId: string) => `users/${userId}/sales`,
  USER_EXPENSES: (userId: string) => `users/${userId}/expenses`,
  USER_MASTER_TABLE: (userId: string) => `users/${userId}/masterTable`,
  USER_SUMMARIES: (userId: string) => `users/${userId}/summaries`,
} as const;

// Upload tracking types
export interface UploadTracking {
  userId: string;
  month: string; // Format: YYYY-MM
  totalQuantityUploaded: number;
  uploadCount: number;
  lastUploadDate: Date;
  createdAt: Date;
  updatedAt: Date;
}

// Excel/CSV upload types
export interface InventoryUploadData {
  productName: string;
  sku?: string;
  category: string;
  quantity: number;
  costPrice?: number;
  sellingPrice?: number;
  supplier?: string;
  description?: string;
  imageUrl?: string;
}

export interface UploadResult {
  success: boolean;
  processed: number;
  updated: number;
  created: number;
  errors: string[];
  totalQuantityUploaded: number;
}
