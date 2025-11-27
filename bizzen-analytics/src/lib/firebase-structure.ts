/**
 * FIREBASE FIRESTORE STRUCTURE - SMARTBIZ INVENTORY MANAGEMENT SYSTEM
 * 
 * Structure optimized for Firebase with subcollections per user
 * 
 * MAIN COLLECTIONS:
 * 
 * 1. users/{userId}
 *    - username: string
 *    - email: string
 *    - displayName: string
 *    - businessName: string
 *    - phone: string
 *    - address: string
 *    - createdAt: timestamp
 *    - updatedAt: timestamp
 *    
 *    SUBCOLLECTIONS:
 *    
 *    a) users/{userId}/inventory/{itemId}
 *       - productName: string
 *       - productCode: string
 *       - category: string
 *       - costPrice: number
 *       - sellingPrice: number
 *       - quantity: number
 *       - supplier: string
 *       - imageUrl: string (optional)
 *       - monthlyUpload: { month: string, quantity: number } (tracks monthly uploads)
 *       - createdAt: timestamp
 *       - updatedAt: timestamp
 *    
 *    b) users/{userId}/sales/{saleId}
 *       - productId: string (reference to inventory item)
 *       - productName: string
 *       - quantitySold: number
 *       - sellingPrice: number
 *       - costPrice: number
 *       - totalRevenue: number
 *       - profit: number
 *       - date: string (YYYY-MM-DD)
 *       - createdAt: timestamp
 *       - updatedAt: timestamp
 *    
 *    c) users/{userId}/expenses/{expenseId}
 *       - category: string (Rent, Utilities, Salaries, Marketing, etc.)
 *       - description: string
 *       - amount: number
 *       - date: string (YYYY-MM-DD)
 *       - month: string (YYYY-MM)
 *       - productId: string (optional - link to inventory)
 *       - createdAt: timestamp
 *       - updatedAt: timestamp
 *    
 *    d) users/{userId}/master_tracking/{trackingId}
 *       Master table for profit tracking and calculations
 *       - productId: string (reference to inventory)
 *       - productName: string
 *       - date: string (YYYY-MM-DD)
 *       
 *       Daily calculations:
 *       - dailySales: number
 *       - dailyExpenses: number
 *       - dailyCostOfGoodsSold: number
 *       - dailyProfit: number
 *       - dailyQuantitySold: number
 *       
 *       Weekly calculations (last 7 days):
 *       - weeklySales: number
 *       - weeklyExpenses: number
 *       - weeklyCostOfGoodsSold: number
 *       - weeklyProfit: number
 *       - weeklyQuantitySold: number
 *       
 *       Monthly calculations (current month):
 *       - monthlySales: number
 *       - monthlyExpenses: number
 *       - monthlyCostOfGoodsSold: number
 *       - monthlyProfit: number
 *       - monthlyQuantitySold: number
 *       
 *       - createdAt: timestamp
 *       - updatedAt: timestamp
 *    
 *    e) users/{userId}/monthly_inventory_tracking/{monthId}
 *       Tracks monthly inventory additions
 *       - month: string (YYYY-MM)
 *       - totalQuantityAdded: number
 *       - itemsAdded: Array<{ productId: string, productName: string, quantityAdded: number }>
 *       - createdAt: timestamp
 *       - updatedAt: timestamp
 * 
 * BENEFITS OF THIS STRUCTURE:
 * - Each user's data is isolated in subcollections
 * - Easy to query user-specific data
 * - Better security with Firestore rules
 * - Scalable as business grows
 * - Automated calculations in master_tracking
 * - Monthly tracking separated for better analytics
 */

export const FIREBASE_COLLECTIONS = {
  USERS: 'users',
  INVENTORY: 'inventory',
  SALES: 'sales',
  EXPENSES: 'expenses',
  MASTER_TRACKING: 'master_tracking',
  MONTHLY_INVENTORY_TRACKING: 'monthly_inventory_tracking',
} as const;

export const getUserSubcollection = (userId: string, subcollection: string) => {
  return `users/${userId}/${subcollection}`;
};
