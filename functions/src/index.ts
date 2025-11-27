import { onDocumentWritten } from "firebase-functions/v2/firestore";
import { initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import * as dayjs from "dayjs";

// Initialize Firebase Admin
initializeApp();
const db = getFirestore();

// Cloud Function that triggers when any document in sales, expenses, or inventory changes
export const updateMasterTable = onDocumentWritten(
  "users/{userId}/{collectionId}/{docId}",
  async (event) => {
    const { userId, collectionId } = event.params;

    // Only trigger for these collections
    if (!["sales", "expenses", "inventory"].includes(collectionId)) {
      console.log(`Skipping ${collectionId} - not a tracked collection`);
      return;
    }

    console.log(`⚙️ Triggered MasterTable update for ${collectionId} of user ${userId}`);

    try {
      await calculateMasterData(userId);
      console.log(`✅ Master table updated successfully for user ${userId}`);
    } catch (error) {
      console.error(`❌ Error updating master table for user ${userId}:`, error);
    }
  }
);

async function calculateMasterData(userId: string) {
  const now = dayjs();
  const startOfToday = now.startOf("day");
  const startOfYesterday = now.subtract(1, "day").startOf("day");
  const startOfWeek = now.startOf("week");
  const startOfMonth = now.startOf("month");

  // Fetch all data in parallel
  const [salesSnap, expensesSnap, inventorySnap] = await Promise.all([
    db.collection(`users/${userId}/sales`).get(),
    db.collection(`users/${userId}/expenses`).get(),
    db.collection(`users/${userId}/inventory`).get(),
  ]);

  // Initialize counters
  let todaySales = 0;
  let yesterdaySales = 0;
  let weeklySales = 0;
  let monthlySales = 0;
  let totalRevenue = 0;
  let totalExpenses = 0;
  let totalProfit = 0;
  let totalInventoryValue = 0;
  let totalInventoryCost = 0;

  // ---- SALES CALCULATIONS ----
  salesSnap.forEach((doc) => {
    const sale = doc.data();
    const saleDate = dayjs(sale.date?.toDate ? sale.date.toDate() : sale.date);
    const revenue = sale.totalRevenue || sale.totalAmount || 0;
    const profit = sale.profit || 0;

    totalRevenue += revenue;

    // Time-based sales calculations
    if (saleDate.isAfter(startOfToday)) {
      todaySales += revenue;
    }
    if (saleDate.isAfter(startOfYesterday) && saleDate.isBefore(startOfToday)) {
      yesterdaySales += revenue;
    }
    if (saleDate.isAfter(startOfWeek)) {
      weeklySales += revenue;
    }
    if (saleDate.isAfter(startOfMonth)) {
      monthlySales += revenue;
    }
  });

  // ---- EXPENSES CALCULATIONS ----
  expensesSnap.forEach((doc) => {
    const expense = doc.data();
    const amount = expense.amount || 0;
    totalExpenses += amount;
  });

  // ---- INVENTORY CALCULATIONS ----
  inventorySnap.forEach((doc) => {
    const inv = doc.data();
    const quantity = inv.currentQuantity || 0;
    const costPrice = inv.costPrice || 0;
    const sellingPrice = inv.sellingPrice || 0;
    
    totalInventoryValue += quantity * sellingPrice;
    totalInventoryCost += quantity * costPrice;
  });

  // Calculate total profit (Revenue - Expenses)
  totalProfit = totalRevenue - totalExpenses;

  // ---- WRITE TO MASTER TABLE ----
  const todayStr = now.format("YYYY-MM-DD");
  const masterRef = db.collection(`users/${userId}/masterTable`).doc(todayStr);
  
  const masterData = {
    userId,
    date: now.toDate(),
    // Sales data
    todaySales,
    yesterdaySales,
    weeklySales,
    monthlySales,
    totalRevenue,
    // Expense data
    totalExpenses,
    // Profit calculation
    totalProfit,
    // Inventory data
    totalInventoryValue,
    totalInventoryCost,
    inventoryCount: inventorySnap.size,
    // Metadata
    updatedAt: new Date(),
    createdAt: new Date(),
  };

  await masterRef.set(masterData, { merge: true });

  // Also create a summary document for dashboard
  const summaryRef = db.collection(`users/${userId}/summaries`).doc("current");
  await summaryRef.set({
    userId,
    lastUpdated: new Date(),
    totalRevenue,
    totalExpenses,
    totalProfit,
    totalInventoryValue,
    totalInventoryCost,
    inventoryCount: inventorySnap.size,
    todaySales,
    yesterdaySales,
    weeklySales,
    monthlySales,
  }, { merge: true });

  console.log(`📊 Master data calculated for ${userId}:`, {
    todaySales,
    yesterdaySales,
    weeklySales,
    monthlySales,
    totalRevenue,
    totalExpenses,
    totalProfit,
    totalInventoryValue,
  });
}

// Optional: Function to manually recalculate all users' master tables
export const recalculateAllMasterTables = onDocumentWritten(
  "admin/trigger/{docId}",
  async (event) => {
    console.log("🔄 Starting recalculation of all master tables...");
    
    try {
      // Get all users
      const usersSnap = await db.collection("users").get();
      
      for (const userDoc of usersSnap.docs) {
        const userId = userDoc.id;
        console.log(`Processing user: ${userId}`);
        await calculateMasterData(userId);
      }
      
      console.log("✅ All master tables recalculated successfully");
    } catch (error) {
      console.error("❌ Error recalculating master tables:", error);
    }
  }
);
