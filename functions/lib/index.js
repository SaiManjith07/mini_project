"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.metabaseToken = exports.recalculateAllMasterTables = exports.updateMasterTable = void 0;
const firestore_1 = require("firebase-functions/v2/firestore");
const https_1 = require("firebase-functions/v2/https");
const app_1 = require("firebase-admin/app");
const firestore_2 = require("firebase-admin/firestore");
const auth_1 = require("firebase-admin/auth");
const dayjs_1 = __importDefault(require("dayjs"));
// Initialize Firebase Admin
(0, app_1.initializeApp)();
const db = (0, firestore_2.getFirestore)();
const auth = (0, auth_1.getAuth)();
// Cloud Function that triggers when any document in sales, expenses, or inventory changes
exports.updateMasterTable = (0, firestore_1.onDocumentWritten)("users/{userId}/{collectionId}/{docId}", async (event) => {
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
    }
    catch (error) {
        console.error(`❌ Error updating master table for user ${userId}:`, error);
    }
});
async function calculateMasterData(userId) {
    const now = (0, dayjs_1.default)();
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
        var _a;
        const sale = doc.data();
        const saleDate = (0, dayjs_1.default)(((_a = sale.date) === null || _a === void 0 ? void 0 : _a.toDate) ? sale.date.toDate() : sale.date);
        const revenue = sale.totalRevenue || sale.totalAmount || 0;
        // const profit = sale.profit || 0; // Unused for now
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
exports.recalculateAllMasterTables = (0, firestore_1.onDocumentWritten)("admin/trigger/{docId}", async (event) => {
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
    }
    catch (error) {
        console.error("❌ Error recalculating master tables:", error);
    }
});
// Mock Metabase Token Function for Testing
exports.metabaseToken = (0, https_1.onRequest)({ cors: true }, async (req, res) => {
    console.log('🔍 Metabase token request received');
    // Set CORS headers
    res.set('Access-Control-Allow-Origin', '*');
    res.set('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    if (req.method === 'OPTIONS') {
        res.status(204).send('');
        return;
    }
    if (req.method !== 'POST') {
        res.status(405).json({ success: false, error: 'Method Not Allowed' });
        return;
    }
    try {
        // Verify Firebase ID token
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            console.log('❌ Missing or invalid authorization header');
            res.status(401).json({ success: false, error: 'Missing or invalid authorization header' });
            return;
        }
        const idToken = authHeader.split('Bearer ')[1];
        console.log('🔐 Verifying Firebase ID token...');
        const decodedToken = await auth.verifyIdToken(idToken);
        console.log('✅ Token verified for user:', decodedToken.uid);
        const { userId } = req.body;
        // Verify the token matches the request
        if (decodedToken.uid !== userId) {
            console.log('❌ Token mismatch');
            res.status(403).json({ success: false, error: 'Token mismatch' });
            return;
        }
        // Check if user has access to analytics
        console.log('🔍 Checking user access for:', userId);
        // Grant access to all authenticated users for now
        // You can modify this logic based on your requirements
        const hasAccess = true;
        console.log('✅ User access granted:', hasAccess);
        if (!hasAccess) {
            console.log('❌ User does not have analytics access');
            res.status(403).json({ success: false, error: 'User does not have access to analytics reports' });
            return;
        }
        // Generate public Metabase embed URL (no authentication required)
        // Using public demo dashboard that doesn't require login
        const publicEmbedUrl = `https://demo.metabase.com/public/dashboard/1`;
        console.log('✅ Generated public embed URL for user:', userId);
        res.status(200).json({
            success: true,
            embedUrl: publicEmbedUrl,
            message: 'Public Metabase dashboard loaded successfully'
        });
    }
    catch (error) {
        console.error('❌ Error generating Metabase token:', error);
        res.status(500).json({
            success: false,
            error: 'Internal server error',
            details: error instanceof Error ? error.message : 'Unknown error'
        });
    }
});
//# sourceMappingURL=index.js.map