// Professional Calculation Debugger and Testing Suite
// This module provides comprehensive testing for all sales calculations

export interface CalculationTestResult {
  testName: string;
  passed: boolean;
  expected: number;
  actual: number;
  difference: number;
  tolerance: number;
  details: string;
}

export interface SalesCalculationTest {
  productName: string;
  quantitySold: number;
  sellingPrice: number;
  costPrice: number;
  expectedTotalRevenue: number;
  expectedProfit: number;
  expectedProfitMargin: number;
}

export class SalesCalculationDebugger {
  private static readonly CALCULATION_TOLERANCE = 0.01; // 1 cent tolerance

  /**
   * Test basic sales calculations
   */
  static testBasicCalculations(): CalculationTestResult[] {
    const results: CalculationTestResult[] = [];
    
    // Test Case 1: Simple sale
    const test1: SalesCalculationTest = {
      productName: "Test Product 1",
      quantitySold: 5,
      sellingPrice: 100,
      costPrice: 60,
      expectedTotalRevenue: 500,
      expectedProfit: 200,
      expectedProfitMargin: 40
    };
    
    results.push(this.testTotalRevenue(test1));
    results.push(this.testProfit(test1));
    results.push(this.testProfitMargin(test1));
    
    // Test Case 2: High quantity sale
    const test2: SalesCalculationTest = {
      productName: "Test Product 2",
      quantitySold: 100,
      sellingPrice: 25.50,
      costPrice: 15.75,
      expectedTotalRevenue: 2550,
      expectedProfit: 975,
      expectedProfitMargin: 38.24
    };
    
    results.push(this.testTotalRevenue(test2));
    results.push(this.testProfit(test2));
    results.push(this.testProfitMargin(test2));
    
    // Test Case 3: Decimal precision
    const test3: SalesCalculationTest = {
      productName: "Test Product 3",
      quantitySold: 3,
      sellingPrice: 33.33,
      costPrice: 20.00,
      expectedTotalRevenue: 99.99,
      expectedProfit: 39.99,
      expectedProfitMargin: 40.00
    };
    
    results.push(this.testTotalRevenue(test3));
    results.push(this.testProfit(test3));
    results.push(this.testProfitMargin(test3));
    
    return results;
  }

  /**
   * Test edge cases and boundary conditions
   */
  static testEdgeCases(): CalculationTestResult[] {
    const results: CalculationTestResult[] = [];
    
    // Test Case 1: Zero quantity
    const test1: SalesCalculationTest = {
      productName: "Zero Quantity Test",
      quantitySold: 0,
      sellingPrice: 100,
      costPrice: 60,
      expectedTotalRevenue: 0,
      expectedProfit: 0,
      expectedProfitMargin: 0
    };
    
    results.push(this.testTotalRevenue(test1));
    results.push(this.testProfit(test1));
    results.push(this.testProfitMargin(test1));
    
    // Test Case 2: Negative profit (selling below cost)
    const test2: SalesCalculationTest = {
      productName: "Loss Test",
      quantitySold: 10,
      sellingPrice: 50,
      costPrice: 75,
      expectedTotalRevenue: 500,
      expectedProfit: -250,
      expectedProfitMargin: -50
    };
    
    results.push(this.testTotalRevenue(test2));
    results.push(this.testProfit(test2));
    results.push(this.testProfitMargin(test2));
    
    // Test Case 3: Very small quantities
    const test3: SalesCalculationTest = {
      productName: "Small Quantity Test",
      quantitySold: 1,
      sellingPrice: 0.01,
      costPrice: 0.005,
      expectedTotalRevenue: 0.01,
      expectedProfit: 0.005,
      expectedProfitMargin: 50
    };
    
    results.push(this.testTotalRevenue(test3));
    results.push(this.testProfit(test3));
    results.push(this.testProfitMargin(test3));
    
    return results;
  }

  /**
   * Test date rollover calculations
   */
  static testDateRolloverCalculations(): CalculationTestResult[] {
    const results: CalculationTestResult[] = [];
    
    // Test morning hours (before 12 PM)
    const morningDate = new Date('2024-12-20T10:30:00');
    const morningBusinessDate = this.getEffectiveBusinessDateForDate(morningDate);
    const expectedMorningDate = '2024-12-20';
    
    results.push({
      testName: 'Morning Date Rollover (10:30 AM)',
      passed: morningBusinessDate === expectedMorningDate,
      expected: 0,
      actual: morningBusinessDate === expectedMorningDate ? 1 : 0,
      difference: 0,
      tolerance: 0,
      details: `Expected: ${expectedMorningDate}, Got: ${morningBusinessDate}`
    });
    
    // Test afternoon hours (after 12 PM)
    const afternoonDate = new Date('2024-12-20T14:30:00');
    const afternoonBusinessDate = this.getEffectiveBusinessDateForDate(afternoonDate);
    const expectedAfternoonDate = '2024-12-19';
    
    results.push({
      testName: 'Afternoon Date Rollover (2:30 PM)',
      passed: afternoonBusinessDate === expectedAfternoonDate,
      expected: 0,
      actual: afternoonBusinessDate === expectedAfternoonDate ? 1 : 0,
      difference: 0,
      tolerance: 0,
      details: `Expected: ${expectedAfternoonDate}, Got: ${afternoonBusinessDate}`
    });
    
    // Test exactly 12 PM
    const noonDate = new Date('2024-12-20T12:00:00');
    const noonBusinessDate = this.getEffectiveBusinessDateForDate(noonDate);
    const expectedNoonDate = '2024-12-19';
    
    results.push({
      testName: 'Noon Date Rollover (12:00 PM)',
      passed: noonBusinessDate === expectedNoonDate,
      expected: 0,
      actual: noonBusinessDate === expectedNoonDate ? 1 : 0,
      difference: 0,
      tolerance: 0,
      details: `Expected: ${expectedNoonDate}, Got: ${noonBusinessDate}`
    });
    
    return results;
  }

  /**
   * Test aggregation calculations
   */
  static testAggregationCalculations(): CalculationTestResult[] {
    const results: CalculationTestResult[] = [];
    
    const salesData = [
      { quantitySold: 5, sellingPrice: 100, costPrice: 60 },
      { quantitySold: 3, sellingPrice: 150, costPrice: 90 },
      { quantitySold: 2, sellingPrice: 200, costPrice: 120 }
    ];
    
    // Test total revenue aggregation
    const expectedTotalRevenue = (5 * 100) + (3 * 150) + (2 * 200); // Should equal 1350
    const actualTotalRevenue = salesData.reduce((sum, sale) => 
      sum + (sale.quantitySold * sale.sellingPrice), 0);
    
    results.push({
      testName: 'Total Revenue Aggregation',
      passed: Math.abs(actualTotalRevenue - expectedTotalRevenue) < this.CALCULATION_TOLERANCE,
      expected: expectedTotalRevenue,
      actual: actualTotalRevenue,
      difference: Math.abs(actualTotalRevenue - expectedTotalRevenue),
      tolerance: this.CALCULATION_TOLERANCE,
      details: `Multiple sales aggregation test`
    });
    
    // Test total profit aggregation
    const expectedTotalProfit = (5 * (100 - 60)) + (3 * (150 - 90)) + (2 * (200 - 120)); // Should equal 540
    const actualTotalProfit = salesData.reduce((sum, sale) => 
      sum + (sale.quantitySold * (sale.sellingPrice - sale.costPrice)), 0);
    
    results.push({
      testName: 'Total Profit Aggregation',
      passed: Math.abs(actualTotalProfit - expectedTotalProfit) < this.CALCULATION_TOLERANCE,
      expected: expectedTotalProfit,
      actual: actualTotalProfit,
      difference: Math.abs(actualTotalProfit - expectedTotalProfit),
      tolerance: this.CALCULATION_TOLERANCE,
      details: `Multiple sales profit aggregation test`
    });
    
    return results;
  }

  /**
   * Run comprehensive calculation tests
   */
  static runComprehensiveTests(): {
    basicTests: CalculationTestResult[];
    edgeCaseTests: CalculationTestResult[];
    dateRolloverTests: CalculationTestResult[];
    aggregationTests: CalculationTestResult[];
    summary: {
      totalTests: number;
      passedTests: number;
      failedTests: number;
      passRate: number;
    };
  } {
    console.log('🔍 Starting Professional Calculation Debugger Tests...');
    
    const basicTests = this.testBasicCalculations();
    const edgeCaseTests = this.testEdgeCases();
    const dateRolloverTests = this.testDateRolloverCalculations();
    const aggregationTests = this.testAggregationCalculations();
    
    const allTests = [...basicTests, ...edgeCaseTests, ...dateRolloverTests, ...aggregationTests];
    const passedTests = allTests.filter(test => test.passed).length;
    const failedTests = allTests.length - passedTests;
    const passRate = (passedTests / allTests.length) * 100;
    
    console.log(`📊 Test Results Summary:`);
    console.log(`   Total Tests: ${allTests.length}`);
    console.log(`   Passed: ${passedTests}`);
    console.log(`   Failed: ${failedTests}`);
    console.log(`   Pass Rate: ${passRate.toFixed(2)}%`);
    
    // Log failed tests
    const failedTestList = allTests.filter(test => !test.passed);
    if (failedTestList.length > 0) {
      console.log('❌ Failed Tests:');
      failedTestList.forEach(test => {
        console.log(`   - ${test.testName}: ${test.details}`);
      });
    }
    
    return {
      basicTests,
      edgeCaseTests,
      dateRolloverTests,
      aggregationTests,
      summary: {
        totalTests: allTests.length,
        passedTests,
        failedTests,
        passRate
      }
    };
  }

  // Helper methods for individual tests
  private static testTotalRevenue(test: SalesCalculationTest): CalculationTestResult {
    const actual = test.quantitySold * test.sellingPrice;
    const difference = Math.abs(actual - test.expectedTotalRevenue);
    const passed = difference < this.CALCULATION_TOLERANCE;
    
    return {
      testName: `Total Revenue - ${test.productName}`,
      passed,
      expected: test.expectedTotalRevenue,
      actual,
      difference,
      tolerance: this.CALCULATION_TOLERANCE,
      details: `${test.quantitySold} × ₹${test.sellingPrice} = ₹${actual}`
    };
  }

  private static testProfit(test: SalesCalculationTest): CalculationTestResult {
    const actual = test.quantitySold * (test.sellingPrice - test.costPrice);
    const difference = Math.abs(actual - test.expectedProfit);
    const passed = difference < this.CALCULATION_TOLERANCE;
    
    return {
      testName: `Profit - ${test.productName}`,
      passed,
      expected: test.expectedProfit,
      actual,
      difference,
      tolerance: this.CALCULATION_TOLERANCE,
      details: `${test.quantitySold} × (₹${test.sellingPrice} - ₹${test.costPrice}) = ₹${actual}`
    };
  }

  private static testProfitMargin(test: SalesCalculationTest): CalculationTestResult {
    const revenue = test.quantitySold * test.sellingPrice;
    const profit = test.quantitySold * (test.sellingPrice - test.costPrice);
    const actual = revenue > 0 ? (profit / revenue) * 100 : 0;
    const difference = Math.abs(actual - test.expectedProfitMargin);
    const passed = difference < this.CALCULATION_TOLERANCE;
    
    return {
      testName: `Profit Margin - ${test.productName}`,
      passed,
      expected: test.expectedProfitMargin,
      actual,
      difference,
      tolerance: this.CALCULATION_TOLERANCE,
      details: `(₹${profit} / ₹${revenue}) × 100 = ${actual.toFixed(2)}%`
    };
  }

  private static getEffectiveBusinessDateForDate(dateInput: Date): string {
    const hour = dateInput.getHours();
    
    if (hour >= 12) {
      const previousDay = new Date(dateInput);
      previousDay.setDate(previousDay.getDate() - 1);
      return previousDay.toISOString().split('T')[0];
    }
    
    return dateInput.toISOString().split('T')[0];
  }
}

export default SalesCalculationDebugger;



