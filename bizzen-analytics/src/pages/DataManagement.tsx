import React from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import CSVUpload from '@/components/CSVUpload';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Database, Upload, FileText, BarChart3 } from 'lucide-react';

const DataManagement = () => {
  return (
    <DashboardLayout>
      <div className="space-y-8 animate-fade-in">
        {/* Header */}
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-gradient-primary rounded-2xl flex items-center justify-center shadow-lg">
            <Database className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-primary-glow bg-clip-text text-transparent">
              Data Management
            </h1>
            <p className="text-muted-foreground mt-1">
              Upload and manage your business data
            </p>
          </div>
        </div>

        {/* Overview Cards */}
        <div className="grid gap-6 md:grid-cols-3">
          <Card className="shadow-card border-0 bg-gradient-glass backdrop-blur-sm">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm">
                <Upload className="w-4 h-4" />
                Upload Data
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Upload CSV files to populate your dashboard with real business data
              </p>
            </CardContent>
          </Card>

          <Card className="shadow-card border-0 bg-gradient-glass backdrop-blur-sm">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm">
                <FileText className="w-4 h-4" />
                Sample Files
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Download sample CSV files to get started quickly
              </p>
            </CardContent>
          </Card>

          <Card className="shadow-card border-0 bg-gradient-glass backdrop-blur-sm">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm">
                <BarChart3 className="w-4 h-4" />
                View Dashboard
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                After uploading data, view your business insights on the dashboard
              </p>
            </CardContent>
          </Card>
        </div>

        {/* CSV Upload Component */}
        <CSVUpload />

        {/* Quick Start Guide */}
        <Card className="shadow-card border-0 bg-gradient-glass backdrop-blur-sm">
          <CardHeader>
            <CardTitle>Quick Start Guide</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-3">
                <h3 className="font-semibold">Step 1: Download Sample Files</h3>
                <p className="text-sm text-muted-foreground">
                  Download the sample CSV files to understand the data format and structure.
                </p>
                <ul className="text-sm text-muted-foreground space-y-1 ml-4">
                  <li>• Sales Data (20 transactions)</li>
                  <li>• Expenses Data (25 expenses)</li>
                  <li>• Inventory Data (20 products)</li>
                </ul>
              </div>
              
              <div className="space-y-3">
                <h3 className="font-semibold">Step 2: Upload Your Data</h3>
                <p className="text-sm text-muted-foreground">
                  Upload your own CSV files or use the sample files to get started.
                </p>
                <ul className="text-sm text-muted-foreground space-y-1 ml-4">
                  <li>• Ensure CSV format</li>
                  <li>• Include proper headers</li>
                  <li>• Use correct date format</li>
                </ul>
              </div>
              
              <div className="space-y-3">
                <h3 className="font-semibold">Step 3: View Dashboard</h3>
                <p className="text-sm text-muted-foreground">
                  Navigate to the dashboard to see your business insights and analytics.
                </p>
                <ul className="text-sm text-muted-foreground space-y-1 ml-4">
                  <li>• Revenue tracking</li>
                  <li>• Expense analysis</li>
                  <li>• Inventory management</li>
                </ul>
              </div>
              
              <div className="space-y-3">
                <h3 className="font-semibold">Step 4: Customize</h3>
                <p className="text-sm text-muted-foreground">
                  Modify the sample data or upload your own to match your business needs.
                </p>
                <ul className="text-sm text-muted-foreground space-y-1 ml-4">
                  <li>• Edit product names</li>
                  <li>• Adjust categories</li>
                  <li>• Update pricing</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Data Format Examples */}
        <Card className="shadow-card border-0 bg-gradient-glass backdrop-blur-sm">
          <CardHeader>
            <CardTitle>CSV Format Examples</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold mb-2">Sales Data Format:</h4>
                <div className="bg-muted/30 rounded-lg p-3 text-sm font-mono">
                  productName,quantitySold,sellingPrice,totalRevenue,date,customerName,notes
                </div>
              </div>
              
              <div>
                <h4 className="font-semibold mb-2">Expenses Data Format:</h4>
                <div className="bg-muted/30 rounded-lg p-3 text-sm font-mono">
                  category,amount,description,date,vendor,paymentMethod
                </div>
              </div>
              
              <div>
                <h4 className="font-semibold mb-2">Inventory Data Format:</h4>
                <div className="bg-muted/30 rounded-lg p-3 text-sm font-mono">
                  productName,quantity,sellingPrice,costPrice,category,supplier,lastRestocked,minStockLevel
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default DataManagement;
