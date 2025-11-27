import { 
  collection, 
  query, 
  where, 
  getDocs, 
  addDoc, 
  updateDoc, 
  doc, 
  writeBatch,
  Timestamp 
} from "firebase/firestore";
import { db } from "./firebase";

/**
 * FIRESTORE DATABASE STRUCTURE
 * 
 * Collections:
 * 1. users (handled by Firebase Auth - uid used as reference)
 * 
 * 2. inventory
 *    - productName: string
 *    - productCode: string (optional)
 *    - category: string
 *    - costPrice: number (purchase price)
 *    - sellingPrice: number
 *    - quantity: number (current stock)
 *    - supplier: string
 *    - userId: string (FK to auth.users.uid)
 *    - lastUpdated: timestamp
 * 
 * 3. sales
 *    - productId: string (FK to inventory.id)
 *    - productName: string (denormalized for quick access)
 *    - quantitySold: number
 *    - sellingPrice: number
 *    - costPrice: number (at time of sale)
 *    - totalRevenue: number (quantitySold * sellingPrice)
 *    - profit: number (totalRevenue - (quantitySold * costPrice))
 *    - date: string (YYYY-MM-DD)
 *    - userId: string (FK to auth.users.uid)
 *    - createdAt: timestamp
 * 
 * 4. expenses
 *    - category: string (Rent, Utilities, Salaries, etc.)
 *    - description: string
 *    - amount: number
 *    - date: string (YYYY-MM-DD)
 *    - month: string (e.g., "January 2024")
 *    - productId: string (optional - FK to inventory.id)
 *    - userId: string (FK to auth.users.uid)
 *    - createdAt: timestamp
 * 
 * 5. profit_tracking (Master Collection)
 *    - productId: string (FK to inventory.id)
 *    - productName: string
 *    - date: string (YYYY-MM-DD)
 *    - totalSales: number (sum of sales revenue for this product on this date)
 *    - totalExpenses: number (sum of expenses for this product on this date)
 *    - costOfGoodsSold: number (sum of cost prices for items sold)
 *    - netProfit: number (totalSales - costOfGoodsSold - totalExpenses)
 *    - quantitySold: number
 *    - userId: string (FK to auth.users.uid)
 *    - lastUpdated: timestamp
 */

// Interface definitions
export interface InventoryItem {
  id: string;
  productName: string;
  productCode?: string;
  category: string;
  costPrice: number;
  sellingPrice: number;
  quantity: number;
  supplier: string;
  userId: string;
  lastUpdated: string;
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
  userId: string;
  createdAt: string;
}

export interface ExpenseRecord {
  id: string;
  category: string;
  description: string;
  amount: number;
  date: string;
  month: string;
  productId?: string;
  userId: string;
  createdAt: string;
}

export interface ProfitTracking {
  id: string;
  productId: string;
  productName: string;
  date: string;
  totalSales: number;
  totalExpenses: number;
  costOfGoodsSold: number;
  netProfit: number;
  quantitySold: number;
  userId: string;
  lastUpdated: string;
}

/**
 * Update or create profit tracking record
 * Called after each sale or expense to recalculate profit
 */
export const updateProfitTracking = async (
  userId: string,
  productId: string,
  date: string
) => {
  try {
    // Get product details
    const inventoryQuery = query(
      collection(db, "inventory"),
      where("userId", "==", userId)
    );
    const inventorySnapshot = await getDocs(inventoryQuery);
    const product = inventorySnapshot.docs.find(doc => doc.id === productId);
    
    if (!product) return;

    // Get all sales for this product on this date
    const salesQuery = query(
      collection(db, "sales"),
      where("userId", "==", userId),
      where("productId", "==", productId),
      where("date", "==", date)
    );
    const salesSnapshot = await getDocs(salesQuery);
    
    const totalSales = salesSnapshot.docs.reduce(
      (sum, doc) => sum + doc.data().totalRevenue,
      0
    );
    const costOfGoodsSold = salesSnapshot.docs.reduce(
      (sum, doc) => sum + (doc.data().quantitySold * doc.data().costPrice),
      0
    );
    const quantitySold = salesSnapshot.docs.reduce(
      (sum, doc) => sum + doc.data().quantitySold,
      0
    );

    // Get expenses for this product on this date
    const expensesQuery = query(
      collection(db, "expenses"),
      where("userId", "==", userId),
      where("productId", "==", productId),
      where("date", "==", date)
    );
    const expensesSnapshot = await getDocs(expensesQuery);
    
    const totalExpenses = expensesSnapshot.docs.reduce(
      (sum, doc) => sum + doc.data().amount,
      0
    );

    // Calculate net profit
    const netProfit = totalSales - costOfGoodsSold - totalExpenses;

    // Check if profit tracking record exists
    const profitQuery = query(
      collection(db, "profit_tracking"),
      where("userId", "==", userId),
      where("productId", "==", productId),
      where("date", "==", date)
    );
    const profitSnapshot = await getDocs(profitQuery);

    const profitData = {
      productId,
      productName: product.data().productName,
      date,
      totalSales,
      totalExpenses,
      costOfGoodsSold,
      netProfit,
      quantitySold,
      userId,
      lastUpdated: new Date().toISOString(),
    };

    if (profitSnapshot.empty) {
      // Create new profit tracking record
      await addDoc(collection(db, "profit_tracking"), profitData);
    } else {
      // Update existing record
      await updateDoc(doc(db, "profit_tracking", profitSnapshot.docs[0].id), profitData);
    }
  } catch (error) {
    console.error("Error updating profit tracking:", error);
    throw error;
  }
};

/**
 * Record a sale and automatically:
 * 1. Reduce inventory quantity
 * 2. Update profit tracking
 */
export const recordSale = async (
  userId: string,
  productId: string,
  quantitySold: number,
  date: string
) => {
  const batch = writeBatch(db);

  try {
    // Get product
    const productRef = doc(db, "inventory", productId);
    const productSnap = await getDocs(
      query(collection(db, "inventory"), where("userId", "==", userId))
    );
    const productDoc = productSnap.docs.find(d => d.id === productId);
    
    if (!productDoc) {
      throw new Error("Product not found");
    }

    const product = productDoc.data();
    
    if (product.quantity < quantitySold) {
      throw new Error(`Insufficient stock. Available: ${product.quantity}`);
    }

    // Calculate sale values
    const totalRevenue = quantitySold * product.sellingPrice;
    const profit = quantitySold * (product.sellingPrice - product.costPrice);

    // 1. Add sale record
    const saleRef = doc(collection(db, "sales"));
    batch.set(saleRef, {
      userId,
      productId,
      productName: product.productName,
      quantitySold,
      sellingPrice: product.sellingPrice,
      costPrice: product.costPrice,
      totalRevenue,
      profit,
      date,
      createdAt: new Date().toISOString(),
    });

    // 2. Update inventory quantity
    batch.update(productRef, {
      quantity: product.quantity - quantitySold,
      lastUpdated: new Date().toISOString(),
    });

    await batch.commit();

    // 3. Update profit tracking (separate transaction)
    await updateProfitTracking(userId, productId, date);

    return { success: true };
  } catch (error) {
    console.error("Error recording sale:", error);
    throw error;
  }
};

/**
 * Batch update inventory from Excel/CSV upload
 * Updates existing products or creates new ones
 */
export const batchUpdateInventory = async (
  userId: string,
  items: Array<{
    productName: string;
    productCode?: string;
    category: string;
    costPrice: number;
    sellingPrice: number;
    quantity: number;
    supplier: string;
  }>
) => {
  try {
    // Get existing inventory
    const inventoryQuery = query(
      collection(db, "inventory"),
      where("userId", "==", userId)
    );
    const inventorySnapshot = await getDocs(inventoryQuery);
    const existingItems = new Map(
      inventorySnapshot.docs.map(doc => [
        doc.data().productName.toLowerCase(),
        { id: doc.id, ...doc.data() }
      ])
    );

    let successCount = 0;
    let updateCount = 0;
    const batch = writeBatch(db);
    let operationCount = 0;

    for (const item of items) {
      const existingItem = existingItems.get(item.productName.toLowerCase());
      
      const itemData = {
        userId,
        productName: item.productName,
        productCode: item.productCode || "",
        category: item.category,
        costPrice: item.costPrice,
        sellingPrice: item.sellingPrice,
        quantity: item.quantity,
        supplier: item.supplier,
        lastUpdated: new Date().toISOString(),
      };

      if (existingItem) {
        // Update existing item
        batch.update(doc(db, "inventory", existingItem.id), itemData);
        updateCount++;
      } else {
        // Create new item
        batch.set(doc(collection(db, "inventory")), itemData);
        successCount++;
      }

      operationCount++;
      
      // Firestore batch limit is 500 operations
      if (operationCount === 500) {
        await batch.commit();
        operationCount = 0;
      }
    }

    // Commit remaining operations
    if (operationCount > 0) {
      await batch.commit();
    }

    return { successCount, updateCount };
  } catch (error) {
    console.error("Error batch updating inventory:", error);
    throw error;
  }
};

/**
 * Get daily profit summary across all products
 */
export const getDailyProfitSummary = async (userId: string, date: string) => {
  try {
    const profitQuery = query(
      collection(db, "profit_tracking"),
      where("userId", "==", userId),
      where("date", "==", date)
    );
    const profitSnapshot = await getDocs(profitQuery);
    
    const summary = profitSnapshot.docs.reduce(
      (acc, doc) => {
        const data = doc.data();
        return {
          totalSales: acc.totalSales + data.totalSales,
          totalExpenses: acc.totalExpenses + data.totalExpenses,
          costOfGoodsSold: acc.costOfGoodsSold + data.costOfGoodsSold,
          netProfit: acc.netProfit + data.netProfit,
          quantitySold: acc.quantitySold + data.quantitySold,
        };
      },
      {
        totalSales: 0,
        totalExpenses: 0,
        costOfGoodsSold: 0,
        netProfit: 0,
        quantitySold: 0,
      }
    );

    return summary;
  } catch (error) {
    console.error("Error getting daily profit summary:", error);
    throw error;
  }
};
