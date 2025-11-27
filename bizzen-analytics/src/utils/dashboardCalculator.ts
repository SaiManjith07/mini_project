// Professional Dashboard Calculation Enhancement
// Fixes calculation issues and adds robust validation

import { CalculationValidator } from '@/utils/calculationValidator';
import { formatCurrency } from '@/utils/currency';

export interface DashboardCalculationData {
  sales: Array<{
    sellingPrice: number;
    quantitySold: number;
    totalRevenue: number;
    productName: string;
    date: string;
  }>;
  expenses: Array<{
    amount: number;
    category: string;
    date: string;
  }>;
  inventory: Array<{
    quantity: number;
    sellingPrice: number;
    productName: string;
    minStockLevel?: number;
  }>;
}

export interface DashboardMetrics {
  totalRevenue: number;
  totalExpenses: number;
  netProfit: number;
  profitMargin: number;
  todaySales: number;
  todayExpenses: number;
  totalInventoryItems: number;
  totalInventoryValue: number;
  lowStockCount: number;
  topProducts: Array<{ name: string; revenue: number; quantity: number }>;
  topExpenseCategories: Array<{ category: string; amount: number }>;
  profitTrends: Record<string, { revenue: number; expenses: number; profit: number; transactions: number }>;
  validationErrors: string[];
  validationWarnings: string[];
  validationSuggestions: string[];
}

export class DashboardCalculator {
  private static readonly PRECISION_THRESHOLD = 0.01;
  private static readonly LOW_STOCK_THRESHOLD = 5;

  // Enhanced number parsing with validation
  private static parseNumber(value: any, fieldName: string, context: string = ''): number {
    if (value === null || value === undefined || value === '') {
      console.warn(`⚠️ Empty ${fieldName}${context ? ` in ${context}` : ''}, defaulting to 0`);
      return 0;
    }

    const parsed = Number(value);
    if (isNaN(parsed)) {
      console.warn(`⚠️ Invalid ${fieldName} value "${value}"${context ? ` in ${context}` : ''}, defaulting to 0`);
      return 0;
    }

    if (!isFinite(parsed)) {
      console.warn(`⚠️ Non-finite ${fieldName} value "${value}"${context ? ` in ${context}` : ''}, defaulting to 0`);
      return 0;
    }

    return parsed;
  }

  // Process sales data with comprehensive validation
  private static processSalesData(salesData: any[]): {
    totalRevenue: number;
    todaySales: number;
    topProducts: Array<{ name: string; revenue: number; quantity: number }>;
    profitTrends: Record<string, { revenue: number; expenses: number; profit: number; transactions: number }>;
    validationErrors: string[];
    validationWarnings: string[];
  } {
    let totalRevenue = 0;
    let todaySales = 0;
    const productSales: Record<string, { revenue: number; quantity: number }> = {};
    const validationErrors: string[] = [];
    const validationWarnings: string[] = [];

    const today = new Date().toISOString().split('T')[0];
    console.log('📅 Processing sales for today:', today);

    // Initialize profit trends for past 7 days
    const profitTrends: Record<string, { revenue: number; expenses: number; profit: number; transactions: number }> = {};
    const past7Days = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      past7Days.push(dateStr);
      profitTrends[dateStr] = { revenue: 0, expenses: 0, profit: 0, transactions: 0 };
    }

    salesData.forEach((sale, index) => {
      const sellingPrice = this.parseNumber(sale.sellingPrice, 'sellingPrice', `sale ${index}`);
      const quantitySold = this.parseNumber(sale.quantitySold || sale.quantity, 'quantitySold', `sale ${index}`);

      // Validate sales calculation
      const validation = CalculationValidator.validateSalesCalculation({
        sellingPrice,
        quantitySold,
        totalRevenue: sellingPrice * quantitySold,
        costPrice: sale.costPrice ? this.parseNumber(sale.costPrice, 'costPrice', `sale ${index}`) : undefined
      });

      if (!validation.isValid) {
        validationErrors.push(...validation.errors.map(error => `Sale ${index}: ${error}`));
      }
      validationWarnings.push(...validation.warnings.map(warning => `Sale ${index}: ${warning}`));

      // Calculate revenue
      const revenue = sellingPrice * quantitySold;
      
      if (!isFinite(revenue)) {
        validationErrors.push(`Sale ${index}: Revenue calculation overflow`);
        return;
      }

      totalRevenue += revenue;

      // Check if it's today's sale
      const saleDate = this.parseDate(sale.date || sale.createdAt || sale.timestamp);
      if (saleDate === today) {
        todaySales += revenue;
      }

      // Add to profit trends
      if (past7Days.includes(saleDate)) {
        profitTrends[saleDate].revenue += revenue;
        profitTrends[saleDate].transactions += 1;
      }

      // Track product sales
      const productName = sale.productName || sale.product || sale.name || sale.itemName || 'Unknown Product';
      if (!productSales[productName]) {
        productSales[productName] = { revenue: 0, quantity: 0 };
      }
      productSales[productName].revenue += revenue;
      productSales[productName].quantity += quantitySold;
    });

    const topProducts = Object.entries(productSales)
      .map(([name, data]) => ({
        name,
        revenue: Math.round(data.revenue * 100) / 100,
        quantity: Math.round(data.quantity)
      }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);

    console.log('✅ Sales processing complete:', {
      totalRevenue: Math.round(totalRevenue * 100) / 100,
      todaySales: Math.round(todaySales * 100) / 100,
      transactions: salesData.length,
      validationErrors: validationErrors.length,
      validationWarnings: validationWarnings.length
    });

    return {
      totalRevenue: Math.round(totalRevenue * 100) / 100,
      todaySales: Math.round(todaySales * 100) / 100,
      topProducts,
      profitTrends,
      validationErrors,
      validationWarnings
    };
  }

  // Process expenses data with comprehensive validation
  private static processExpensesData(expensesData: any[]): {
    totalExpenses: number;
    todayExpenses: number;
    topExpenseCategories: Array<{ category: string; amount: number }>;
    profitTrends: Record<string, { revenue: number; expenses: number; profit: number; transactions: number }>;
    validationErrors: string[];
    validationWarnings: string[];
  } {
    let totalExpenses = 0;
    let todayExpenses = 0;
    const expenseCategories: Record<string, number> = {};
    const validationErrors: string[] = [];
    const validationWarnings: string[] = [];

    const today = new Date().toISOString().split('T')[0];

    // Initialize profit trends for past 7 days
    const profitTrends: Record<string, { revenue: number; expenses: number; profit: number; transactions: number }> = {};
    const past7Days = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      past7Days.push(dateStr);
      profitTrends[dateStr] = { revenue: 0, expenses: 0, profit: 0, transactions: 0 };
    }

    expensesData.forEach((expense, index) => {
      const amount = this.parseNumber(expense.amount, 'amount', `expense ${index}`);

      // Validate expense calculation
      const validation = CalculationValidator.validateExpenseCalculation({
        amount,
        category: expense.category || 'Other',
        date: expense.date || new Date().toISOString()
      });

      if (!validation.isValid) {
        validationErrors.push(...validation.errors.map(error => `Expense ${index}: ${error}`));
      }
      validationWarnings.push(...validation.warnings.map(warning => `Expense ${index}: ${warning}`));

      if (!isFinite(amount)) {
        validationErrors.push(`Expense ${index}: Amount overflow detected`);
        return;
      }

      totalExpenses += amount;

      // Check if it's today's expense
      const expenseDate = this.parseDate(expense.date || expense.createdAt || expense.timestamp);
      if (expenseDate === today) {
        todayExpenses += amount;
      }

      // Add to profit trends
      if (past7Days.includes(expenseDate)) {
        profitTrends[expenseDate].expenses += amount;
        profitTrends[expenseDate].transactions += 1;
      }

      const category = expense.category || expense.type || expense.expenseType || expense.expenseCategory || 'Uncategorized';
      expenseCategories[category] = (expenseCategories[category] || 0) + amount;
    });

    const topExpenseCategories = Object.entries(expenseCategories)
      .map(([category, amount]) => ({
        category,
        amount: Math.round(amount * 100) / 100
      }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5);

    console.log('✅ Expenses processing complete:', {
      totalExpenses: Math.round(totalExpenses * 100) / 100,
      todayExpenses: Math.round(todayExpenses * 100) / 100,
      transactions: expensesData.length,
      validationErrors: validationErrors.length,
      validationWarnings: validationWarnings.length
    });

    return {
      totalExpenses: Math.round(totalExpenses * 100) / 100,
      todayExpenses: Math.round(todayExpenses * 100) / 100,
      topExpenseCategories,
      profitTrends,
      validationErrors,
      validationWarnings
    };
  }

  // Process inventory data with comprehensive validation
  private static processInventoryData(inventoryData: any[]): {
    totalInventoryItems: number;
    totalInventoryValue: number;
    lowStockCount: number;
    validationErrors: string[];
    validationWarnings: string[];
  } {
    let totalInventoryValue = 0;
    let lowStockCount = 0;
    const validationErrors: string[] = [];
    const validationWarnings: string[] = [];

    inventoryData.forEach((item, index) => {
      const quantity = this.parseNumber(item.quantity, 'quantity', `inventory item ${index}`);
      const sellingPrice = this.parseNumber(item.sellingPrice, 'sellingPrice', `inventory item ${index}`);
      const minLevel = this.parseNumber(item.minStockLevel, 'minStockLevel', `inventory item ${index}`);

      const actualMinLevel = minLevel > 0 ? minLevel : this.LOW_STOCK_THRESHOLD;

      // Validate inventory calculation
      const validation = CalculationValidator.validateInventoryCalculation({
        quantity,
        sellingPrice,
        costPrice: item.costPrice ? this.parseNumber(item.costPrice, 'costPrice', `inventory item ${index}`) : undefined,
        minStockLevel: actualMinLevel,
        totalValue: quantity * sellingPrice,
        isLowStock: quantity < actualMinLevel
      });

      if (!validation.isValid) {
        validationErrors.push(...validation.errors.map(error => `Inventory ${index}: ${error}`));
      }
      validationWarnings.push(...validation.warnings.map(warning => `Inventory ${index}: ${warning}`));

      const itemValue = quantity * sellingPrice;
      
      if (!isFinite(itemValue)) {
        validationErrors.push(`Inventory ${index}: Value calculation overflow`);
        return;
      }

      totalInventoryValue += itemValue;

      if (quantity < actualMinLevel) {
        lowStockCount++;
        console.log(`🚨 Low Stock Item: ${item.productName || 'Unknown'} - Quantity: ${quantity}, Threshold: ${actualMinLevel}`);
      }
    });

    console.log('✅ Inventory processing complete:', {
      totalInventoryValue: Math.round(totalInventoryValue * 100) / 100,
      totalItems: inventoryData.length,
      lowStockCount,
      validationErrors: validationErrors.length,
      validationWarnings: validationWarnings.length
    });

    return {
      totalInventoryItems: inventoryData.length,
      totalInventoryValue: Math.round(totalInventoryValue * 100) / 100,
      lowStockCount,
      validationErrors,
      validationWarnings
    };
  }

  // Calculate profit metrics with validation
  private static calculateProfitMetrics(
    totalRevenue: number,
    totalExpenses: number,
    salesTrends: Record<string, { revenue: number; expenses: number; profit: number; transactions: number }>,
    expensesTrends: Record<string, { revenue: number; expenses: number; profit: number; transactions: number }>
  ): {
    netProfit: number;
    profitMargin: number;
    profitTrends: Record<string, { revenue: number; expenses: number; profit: number; transactions: number }>;
    validationErrors: string[];
    validationWarnings: string[];
    validationSuggestions: string[];
  } {
    const netProfit = totalRevenue - totalExpenses;
    let profitMargin = 0;
    
    if (totalRevenue > 0) {
      profitMargin = (netProfit / totalRevenue) * 100;
    } else if (totalRevenue === 0 && totalExpenses > 0) {
      profitMargin = -100;
    }

    // Validate profit calculation
    const validation = CalculationValidator.validateProfitCalculation(
      totalRevenue,
      totalExpenses,
      netProfit,
      profitMargin
    );

    // Merge profit trends
    const profitTrends: Record<string, { revenue: number; expenses: number; profit: number; transactions: number }> = {};
    
    // Combine sales and expenses trends
    Object.keys(salesTrends).forEach(date => {
      profitTrends[date] = {
        revenue: salesTrends[date].revenue,
        expenses: expensesTrends[date]?.expenses || 0,
        profit: salesTrends[date].revenue - (expensesTrends[date]?.expenses || 0),
        transactions: salesTrends[date].transactions + (expensesTrends[date]?.transactions || 0)
      };
    });

    console.log('✅ Profit calculation complete:', {
      netProfit: Math.round(netProfit * 100) / 100,
      profitMargin: Math.round(profitMargin * 100) / 100,
      validationErrors: validation.errors.length,
      validationWarnings: validation.warnings.length,
      validationSuggestions: validation.suggestions.length
    });

    return {
      netProfit: Math.round(netProfit * 100) / 100,
      profitMargin: Math.round(profitMargin * 100) / 100,
      profitTrends,
      validationErrors: validation.errors,
      validationWarnings: validation.warnings,
      validationSuggestions: validation.suggestions
    };
  }

  // Parse date from various formats
  private static parseDate(dateValue: any): string {
    if (!dateValue) return new Date().toISOString().split('T')[0];
    
    try {
      let date: Date;
      
      if (dateValue instanceof Date) {
        date = dateValue;
      } else if (typeof dateValue === 'string') {
        date = new Date(dateValue);
      } else if (dateValue.toDate && typeof dateValue.toDate === 'function') {
        date = dateValue.toDate();
      } else {
        date = new Date();
      }
      
      return date.toISOString().split('T')[0];
    } catch (error) {
      console.warn('⚠️ Error parsing date:', dateValue, error);
      return new Date().toISOString().split('T')[0];
    }
  }

  // Main calculation method
  static calculateDashboardMetrics(data: DashboardCalculationData): DashboardMetrics {
    console.log('🚀 Starting comprehensive dashboard calculations...');

    // Process all data
    const salesResult = this.processSalesData(data.sales);
    const expensesResult = this.processExpensesData(data.expenses);
    const inventoryResult = this.processInventoryData(data.inventory);
    const profitResult = this.calculateProfitMetrics(
      salesResult.totalRevenue,
      expensesResult.totalExpenses,
      salesResult.profitTrends,
      expensesResult.profitTrends
    );

    // Combine all validation results
    const allValidationErrors = [
      ...salesResult.validationErrors,
      ...expensesResult.validationErrors,
      ...inventoryResult.validationErrors,
      ...profitResult.validationErrors
    ];

    const allValidationWarnings = [
      ...salesResult.validationWarnings,
      ...expensesResult.validationWarnings,
      ...inventoryResult.validationWarnings,
      ...profitResult.validationWarnings
    ];

    const allValidationSuggestions = [
      ...profitResult.validationSuggestions
    ];

    const metrics: DashboardMetrics = {
      totalRevenue: salesResult.totalRevenue,
      totalExpenses: expensesResult.totalExpenses,
      netProfit: profitResult.netProfit,
      profitMargin: profitResult.profitMargin,
      todaySales: salesResult.todaySales,
      todayExpenses: expensesResult.todayExpenses,
      totalInventoryItems: inventoryResult.totalInventoryItems,
      totalInventoryValue: inventoryResult.totalInventoryValue,
      lowStockCount: inventoryResult.lowStockCount,
      topProducts: salesResult.topProducts,
      topExpenseCategories: expensesResult.topExpenseCategories,
      profitTrends: profitResult.profitTrends,
      validationErrors: allValidationErrors,
      validationWarnings: allValidationWarnings,
      validationSuggestions: allValidationSuggestions
    };

    // Log final results
    console.log('✅ Dashboard calculations complete:', {
      totalRevenue: formatCurrency(metrics.totalRevenue),
      totalExpenses: formatCurrency(metrics.totalExpenses),
      netProfit: formatCurrency(metrics.netProfit),
      profitMargin: `${metrics.profitMargin.toFixed(2)}%`,
      totalErrors: allValidationErrors.length,
      totalWarnings: allValidationWarnings.length,
      totalSuggestions: allValidationSuggestions.length
    });

    if (allValidationErrors.length > 0) {
      console.error('❌ Calculation errors found:', allValidationErrors);
    }
    if (allValidationWarnings.length > 0) {
      console.warn('⚠️ Calculation warnings:', allValidationWarnings);
    }
    if (allValidationSuggestions.length > 0) {
      console.info('💡 Business suggestions:', allValidationSuggestions);
    }

    return metrics;
  }
}

export default DashboardCalculator;
