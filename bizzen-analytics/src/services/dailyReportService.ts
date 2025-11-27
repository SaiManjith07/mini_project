import { collection, query, getDocs, where, orderBy, Timestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { DailyReportData as EmailJSReportData } from './emailJSService';
import { CalculationValidator } from '@/utils/calculationValidator';

interface DailyReportData {
  sales: {
    totalRevenue: number;
    totalItems: number;
    topProducts: Array<{ name: string; revenue: number; quantity: number }>;
    transactions: number;
  };
  expenses: {
    totalAmount: number;
    transactions: number;
    topCategories: Array<{ category: string; amount: number }>;
    inventoryExpenses: number;
  };
  inventory: {
    totalItems: number;
    totalValue: number;
    lowStockItems: Array<{ name: string; quantity: number; minLevel: number }>;
    restockNeeded: number;
  };
  profit: {
    grossProfit: number;
    netProfit: number;
    profitMargin: number;
    dailyGrowth: number;
  };
}

export class DailyReportService {
  // Utility method for robust number parsing with validation
  private static parseNumber(value: any, fieldName: string, index: number): number {
    if (value === null || value === undefined || value === '') {
      console.warn(`⚠️ Empty ${fieldName} in record ${index}, defaulting to 0`);
      return 0;
    }
    
    const parsed = Number(value);
    if (isNaN(parsed)) {
      console.warn(`⚠️ Invalid ${fieldName} value "${value}" in record ${index}, defaulting to 0`);
      return 0;
    }
    
    if (!isFinite(parsed)) {
      console.warn(`⚠️ Non-finite ${fieldName} value "${value}" in record ${index}, defaulting to 0`);
      return 0;
    }
    
    return parsed;
  }

  static async generateDailyReport(userId: string, date?: Date): Promise<DailyReportData> {
    const reportDate = date || new Date();
    const startOfDay = new Date(reportDate);
    startOfDay.setHours(0, 0, 0, 0);
    
    const endOfDay = new Date(reportDate);
    endOfDay.setHours(23, 59, 59, 999);

    // Fetch sales data
    const salesQuery = query(
      collection(db, `users/${userId}/sales`),
      where('date', '>=', startOfDay.toISOString().split('T')[0]),
      where('date', '<=', endOfDay.toISOString().split('T')[0]),
      orderBy('date', 'desc')
    );
    const salesSnapshot = await getDocs(salesQuery);
    const salesData = salesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

    // Fetch expenses data
    const expensesQuery = query(
      collection(db, `users/${userId}/expenses`),
      where('date', '>=', startOfDay.toISOString().split('T')[0]),
      where('date', '<=', endOfDay.toISOString().split('T')[0]),
      orderBy('date', 'desc')
    );
    const expensesSnapshot = await getDocs(expensesQuery);
    const expensesData = expensesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

    // Fetch inventory data
    const inventoryQuery = query(collection(db, `users/${userId}/inventory`));
    const inventorySnapshot = await getDocs(inventoryQuery);
    const inventoryData = inventorySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

    // Process sales data
    const sales = this.processSalesData(salesData);
    
    // Process expenses data
    const expenses = this.processExpensesData(expensesData);
    
    // Process inventory data
    const inventory = this.processInventoryData(inventoryData);
    
    // Calculate profit
    const profit = this.calculateProfit(sales, expenses);

    return {
      sales,
      expenses,
      inventory,
      profit,
    };
  }

  private static processSalesData(salesData: any[]) {
    let totalRevenue = 0;
    let totalItems = 0;
    const productMap: Record<string, { revenue: number; quantity: number }> = {};
    const validationErrors: string[] = [];
    const validationWarnings: string[] = [];

    // Debug logging for calculation verification
    console.log('🔍 Processing sales data:', salesData.length, 'transactions');

    salesData.forEach((sale, index) => {
      // Robust number parsing with validation
      const sellingPrice = this.parseNumber(sale.sellingPrice, 'sellingPrice', index);
      const quantitySold = this.parseNumber(sale.quantitySold, 'quantitySold', index);
      
      // Validate data integrity
      if (sellingPrice < 0 || quantitySold < 0) {
        console.warn(`⚠️ Invalid negative values in sale ${index}:`, { sellingPrice, quantitySold });
        validationWarnings.push(`Sale ${index}: Invalid negative values - sellingPrice: ${sellingPrice}, quantitySold: ${quantitySold}`);
        return; // Skip invalid entries
      }

      const revenue = sellingPrice * quantitySold;
      
      // Check for overflow
      if (!isFinite(revenue)) {
        console.error(`❌ Revenue calculation overflow in sale ${index}:`, { sellingPrice, quantitySold, revenue });
        validationErrors.push(`Sale ${index}: Revenue calculation overflow`);
        return;
      }

      // Validate calculation using CalculationValidator
      const validation = CalculationValidator.validateSalesCalculation({
        sellingPrice,
        quantitySold,
        totalRevenue: revenue,
        costPrice: sale.costPrice ? this.parseNumber(sale.costPrice, 'costPrice', index) : undefined,
        profit: sale.profit ? this.parseNumber(sale.profit, 'profit', index) : undefined
      });

      if (!validation.isValid) {
        validationErrors.push(...validation.errors.map(error => `Sale ${index}: ${error}`));
      }
      validationWarnings.push(...validation.warnings.map(warning => `Sale ${index}: ${warning}`));
      
      totalRevenue += revenue;
      totalItems += quantitySold;

      const productName = sale.productName || 'Unknown Product';
      if (!productMap[productName]) {
        productMap[productName] = { revenue: 0, quantity: 0 };
      }
      productMap[productName].revenue += revenue;
      productMap[productName].quantity += quantitySold;
    });

    // Validate totals
    if (!isFinite(totalRevenue) || !isFinite(totalItems)) {
      console.error('❌ Invalid totals calculated:', { totalRevenue, totalItems });
      validationErrors.push('Invalid totals calculated - non-finite values detected');
      totalRevenue = 0;
      totalItems = 0;
    }

    // Log validation results
    if (validationErrors.length > 0) {
      console.error('❌ Sales calculation errors:', validationErrors);
    }
    if (validationWarnings.length > 0) {
      console.warn('⚠️ Sales calculation warnings:', validationWarnings);
    }

    const topProducts = Object.entries(productMap)
      .map(([name, data]) => ({ 
        name, 
        revenue: Math.round(data.revenue * 100) / 100, // Round to 2 decimal places
        quantity: Math.round(data.quantity) 
      }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);

    console.log('✅ Sales processing complete:', { 
      totalRevenue: Math.round(totalRevenue * 100) / 100, 
      totalItems, 
      transactions: salesData.length,
      validationErrors: validationErrors.length,
      validationWarnings: validationWarnings.length
    });

    return {
      totalRevenue: Math.round(totalRevenue * 100) / 100, // Round to 2 decimal places
      totalItems: Math.round(totalItems),
      topProducts,
      transactions: salesData.length,
      validationErrors,
      validationWarnings
    };
  }

  private static processExpensesData(expensesData: any[]) {
    let totalAmount = 0;
    const categoryMap: Record<string, number> = {};
    let inventoryExpenses = 0;
    const validationErrors: string[] = [];
    const validationWarnings: string[] = [];

    // Debug logging for calculation verification
    console.log('🔍 Processing expenses data:', expensesData.length, 'transactions');

    expensesData.forEach((expense, index) => {
      // Robust number parsing with validation
      const amount = this.parseNumber(expense.amount, 'amount', index);
      
      // Validate data integrity
      if (amount < 0) {
        console.warn(`⚠️ Invalid negative expense amount in record ${index}:`, amount);
        validationWarnings.push(`Expense ${index}: Invalid negative amount - ${amount}`);
        return; // Skip invalid entries
      }

      // Check for overflow
      if (!isFinite(amount)) {
        console.error(`❌ Expense amount overflow in record ${index}:`, amount);
        validationErrors.push(`Expense ${index}: Amount overflow detected`);
        return;
      }

      // Validate calculation using CalculationValidator
      const validation = CalculationValidator.validateExpenseCalculation({
        amount,
        category: expense.category || 'Other',
        date: expense.date || new Date().toISOString()
      });

      if (!validation.isValid) {
        validationErrors.push(...validation.errors.map(error => `Expense ${index}: ${error}`));
      }
      validationWarnings.push(...validation.warnings.map(warning => `Expense ${index}: ${warning}`));

      totalAmount += amount;

      const category = expense.category || 'Other';
      categoryMap[category] = (categoryMap[category] || 0) + amount;

      // Check if it's an inventory-related expense
      if (expense.type === 'inventory_upload' || 
          expense.category?.includes('Inventory Purchase') ||
          expense.category?.includes('Inventory -') ||
          expense.category?.toLowerCase().includes('inventory')) {
        inventoryExpenses += amount;
      }
    });

    // Validate totals
    if (!isFinite(totalAmount) || !isFinite(inventoryExpenses)) {
      console.error('❌ Invalid expense totals calculated:', { totalAmount, inventoryExpenses });
      validationErrors.push('Invalid expense totals calculated - non-finite values detected');
      totalAmount = 0;
      inventoryExpenses = 0;
    }

    // Log validation results
    if (validationErrors.length > 0) {
      console.error('❌ Expenses calculation errors:', validationErrors);
    }
    if (validationWarnings.length > 0) {
      console.warn('⚠️ Expenses calculation warnings:', validationWarnings);
    }

    const topCategories = Object.entries(categoryMap)
      .map(([category, amount]) => ({ 
        category, 
        amount: Math.round(amount * 100) / 100 // Round to 2 decimal places
      }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5);

    console.log('✅ Expenses processing complete:', { 
      totalAmount: Math.round(totalAmount * 100) / 100, 
      inventoryExpenses: Math.round(inventoryExpenses * 100) / 100,
      transactions: expensesData.length,
      validationErrors: validationErrors.length,
      validationWarnings: validationWarnings.length
    });

    return {
      totalAmount: Math.round(totalAmount * 100) / 100, // Round to 2 decimal places
      transactions: expensesData.length,
      topCategories,
      inventoryExpenses: Math.round(inventoryExpenses * 100) / 100,
      validationErrors,
      validationWarnings
    };
  }

  private static processInventoryData(inventoryData: any[]) {
    let totalValue = 0;
    const lowStockItems: Array<{ name: string; quantity: number; minLevel: number }> = [];
    let restockNeeded = 0;
    const validationErrors: string[] = [];
    const validationWarnings: string[] = [];

    // Debug logging for calculation verification
    console.log('🔍 Processing inventory data:', inventoryData.length, 'items');

    inventoryData.forEach((item, index) => {
      // Robust number parsing with validation
      const quantity = this.parseNumber(item.quantity, 'quantity', index);
      const sellingPrice = this.parseNumber(item.sellingPrice, 'sellingPrice', index);
      const minLevel = this.parseNumber(item.minStockLevel, 'minStockLevel', index);
      
      // Use default minimum level if not specified
      const actualMinLevel = minLevel > 0 ? minLevel : 5;
      
      // Validate data integrity
      if (quantity < 0 || sellingPrice < 0) {
        console.warn(`⚠️ Invalid negative values in inventory item ${index}:`, { quantity, sellingPrice });
        validationWarnings.push(`Inventory ${index}: Invalid negative values - quantity: ${quantity}, sellingPrice: ${sellingPrice}`);
        return; // Skip invalid entries
      }

      const itemValue = quantity * sellingPrice;
      
      // Check for overflow
      if (!isFinite(itemValue)) {
        console.error(`❌ Inventory value calculation overflow in item ${index}:`, { quantity, sellingPrice, itemValue });
        validationErrors.push(`Inventory ${index}: Value calculation overflow`);
        return;
      }

      // Validate calculation using CalculationValidator
      const validation = CalculationValidator.validateInventoryCalculation({
        quantity,
        sellingPrice,
        costPrice: item.costPrice ? this.parseNumber(item.costPrice, 'costPrice', index) : undefined,
        minStockLevel: actualMinLevel,
        totalValue: itemValue,
        isLowStock: quantity < actualMinLevel
      });

      if (!validation.isValid) {
        validationErrors.push(...validation.errors.map(error => `Inventory ${index}: ${error}`));
      }
      validationWarnings.push(...validation.warnings.map(warning => `Inventory ${index}: ${warning}`));
      
      totalValue += itemValue;

      if (quantity < actualMinLevel) {
        lowStockItems.push({
          name: item.productName || 'Unknown Product',
          quantity: Math.round(quantity),
          minLevel: Math.round(actualMinLevel),
        });
        restockNeeded++;
      }
    });

    // Validate totals
    if (!isFinite(totalValue)) {
      console.error('❌ Invalid inventory total value calculated:', totalValue);
      validationErrors.push('Invalid inventory total value calculated - non-finite value detected');
      totalValue = 0;
    }

    // Log validation results
    if (validationErrors.length > 0) {
      console.error('❌ Inventory calculation errors:', validationErrors);
    }
    if (validationWarnings.length > 0) {
      console.warn('⚠️ Inventory calculation warnings:', validationWarnings);
    }

    console.log('✅ Inventory processing complete:', { 
      totalValue: Math.round(totalValue * 100) / 100, 
      totalItems: inventoryData.length,
      restockNeeded,
      validationErrors: validationErrors.length,
      validationWarnings: validationWarnings.length
    });

    return {
      totalItems: inventoryData.length,
      totalValue: Math.round(totalValue * 100) / 100, // Round to 2 decimal places
      lowStockItems: lowStockItems.slice(0, 10), // Top 10 low stock items
      restockNeeded,
      validationErrors,
      validationWarnings
    };
  }

  private static calculateProfit(sales: any, expenses: any) {
    // Validate input data
    const grossProfit = this.parseNumber(sales.totalRevenue, 'sales.totalRevenue', 0);
    const totalExpenses = this.parseNumber(expenses.totalAmount, 'expenses.totalAmount', 0);
    
    // Calculate net profit with validation
    const netProfit = grossProfit - totalExpenses;
    
    // Calculate profit margin with division by zero protection
    let profitMargin = 0;
    if (grossProfit > 0) {
      profitMargin = (netProfit / grossProfit) * 100;
    } else if (grossProfit === 0 && totalExpenses > 0) {
      profitMargin = -100; // 100% loss when no revenue but have expenses
    }
    
    // Validate calculations using CalculationValidator
    const validation = CalculationValidator.validateProfitCalculation(
      grossProfit,
      totalExpenses,
      netProfit,
      profitMargin
    );

    // Log validation results
    if (!validation.isValid) {
      console.error('❌ Profit calculation errors:', validation.errors);
    }
    if (validation.warnings.length > 0) {
      console.warn('⚠️ Profit calculation warnings:', validation.warnings);
    }
    if (validation.suggestions.length > 0) {
      console.info('💡 Profit calculation suggestions:', validation.suggestions);
    }
    
    // Validate calculations
    if (!isFinite(netProfit) || !isFinite(profitMargin)) {
      console.error('❌ Invalid profit calculations:', { grossProfit, totalExpenses, netProfit, profitMargin });
      return {
        grossProfit: 0,
        netProfit: 0,
        profitMargin: 0,
        dailyGrowth: 0,
        validationErrors: [...validation.errors, 'Invalid profit calculations - non-finite values'],
        validationWarnings: validation.warnings,
        validationSuggestions: validation.suggestions
      };
    }
    
    // For daily growth, we'd need historical data - simplified for now
    const dailyGrowth = 0; // This would require comparing with previous day

    console.log('✅ Profit calculation complete:', { 
      grossProfit: Math.round(grossProfit * 100) / 100,
      netProfit: Math.round(netProfit * 100) / 100,
      profitMargin: Math.round(profitMargin * 100) / 100,
      validationErrors: validation.errors.length,
      validationWarnings: validation.warnings.length,
      validationSuggestions: validation.suggestions.length
    });

    return {
      grossProfit: Math.round(grossProfit * 100) / 100, // Round to 2 decimal places
      netProfit: Math.round(netProfit * 100) / 100,
      profitMargin: Math.round(profitMargin * 100) / 100,
      dailyGrowth,
      validationErrors: validation.errors,
      validationWarnings: validation.warnings,
      validationSuggestions: validation.suggestions
    };
  }

  static async generateReportEmail(userId: string, reportData: DailyReportData, userEmail: string): Promise<string> {
    const reportDate = new Date().toLocaleDateString('en-IN', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Daily Business Report - ${reportDate}</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 20px; background-color: #f5f5f5; }
          .container { max-width: 600px; margin: 0 auto; background: white; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; }
          .header h1 { margin: 0; font-size: 24px; }
          .header p { margin: 5px 0 0 0; opacity: 0.9; }
          .content { padding: 30px; }
          .section { margin-bottom: 30px; }
          .section h2 { color: #667eea; border-bottom: 2px solid #667eea; padding-bottom: 10px; margin-bottom: 15px; }
          .metric { display: flex; justify-content: space-between; align-items: center; padding: 10px 0; border-bottom: 1px solid #eee; }
          .metric:last-child { border-bottom: none; }
          .metric-label { font-weight: 500; }
          .metric-value { font-weight: bold; color: #667eea; }
          .alert { background: #fff3cd; border: 1px solid #ffeaa7; border-radius: 4px; padding: 15px; margin: 15px 0; }
          .alert-title { font-weight: bold; color: #856404; margin-bottom: 5px; }
          .list { margin: 10px 0; }
          .list-item { padding: 5px 0; border-bottom: 1px solid #f0f0f0; }
          .list-item:last-child { border-bottom: none; }
          .footer { background: #f8f9fa; padding: 20px; text-align: center; color: #666; font-size: 12px; }
          .positive { color: #28a745; }
          .negative { color: #dc3545; }
          .warning { color: #ffc107; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>📊 Daily Business Report</h1>
            <p>${reportDate}</p>
          </div>
          
          <div class="content">
            ${this.generateSalesSection(reportData.sales)}
            ${this.generateExpensesSection(reportData.expenses)}
            ${this.generateInventorySection(reportData.inventory)}
            ${this.generateProfitSection(reportData.profit)}
          </div>
          
          <div class="footer">
            <p>This report was automatically generated by SmartBiz Analytics</p>
            <p>To modify your report preferences, visit your profile settings.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    return htmlContent;
  }

  private static generateSalesSection(sales: any): string {
    return `
      <div class="section">
        <h2>💰 Sales Summary</h2>
        <div class="metric">
          <span class="metric-label">Total Revenue</span>
          <span class="metric-value">₹${sales.totalRevenue.toLocaleString()}</span>
        </div>
        <div class="metric">
          <span class="metric-label">Items Sold</span>
          <span class="metric-value">${sales.totalItems.toLocaleString()}</span>
        </div>
        <div class="metric">
          <span class="metric-label">Transactions</span>
          <span class="metric-value">${sales.transactions}</span>
        </div>
        ${sales.topProducts.length > 0 ? `
          <h3 style="margin-top: 20px; color: #666;">Top Selling Products</h3>
          <div class="list">
            ${sales.topProducts.map((product: any) => `
              <div class="list-item">
                <strong>${product.name}</strong> - ₹${product.revenue.toLocaleString()} (${product.quantity} units)
              </div>
            `).join('')}
          </div>
        ` : ''}
      </div>
    `;
  }

  private static generateExpensesSection(expenses: any): string {
    return `
      <div class="section">
        <h2>💸 Expenses Summary</h2>
        <div class="metric">
          <span class="metric-label">Total Expenses</span>
          <span class="metric-value">₹${expenses.totalAmount.toLocaleString()}</span>
        </div>
        <div class="metric">
          <span class="metric-label">Transactions</span>
          <span class="metric-value">${expenses.transactions}</span>
        </div>
        <div class="metric">
          <span class="metric-label">Inventory Expenses</span>
          <span class="metric-value">₹${expenses.inventoryExpenses.toLocaleString()}</span>
        </div>
        ${expenses.topCategories.length > 0 ? `
          <h3 style="margin-top: 20px; color: #666;">Top Expense Categories</h3>
          <div class="list">
            ${expenses.topCategories.map((category: any) => `
              <div class="list-item">
                <strong>${category.category}</strong> - ₹${category.amount.toLocaleString()}
              </div>
            `).join('')}
          </div>
        ` : ''}
      </div>
    `;
  }

  private static generateInventorySection(inventory: any): string {
    return `
      <div class="section">
        <h2>📦 Inventory Summary</h2>
        <div class="metric">
          <span class="metric-label">Total Items</span>
          <span class="metric-value">${inventory.totalItems}</span>
        </div>
        <div class="metric">
          <span class="metric-label">Total Value</span>
          <span class="metric-value">₹${inventory.totalValue.toLocaleString()}</span>
        </div>
        <div class="metric">
          <span class="metric-label">Items Needing Restock</span>
          <span class="metric-value ${inventory.restockNeeded > 0 ? 'warning' : 'positive'}">${inventory.restockNeeded}</span>
        </div>
        ${inventory.lowStockItems.length > 0 ? `
          <div class="alert">
            <div class="alert-title">⚠️ Low Stock Alert</div>
            <div class="list">
              ${inventory.lowStockItems.map((item: any) => `
                <div class="list-item">
                  <strong>${item.name}</strong> - ${item.quantity} units (Min: ${item.minLevel})
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}
      </div>
    `;
  }

  private static generateProfitSection(profit: any): string {
    return `
      <div class="section">
        <h2>📈 Profit Analysis</h2>
        <div class="metric">
          <span class="metric-label">Gross Profit</span>
          <span class="metric-value">₹${profit.grossProfit.toLocaleString()}</span>
        </div>
        <div class="metric">
          <span class="metric-label">Net Profit</span>
          <span class="metric-value ${profit.netProfit >= 0 ? 'positive' : 'negative'}">₹${profit.netProfit.toLocaleString()}</span>
        </div>
        <div class="metric">
          <span class="metric-label">Profit Margin</span>
          <span class="metric-value ${profit.profitMargin >= 0 ? 'positive' : 'negative'}">${profit.profitMargin.toFixed(2)}%</span>
        </div>
      </div>
    `;
  }

  // Convert internal report data to EmailJS format
  static convertToEmailJSFormat(
    reportData: DailyReportData, 
    userEmail: string, 
    userName: string
  ): EmailJSReportData {
    // Validate input data
    if (!reportData || !userEmail || !userName) {
      console.error('❌ Invalid input data for EmailJS conversion:', { reportData, userEmail, userName });
      throw new Error('Invalid input data for EmailJS conversion');
    }

    const reportDate = new Date().toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    // Validate and sanitize numeric values
    const totalRevenue = this.parseNumber(reportData.sales.totalRevenue, 'totalRevenue', 0);
    const totalExpenses = this.parseNumber(reportData.expenses.totalAmount, 'totalExpenses', 0);
    const netProfit = this.parseNumber(reportData.profit.netProfit, 'netProfit', 0);
    const profitMargin = this.parseNumber(reportData.profit.profitMargin, 'profitMargin', 0);
    const todaySales = Math.round(this.parseNumber(reportData.sales.transactions, 'todaySales', 0));
    const lowStockItems = Math.round(this.parseNumber(reportData.inventory.lowStockItems.length, 'lowStockItems', 0));

    const profitClass = netProfit >= 0 ? 'profit-positive' : 'profit-negative';
    
    // Generate insights with validation
    const reportSummary = this.generateReportSummary(reportData);
    const revenuePerformance = this.generateRevenuePerformance(reportData);
    const expensePerformance = this.generateExpensePerformance(reportData);
    const profitInsight = this.generateProfitInsight(reportData);
    const expenseInsight = this.generateExpenseInsight(reportData);

    // Get top product safely
    const topProduct = reportData.sales.topProducts && reportData.sales.topProducts.length > 0 
      ? reportData.sales.topProducts[0].name 
      : 'No sales today';

    const emailJSData = {
      userEmail: userEmail.trim(),
      userName: userName.trim(),
      reportDate,
      total_revenue: Math.round(totalRevenue * 100) / 100,
      total_expenses: Math.round(totalExpenses * 100) / 100,
      total_profit: Math.round(netProfit * 100) / 100,
      today_sales: todaySales,
      profit_class: profitClass,
      report_summary: reportSummary,
      revenue_performance: revenuePerformance,
      expense_performance: expensePerformance,
      profit_margin: Math.round(profitMargin * 100) / 100,
      top_product: topProduct,
      low_stock_alert: lowStockItems > 0,
      low_stock_items: lowStockItems.toString(),
      profit_insight: profitInsight,
      expense_insight: expenseInsight,
      from_name: 'Bizzen Analytics',
      to_email: userEmail.trim()
    };

    console.log('✅ EmailJS data conversion complete:', emailJSData);
    return emailJSData;
  }

  private static generateReportSummary(reportData: DailyReportData): string {
    const netProfit = reportData.profit.netProfit;
    const profitMargin = reportData.profit.profitMargin;
    
    if (netProfit > 0) {
      return `Great day! Your business generated a net profit of ₹${netProfit.toLocaleString()} with a ${profitMargin.toFixed(1)}% profit margin. Sales were strong with ${reportData.sales.transactions} transactions totaling ₹${reportData.sales.totalRevenue.toLocaleString()}.`;
    } else {
      return `Today's operations resulted in a loss of ₹${Math.abs(netProfit).toLocaleString()}. While expenses exceeded revenue, this could be due to inventory investments or one-time costs. Monitor trends over the week for better insights.`;
    }
  }

  private static generateRevenuePerformance(reportData: DailyReportData): string {
    const avgTransactionValue = reportData.sales.transactions > 0 
      ? reportData.sales.totalRevenue / reportData.sales.transactions 
      : 0;
    
    if (reportData.sales.totalRevenue > 10000) {
      return `Excellent revenue performance with ₹${reportData.sales.totalRevenue.toLocaleString()} generated. Average transaction value of ₹${avgTransactionValue.toFixed(0)} indicates strong customer spending.`;
    } else if (reportData.sales.totalRevenue > 5000) {
      return `Good revenue performance with ₹${reportData.sales.totalRevenue.toLocaleString()} generated. Consider strategies to increase average transaction value.`;
    } else {
      return `Revenue of ₹${reportData.sales.totalRevenue.toLocaleString()} suggests room for growth. Focus on increasing sales volume and customer engagement.`;
    }
  }

  private static generateExpensePerformance(reportData: DailyReportData): string {
    const avgExpense = reportData.expenses.transactions > 0 
      ? reportData.expenses.totalAmount / reportData.expenses.transactions 
      : 0;
    
    if (reportData.expenses.totalAmount < reportData.sales.totalRevenue * 0.5) {
      return `Excellent expense management! Expenses are well-controlled at ₹${reportData.expenses.totalAmount.toLocaleString()}, keeping costs under 50% of revenue.`;
    } else if (reportData.expenses.totalAmount < reportData.sales.totalRevenue * 0.7) {
      return `Good expense control with ₹${reportData.expenses.totalAmount.toLocaleString()} in expenses. Monitor high-cost categories for optimization opportunities.`;
    } else {
      return `Expenses of ₹${reportData.expenses.totalAmount.toLocaleString()} are high relative to revenue. Review expense categories and identify cost-saving opportunities.`;
    }
  }

  private static generateProfitInsight(reportData: DailyReportData): string {
    const profitMargin = reportData.profit.profitMargin;
    
    if (profitMargin > 20) {
      return `Outstanding profit margin of ${profitMargin.toFixed(1)}%! Your pricing strategy and cost management are working excellently. Consider scaling successful product lines.`;
    } else if (profitMargin > 10) {
      return `Good profit margin of ${profitMargin.toFixed(1)}%. Your business is profitable and sustainable. Look for opportunities to optimize pricing or reduce costs.`;
    } else if (profitMargin > 0) {
      return `Profit margin of ${profitMargin.toFixed(1)}% is positive but could be improved. Focus on increasing prices or reducing operational costs.`;
    } else {
      return `Negative profit margin indicates losses. Immediate action needed to review pricing, reduce costs, or increase sales volume.`;
    }
  }

  private static generateExpenseInsight(reportData: DailyReportData): string {
    const topCategory = reportData.expenses.topCategories[0];
    
    if (topCategory && topCategory.amount > reportData.expenses.totalAmount * 0.4) {
      return `${topCategory.category} represents ${((topCategory.amount / reportData.expenses.totalAmount) * 100).toFixed(1)}% of total expenses. Consider optimizing this category for better cost control.`;
    } else {
      return `Expenses are well-distributed across categories. Continue monitoring for any unusual spikes in specific areas.`;
    }
  }
}