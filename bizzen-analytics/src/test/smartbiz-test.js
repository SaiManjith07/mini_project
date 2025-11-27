// Test Script for SmartBiz Database Structure
// Run this in the browser console to test the database functionality

import { 
  UserService, 
  InventoryService, 
  SalesService, 
  ExpenseService, 
  CalculationService,
  UploadService 
} from './src/services';

// Test function to verify all services work
async function testSmartBizSystem() {
  console.log('🧪 Starting SmartBiz System Test...');
  
  try {
    // Test 1: Create a test user
    console.log('📝 Test 1: Creating test user...');
    const userId = await UserService.createUser({
      username: 'test_user',
      email: 'test@smartbiz.com',
      password: 'test_password',
      profile: {
        firstName: 'Test',
        lastName: 'User',
        businessName: 'Test Business'
      }
    });
    console.log('✅ Test user created:', userId);

    // Test 2: Add inventory item
    console.log('📦 Test 2: Adding inventory item...');
    const itemId = await InventoryService.addInventoryItem(userId, {
      productName: 'Test Product',
      category: 'Electronics',
      currentQuantity: 100,
      minQuantity: 10,
      maxQuantity: 500,
      costPrice: 50.00,
      sellingPrice: 75.00,
      supplier: 'Test Supplier',
      description: 'A test product for verification'
    });
    console.log('✅ Inventory item added:', itemId);

    // Test 3: Record a sale
    console.log('💰 Test 3: Recording sale...');
    const saleId = await SalesService.addSalesRecord(userId, {
      productId: itemId,
      productName: 'Test Product',
      quantitySold: 2,
      unitPrice: 75.00,
      totalAmount: 150.00,
      paymentMethod: 'cash',
      saleDate: new Date(),
      customerName: 'Test Customer'
    });
    console.log('✅ Sale recorded:', saleId);

    // Test 4: Add an expense
    console.log('💸 Test 4: Adding expense...');
    const expenseId = await ExpenseService.addExpenseRecord(userId, {
      category: 'Supplies',
      description: 'Test expense',
      amount: 25.00,
      expenseDate: new Date(),
      vendor: 'Test Vendor'
    });
    console.log('✅ Expense added:', expenseId);

    // Test 5: Trigger calculations
    console.log('🧮 Test 5: Triggering calculations...');
    await CalculationService.triggerCalculations(userId, new Date());
    console.log('✅ Calculations completed');

    // Test 6: Get user summary
    console.log('📊 Test 6: Getting user summary...');
    const summary = await CalculationService.calculateUserSummary(userId, new Date());
    console.log('✅ User summary:', summary);

    // Test 7: Get inventory items
    console.log('📋 Test 7: Getting inventory items...');
    const inventory = await InventoryService.getInventoryItems(userId);
    console.log('✅ Inventory items:', inventory);

    // Test 8: Get sales records
    console.log('📈 Test 8: Getting sales records...');
    const sales = await SalesService.getSalesRecords(userId);
    console.log('✅ Sales records:', sales);

    // Test 9: Get expense records
    console.log('📉 Test 9: Getting expense records...');
    const expenses = await ExpenseService.getExpenseRecords(userId);
    console.log('✅ Expense records:', expenses);

    console.log('🎉 All tests passed! SmartBiz system is working correctly.');
    
    return {
      success: true,
      userId,
      itemId,
      saleId,
      expenseId,
      summary,
      inventory,
      sales,
      expenses
    };

  } catch (error) {
    console.error('❌ Test failed:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

// Test upload functionality
async function testUploadFunctionality() {
  console.log('📤 Testing upload functionality...');
  
  try {
    // Create a test CSV content
    const csvContent = `Product Name,SKU,Category,Quantity,Cost Price,Selling Price,Supplier,Description
Test Product 1,SKU001,Electronics,50,30.00,45.00,Supplier A,Test product 1
Test Product 2,SKU002,Clothing,25,15.00,25.00,Supplier B,Test product 2`;

    // Create a test file
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const file = new File([blob], 'test_inventory.csv', { type: 'text/csv' });

    // Test upload
    const result = await UploadService.uploadInventoryData('test_user_id', file, true);
    console.log('✅ Upload test result:', result);
    
    return result;
  } catch (error) {
    console.error('❌ Upload test failed:', error);
    return { success: false, error: error.message };
  }
}

// Export test functions for use in browser console
window.testSmartBizSystem = testSmartBizSystem;
window.testUploadFunctionality = testUploadFunctionality;

console.log('🔧 SmartBiz test functions loaded!');
console.log('Run testSmartBizSystem() to test the complete system');
console.log('Run testUploadFunctionality() to test file upload');
