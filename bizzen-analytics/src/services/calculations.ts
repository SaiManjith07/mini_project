// Calculation Functions for Master Table Updates
import { 
  SalesService, 
  ExpenseService, 
  InventoryService, 
  MasterTableService, 
  UserSummaryService 
} from './database';
import { 
  MasterTableRecord, 
  UserSummary, 
  SalesRecord, 
  ExpenseRecord, 
  InventoryItem 
} from '../types/database';

export class CalculationService {
  // Calculate daily sales for a specific product
  static async calculateDailySales(
    userId: string, 
    productId: string, 
    date: Date
  ): Promise<{ quantity: number; revenue: number }> {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);
    
    const sales = await SalesService.getSalesByDateRange(userId, startOfDay, endOfDay);
    const productSales = sales.filter(sale => sale.productId === productId);
    
    const quantity = productSales.reduce((sum, sale) => sum + sale.quantitySold, 0);
    const revenue = productSales.reduce((sum, sale) => sum + sale.totalAmount, 0);
    
    return { quantity, revenue };
  }

  // Calculate daily expenses for a specific product
  static async calculateDailyExpenses(
    userId: string, 
    productId: string, 
    date: Date
  ): Promise<{ amount: number; categories: Record<string, number> }> {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);
    
    const expenses = await ExpenseService.getExpenseRecords(userId, startOfDay, endOfDay);
    const productExpenses = expenses.filter(expense => expense.productId === productId);
    
    const amount = productExpenses.reduce((sum, expense) => sum + expense.amount, 0);
    const categories: Record<string, number> = {};
    
    productExpenses.forEach(expense => {
      categories[expense.category] = (categories[expense.category] || 0) + expense.amount;
    });
    
    return { amount, categories };
  }

  // Calculate weekly sales for a specific product
  static async calculateWeeklySales(
    userId: string, 
    productId: string, 
    date: Date
  ): Promise<number> {
    const startOfWeek = new Date(date);
    startOfWeek.setDate(date.getDate() - date.getDay());
    startOfWeek.setHours(0, 0, 0, 0);
    
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);
    endOfWeek.setHours(23, 59, 59, 999);
    
    const sales = await SalesService.getSalesByDateRange(userId, startOfWeek, endOfWeek);
    const productSales = sales.filter(sale => sale.productId === productId);
    
    return productSales.reduce((sum, sale) => sum + sale.totalAmount, 0);
  }

  // Calculate weekly expenses for a specific product
  static async calculateWeeklyExpenses(
    userId: string, 
    productId: string, 
    date: Date
  ): Promise<number> {
    const startOfWeek = new Date(date);
    startOfWeek.setDate(date.getDate() - date.getDay());
    startOfWeek.setHours(0, 0, 0, 0);
    
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);
    endOfWeek.setHours(23, 59, 59, 999);
    
    const expenses = await ExpenseService.getExpenseRecords(userId, startOfWeek, endOfWeek);
    const productExpenses = expenses.filter(expense => expense.productId === productId);
    
    return productExpenses.reduce((sum, expense) => sum + expense.amount, 0);
  }

  // Calculate monthly sales for a specific product
  static async calculateMonthlySales(
    userId: string, 
    productId: string, 
    date: Date
  ): Promise<number> {
    const startOfMonth = new Date(date.getFullYear(), date.getMonth(), 1);
    const endOfMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0);
    endOfMonth.setHours(23, 59, 59, 999);
    
    const sales = await SalesService.getSalesByDateRange(userId, startOfMonth, endOfMonth);
    const productSales = sales.filter(sale => sale.productId === productId);
    
    return productSales.reduce((sum, sale) => sum + sale.totalAmount, 0);
  }

  // Calculate monthly expenses for a specific product
  static async calculateMonthlyExpenses(
    userId: string, 
    productId: string, 
    date: Date
  ): Promise<number> {
    const startOfMonth = new Date(date.getFullYear(), date.getMonth(), 1);
    const endOfMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0);
    endOfMonth.setHours(23, 59, 59, 999);
    
    const expenses = await ExpenseService.getExpenseRecords(userId, startOfMonth, endOfMonth);
    const productExpenses = expenses.filter(expense => expense.productId === productId);
    
    return productExpenses.reduce((sum, expense) => sum + expense.amount, 0);
  }

  // Calculate inventory cost for a specific product
  static async calculateInventoryCost(
    userId: string, 
    productId: string, 
    date: Date
  ): Promise<{ cost: number; quantity: number }> {
    const inventoryItem = await InventoryService.getInventoryItem(userId, productId);
    
    if (!inventoryItem) {
      return { cost: 0, quantity: 0 };
    }
    
    // Calculate cost of goods sold based on sales
    const dailySales = await this.calculateDailySales(userId, productId, date);
    const costOfGoodsSold = dailySales.quantity * inventoryItem.costPrice;
    
    return {
      cost: costOfGoodsSold,
      quantity: inventoryItem.currentQuantity
    };
  }

  // Update master table for a specific product and date
  static async updateMasterTableRecord(
    userId: string, 
    productId: string, 
    date: Date
  ): Promise<void> {
    const inventoryItem = await InventoryService.getInventoryItem(userId, productId);
    
    if (!inventoryItem) {
      throw new Error('Inventory item not found');
    }

    // Calculate all required values
    const dailySales = await this.calculateDailySales(userId, productId, date);
    const dailyExpenses = await this.calculateDailyExpenses(userId, productId, date);
    const weeklySales = await this.calculateWeeklySales(userId, productId, date);
    const weeklyExpenses = await this.calculateWeeklyExpenses(userId, productId, date);
    const monthlySales = await this.calculateMonthlySales(userId, productId, date);
    const monthlyExpenses = await this.calculateMonthlyExpenses(userId, productId, date);
    const inventoryCost = await this.calculateInventoryCost(userId, productId, date);

    // Calculate profits
    const grossProfit = dailySales.revenue - inventoryCost.cost;
    const netProfit = grossProfit - dailyExpenses.amount;
    const weeklyProfit = weeklySales - weeklyExpenses;
    const monthlyProfit = monthlySales - monthlyExpenses;

    // Create or update master table record
    const masterRecord: Partial<MasterTableRecord> = {
      userId,
      productId,
      productName: inventoryItem.productName,
      date,
      dailySales,
      dailyExpenses,
      inventoryCost: inventoryCost.cost,
      inventoryQuantity: inventoryCost.quantity,
      grossProfit,
      netProfit,
      weeklySales,
      weeklyExpenses,
      weeklyProfit,
      monthlySales,
      monthlyExpenses,
      monthlyProfit,
    };

    await MasterTableService.updateMasterTable(userId, productId, date, masterRecord);
  }

  // Calculate user summary for a specific date
  static async calculateUserSummary(userId: string, date: Date): Promise<UserSummary> {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    // Get all sales and expenses for the day
    const dailySales = await SalesService.getSalesByDateRange(userId, startOfDay, endOfDay);
    const dailyExpenses = await ExpenseService.getExpenseRecords(userId, startOfDay, endOfDay);
    
    // Calculate totals
    const totalSales = dailySales.reduce((sum, sale) => sum + sale.totalAmount, 0);
    const totalExpenses = dailyExpenses.reduce((sum, expense) => sum + expense.amount, 0);
    const totalProfit = totalSales - totalExpenses;

    // Get inventory summary
    const inventoryItems = await InventoryService.getInventoryItems(userId);
    const totalInventoryValue = inventoryItems.reduce(
      (sum, item) => sum + (item.currentQuantity * item.costPrice), 
      0
    );
    const totalInventoryQuantity = inventoryItems.reduce(
      (sum, item) => sum + item.currentQuantity, 
      0
    );
    const lowStockItems = inventoryItems.filter(
      item => item.currentQuantity <= item.minQuantity
    ).length;

    // Calculate yesterday's data
    const yesterday = new Date(date);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdaySales = await this.calculateTotalSalesForDate(userId, yesterday);
    const yesterdayExpenses = await this.calculateTotalExpensesForDate(userId, yesterday);
    const yesterdayProfit = yesterdaySales - yesterdayExpenses;

    // Calculate last week's data
    const lastWeekStart = new Date(date);
    lastWeekStart.setDate(lastWeekStart.getDate() - 7);
    const lastWeekEnd = new Date(date);
    lastWeekEnd.setDate(lastWeekEnd.getDate() - 1);
    
    const lastWeekSales = await this.calculateTotalSalesForDateRange(userId, lastWeekStart, lastWeekEnd);
    const lastWeekExpenses = await this.calculateTotalExpensesForDateRange(userId, lastWeekStart, lastWeekEnd);
    const lastWeekProfit = lastWeekSales - lastWeekExpenses;

    // Calculate last month's data
    const lastMonthStart = new Date(date.getFullYear(), date.getMonth() - 1, 1);
    const lastMonthEnd = new Date(date.getFullYear(), date.getMonth(), 0);
    
    const lastMonthSales = await this.calculateTotalSalesForDateRange(userId, lastMonthStart, lastMonthEnd);
    const lastMonthExpenses = await this.calculateTotalExpensesForDateRange(userId, lastMonthStart, lastMonthEnd);
    const lastMonthProfit = lastMonthSales - lastMonthExpenses;

    // Calculate monthly uploaded quantity
    const monthlyUploadedQuantity = await this.calculateMonthlyUploadedQuantity(userId, date);

    return {
      id: date.toISOString().split('T')[0],
      userId,
      date,
      totalSales,
      totalExpenses,
      totalProfit,
      totalInventoryValue,
      totalInventoryQuantity,
      lowStockItems,
      yesterdaySales,
      yesterdayExpenses,
      yesterdayProfit,
      lastWeekSales,
      lastWeekExpenses,
      lastWeekProfit,
      lastMonthSales,
      lastMonthExpenses,
      lastMonthProfit,
      monthlyUploadedQuantity,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  }

  // Helper methods for calculating totals
  private static async calculateTotalSalesForDate(userId: string, date: Date): Promise<number> {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);
    
    const sales = await SalesService.getSalesByDateRange(userId, startOfDay, endOfDay);
    return sales.reduce((sum, sale) => sum + sale.totalAmount, 0);
  }

  private static async calculateTotalExpensesForDate(userId: string, date: Date): Promise<number> {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);
    
    const expenses = await ExpenseService.getExpenseRecords(userId, startOfDay, endOfDay);
    return expenses.reduce((sum, expense) => sum + expense.amount, 0);
  }

  private static async calculateTotalSalesForDateRange(
    userId: string, 
    startDate: Date, 
    endDate: Date
  ): Promise<number> {
    const sales = await SalesService.getSalesByDateRange(userId, startDate, endDate);
    return sales.reduce((sum, sale) => sum + sale.totalAmount, 0);
  }

  private static async calculateTotalExpensesForDateRange(
    userId: string, 
    startDate: Date, 
    endDate: Date
  ): Promise<number> {
    const expenses = await ExpenseService.getExpenseRecords(userId, startDate, endDate);
    return expenses.reduce((sum, expense) => sum + expense.amount, 0);
  }

  private static async calculateMonthlyUploadedQuantity(userId: string, date: Date): Promise<number> {
    const inventoryItems = await InventoryService.getInventoryItems(userId);
    const currentMonth = date.getMonth();
    const currentYear = date.getFullYear();
    
    return inventoryItems.reduce((sum, item) => {
      if (item.uploadDate && 
          item.uploadDate.getMonth() === currentMonth && 
          item.uploadDate.getFullYear() === currentYear &&
          item.lastUploadedQuantity) {
        return sum + item.lastUploadedQuantity;
      }
      return sum;
    }, 0);
  }

  // Update all master table records for a user on a specific date
  static async updateAllMasterTableRecords(userId: string, date: Date): Promise<void> {
    const inventoryItems = await InventoryService.getInventoryItems(userId);
    
    // Update master table for each product
    for (const item of inventoryItems) {
      await this.updateMasterTableRecord(userId, item.id, date);
    }
    
    // Update user summary
    const userSummary = await this.calculateUserSummary(userId, date);
    await UserSummaryService.updateUserSummary(userId, date, userSummary);
  }

  // Trigger calculations when sales, expenses, or inventory is updated
  static async triggerCalculations(userId: string, date: Date): Promise<void> {
    await this.updateAllMasterTableRecords(userId, date);
  }
}
