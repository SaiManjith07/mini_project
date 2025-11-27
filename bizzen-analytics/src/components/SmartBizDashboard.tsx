// Sample Usage Component - SmartBiz Inventory Management
import React, { useState, useEffect } from 'react';
import { 
  UserService, 
  InventoryService, 
  SalesService, 
  ExpenseService, 
  CalculationService,
  UploadService 
} from '../services';
import { SalesTemplateService } from '../services/sales-template';
import { ExpensesTemplateService } from '../services/expenses-template';
import { User, InventoryItem, SalesRecord, ExpenseRecord, UserSummary } from '../types/database';

const SmartBizDashboard: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [sales, setSales] = useState<SalesRecord[]>([]);
  const [expenses, setExpenses] = useState<ExpenseRecord[]>([]);
  const [summary, setSummary] = useState<UserSummary | null>(null);
  const [loading, setLoading] = useState(false);

  // Initialize user (in real app, this would come from authentication)
  useEffect(() => {
    initializeUser();
  }, []);

  const initializeUser = async () => {
    try {
      // Check if user exists, if not create a demo user
      let demoUser = await UserService.getUserByEmail('demo@smartbiz.com');
      
      if (!demoUser) {
        const userId = await UserService.createUser({
          username: 'demo_user',
          email: 'demo@smartbiz.com',
          password: 'demo_password',
          profile: {
            firstName: 'Demo',
            lastName: 'User',
            businessName: 'SmartBiz Demo Store'
          }
        });
        demoUser = await UserService.getUser(userId);
      }
      
      setUser(demoUser);
      await loadUserData(demoUser!.id);
    } catch (error) {
      console.error('Error initializing user:', error);
    }
  };

  const loadUserData = async (userId: string) => {
    setLoading(true);
    try {
      const [inventoryData, salesData, expensesData] = await Promise.all([
        InventoryService.getInventoryItems(userId),
        SalesService.getSalesRecords(userId),
        ExpenseService.getExpenseRecords(userId)
      ]);

      setInventory(inventoryData);
      setSales(salesData);
      setExpenses(expensesData);

      // Get today's summary
      const todaySummary = await CalculationService.calculateUserSummary(userId, new Date());
      setSummary(todaySummary);
    } catch (error) {
      console.error('Error loading user data:', error);
    } finally {
      setLoading(false);
    }
  };

  const addInventoryItem = async () => {
    if (!user) return;

    try {
      const itemId = await InventoryService.addInventoryItem(user.id, {
        productName: 'Sample Product',
        category: 'General',
        currentQuantity: 100,
        minQuantity: 10,
        maxQuantity: 500,
        costPrice: 25.00,
        sellingPrice: 50.00,
        supplier: 'Sample Supplier',
        description: 'A sample product for demonstration',
        imageUrl: '/images/products/wireless-headphones.jpg'
      });

      console.log('Added inventory item:', itemId);
      await loadUserData(user.id);
    } catch (error) {
      console.error('Error adding inventory item:', error);
    }
  };

  const recordSale = async () => {
    if (!user || inventory.length === 0) return;

    try {
      const firstItem = inventory[0];
      const saleId = await SalesService.addSalesRecord(user.id, {
        productId: firstItem.id,
        productName: firstItem.productName,
        quantitySold: 1,
        unitPrice: firstItem.sellingPrice,
        totalAmount: firstItem.sellingPrice,
        paymentMethod: 'cash',
        saleDate: new Date(),
        customerName: 'Sample Customer'
      });

      console.log('Recorded sale:', saleId);
      
      // Update inventory quantity
      await InventoryService.updateInventoryQuantity(user.id, firstItem.id, -1);
      
      // Trigger calculations
      await CalculationService.triggerCalculations(user.id, new Date());
      
      await loadUserData(user.id);
    } catch (error) {
      console.error('Error recording sale:', error);
    }
  };

  const addExpense = async () => {
    if (!user) return;

    try {
      const expenseId = await ExpenseService.addExpenseRecord(user.id, {
        category: 'Supplies',
        description: 'Office supplies purchase',
        amount: 50.00,
        expenseDate: new Date(),
        vendor: 'Office Depot'
      });

      console.log('Added expense:', expenseId);
      
      // Trigger calculations
      await CalculationService.triggerCalculations(user.id, new Date());
      
      await loadUserData(user.id);
    } catch (error) {
      console.error('Error adding expense:', error);
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !user) return;

    try {
      const result = await UploadService.uploadInventoryData(user.id, file, true);
      
      if (result.success) {
        console.log('Upload successful:', result);
        await loadUserData(user.id);
      } else {
        console.error('Upload failed:', result.errors);
      }
    } catch (error) {
      console.error('Error uploading file:', error);
    }
  };

  const downloadInventoryTemplate = () => {
    UploadService.generateExcelTemplate();
  };

  const downloadSalesTemplate = () => {
    SalesTemplateService.generateSalesExcelTemplate();
  };

  const downloadExpensesTemplate = () => {
    ExpensesTemplateService.generateExpensesExcelTemplate();
  };

  if (loading) {
    return <div className="p-8 text-center">Loading...</div>;
  }

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">SmartBiz Inventory Management</h1>
      
      {user && (
        <div className="mb-8 p-4 bg-blue-50 rounded-lg">
          <h2 className="text-xl font-semibold">Welcome, {user.profile.firstName}!</h2>
          <p>Business: {user.profile.businessName}</p>
        </div>
      )}

      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-green-100 p-4 rounded-lg">
            <h3 className="font-semibold text-green-800">Today's Sales</h3>
            <p className="text-2xl font-bold text-green-900">${(summary.totalSales || 0).toFixed(2)}</p>
          </div>
          <div className="bg-red-100 p-4 rounded-lg">
            <h3 className="font-semibold text-red-800">Today's Expenses</h3>
            <p className="text-2xl font-bold text-red-900">${(summary.totalExpenses || 0).toFixed(2)}</p>
          </div>
          <div className="bg-blue-100 p-4 rounded-lg">
            <h3 className="font-semibold text-blue-800">Today's Profit</h3>
            <p className="text-2xl font-bold text-blue-900">${(summary.totalProfit || 0).toFixed(2)}</p>
          </div>
          <div className="bg-purple-100 p-4 rounded-lg">
            <h3 className="font-semibold text-purple-800">Inventory Value</h3>
            <p className="text-2xl font-bold text-purple-900">${(summary.totalInventoryValue || 0).toFixed(2)}</p>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-8">
        <button
          onClick={addInventoryItem}
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
        >
          Add Inventory Item
        </button>
        
        <button
          onClick={recordSale}
          className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
          disabled={inventory.length === 0}
        >
          Record Sale
        </button>
        
        <button
          onClick={addExpense}
          className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
        >
          Add Expense
        </button>
        
        <button
          onClick={downloadInventoryTemplate}
          className="bg-purple-500 text-white px-4 py-2 rounded hover:bg-purple-600"
        >
          Download Inventory Template
        </button>
        
        <button
          onClick={downloadSalesTemplate}
          className="bg-orange-500 text-white px-4 py-2 rounded hover:bg-orange-600"
        >
          Download Sales Template
        </button>
        
        <button
          onClick={downloadExpensesTemplate}
          className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
        >
          Download Expenses Template
        </button>
      </div>

      {/* File Upload */}
      <div className="mb-8">
        <h3 className="text-lg font-semibold mb-4">Upload Inventory Data</h3>
        <input
          type="file"
          accept=".xlsx,.xls,.csv"
          onChange={handleFileUpload}
          className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
        />
        <p className="text-sm text-gray-600 mt-2">
          Upload Excel (.xlsx, .xls) or CSV files to update inventory quantities
        </p>
      </div>

      {/* Data Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Inventory Table */}
        <div>
          <h3 className="text-lg font-semibold mb-4">Inventory ({inventory.length} items)</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full bg-white border border-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Image</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Quantity</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Price</th>
                </tr>
              </thead>
              <tbody>
                {inventory.slice(0, 5).map((item) => (
                  <tr key={item.id} className="border-t">
                    <td className="px-4 py-2">
                      {item.imageUrl ? (
                        <img 
                          src={item.imageUrl} 
                          alt={item.productName}
                          className="w-10 h-10 object-cover rounded"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                            e.currentTarget.nextElementSibling!.style.display = 'block';
                          }}
                        />
                      ) : null}
                      <div 
                        className="w-10 h-10 bg-gray-200 rounded flex items-center justify-center text-xs text-gray-500"
                        style={{ display: item.imageUrl ? 'none' : 'flex' }}
                      >
                        No Image
                      </div>
                    </td>
                    <td className="px-4 py-2 text-sm">{item.productName}</td>
                    <td className="px-4 py-2 text-sm">{item.currentQuantity}</td>
                    <td className="px-4 py-2 text-sm">${(item.sellingPrice || 0).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Sales */}
        <div>
          <h3 className="text-lg font-semibold mb-4">Recent Sales ({sales.length} records)</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full bg-white border border-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                </tr>
              </thead>
              <tbody>
                {sales.slice(0, 5).map((sale) => (
                  <tr key={sale.id} className="border-t">
                    <td className="px-4 py-2 text-sm">{sale.productName}</td>
                    <td className="px-4 py-2 text-sm">${(sale.totalAmount || 0).toFixed(2)}</td>
                    <td className="px-4 py-2 text-sm">{sale.saleDate.toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Database Structure Info */}
      <div className="mt-12 p-6 bg-gray-50 rounded-lg">
        <h3 className="text-lg font-semibold mb-4">Database Structure Overview</h3>
        <div className="text-sm text-gray-700 space-y-2">
          <p>✅ <strong>Users Table:</strong> Stores user login and profile information</p>
          <p>✅ <strong>Inventory Table:</strong> Maintains inventory per user with upload tracking</p>
          <p>✅ <strong>Sales Table:</strong> Records daily sales with automatic inventory updates</p>
          <p>✅ <strong>Expenses Table:</strong> Tracks user expenses by category</p>
          <p>✅ <strong>Master Table:</strong> Automated profit calculations and summaries</p>
          <p>✅ <strong>Excel/CSV Upload:</strong> Update existing quantities instead of creating duplicates</p>
          <p>✅ <strong>Automated Calculations:</strong> Daily, weekly, and monthly summaries</p>
          <p>✅ <strong>User Isolation:</strong> Each user has separate subcollections for security</p>
        </div>
      </div>
    </div>
  );
};

export default SmartBizDashboard;
