import { 
  collection, 
  query, 
  where, 
  getDocs, 
  addDoc, 
  updateDoc, 
  doc, 
  writeBatch,
  setDoc,
  Timestamp,
  orderBy,
  limit
} from "firebase/firestore";
import { db } from "./firebase";
import { FIREBASE_COLLECTIONS } from "./firebase-structure";

// ============= INTERFACES =============

export interface InventoryItem {
  id: string;
  productName: string;
  productCode?: string;
  category: string;
  costPrice: number;
  sellingPrice: number;
  quantity: number;
  supplier: string;
  imageUrl?: string;
  monthlyUpload?: {
    month: string;
    quantity: number;
  };
  createdAt: string;
  updatedAt: string;
}

export interface SaleRecord {
  id: string;
  productId: string;
  productName: string;
  quantitySold: number;
  sellingPrice: number;
  costPrice: number;
  totalRevenue: number;
  profit: number;
  date: string;
  createdAt: string;
  updatedAt: string;
}

export interface ExpenseRecord {
  id: string;
  category: string;
  description: string;
  amount: number;
  date: string;
  month: string;
  productId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface MasterTracking {
  id: string;
  productId: string;
  productName: string;
  date: string;
  
  // Daily
  dailySales: number;
  dailyExpenses: number;
  dailyCostOfGoodsSold: number;
  dailyProfit: number;
  dailyQuantitySold: number;
  
  // Weekly (last 7 days)
  weeklySales: number;
  weeklyExpenses: number;
  weeklyCostOfGoodsSold: number;
  weeklyProfit: number;
  weeklyQuantitySold: number;
  
  // Monthly (current month)
  monthlySales: number;
  monthlyExpenses: number;
  monthlyCostOfGoodsSold: number;
  monthlyProfit: number;
  monthlyQuantitySold: number;
  
  createdAt: string;
  updatedAt: string;
}

export interface MonthlyInventoryTracking {
  id: string;
  month: string;
  totalQuantityAdded: number;
  itemsAdded: Array<{
    productId: string;
    productName: string;
    quantityAdded: number;
  }>;
  createdAt: string;
  updatedAt: string;
}

// ============= HELPER FUNCTIONS =============

const getUserInventoryPath = (userId: string) => `users/${userId}/${FIREBASE_COLLECTIONS.INVENTORY}`;
const getUserSalesPath = (userId: string) => `users/${userId}/${FIREBASE_COLLECTIONS.SALES}`;
const getUserExpensesPath = (userId: string) => `users/${userId}/${FIREBASE_COLLECTIONS.EXPENSES}`;
const getUserMasterTrackingPath = (userId: string) => `users/${userId}/${FIREBASE_COLLECTIONS.MASTER_TRACKING}`;
const getUserMonthlyTrackingPath = (userId: string) => `users/${userId}/${FIREBASE_COLLECTIONS.MONTHLY_INVENTORY_TRACKING}`;

// ============= INVENTORY FUNCTIONS =============

export const addInventoryItem = async (userId: string, item: Omit<InventoryItem, 'id' | 'createdAt' | 'updatedAt'>) => {
  const timestamp = new Date().toISOString();
  const currentMonth = new Date().toISOString().slice(0, 7); // YYYY-MM
  
  const itemData = {
    ...item,
    monthlyUpload: {
      month: currentMonth,
      quantity: item.quantity,
    },
    createdAt: timestamp,
    updatedAt: timestamp,
  };
  
  const docRef = await addDoc(collection(db, getUserInventoryPath(userId)), itemData);
  
  // Update monthly tracking
  await updateMonthlyInventoryTracking(userId, currentMonth, [{
    productId: docRef.id,
    productName: item.productName,
    quantityAdded: item.quantity,
  }]);
  
  return docRef.id;
};

export const updateInventoryItem = async (userId: string, itemId: string, updates: Partial<InventoryItem>) => {
  const timestamp = new Date().toISOString();
  
  await updateDoc(doc(db, getUserInventoryPath(userId), itemId), {
    ...updates,
    updatedAt: timestamp,
  });
};

export const batchAddInventory = async (
  userId: string,
  items: Array<Omit<InventoryItem, 'id' | 'createdAt' | 'updatedAt'>>
) => {
  const batch = writeBatch(db);
  const timestamp = new Date().toISOString();
  const currentMonth = new Date().toISOString().slice(0, 7);
  
  const monthlyItems: Array<{ productId: string; productName: string; quantityAdded: number }> = [];
  
  // Get existing inventory to check for duplicates
  const inventorySnapshot = await getDocs(collection(db, getUserInventoryPath(userId)));
  const existingItems = new Map(
    inventorySnapshot.docs.map(doc => [
      doc.data().productName.toLowerCase(),
      { id: doc.id, ...doc.data() } as InventoryItem
    ])
  );
  
  let added = 0;
  let updated = 0;
  
  for (const item of items) {
    const existing = existingItems.get(item.productName.toLowerCase());
    
    if (existing) {
      // Update existing - add to quantity instead of replacing
      const newQuantity = (existing.quantity || 0) + item.quantity;
      batch.update(doc(db, getUserInventoryPath(userId), existing.id), {
        quantity: newQuantity,
        costPrice: item.costPrice,
        sellingPrice: item.sellingPrice,
        supplier: item.supplier,
        category: item.category,
        updatedAt: timestamp,
      });
      
      monthlyItems.push({
        productId: existing.id,
        productName: item.productName,
        quantityAdded: item.quantity,
      });
      updated++;
    } else {
      // Add new item
      const newDocRef = doc(collection(db, getUserInventoryPath(userId)));
      batch.set(newDocRef, {
        ...item,
        monthlyUpload: {
          month: currentMonth,
          quantity: item.quantity,
        },
        createdAt: timestamp,
        updatedAt: timestamp,
      });
      
      monthlyItems.push({
        productId: newDocRef.id,
        productName: item.productName,
        quantityAdded: item.quantity,
      });
      added++;
    }
  }
  
  await batch.commit();
  
  // Update monthly tracking
  if (monthlyItems.length > 0) {
    await updateMonthlyInventoryTracking(userId, currentMonth, monthlyItems);
  }
  
  return { added, updated };
};

export const getInventory = async (userId: string): Promise<InventoryItem[]> => {
  const snapshot = await getDocs(collection(db, getUserInventoryPath(userId)));
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as InventoryItem));
};

// ============= SALES FUNCTIONS =============

export const recordSale = async (
  userId: string,
  productId: string,
  quantitySold: number,
  date: string
) => {
  const batch = writeBatch(db);
  const timestamp = new Date().toISOString();
  
  // Get product details
  const productDoc = await getDocs(
    query(collection(db, getUserInventoryPath(userId)), where("__name__", "==", productId))
  );
  
  if (productDoc.empty) {
    throw new Error("Product not found");
  }
  
  const product = productDoc.docs[0].data();
  
  if (product.quantity < quantitySold) {
    throw new Error(`Insufficient stock. Available: ${product.quantity}`);
  }
  
  // Calculate sale values
  const totalRevenue = quantitySold * product.sellingPrice;
  const profit = quantitySold * (product.sellingPrice - product.costPrice);
  
  // Add sale record
  const saleRef = doc(collection(db, getUserSalesPath(userId)));
  batch.set(saleRef, {
    productId,
    productName: product.productName,
    quantitySold,
    sellingPrice: product.sellingPrice,
    costPrice: product.costPrice,
    totalRevenue,
    profit,
    date,
    createdAt: timestamp,
    updatedAt: timestamp,
  });
  
  // Update inventory
  batch.update(doc(db, getUserInventoryPath(userId), productId), {
    quantity: product.quantity - quantitySold,
    updatedAt: timestamp,
  });
  
  await batch.commit();
  
  // Update master tracking
  await updateMasterTracking(userId, productId, date);
  
  return { success: true };
};

export const getSales = async (userId: string): Promise<SaleRecord[]> => {
  const snapshot = await getDocs(
    query(collection(db, getUserSalesPath(userId)), orderBy("createdAt", "desc"))
  );
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as SaleRecord));
};

export const getSalesForPeriod = async (
  userId: string,
  startDate: string,
  endDate: string
): Promise<SaleRecord[]> => {
  const snapshot = await getDocs(
    query(
      collection(db, getUserSalesPath(userId)),
      where("date", ">=", startDate),
      where("date", "<=", endDate),
      orderBy("date", "desc")
    )
  );
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as SaleRecord));
};

// ============= EXPENSES FUNCTIONS =============

export const addExpense = async (
  userId: string,
  expense: Omit<ExpenseRecord, 'id' | 'createdAt' | 'updatedAt'>
) => {
  const timestamp = new Date().toISOString();
  
  const docRef = await addDoc(collection(db, getUserExpensesPath(userId)), {
    ...expense,
    createdAt: timestamp,
    updatedAt: timestamp,
  });
  
  // Update master tracking if linked to product
  if (expense.productId) {
    await updateMasterTracking(userId, expense.productId, expense.date);
  }
  
  return docRef.id;
};

export const getExpenses = async (userId: string): Promise<ExpenseRecord[]> => {
  const snapshot = await getDocs(
    query(collection(db, getUserExpensesPath(userId)), orderBy("createdAt", "desc"))
  );
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ExpenseRecord));
};

export const getExpensesForPeriod = async (
  userId: string,
  startDate: string,
  endDate: string
): Promise<ExpenseRecord[]> => {
  const snapshot = await getDocs(
    query(
      collection(db, getUserExpensesPath(userId)),
      where("date", ">=", startDate),
      where("date", "<=", endDate),
      orderBy("date", "desc")
    )
  );
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ExpenseRecord));
};

// ============= MASTER TRACKING FUNCTIONS =============

export const updateMasterTracking = async (
  userId: string,
  productId: string,
  date: string
) => {
  const timestamp = new Date().toISOString();
  
  // Get product name
  const productDoc = await getDocs(
    query(collection(db, getUserInventoryPath(userId)), where("__name__", "==", productId))
  );
  
  if (productDoc.empty) return;
  const productName = productDoc.docs[0].data().productName;
  
  // Calculate date ranges
  const currentDate = new Date(date);
  const weekAgo = new Date(currentDate);
  weekAgo.setDate(weekAgo.getDate() - 7);
  const monthStart = date.slice(0, 7); // YYYY-MM
  
  // Get sales data
  const salesSnapshot = await getDocs(
    collection(db, getUserSalesPath(userId))
  );
  const allSales = salesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as SaleRecord[];
  
  const dailySales = allSales.filter(s => s.productId === productId && s.date === date);
  const weeklySales = allSales.filter(s => 
    s.productId === productId && 
    s.date >= weekAgo.toISOString().slice(0, 10) && 
    s.date <= date
  );
  const monthlySales = allSales.filter(s => 
    s.productId === productId && 
    s.date.startsWith(monthStart)
  );
  
  // Get expenses data
  const expensesSnapshot = await getDocs(
    collection(db, getUserExpensesPath(userId))
  );
  const allExpenses = expensesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as ExpenseRecord[];
  
  const dailyExpenses = allExpenses.filter(e => e.productId === productId && e.date === date);
  const weeklyExpenses = allExpenses.filter(e => 
    e.productId === productId && 
    e.date >= weekAgo.toISOString().slice(0, 10) && 
    e.date <= date
  );
  const monthlyExpenses = allExpenses.filter(e => 
    e.productId === productId && 
    e.date.startsWith(monthStart)
  );
  
  // Calculate daily metrics
  const dailyData = {
    dailySales: dailySales.reduce((sum, s) => sum + s.totalRevenue, 0),
    dailyExpenses: dailyExpenses.reduce((sum, e) => sum + e.amount, 0),
    dailyCostOfGoodsSold: dailySales.reduce((sum, s) => sum + (s.quantitySold * s.costPrice), 0),
    dailyQuantitySold: dailySales.reduce((sum, s) => sum + s.quantitySold, 0),
  };
  dailyData['dailyProfit'] = dailyData.dailySales - dailyData.dailyCostOfGoodsSold - dailyData.dailyExpenses;
  
  // Calculate weekly metrics
  const weeklyData = {
    weeklySales: weeklySales.reduce((sum, s) => sum + s.totalRevenue, 0),
    weeklyExpenses: weeklyExpenses.reduce((sum, e) => sum + e.amount, 0),
    weeklyCostOfGoodsSold: weeklySales.reduce((sum, s) => sum + (s.quantitySold * s.costPrice), 0),
    weeklyQuantitySold: weeklySales.reduce((sum, s) => sum + s.quantitySold, 0),
  };
  weeklyData['weeklyProfit'] = weeklyData.weeklySales - weeklyData.weeklyCostOfGoodsSold - weeklyData.weeklyExpenses;
  
  // Calculate monthly metrics
  const monthlyData = {
    monthlySales: monthlySales.reduce((sum, s) => sum + s.totalRevenue, 0),
    monthlyExpenses: monthlyExpenses.reduce((sum, e) => sum + e.amount, 0),
    monthlyCostOfGoodsSold: monthlySales.reduce((sum, s) => sum + (s.quantitySold * s.costPrice), 0),
    monthlyQuantitySold: monthlySales.reduce((sum, s) => sum + s.quantitySold, 0),
  };
  monthlyData['monthlyProfit'] = monthlyData.monthlySales - monthlyData.monthlyCostOfGoodsSold - monthlyData.monthlyExpenses;
  
  // Check if tracking record exists
  const trackingSnapshot = await getDocs(
    query(
      collection(db, getUserMasterTrackingPath(userId)),
      where("productId", "==", productId),
      where("date", "==", date)
    )
  );
  
  const trackingData = {
    productId,
    productName,
    date,
    ...dailyData,
    ...weeklyData,
    ...monthlyData,
    updatedAt: timestamp,
  };
  
  if (trackingSnapshot.empty) {
    await addDoc(collection(db, getUserMasterTrackingPath(userId)), {
      ...trackingData,
      createdAt: timestamp,
    });
  } else {
    await updateDoc(
      doc(db, getUserMasterTrackingPath(userId), trackingSnapshot.docs[0].id),
      trackingData
    );
  }
};

export const getMasterTracking = async (userId: string): Promise<MasterTracking[]> => {
  const snapshot = await getDocs(
    query(collection(db, getUserMasterTrackingPath(userId)), orderBy("date", "desc"))
  );
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as MasterTracking));
};

// ============= MONTHLY INVENTORY TRACKING =============

export const updateMonthlyInventoryTracking = async (
  userId: string,
  month: string,
  items: Array<{ productId: string; productName: string; quantityAdded: number }>
) => {
  const timestamp = new Date().toISOString();
  
  // Check if monthly record exists
  const monthlySnapshot = await getDocs(
    query(
      collection(db, getUserMonthlyTrackingPath(userId)),
      where("month", "==", month)
    )
  );
  
  if (monthlySnapshot.empty) {
    // Create new monthly record
    await addDoc(collection(db, getUserMonthlyTrackingPath(userId)), {
      month,
      totalQuantityAdded: items.reduce((sum, item) => sum + item.quantityAdded, 0),
      itemsAdded: items,
      createdAt: timestamp,
      updatedAt: timestamp,
    });
  } else {
    // Update existing record
    const existingData = monthlySnapshot.docs[0].data();
    const existingItems = (existingData.itemsAdded || []) as Array<{ productId: string; productName: string; quantityAdded: number }>;
    
    // Merge items
    const itemsMap = new Map(existingItems.map((item) => [item.productId, item]));
    
    items.forEach(item => {
      const existing = itemsMap.get(item.productId);
      if (existing) {
        existing.quantityAdded += item.quantityAdded;
      } else {
        itemsMap.set(item.productId, item);
      }
    });
    
    const mergedItems = Array.from(itemsMap.values());
    const totalQuantity = mergedItems.reduce((sum, item) => sum + item.quantityAdded, 0);
    
    await updateDoc(doc(db, getUserMonthlyTrackingPath(userId), monthlySnapshot.docs[0].id), {
      totalQuantityAdded: totalQuantity,
      itemsAdded: mergedItems,
      updatedAt: timestamp,
    });
  }
};

export const getMonthlyInventoryTracking = async (
  userId: string,
  month: string
): Promise<MonthlyInventoryTracking | null> => {
  const snapshot = await getDocs(
    query(
      collection(db, getUserMonthlyTrackingPath(userId)),
      where("month", "==", month)
    )
  );
  
  if (snapshot.empty) return null;
  
  return { id: snapshot.docs[0].id, ...snapshot.docs[0].data() } as MonthlyInventoryTracking;
};
