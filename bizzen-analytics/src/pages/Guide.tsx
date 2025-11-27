import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BookOpen, Upload, FileText, Database, Calculator, TrendingUp, Package, DollarSign, AlertTriangle, ArrowLeft, Download, Info } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import { useNavigate } from "react-router-dom";

const Guide = () => {
  const navigate = useNavigate();

  const downloadInventorySample = () => {
    const sampleData = `productName,quantity,sellingPrice,costPrice,category,supplier,lastRestocked,minStockLevel
Laptop Pro,15,1200,900,Electronics,Tech Distributor Inc,2025-10-15,5
Wireless Mouse,50,25,15,Accessories,Peripheral Supply Co,2025-10-16,10
Gaming Keyboard,8,150,100,Electronics,Gaming Gear Ltd,2025-10-14,3
Monitor 24",12,300,200,Electronics,Display Solutions,2025-10-17,4`;

    const blob = new Blob([sampleData], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sample-inventory-data.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  const downloadSalesSample = () => {
    const sampleData = `productName,quantitySold,sellingPrice,costPrice,totalRevenue,date,customerName,notes
Laptop Pro,2,1200,900,2400,2025-10-18,John Smith,Corporate purchase
Wireless Mouse,5,25,15,125,2025-10-18,Sarah Johnson,Bulk order
Gaming Keyboard,1,150,100,150,2025-10-18,Mike Wilson,Individual sale
Monitor 24",1,300,200,300,2025-10-17,Lisa Brown,Office upgrade`;

    const blob = new Blob([sampleData], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sample-sales-data.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  const downloadExpensesSample = () => {
    const sampleData = `category,description,amount,date,vendor,paymentMethod
Office Supplies,Printer paper and ink,45.50,2025-10-18,Office Depot,Credit Card
Marketing,Facebook ads campaign,120.00,2025-10-17,Facebook Inc,Online Payment
Utilities,Electricity bill,89.75,2025-10-16,Power Company,Bank Transfer
Rent,Office rent payment,1200.00,2025-10-15,Property Management,Check
Travel,Client meeting expenses,67.25,2025-10-14,Uber,Credit Card`;

    const blob = new Blob([sampleData], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sample-expenses-data.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-primary-glow bg-clip-text text-transparent">SmartBiz Guide</h1>
            <p className="text-muted-foreground mt-2 text-lg">Complete guide to using the SmartBiz inventory management system</p>
          </div>
          <Button 
            onClick={() => navigate(-1)}
            variant="outline"
            className="flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Go Back
          </Button>
        </div>

        {/* Quick Start */}
        <Card className="shadow-card border-0 bg-gradient-glass backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-primary" />
              Quick Start Guide
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-3">
              <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
                <div className="flex items-center gap-2 mb-2">
                  <Package className="w-4 h-4 text-primary" />
                  <h3 className="font-semibold">1. Add Inventory</h3>
                </div>
                <p className="text-sm text-muted-foreground">Start by adding your products manually or uploading via Excel/CSV</p>
              </div>
              <div className="p-4 rounded-lg bg-success/5 border border-success/20">
                <div className="flex items-center gap-2 mb-2">
                  <DollarSign className="w-4 h-4 text-success" />
                  <h3 className="font-semibold">2. Record Sales</h3>
                </div>
                <p className="text-sm text-muted-foreground">Track your daily sales to monitor revenue and profit</p>
              </div>
              <div className="p-4 rounded-lg bg-warning/5 border border-warning/20">
                <div className="flex items-center gap-2 mb-2">
                  <AlertTriangle className="w-4 h-4 text-warning" />
                  <h3 className="font-semibold">3. Track Expenses</h3>
                </div>
                <p className="text-sm text-muted-foreground">Monitor business expenses to calculate net profit</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Data Upload Guide */}
        <Card className="shadow-card border-0 bg-gradient-glass backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Upload className="w-5 h-5 text-primary" />
              Data Upload Guide
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Inventory Upload */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <Package className="w-5 h-5 text-primary" />
                Inventory Upload
              </h3>
              <div className="bg-muted/50 p-4 rounded-lg">
                <h4 className="font-medium mb-2">Required Columns:</h4>
                <ul className="text-sm space-y-1 text-muted-foreground">
                  <li>• <strong>Product Name:</strong> Name of the product (required)</li>
                  <li>• <strong>SKU:</strong> Product SKU or code (optional)</li>
                  <li>• <strong>Category:</strong> Product category (required)</li>
                  <li>• <strong>Quantity:</strong> Current stock quantity (required)</li>
                  <li>• <strong>Cost Price:</strong> Cost per unit (required)</li>
                  <li>• <strong>Selling Price:</strong> Selling price per unit (required)</li>
                  <li>• <strong>Supplier:</strong> Supplier name (optional)</li>
                  <li>• <strong>Description:</strong> Product description (optional)</li>
                  <li>• <strong>Image URL:</strong> Product image path (optional)</li>
                </ul>
              </div>
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                <h4 className="font-medium mb-2 text-blue-900">💡 Upload Tips:</h4>
                <ul className="text-sm space-y-1 text-blue-800">
                  <li>• Use Excel (.xlsx) or CSV (.csv) format</li>
                  <li>• First row should contain column headers</li>
                  <li>• Existing products will be updated, new ones will be added</li>
                  <li>• Image URLs should be relative paths like "/images/products/product.jpg"</li>
                </ul>
              </div>
            </div>

            {/* Sales Upload */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-success" />
                Sales Upload
              </h3>
              <div className="bg-muted/50 p-4 rounded-lg">
                <h4 className="font-medium mb-2">Required Columns:</h4>
                <ul className="text-sm space-y-1 text-muted-foreground">
                  <li>• <strong>Product Name:</strong> Name of the sold product (required)</li>
                  <li>• <strong>SKU:</strong> Product SKU (optional)</li>
                  <li>• <strong>Quantity Sold:</strong> Number of units sold (required)</li>
                  <li>• <strong>Unit Price:</strong> Price per unit (required)</li>
                  <li>• <strong>Total Amount:</strong> Total sale amount (required)</li>
                  <li>• <strong>Customer Name:</strong> Customer name (optional)</li>
                  <li>• <strong>Customer Phone:</strong> Customer contact (optional)</li>
                  <li>• <strong>Payment Method:</strong> card, cash, transfer (optional)</li>
                  <li>• <strong>Sale Date:</strong> Date of sale (required)</li>
                  <li>• <strong>Notes:</strong> Additional notes (optional)</li>
                </ul>
              </div>
            </div>

            {/* Expenses Upload */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-warning" />
                Expenses Upload
              </h3>
              <div className="bg-muted/50 p-4 rounded-lg">
                <h4 className="font-medium mb-2">Required Columns:</h4>
                <ul className="text-sm space-y-1 text-muted-foreground">
                  <li>• <strong>Category:</strong> Expense category (required)</li>
                  <li>• <strong>Description:</strong> Expense description (required)</li>
                  <li>• <strong>Amount:</strong> Expense amount (required)</li>
                  <li>• <strong>Expense Date:</strong> Date of expense (required)</li>
                  <li>• <strong>Vendor:</strong> Vendor name (optional)</li>
                  <li>• <strong>Receipt Number:</strong> Receipt reference (optional)</li>
                  <li>• <strong>Notes:</strong> Additional notes (optional)</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Sample Files Download */}
        <Card className="shadow-card border-0 bg-gradient-glass backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Download className="w-5 h-5 text-primary" />
              Download Sample Files
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
              <div className="flex items-center gap-2 mb-2">
                <Info className="w-4 h-4 text-blue-600" />
                <h4 className="font-medium text-blue-900">Sample Files Available</h4>
              </div>
              <p className="text-sm text-blue-800">
                Download these sample CSV files to understand the exact format required for uploading your data. 
                Use these as templates and replace the sample data with your actual business data.
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              {/* Inventory Sample */}
              <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
                <div className="flex items-center gap-2 mb-3">
                  <Package className="w-5 h-5 text-primary" />
                  <h3 className="font-semibold">Inventory Sample</h3>
                </div>
                <p className="text-sm text-muted-foreground mb-3">
                  Sample inventory data with product details, quantities, prices, and stock levels.
                </p>
                <Button 
                  onClick={downloadInventorySample}
                  variant="outline" 
                  size="sm"
                  className="w-full"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download CSV
                </Button>
              </div>

              {/* Sales Sample */}
              <div className="p-4 rounded-lg bg-success/5 border border-success/20">
                <div className="flex items-center gap-2 mb-3">
                  <DollarSign className="w-5 h-5 text-success" />
                  <h3 className="font-semibold">Sales Sample</h3>
                </div>
                <p className="text-sm text-muted-foreground mb-3">
                  Sample sales transactions with customer information and revenue details.
                </p>
                <Button 
                  onClick={downloadSalesSample}
                  variant="outline" 
                  size="sm"
                  className="w-full"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download CSV
                </Button>
              </div>

              {/* Expenses Sample */}
              <div className="p-4 rounded-lg bg-warning/5 border border-warning/20">
                <div className="flex items-center gap-2 mb-3">
                  <AlertTriangle className="w-5 h-5 text-warning" />
                  <h3 className="font-semibold">Expenses Sample</h3>
                </div>
                <p className="text-sm text-muted-foreground mb-3">
                  Sample expense records with categories, vendors, and payment methods.
                </p>
                <Button 
                  onClick={downloadExpensesSample}
                  variant="outline" 
                  size="sm"
                  className="w-full"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download CSV
                </Button>
              </div>
            </div>

            <div className="bg-green-50 p-4 rounded-lg border border-green-200">
              <h4 className="font-medium mb-2 text-green-900">📋 Format Guidelines:</h4>
              <ul className="text-sm space-y-1 text-green-800">
                <li>• <strong>Dates:</strong> Use YYYY-MM-DD format (e.g., 2025-10-18)</li>
                <li>• <strong>Numbers:</strong> Use decimal points for prices (e.g., 25.50)</li>
                <li>• <strong>Headers:</strong> First row must contain column names exactly as shown</li>
                <li>• <strong>Encoding:</strong> Save files as UTF-8 to support special characters</li>
                <li>• <strong>Empty Fields:</strong> Leave empty cells blank, don't use "N/A" or "None"</li>
              </ul>
            </div>
          </CardContent>
        </Card>

        {/* Master Table Explanation */}
        <Card className="shadow-card border-0 bg-gradient-glass backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="w-5 h-5 text-primary" />
              Master Table & Auto-Calculations
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-gradient-to-r from-primary/10 to-primary/5 p-6 rounded-lg border border-primary/20">
              <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                <Calculator className="w-5 h-5 text-primary" />
                Automatic Calculations
              </h3>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <h4 className="font-medium">Daily Calculations:</h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Today's sales revenue</li>
                    <li>• Today's expenses</li>
                    <li>• Today's profit per product</li>
                    <li>• Inventory quantity updates</li>
                  </ul>
                </div>
                <div className="space-y-2">
                  <h4 className="font-medium">Period Calculations:</h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Weekly sales summaries</li>
                    <li>• Monthly expense totals</li>
                    <li>• Profit margins by product</li>
                    <li>• Inventory value calculations</li>
                  </ul>
                </div>
              </div>
            </div>
            <div className="bg-success/10 p-4 rounded-lg border border-success/20">
              <h4 className="font-medium mb-2 text-success">✅ Real-time Updates:</h4>
              <p className="text-sm text-muted-foreground">
                The master table automatically updates whenever you add inventory, record sales, or log expenses. 
                All calculations are performed in real-time to give you accurate business insights.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Features Overview */}
        <Card className="shadow-card border-0 bg-gradient-glass backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" />
              Key Features
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
                <h3 className="font-semibold mb-2">📊 Dashboard Analytics</h3>
                <p className="text-sm text-muted-foreground">Real-time metrics including revenue, expenses, profit, and inventory value</p>
              </div>
              <div className="p-4 rounded-lg bg-success/5 border border-success/20">
                <h3 className="font-semibold mb-2">🔍 Smart Search</h3>
                <p className="text-sm text-muted-foreground">Search products by name, category, or supplier across all sections</p>
              </div>
              <div className="p-4 rounded-lg bg-warning/5 border border-warning/20">
                <h3 className="font-semibold mb-2">📅 Time-based Reports</h3>
                <p className="text-sm text-muted-foreground">View sales data for today, yesterday, this week, and this month</p>
              </div>
              <div className="p-4 rounded-lg bg-blue-500/5 border border-blue-500/20">
                <h3 className="font-semibold mb-2">🖼️ Image Support</h3>
                <p className="text-sm text-muted-foreground">Add product images for better visual identification</p>
              </div>
              <div className="p-4 rounded-lg bg-purple-500/5 border border-purple-500/20">
                <h3 className="font-semibold mb-2">📈 Profit Tracking</h3>
                <p className="text-sm text-muted-foreground">Automatic profit calculations per product and overall margins</p>
              </div>
              <div className="p-4 rounded-lg bg-orange-500/5 border border-orange-500/20">
                <h3 className="font-semibold mb-2">⚠️ Low Stock Alerts</h3>
                <p className="text-sm text-muted-foreground">Get notified when inventory levels are running low</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Best Practices */}
        <Card className="shadow-card border-0 bg-gradient-glass backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-primary" />
              Best Practices
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-3">
                <h3 className="font-semibold text-success">✅ Do's:</h3>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Update inventory regularly after sales</li>
                  <li>• Record expenses immediately</li>
                  <li>• Use consistent product names</li>
                  <li>• Set up proper categories</li>
                  <li>• Upload data in batches</li>
                  <li>• Review dashboard daily</li>
                </ul>
              </div>
              <div className="space-y-3">
                <h3 className="font-semibold text-destructive">❌ Don'ts:</h3>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Don't skip recording small sales</li>
                  <li>• Don't use different names for same product</li>
                  <li>• Don't forget to update quantities</li>
                  <li>• Don't mix currencies</li>
                  <li>• Don't ignore low stock alerts</li>
                  <li>• Don't delete historical data</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default Guide;
