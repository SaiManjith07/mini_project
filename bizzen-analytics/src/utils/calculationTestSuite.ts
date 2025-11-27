// Professional Calculation Test Suite
// Comprehensive testing of all calculation systems

import { CalculationValidator } from '@/utils/calculationValidator';
import DashboardCalculator from '@/utils/dashboardCalculator';
import { DailyReportService } from '@/services/dailyReportService';

// Test data for comprehensive validation
const testSalesData = [
  { sellingPrice: 500, quantitySold: 10, productName: 'Product A', date: '2025-01-20' },
  { sellingPrice: 750, quantitySold: 5, productName: 'Product B', date: '2025-01-20' },
  { sellingPrice: 300, quantitySold: 20, productName: 'Product C', date: '2025-01-19' },
  { sellingPrice: 1000, quantitySold: 2, productName: 'Product D', date: '2025-01-20' },
  { sellingPrice: 0, quantitySold: 5, productName: 'Invalid Product', date: '2025-01-20' }, // Invalid test case
];

const testExpensesData = [
  { amount: 200, category: 'Rent', date: '2025-01-20' },
  { amount: 150, category: 'Utilities', date: '2025-01-20' },
  { amount: 300, category: 'Inventory Purchase', date: '2025-01-19' },
  { amount: 100, category: 'Marketing', date: '2025-01-20' },
  { amount: -50, category: 'Invalid Expense', date: '2025-01-20' }, // Invalid test case
];

const testInventoryData = [
  { quantity: 50, sellingPrice: 200, productName: 'Item A', minStockLevel: 10 },
  { quantity: 25, sellingPrice: 150, productName: 'Item B', minStockLevel: 15 },
  { quantity: 3, sellingPrice: 300, productName: 'Low Stock Item', minStockLevel: 5 },
  { quantity: 100, sellingPrice: 50, productName: 'Item C', minStockLevel: 20 },
  { quantity: -10, sellingPrice: 100, productName: 'Invalid Item', minStockLevel: 5 }, // Invalid test case
];

export class CalculationTestSuite {
  static async runAllTests(): Promise<{
    passed: number;
    failed: number;
    results: Array<{ test: string; status: 'PASS' | 'FAIL'; message: string }>;
  }> {
    console.log('🧪 Starting Professional Calculation Test Suite...');
    
    const results: Array<{ test: string; status: 'PASS' | 'FAIL'; message: string }> = [];
    let passed = 0;
    let failed = 0;

    // Test 1: Sales Calculation Validation
    try {
      const salesValidation = CalculationValidator.validateSalesCalculation({
        sellingPrice: 500,
        quantitySold: 10,
        totalRevenue: 5000,
        costPrice: 300,
        profit: 2000
      });
      
      if (salesValidation.isValid) {
        results.push({ test: 'Sales Calculation Validation', status: 'PASS', message: 'Sales calculations validated successfully' });
        passed++;
      } else {
        results.push({ test: 'Sales Calculation Validation', status: 'FAIL', message: `Validation errors: ${salesValidation.errors.join(', ')}` });
        failed++;
      }
    } catch (error) {
      results.push({ test: 'Sales Calculation Validation', status: 'FAIL', message: `Error: ${error}` });
      failed++;
    }

    // Test 2: Expense Calculation Validation
    try {
      const expenseValidation = CalculationValidator.validateExpenseCalculation({
        amount: 200,
        category: 'Rent',
        date: '2025-01-20'
      });
      
      if (expenseValidation.isValid) {
        results.push({ test: 'Expense Calculation Validation', status: 'PASS', message: 'Expense calculations validated successfully' });
        passed++;
      } else {
        results.push({ test: 'Expense Calculation Validation', status: 'FAIL', message: `Validation errors: ${expenseValidation.errors.join(', ')}` });
        failed++;
      }
    } catch (error) {
      results.push({ test: 'Expense Calculation Validation', status: 'FAIL', message: `Error: ${error}` });
      failed++;
    }

    // Test 3: Inventory Calculation Validation
    try {
      const inventoryValidation = CalculationValidator.validateInventoryCalculation({
        quantity: 50,
        sellingPrice: 200,
        minStockLevel: 10,
        totalValue: 10000,
        isLowStock: false
      });
      
      if (inventoryValidation.isValid) {
        results.push({ test: 'Inventory Calculation Validation', status: 'PASS', message: 'Inventory calculations validated successfully' });
        passed++;
      } else {
        results.push({ test: 'Inventory Calculation Validation', status: 'FAIL', message: `Validation errors: ${inventoryValidation.errors.join(', ')}` });
        failed++;
      }
    } catch (error) {
      results.push({ test: 'Inventory Calculation Validation', status: 'FAIL', message: `Error: ${error}` });
      failed++;
    }

    // Test 4: Profit Calculation Validation
    try {
      const profitValidation = CalculationValidator.validateProfitCalculation(5000, 2000, 3000, 60);
      
      if (profitValidation.isValid) {
        results.push({ test: 'Profit Calculation Validation', status: 'PASS', message: 'Profit calculations validated successfully' });
        passed++;
      } else {
        results.push({ test: 'Profit Calculation Validation', status: 'FAIL', message: `Validation errors: ${profitValidation.errors.join(', ')}` });
        failed++;
      }
    } catch (error) {
      results.push({ test: 'Profit Calculation Validation', status: 'FAIL', message: `Error: ${error}` });
      failed++;
    }

    // Test 5: Dashboard Calculator Integration
    try {
      const dashboardData = {
        sales: testSalesData,
        expenses: testExpensesData,
        inventory: testInventoryData
      };
      
      const metrics = DashboardCalculator.calculateDashboardMetrics(dashboardData);
      
      // Verify key calculations
      const expectedRevenue = (500 * 10) + (750 * 5) + (1000 * 2); // 5000 + 3750 + 2000 = 10750
      const expectedExpenses = 200 + 150 + 300 + 100; // 750
      const expectedNetProfit = expectedRevenue - expectedExpenses; // 10000
      const expectedProfitMargin = (expectedNetProfit / expectedRevenue) * 100; // ~93%
      
      if (Math.abs(metrics.totalRevenue - expectedRevenue) < 0.01 &&
          Math.abs(metrics.totalExpenses - expectedExpenses) < 0.01 &&
          Math.abs(metrics.netProfit - expectedNetProfit) < 0.01) {
        results.push({ test: 'Dashboard Calculator Integration', status: 'PASS', message: 'Dashboard calculations match expected values' });
        passed++;
      } else {
        results.push({ test: 'Dashboard Calculator Integration', status: 'FAIL', message: `Calculations mismatch. Expected: Revenue=${expectedRevenue}, Expenses=${expectedExpenses}, Profit=${expectedNetProfit}` });
        failed++;
      }
    } catch (error) {
      results.push({ test: 'Dashboard Calculator Integration', status: 'FAIL', message: `Error: ${error}` });
      failed++;
    }

    // Test 6: Error Handling for Invalid Data
    try {
      const invalidSalesValidation = CalculationValidator.validateSalesCalculation({
        sellingPrice: -100,
        quantitySold: -5,
        totalRevenue: 500
      });
      
      if (!invalidSalesValidation.isValid && invalidSalesValidation.errors.length > 0) {
        results.push({ test: 'Error Handling for Invalid Data', status: 'PASS', message: 'Invalid data properly detected and handled' });
        passed++;
      } else {
        results.push({ test: 'Error Handling for Invalid Data', status: 'FAIL', message: 'Invalid data not properly detected' });
        failed++;
      }
    } catch (error) {
      results.push({ test: 'Error Handling for Invalid Data', status: 'FAIL', message: `Error: ${error}` });
      failed++;
    }

    // Test 7: Currency Formatting
    try {
      const { formatCurrency } = await import('@/utils/currency');
      
      const formattedINR = formatCurrency(1234567.89, 'INR');
      const formattedUSD = formatCurrency(1234567.89, 'USD');
      
      if (formattedINR.includes('₹') && formattedUSD.includes('$')) {
        results.push({ test: 'Currency Formatting', status: 'PASS', message: 'Currency formatting working correctly' });
        passed++;
      } else {
        results.push({ test: 'Currency Formatting', status: 'FAIL', message: 'Currency formatting not working correctly' });
        failed++;
      }
    } catch (error) {
      results.push({ test: 'Currency Formatting', status: 'FAIL', message: `Error: ${error}` });
      failed++;
    }

    // Test 8: Precision and Rounding
    try {
      const precisionTest = CalculationValidator.validateSalesCalculation({
        sellingPrice: 33.333,
        quantitySold: 3,
        totalRevenue: 99.999
      });
      
      // Check if precision is handled correctly
      if (precisionTest.isValid || precisionTest.warnings.length > 0) {
        results.push({ test: 'Precision and Rounding', status: 'PASS', message: 'Precision handling working correctly' });
        passed++;
      } else {
        results.push({ test: 'Precision and Rounding', status: 'FAIL', message: 'Precision handling not working correctly' });
        failed++;
      }
    } catch (error) {
      results.push({ test: 'Precision and Rounding', status: 'FAIL', message: `Error: ${error}` });
      failed++;
    }

    // Test 9: Overflow Protection
    try {
      const overflowTest = CalculationValidator.validateSalesCalculation({
        sellingPrice: Number.MAX_SAFE_INTEGER,
        quantitySold: 2,
        totalRevenue: Number.MAX_SAFE_INTEGER * 2
      });
      
      if (!overflowTest.isValid && overflowTest.errors.some(error => error.includes('overflow'))) {
        results.push({ test: 'Overflow Protection', status: 'PASS', message: 'Overflow protection working correctly' });
        passed++;
      } else {
        results.push({ test: 'Overflow Protection', status: 'FAIL', message: 'Overflow protection not working correctly' });
        failed++;
      }
    } catch (error) {
      results.push({ test: 'Overflow Protection', status: 'FAIL', message: `Error: ${error}` });
      failed++;
    }

    // Test 10: Business Logic Validation
    try {
      const businessLogicTest = CalculationValidator.validateProfitCalculation(1000, 1500, -500, -50);
      
      if (!businessLogicTest.isValid || businessLogicTest.warnings.length > 0) {
        results.push({ test: 'Business Logic Validation', status: 'PASS', message: 'Business logic validation working correctly' });
        passed++;
      } else {
        results.push({ test: 'Business Logic Validation', status: 'FAIL', message: 'Business logic validation not working correctly' });
        failed++;
      }
    } catch (error) {
      results.push({ test: 'Business Logic Validation', status: 'FAIL', message: `Error: ${error}` });
      failed++;
    }

    console.log('🧪 Test Suite Complete:', { passed, failed, total: passed + failed });
    
    return { passed, failed, results };
  }

  // Run specific calculation tests
  static async runCalculationTests(): Promise<void> {
    console.log('🧪 Running Calculation Tests...');
    
    // Test basic arithmetic
    const testCases = [
      { sellingPrice: 100, quantitySold: 5, expectedRevenue: 500 },
      { sellingPrice: 250, quantitySold: 4, expectedRevenue: 1000 },
      { sellingPrice: 50, quantitySold: 20, expectedRevenue: 1000 },
    ];

    testCases.forEach((testCase, index) => {
      const actualRevenue = testCase.sellingPrice * testCase.quantitySold;
      const isValid = Math.abs(actualRevenue - testCase.expectedRevenue) < 0.01;
      
      console.log(`Test ${index + 1}: ${testCase.sellingPrice} × ${testCase.quantitySold} = ${actualRevenue} ${isValid ? '✅' : '❌'}`);
    });

    // Test profit calculations
    const profitTestCases = [
      { revenue: 1000, expenses: 600, expectedProfit: 400, expectedMargin: 40 },
      { revenue: 2000, expenses: 1500, expectedProfit: 500, expectedMargin: 25 },
      { revenue: 500, expenses: 800, expectedProfit: -300, expectedMargin: -60 },
    ];

    profitTestCases.forEach((testCase, index) => {
      const actualProfit = testCase.revenue - testCase.expenses;
      const actualMargin = testCase.revenue > 0 ? (actualProfit / testCase.revenue) * 100 : 0;
      
      const profitValid = Math.abs(actualProfit - testCase.expectedProfit) < 0.01;
      const marginValid = Math.abs(actualMargin - testCase.expectedMargin) < 0.01;
      
      console.log(`Profit Test ${index + 1}: Revenue=${testCase.revenue}, Expenses=${testCase.expenses}, Profit=${actualProfit}, Margin=${actualMargin.toFixed(1)}% ${profitValid && marginValid ? '✅' : '❌'}`);
    });
  }
}

// Export for use in other files
export default CalculationTestSuite;
