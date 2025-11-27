// Firebase Database Service Functions
import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  writeBatch,
  serverTimestamp,
  Timestamp,
  QueryDocumentSnapshot,
  DocumentData,
  setDoc,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import {
  User,
  InventoryItem,
  SalesRecord,
  ExpenseRecord,
  MasterTableRecord,
  UserSummary,
  UploadTracking,
  InventoryUploadData,
  UploadResult,
  COLLECTIONS,
  SUBCOLLECTIONS,
} from '../types/database';

// Utility function to convert Firestore timestamp to Date
export const timestampToDate = (timestamp: any): Date => {
  if (timestamp && timestamp.toDate) {
    return timestamp.toDate();
  }
  return new Date(timestamp);
};

// Utility function to convert Date to Firestore timestamp
export const dateToTimestamp = (date: Date) => Timestamp.fromDate(date);

// User Management
export class UserService {
  static async createUser(userData: Omit<User, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
    const docRef = await addDoc(collection(db, COLLECTIONS.USERS), {
      ...userData,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return docRef.id;
  }

  static async getUser(userId: string): Promise<User | null> {
    const docRef = doc(db, COLLECTIONS.USERS, userId);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      const data = docSnap.data();
      return {
        id: docSnap.id,
        ...data,
        createdAt: timestampToDate(data.createdAt),
        updatedAt: timestampToDate(data.updatedAt),
      } as User;
    }
    return null;
  }

  static async updateUser(userId: string, updates: Partial<User>): Promise<void> {
    const docRef = doc(db, COLLECTIONS.USERS, userId);
    await updateDoc(docRef, {
      ...updates,
      updatedAt: serverTimestamp(),
    });
  }

  static async getUserByEmail(email: string): Promise<User | null> {
    const q = query(
      collection(db, COLLECTIONS.USERS),
      where('email', '==', email),
      limit(1)
    );
    const querySnapshot = await getDocs(q);
    
    if (!querySnapshot.empty) {
      const doc = querySnapshot.docs[0];
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        createdAt: timestampToDate(data.createdAt),
        updatedAt: timestampToDate(data.updatedAt),
      } as User;
    }
    return null;
  }
}

// Inventory Management
export class InventoryService {
  static async addInventoryItem(
    userId: string,
    item: Omit<InventoryItem, 'id' | 'userId' | 'createdAt' | 'updatedAt'>
  ): Promise<string> {
    const docRef = await addDoc(collection(db, SUBCOLLECTIONS.USER_INVENTORY(userId)), {
      ...item,
      userId,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return docRef.id;
  }

  static async updateInventoryItem(
    userId: string,
    itemId: string,
    updates: Partial<InventoryItem>
  ): Promise<void> {
    const docRef = doc(db, SUBCOLLECTIONS.USER_INVENTORY(userId), itemId);
    await updateDoc(docRef, {
      ...updates,
      updatedAt: serverTimestamp(),
    });
  }

  static async getInventoryItems(userId: string): Promise<InventoryItem[]> {
    const q = query(
      collection(db, SUBCOLLECTIONS.USER_INVENTORY(userId)),
      orderBy('productName', 'asc')
    );
    const querySnapshot = await getDocs(q);
    
    return querySnapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        createdAt: timestampToDate(data.createdAt),
        updatedAt: timestampToDate(data.updatedAt),
        uploadDate: data.uploadDate ? timestampToDate(data.uploadDate) : undefined,
      } as InventoryItem;
    });
  }

  static async getInventoryItem(userId: string, itemId: string): Promise<InventoryItem | null> {
    const docRef = doc(db, SUBCOLLECTIONS.USER_INVENTORY(userId), itemId);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      const data = docSnap.data();
      return {
        id: docSnap.id,
        ...data,
        createdAt: timestampToDate(data.createdAt),
        updatedAt: timestampToDate(data.updatedAt),
        uploadDate: data.uploadDate ? timestampToDate(data.uploadDate) : undefined,
      } as InventoryItem;
    }
    return null;
  }

  static async deleteInventoryItem(userId: string, itemId: string): Promise<void> {
    const docRef = doc(db, SUBCOLLECTIONS.USER_INVENTORY(userId), itemId);
    await deleteDoc(docRef);
  }

  static async updateInventoryQuantity(
    userId: string,
    itemId: string,
    quantityChange: number,
    isUpload: boolean = false
  ): Promise<void> {
    const docRef = doc(db, SUBCOLLECTIONS.USER_INVENTORY(userId), itemId);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      const currentData = docSnap.data();
      
      let newQuantity;
      if (isUpload) {
        // For uploads, set absolute quantity (replace existing)
        newQuantity = quantityChange;
      } else {
        // For sales, subtract from existing quantity
        newQuantity = currentData.currentQuantity + quantityChange;
      }
      
      const updates: any = {
        currentQuantity: newQuantity,
        updatedAt: serverTimestamp(),
      };
      
      if (isUpload) {
        updates.lastUploadedQuantity = quantityChange;
        updates.uploadDate = serverTimestamp();
      }
      
      await updateDoc(docRef, updates);
    }
  }
}

// Sales Management
export class SalesService {
  static async addSalesRecord(
    userId: string,
    sale: Omit<SalesRecord, 'id' | 'userId' | 'createdAt' | 'updatedAt'>
  ): Promise<string> {
    const docRef = await addDoc(collection(db, SUBCOLLECTIONS.USER_SALES(userId)), {
      ...sale,
      userId,
      saleDate: dateToTimestamp(sale.saleDate),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    // Update master table
    await MasterTableService.updateMasterTableOnSale(
      userId,
      sale.productId || '',
      sale.productName,
      sale.quantitySold,
      sale.unitPrice,
      0, // costPrice - will be calculated from inventory if needed
      sale.saleDate
    );

    return docRef.id;
  }

  static async getSalesRecords(
    userId: string,
    startDate?: Date,
    endDate?: Date
  ): Promise<SalesRecord[]> {
    let q = query(
      collection(db, SUBCOLLECTIONS.USER_SALES(userId)),
      orderBy('saleDate', 'desc')
    );
    
    if (startDate) {
      q = query(q, where('saleDate', '>=', dateToTimestamp(startDate)));
    }
    if (endDate) {
      q = query(q, where('saleDate', '<=', dateToTimestamp(endDate)));
    }
    
    const querySnapshot = await getDocs(q);
    
    return querySnapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        saleDate: timestampToDate(data.saleDate),
        createdAt: timestampToDate(data.createdAt),
        updatedAt: timestampToDate(data.updatedAt),
      } as SalesRecord;
    });
  }

  static async getSalesByDateRange(
    userId: string,
    startDate: Date,
    endDate: Date
  ): Promise<SalesRecord[]> {
    const q = query(
      collection(db, SUBCOLLECTIONS.USER_SALES(userId)),
      where('saleDate', '>=', dateToTimestamp(startDate)),
      where('saleDate', '<=', dateToTimestamp(endDate)),
      orderBy('saleDate', 'desc')
    );
    
    const querySnapshot = await getDocs(q);
    
    return querySnapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        saleDate: timestampToDate(data.saleDate),
        createdAt: timestampToDate(data.createdAt),
        updatedAt: timestampToDate(data.updatedAt),
      } as SalesRecord;
    });
  }
}

// Expenses Management
export class ExpenseService {
  static async addExpenseRecord(
    userId: string,
    expense: Omit<ExpenseRecord, 'id' | 'userId' | 'createdAt' | 'updatedAt'>
  ): Promise<string> {
    const docRef = await addDoc(collection(db, SUBCOLLECTIONS.USER_EXPENSES(userId)), {
      ...expense,
      userId,
      expenseDate: dateToTimestamp(expense.expenseDate),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    // Update master table
    await MasterTableService.updateMasterTableOnExpense(
      userId,
      expense.amount,
      expense.expenseDate
    );

    return docRef.id;
  }

  static async getExpenseRecords(
    userId: string,
    startDate?: Date,
    endDate?: Date
  ): Promise<ExpenseRecord[]> {
    let q = query(
      collection(db, SUBCOLLECTIONS.USER_EXPENSES(userId)),
      orderBy('expenseDate', 'desc')
    );
    
    if (startDate) {
      q = query(q, where('expenseDate', '>=', dateToTimestamp(startDate)));
    }
    if (endDate) {
      q = query(q, where('expenseDate', '<=', dateToTimestamp(endDate)));
    }
    
    const querySnapshot = await getDocs(q);
    
    return querySnapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        expenseDate: timestampToDate(data.expenseDate),
        createdAt: timestampToDate(data.createdAt),
        updatedAt: timestampToDate(data.updatedAt),
      } as ExpenseRecord;
    });
  }

  static async getExpensesByDateRange(
    userId: string,
    startDate: Date,
    endDate: Date
  ): Promise<ExpenseRecord[]> {
    const q = query(
      collection(db, SUBCOLLECTIONS.USER_EXPENSES(userId)),
      where('expenseDate', '>=', dateToTimestamp(startDate)),
      where('expenseDate', '<=', dateToTimestamp(endDate)),
      orderBy('expenseDate', 'desc')
    );
    
    const querySnapshot = await getDocs(q);
    
    return querySnapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        expenseDate: timestampToDate(data.expenseDate),
        createdAt: timestampToDate(data.createdAt),
        updatedAt: timestampToDate(data.updatedAt),
      } as ExpenseRecord;
    });
  }
}

// Master Table Management
export class MasterTableService {
  static async updateMasterTable(
    userId: string,
    productId: string,
    date: Date,
    data: Partial<MasterTableRecord>
  ): Promise<void> {
    const dateStr = date.toISOString().split('T')[0]; // YYYY-MM-DD format
    const docRef = doc(db, SUBCOLLECTIONS.USER_MASTER_TABLE(userId), `${productId}_${dateStr}`);
    
    await updateDoc(docRef, {
      ...data,
      updatedAt: serverTimestamp(),
    });
  }

  static async getMasterTableRecords(
    userId: string,
    startDate?: Date,
    endDate?: Date
  ): Promise<MasterTableRecord[]> {
    let q = query(
      collection(db, SUBCOLLECTIONS.USER_MASTER_TABLE(userId)),
      orderBy('date', 'desc')
    );
    
    if (startDate) {
      q = query(q, where('date', '>=', dateToTimestamp(startDate)));
    }
    if (endDate) {
      q = query(q, where('date', '<=', dateToTimestamp(endDate)));
    }
    
    const querySnapshot = await getDocs(q);
    
    return querySnapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        date: timestampToDate(data.date),
        createdAt: timestampToDate(data.createdAt),
        updatedAt: timestampToDate(data.updatedAt),
      } as MasterTableRecord;
    });
  }

  // Auto-update master table when inventory changes
  static async updateMasterTableOnInventoryChange(
    userId: string,
    productId: string,
    productName: string,
    quantityChange: number,
    costPrice: number,
    sellingPrice: number
  ): Promise<void> {
    const today = new Date();
    const dateStr = today.toISOString().split('T')[0];
    
    // Get or create master table record for today
    const masterRef = doc(db, SUBCOLLECTIONS.USER_MASTER_TABLE(userId), dateStr);
    const masterSnap = await getDoc(masterRef);
    
    let masterData: any = {
      userId,
      date: dateToTimestamp(today),
      dailySales: 0,
      dailyExpenses: 0,
      dailyProfit: 0,
      weeklySales: 0,
      weeklyExpenses: 0,
      weeklyProfit: 0,
      monthlySales: 0,
      monthlyExpenses: 0,
      monthlyProfit: 0,
      inventoryUpdates: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    if (masterSnap.exists()) {
      masterData = { ...masterSnap.data(), updatedAt: serverTimestamp() };
    }

    // Update inventory changes
    masterData.inventoryUpdates += Math.abs(quantityChange);
    
    await setDoc(masterRef, masterData);
  }

  // Auto-update master table when sales are recorded
  static async updateMasterTableOnSale(
    userId: string,
    productId: string,
    productName: string,
    quantitySold: number,
    sellingPrice: number,
    costPrice: number,
    saleDate: Date
  ): Promise<void> {
    const dateStr = saleDate.toISOString().split('T')[0];
    const profit = (sellingPrice - costPrice) * quantitySold;
    const revenue = sellingPrice * quantitySold;
    
    // Get or create master table record
    const masterRef = doc(db, SUBCOLLECTIONS.USER_MASTER_TABLE(userId), dateStr);
    const masterSnap = await getDoc(masterRef);
    
    let masterData: any = {
      userId,
      date: dateToTimestamp(saleDate),
      dailySales: 0,
      dailyExpenses: 0,
      dailyProfit: 0,
      weeklySales: 0,
      weeklyExpenses: 0,
      weeklyProfit: 0,
      monthlySales: 0,
      monthlyExpenses: 0,
      monthlyProfit: 0,
      inventoryUpdates: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    if (masterSnap.exists()) {
      masterData = { ...masterSnap.data(), updatedAt: serverTimestamp() };
    }

    // Update daily totals
    masterData.dailySales += revenue;
    masterData.dailyProfit += profit;
    
    // Update weekly totals (if within current week)
    const startOfWeek = new Date();
    startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());
    startOfWeek.setHours(0, 0, 0, 0);
    
    if (saleDate >= startOfWeek) {
      masterData.weeklySales += revenue;
      masterData.weeklyProfit += profit;
    }
    
    // Update monthly totals (if within current month)
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);
    
    if (saleDate >= startOfMonth) {
      masterData.monthlySales += revenue;
      masterData.monthlyProfit += profit;
    }
    
    await setDoc(masterRef, masterData);
  }

  // Auto-update master table when expenses are recorded
  static async updateMasterTableOnExpense(
    userId: string,
    amount: number,
    expenseDate: Date
  ): Promise<void> {
    const dateStr = expenseDate.toISOString().split('T')[0];
    
    // Get or create master table record
    const masterRef = doc(db, SUBCOLLECTIONS.USER_MASTER_TABLE(userId), dateStr);
    const masterSnap = await getDoc(masterRef);
    
    let masterData: any = {
      userId,
      date: dateToTimestamp(expenseDate),
      dailySales: 0,
      dailyExpenses: 0,
      dailyProfit: 0,
      weeklySales: 0,
      weeklyExpenses: 0,
      weeklyProfit: 0,
      monthlySales: 0,
      monthlyExpenses: 0,
      monthlyProfit: 0,
      inventoryUpdates: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    if (masterSnap.exists()) {
      masterData = { ...masterSnap.data(), updatedAt: serverTimestamp() };
    }

    // Update daily totals
    masterData.dailyExpenses += amount;
    masterData.dailyProfit -= amount; // Expenses reduce profit
    
    // Update weekly totals (if within current week)
    const startOfWeek = new Date();
    startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());
    startOfWeek.setHours(0, 0, 0, 0);
    
    if (expenseDate >= startOfWeek) {
      masterData.weeklyExpenses += amount;
      masterData.weeklyProfit -= amount;
    }
    
    // Update monthly totals (if within current month)
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);
    
    if (expenseDate >= startOfMonth) {
      masterData.monthlyExpenses += amount;
      masterData.monthlyProfit -= amount;
    }
    
    await setDoc(masterRef, masterData);
  }

  // Get master table data for dashboard
  static async getMasterTableData(userId: string, date?: Date): Promise<any> {
    const targetDate = date || new Date();
    const dateStr = targetDate.toISOString().split('T')[0];
    
    const masterRef = doc(db, SUBCOLLECTIONS.USER_MASTER_TABLE(userId), dateStr);
    const masterSnap = await getDoc(masterRef);
    
    if (masterSnap.exists()) {
      return masterSnap.data();
    }
    
    // Return default values if no master table data exists
    return {
      todaySales: 0,
      yesterdaySales: 0,
      weeklySales: 0,
      monthlySales: 0,
      totalRevenue: 0,
      totalExpenses: 0,
      totalProfit: 0,
      totalInventoryValue: 0,
      totalInventoryCost: 0,
      inventoryCount: 0,
    };
  }

  // Get current summary data for dashboard
  static async getCurrentSummary(userId: string): Promise<any> {
    const summaryRef = doc(db, SUBCOLLECTIONS.USER_SUMMARIES(userId), "current");
    const summarySnap = await getDoc(summaryRef);
    
    if (summarySnap.exists()) {
      return summarySnap.data();
    }
    
    // Return default values if no summary exists
    return {
      totalRevenue: 0,
      totalExpenses: 0,
      totalProfit: 0,
      totalInventoryValue: 0,
      totalInventoryCost: 0,
      inventoryCount: 0,
      todaySales: 0,
      yesterdaySales: 0,
      weeklySales: 0,
      monthlySales: 0,
    };
  }
}

// User Summary Management
export class UserSummaryService {
  static async updateUserSummary(
    userId: string,
    date: Date,
    summary: Partial<UserSummary>
  ): Promise<void> {
    const dateStr = date.toISOString().split('T')[0]; // YYYY-MM-DD format
    const docRef = doc(db, SUBCOLLECTIONS.USER_SUMMARIES(userId), dateStr);
    
    await updateDoc(docRef, {
      ...summary,
      updatedAt: serverTimestamp(),
    });
  }

  static async getUserSummary(userId: string, date: Date): Promise<UserSummary | null> {
    const dateStr = date.toISOString().split('T')[0];
    const docRef = doc(db, SUBCOLLECTIONS.USER_SUMMARIES(userId), dateStr);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      const data = docSnap.data();
      return {
        id: docSnap.id,
        ...data,
        date: timestampToDate(data.date),
        createdAt: timestampToDate(data.createdAt),
        updatedAt: timestampToDate(data.updatedAt),
      } as UserSummary;
    }
    return null;
  }
}
