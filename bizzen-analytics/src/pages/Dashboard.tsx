import { useEffect, useState } from "react";
import { collection, query, where, getDocs, orderBy, limit, doc, getDoc, addDoc, onSnapshot } from "firebase/firestore";
import { db, auth } from "@/lib/firebase";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { TrendingUp, TrendingDown, Package, DollarSign, AlertTriangle, ShoppingCart, BookOpen, BarChart3, Activity, Calendar, User, Upload, Wallet } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import SmartBizDashboard from "@/components/SmartBizDashboard";
import ReactECharts from 'echarts-for-react';
import { formatIndianCurrency, formatIndianNumber } from "@/utils/chartColors";

interface MetricCardProps {
  title: string;
  value: string;
  change?: string;
  trend?: "up" | "down";
  icon: any;
  gradient?: string;
  subtitle?: string;
}

const MetricCard = ({ title, value, change, trend, icon: Icon, gradient, subtitle }: MetricCardProps) => (
  <Card className="group relative overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 border border-border/50 bg-card/80 backdrop-blur-sm hover:bg-card/90">
    <div className="absolute inset-0 bg-gradient-to-br from-transparent via-transparent to-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
    <CardContent className="flex flex-row items-center justify-between p-4">
      <div className="space-y-1 flex-1 min-w-0">
        <CardTitle className="text-xs font-medium uppercase tracking-wide text-muted-foreground truncate">{title}</CardTitle>
        <div className="text-xl sm:text-2xl font-bold tracking-tight text-foreground truncate">{value}</div>
        {subtitle && <div className="text-xs text-muted-foreground truncate">{subtitle}</div>}
        {change && (
          <div className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium ${trend === 'up' ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400' : 'bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-400'}`}>
            {trend === 'up' ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
            <span>{change}</span>
          </div>
        )}
      </div>
      <div className={`p-2 rounded-xl ${gradient || 'bg-gradient-primary'} shadow-md group-hover:shadow-lg transition-all duration-300 flex-shrink-0 ml-3`}>
        <Icon className="w-4 h-4 text-white" />
      </div>
    </CardContent>
  </Card>
);

const Dashboard = () => {
  const [showSmartBizDemo, setShowSmartBizDemo] = useState(false);
  const [dashboardData, setDashboardData] = useState({
    // Main Insights
    totalRevenue: 0,
    totalExpenses: 0,
    todaySales: 0,
    todayExpenses: 0,
    totalInventoryItems: 0,
    totalInventoryValue: 0,
    lowStockCount: 0,
    
    // Top Products
    topProducts: [],
    
    // Profit Trends (Past 7 Days)
    profitTrends: {},
    
    // Expense Categories
    expenseCategories: {},
    
    // Business Info
    erpName: '',
    ownerName: '',
    ownerInitials: '',
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
    
    // Set up real-time listeners for automatic updates
    if (auth.currentUser) {
      const userId = auth.currentUser.uid;
      
      // Listen to sales collection changes
      const salesUnsubscribe = onSnapshot(
        collection(db, `users/${userId}/sales`),
        () => {
          console.log('📈 Sales data changed, refreshing dashboard...');
          fetchDashboardData();
        }
      );
      
      // Listen to expenses collection changes
      const expensesUnsubscribe = onSnapshot(
        collection(db, `users/${userId}/expenses`),
        () => {
          console.log('💰 Expenses data changed, refreshing dashboard...');
          fetchDashboardData();
        }
      );
      
      // Listen to inventory collection changes
      const inventoryUnsubscribe = onSnapshot(
        collection(db, `users/${userId}/inventory`),
        () => {
          console.log('📦 Inventory data changed, refreshing dashboard...');
          fetchDashboardData();
        }
      );
      
      // Cleanup listeners on unmount
      return () => {
        salesUnsubscribe();
        expensesUnsubscribe();
        inventoryUnsubscribe();
      };
    }
  }, []);

  // Function to get owner initials from name
  const getInitials = (name: string) => {
    return name.split(' ').map(word => word.charAt(0)).join('').toUpperCase().slice(0, 2);
  };

  // Function to store daily summary
  const storeDailySummary = async (summaryData: any) => {
    if (!auth.currentUser) return;
    
    try {
      const today = new Date().toISOString().split('T')[0];
      console.log('📅 Current date object:', new Date());
      console.log('📅 Today string:', today);
      console.log('💾 Storing daily summary for:', today, summaryData);
      
      await addDoc(collection(db, `users/${auth.currentUser.uid}/dailySummaries`), {
        date: today,
        ...summaryData,
        createdAt: new Date()
      });
      
      console.log('✅ Daily summary stored successfully');
    } catch (error) {
      console.error("❌ Error storing daily summary:", error);
    }
  };

  // Function to fetch daily summaries
  const fetchDailySummaries = async () => {
    if (!auth.currentUser) return null;
    
    try {
      const today = new Date().toISOString().split('T')[0];
      console.log('📅 Current date object (fetch):', new Date());
      console.log('📅 Today string (fetch):', today);
      console.log('📅 Fetching daily summaries for:', today);
      
      const summariesQuery = collection(db, `users/${auth.currentUser.uid}/dailySummaries`);
      const summariesSnap = await getDocs(summariesQuery);
      
      console.log('📊 Daily summaries found:', summariesSnap.docs.length);
      
      let todaySummary = null;
      summariesSnap.forEach((doc) => {
        const data = doc.data();
        console.log('📈 Daily summary:', data);
        if (data.date === today) {
          todaySummary = data;
        }
      });
      
      console.log('✅ Today\'s summary:', todaySummary);
      return todaySummary;
    } catch (error) {
      console.error("❌ Error fetching daily summaries:", error);
      return null;
    }
  };


  const fetchDashboardData = async () => {
    if (!auth.currentUser) {
      console.log('❌ No authenticated user found');
      return;
    }

    console.log('🚀 Starting dashboard data fetch for user:', auth.currentUser.uid);

    try {
      setLoading(true);
      
      // Get user info for ERP name and owner name
      const userDoc = await getDoc(doc(db, 'users', auth.currentUser.uid));
      const userData = userDoc.data();
      const erpName = userData?.erpName || userData?.businessName || userData?.companyName || 'SmartBiz ERP';
      const ownerName = userData?.name || userData?.displayName || userData?.ownerName || userData?.businessName || 'Business Owner';
      const ownerInitials = getInitials(ownerName);
      
      console.log('👤 User data:', { erpName, ownerName, ownerInitials });

      // Fetch all data from collections
      console.log('📊 Fetching collections...');
      
      const salesQuery = collection(db, `users/${auth.currentUser.uid}/sales`);
      const expensesQuery = collection(db, `users/${auth.currentUser.uid}/expenses`);
      const inventoryQuery = collection(db, `users/${auth.currentUser.uid}/inventory`);

      const [salesSnap, expensesSnap, inventorySnap] = await Promise.all([
        getDocs(salesQuery),
        getDocs(expensesQuery),
        getDocs(inventoryQuery),
      ]);

      console.log('📈 Sales documents found:', salesSnap.docs.length);
      console.log('💰 Expenses documents found:', expensesSnap.docs.length);
      console.log('📦 Inventory documents found:', inventorySnap.docs.length);
      
      // Debug: Log first few inventory items to see data structure
      if (inventorySnap.docs.length > 0) {
        console.log('📦 Sample inventory data:', inventorySnap.docs.slice(0, 3).map(doc => ({
          id: doc.id,
          data: doc.data()
        })));
      }

      // Use the fetched data directly
      let finalSalesSnap = salesSnap;
      let finalExpensesSnap = expensesSnap;
      let finalInventorySnap = inventorySnap;

      // Calculate totals
      let totalRevenue = 0;
      let totalExpenses = 0;
      let todaySales = 0;
      let todayExpenses = 0;
      let totalInventoryItems = 0;
      let totalInventoryValue = 0;
      let lowStockCount = 0;
      
      const today = new Date().toISOString().split('T')[0];
      console.log('📅 Today\'s date:', today);
      
      const productSales = {};
      const expenseCategories = {};

      // Process sales data
      console.log('🔄 Processing sales data...');
      finalSalesSnap.forEach((doc) => {
        const data = doc.data();
        
        // Calculate revenue - prioritize calculated values over stored values
        let revenue = 0;
        const sellingPrice = Number(data.sellingPrice) || 0;
        const quantitySold = Number(data.quantitySold || data.quantity) || 0;
        
        // If we have both selling price and quantity, calculate revenue
        if (sellingPrice > 0 && quantitySold > 0) {
          revenue = sellingPrice * quantitySold;
        } else {
          // Fallback to stored revenue values
          revenue = Number(data.totalRevenue || data.revenue || data.totalAmount || data.amount || 0) || 0;
        }
        
        totalRevenue += revenue;
        
        // Check if it's today's sale
        const saleDate = data.date || data.createdAt || data.timestamp;
        if (saleDate) {
          let dateStr = '';
          if (saleDate instanceof Date) {
            dateStr = saleDate.toISOString().split('T')[0];
          } else if (typeof saleDate === 'string') {
            dateStr = saleDate.split('T')[0];
          } else if (saleDate.toDate && typeof saleDate.toDate === 'function') {
            dateStr = saleDate.toDate().toISOString().split('T')[0];
          }
          
          if (dateStr === today) {
            todaySales += revenue;
          }
        }
        
        // Track product sales
        const productName = data.productName || data.product || data.name || data.itemName || 'Unknown Product';
        if (!productSales[productName]) {
          productSales[productName] = { quantity: 0, revenue: 0 };
        }
        const quantity = Number(data.quantitySold || data.quantity || data.qty || 0) || 0;
        productSales[productName].quantity += quantity;
        productSales[productName].revenue += revenue;
      });

      // Process expenses data
      console.log('🔄 Processing expenses data...');
      finalExpensesSnap.forEach((doc) => {
        const data = doc.data();
        
        // Get amount - prioritize 'amount' field
        const amount = Number(data.amount || data.cost || data.price || data.value || data.total || data.expenseAmount || 0) || 0;
        totalExpenses += amount;
        
        // Check if it's today's expense
        const expenseDate = data.date || data.createdAt || data.timestamp;
        if (expenseDate) {
          let dateStr = '';
          if (expenseDate instanceof Date) {
            dateStr = expenseDate.toISOString().split('T')[0];
          } else if (typeof expenseDate === 'string') {
            dateStr = expenseDate.split('T')[0];
          } else if (expenseDate.toDate && typeof expenseDate.toDate === 'function') {
            dateStr = expenseDate.toDate().toISOString().split('T')[0];
          }
          
          if (dateStr === today) {
            todayExpenses += amount;
          }
        }
        
        const category = data.category || data.type || data.expenseType || data.expenseCategory || 'Uncategorized';
        if (!expenseCategories[category]) {
          expenseCategories[category] = 0;
        }
        expenseCategories[category] += amount;
      });

      // Process inventory data
      console.log('🔄 Processing inventory data...');
      finalInventorySnap.forEach((doc) => {
        const data = doc.data();
        
        // Get quantity - prioritize 'quantity' field
        const quantity = Number(data.quantity || data.qty || data.stock || data.stockQuantity || data.inventoryQuantity || 0) || 0;
        
        // Get selling price - prioritize 'sellingPrice' field
        const sellingPrice = Number(data.sellingPrice || data.price || data.salePrice || data.retailPrice || data.unitPrice || 0) || 0;
        
        // Use fixed threshold of 5 for low stock detection
        const lowStockThreshold = 5;
        
        // Debug logging for low stock items
        if (quantity < lowStockThreshold) {
          console.log(`🚨 Low Stock Item: ${data.productName || 'Unknown'} - Quantity: ${quantity}, Threshold: ${lowStockThreshold}`);
        }
        
        totalInventoryItems += 1;
        const itemValue = quantity * sellingPrice;
        totalInventoryValue += itemValue;
        
        if (quantity < lowStockThreshold) {
          lowStockCount++;
        }
      });

      // Calculate profit trends for past 7 days
      console.log('🔄 Calculating profit trends for past 7 days...');
      const profitTrends = {};
      
      // Generate past 7 days
      const past7Days = [];
      for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        past7Days.push(date.toISOString().split('T')[0]);
      }
      
      // Initialize all days with zero values
      past7Days.forEach(date => {
        profitTrends[date] = { revenue: 0, expenses: 0, profit: 0, transactions: 0 };
      });
      
      // Process sales data for past 7 days
      finalSalesSnap.forEach((doc) => {
        const data = doc.data();
        
        // Get revenue
        let revenue = 0;
        if (data.totalRevenue !== undefined) revenue = data.totalRevenue;
        else if (data.revenue !== undefined) revenue = data.revenue;
        else if (data.totalAmount !== undefined) revenue = data.totalAmount;
        else if (data.amount !== undefined) revenue = data.amount;
        else if (data.price !== undefined) revenue = data.price;
        else if (data.totalPrice !== undefined) revenue = data.totalPrice;
        else if (data.sellingPrice !== undefined && data.quantitySold !== undefined) {
          revenue = data.sellingPrice * data.quantitySold;
        }
        else if (data.sellingPrice !== undefined && data.quantity !== undefined) {
          revenue = data.sellingPrice * data.quantity;
        }
        
        revenue = Number(revenue) || 0;
        
        // Get date
        const saleDate = data.date || data.createdAt || data.timestamp;
        let dateStr = '';
        if (saleDate) {
          if (saleDate instanceof Date) {
            dateStr = saleDate.toISOString().split('T')[0];
          } else if (typeof saleDate === 'string') {
            dateStr = saleDate.split('T')[0];
          } else if (saleDate.toDate && typeof saleDate.toDate === 'function') {
            dateStr = saleDate.toDate().toISOString().split('T')[0];
          }
        }
        
        // Only include if it's within past 7 days
        if (dateStr && past7Days.includes(dateStr)) {
          profitTrends[dateStr].revenue += revenue;
          profitTrends[dateStr].transactions += 1;
        }
      });
      
      // Process expenses data for past 7 days
      finalExpensesSnap.forEach((doc) => {
        const data = doc.data();
        
        // Get amount
        let amount = 0;
        if (data.amount !== undefined) amount = data.amount;
        else if (data.cost !== undefined) amount = data.cost;
        else if (data.price !== undefined) amount = data.price;
        else if (data.value !== undefined) amount = data.value;
        else if (data.total !== undefined) amount = data.total;
        else if (data.expenseAmount !== undefined) amount = data.expenseAmount;
        
        amount = Number(amount) || 0;
        
        // Get date
        const expenseDate = data.date || data.createdAt || data.timestamp;
        let dateStr = '';
        if (expenseDate) {
          if (expenseDate instanceof Date) {
            dateStr = expenseDate.toISOString().split('T')[0];
          } else if (typeof expenseDate === 'string') {
            dateStr = expenseDate.split('T')[0];
          } else if (expenseDate.toDate && typeof expenseDate.toDate === 'function') {
            dateStr = expenseDate.toDate().toISOString().split('T')[0];
          }
        }
        
        // Only include if it's within past 7 days
        if (dateStr && past7Days.includes(dateStr)) {
          profitTrends[dateStr].expenses += amount;
        }
      });
      
      // Calculate profit for each day
      Object.keys(profitTrends).forEach(date => {
        profitTrends[date].profit = profitTrends[date].revenue - profitTrends[date].expenses;
      });

      // Get top products
      const topProducts = Object.entries(productSales)
        .map(([name, data]) => ({
          name,
          quantity: (data as { quantity: number; revenue: number }).quantity,
          revenue: (data as { quantity: number; revenue: number }).revenue,
          percentage: totalRevenue > 0 ? ((data as { quantity: number; revenue: number }).revenue / totalRevenue) * 100 : 0
        }))
        .sort((a, b) => b.revenue - a.revenue)
        .slice(0, 5);

      // Store daily summary
      const summaryData = {
        totalRevenue,
        totalExpenses,
        todaySales,
        todayExpenses,
        totalInventoryItems,
        totalInventoryValue,
        lowStockCount
      };
      
      await storeDailySummary(summaryData);

      // Set dashboard data
      const displayData = {
        totalRevenue,
        totalExpenses,
        todaySales,
        todayExpenses,
        totalInventoryItems,
        totalInventoryValue,
        lowStockCount,
        topProducts,
        profitTrends,
        expenseCategories,
        erpName,
        ownerName,
        ownerInitials,
      };

      console.log('✅ Final dashboard data:', displayData);
      console.log(`📊 Low Stock Summary: ${lowStockCount} items below minimum stock level`);
      setDashboardData(displayData);
      
    } catch (error) {
      console.error("❌ Error fetching dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  // Show the original dashboard by default, with option to test SmartBiz
  if (showSmartBizDemo) {
    return <SmartBizDashboard />;
  }

  return (
    <DashboardLayout>
      <div className="space-y-4 sm:space-y-6 lg:space-y-8 animate-fade-in">
        {/* ERP Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gradient-primary rounded-xl sm:rounded-2xl flex items-center justify-center shadow-lg">
              <Activity className="w-6 h-6 sm:w-8 sm:h-8 text-white" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold bg-gradient-to-r from-primary to-primary-glow bg-clip-text text-transparent">
                {dashboardData.erpName || 'SmartBiz ERP'}
              </h1>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-sm sm:text-base text-muted-foreground">Owner: {dashboardData.ownerName}</span>
              </div>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
            <Button 
              onClick={fetchDashboardData} 
              variant="outline"
              className="flex items-center gap-2 text-sm"
              size="sm"
            >
              <Activity className="w-3 h-3 sm:w-4 sm:h-4" />
              <span className="hidden sm:inline">Refresh Data</span>
              <span className="sm:hidden">Refresh</span>
            </Button>
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <Card className="shadow-lg border border-border/50 bg-card/80 backdrop-blur-sm">
            <CardContent className="p-4 sm:p-6 text-center">
              <div className="flex items-center justify-center gap-3">
                <div className="animate-spin rounded-full h-5 w-5 sm:h-6 sm:w-6 border-b-2 border-primary"></div>
                <span className="text-sm sm:text-base text-muted-foreground">Loading dashboard data...</span>
              </div>
            </CardContent>
          </Card>
        )}

        {/* No Data Message */}
        {!loading && dashboardData.totalRevenue === 0 && dashboardData.totalExpenses === 0 && dashboardData.totalInventoryItems === 0 && (
          <Card className="shadow-lg border border-primary/20 bg-primary/5 backdrop-blur-sm">
            <CardContent className="p-6 text-center">
              <div className="space-y-4">
                <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gradient-primary rounded-full flex items-center justify-center mx-auto">
                  <Upload className="w-6 h-6 sm:w-8 sm:h-8 text-white" />
                </div>
                <div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2">No Data Found</h3>
                  <p className="text-sm sm:text-base text-muted-foreground mb-4 max-w-md mx-auto">
                    Add data through Inventory, Sales, or Expenses pages to populate your dashboard
                  </p>
                  <div className="flex flex-col sm:flex-row gap-2 justify-center">
                    <Button 
                      onClick={() => window.location.href = '/inventory'}
                      variant="outline"
                      className="transition-all duration-200"
                    >
                      <Package className="w-4 h-4 mr-2" />
                      Add Inventory
                    </Button>
                    <Button 
                      onClick={() => window.location.href = '/sales'}
                      variant="outline"
                      className="transition-all duration-200"
                    >
                      <ShoppingCart className="w-4 h-4 mr-2" />
                      Add Sales
                    </Button>
                    <Button 
                      onClick={() => window.location.href = '/expenses'}
                      variant="outline"
                      className="transition-all duration-200"
                    >
                      <Wallet className="w-4 h-4 mr-2" />
                      Add Expenses
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Main Insights Cards */}
        {!loading && (
          <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            <MetricCard
              title="Total Revenue"
              value={formatIndianCurrency(dashboardData.totalRevenue)}
              change="All Time"
              trend="up"
              icon={DollarSign}
              gradient="bg-gradient-profit"
            />
            
            <MetricCard
              title="Total Expenses"
              value={formatIndianCurrency(dashboardData.totalExpenses)}
              change="All Time"
              trend="up"
              icon={TrendingDown}
              gradient="bg-gradient-expense"
            />
            
            <MetricCard
              title="Today's Sales"
              value={formatIndianCurrency(dashboardData.todaySales)}
              change="Today"
              trend="up"
              icon={ShoppingCart}
              gradient="bg-gradient-to-br from-green-500 to-green-600"
            />
            
            <MetricCard
              title="Today's Expenses"
              value={formatIndianCurrency(dashboardData.todayExpenses)}
              change="Today"
              trend="up"
              icon={Calendar}
              gradient="bg-gradient-to-br from-orange-500 to-orange-600"
            />
            
            <MetricCard
              title="Total Inventory"
              value={formatIndianNumber(dashboardData.totalInventoryItems)}
              subtitle={`${formatIndianCurrency(dashboardData.totalInventoryValue)} value`}
              change="Items"
              trend="up"
              icon={Package}
              gradient="bg-gradient-to-br from-blue-500 to-blue-600"
            />
          </div>
        )}

        {/* Low Stock Alert */}
        {!loading && dashboardData.lowStockCount > 0 && (
          <Card className="shadow-lg border border-orange-200 bg-orange-50/50 dark:border-orange-800 dark:bg-orange-900/20">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <AlertTriangle className="w-5 h-5 text-orange-600 dark:text-orange-400 flex-shrink-0" />
                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold text-orange-800 dark:text-orange-200">Low Stock Alert</h3>
                  <p className="text-sm text-orange-700 dark:text-orange-300">
                    {dashboardData.lowStockCount} items need restocking (quantity &lt; 5)
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Split Layout - Top Products and Expenses */}
        {!loading && (
          <div className="grid gap-4 sm:gap-6 grid-cols-1 lg:grid-cols-2">
            {/* Profit Trends Chart (Past 7 Days) */}
            <Card className="shadow-lg hover:shadow-xl transition-all duration-300 border border-border/50 bg-card/80 backdrop-blur-sm">
              <CardHeader className="pb-3 p-4">
                <CardTitle className="flex items-center gap-2 text-lg font-semibold">
                  <div className="w-1 h-5 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full"></div>
                  Profit Trends (Past 7 Days)
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-0">
                {Object.keys(dashboardData.profitTrends).length > 0 ? (
                  <div className="h-80">
                    <ReactECharts
                      option={{
                        tooltip: {
                          trigger: 'axis',
                          axisPointer: {
                            type: 'cross'
                          },
                          formatter: function(params: any) {
                            const data = params[0];
                            
                            // Find the original date key by matching the formatted date
                            const sortedDates = Object.keys(dashboardData.profitTrends).sort();
                            const formattedDates = sortedDates.map(date => {
                              const d = new Date(date);
                              return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                            });
                            
                            const dateIndex = formattedDates.indexOf(data.name);
                            const originalDate = dateIndex >= 0 ? sortedDates[dateIndex] : null;
                            const trendData = originalDate ? dashboardData.profitTrends[originalDate] : null;
                            
                            if (!trendData) {
                              return `${data.name}<br/>No data available`;
                            }
                            
                            const profitColor = trendData.profit >= 0 ? '#10b981' : '#ef4444';
                            return `${data.name}<br/>Profit: <span style="color: ${profitColor}">₹${formatIndianNumber(trendData.profit || 0)}</span><br/>Revenue: ₹${formatIndianNumber(trendData.revenue || 0)}<br/>Expenses: ₹${formatIndianNumber(trendData.expenses || 0)}<br/>Transactions: ${trendData.transactions || 0}`;
                          }
                        },
                        grid: {
                          left: '3%',
                          right: '4%',
                          bottom: '3%',
                          top: '10%',
                          containLabel: true
                        },
                        xAxis: {
                          type: 'category',
                          data: Object.keys(dashboardData.profitTrends)
                            .sort()
                            .map(date => {
                              const d = new Date(date);
                              return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                            }),
                          axisLabel: {
                            fontSize: 12,
                            color: '#6b7280'
                          },
                          axisLine: {
                            lineStyle: {
                              color: '#e5e7eb'
                            }
                          }
                        },
                        yAxis: {
                          type: 'value',
                          axisLabel: {
                            formatter: '₹{value}',
                            fontSize: 12,
                            color: '#6b7280'
                          },
                          axisLine: {
                            lineStyle: {
                              color: '#e5e7eb'
                            }
                          },
                          splitLine: {
                            lineStyle: {
                              color: '#f3f4f6'
                            }
                          }
                        },
                        series: [{
                          name: 'Daily Profit',
                          type: 'line',
                          data: Object.keys(dashboardData.profitTrends)
                            .sort()
                            .map(date => dashboardData.profitTrends[date].profit),
                          smooth: true,
                          lineStyle: {
                            color: '#10b981',
                            width: 3
                          },
                          itemStyle: {
                            color: function(params: any) {
                              return params.value >= 0 ? '#10b981' : '#ef4444';
                            },
                            borderWidth: 2,
                            borderColor: '#ffffff'
                          },
                          areaStyle: {
                            color: {
                              type: 'linear',
                              x: 0,
                              y: 0,
                              x2: 0,
                              y2: 1,
                              colorStops: [{
                                offset: 0, color: 'rgba(16, 185, 129, 0.3)'
                              }, {
                                offset: 1, color: 'rgba(16, 185, 129, 0.05)'
                              }]
                            }
                          },
                          emphasis: {
                            itemStyle: {
                              color: function(params: any) {
                                return params.value >= 0 ? '#059669' : '#dc2626';
                              },
                              borderColor: '#ffffff',
                              borderWidth: 3
                            }
                          },
                          animationDelay: function (idx: number) {
                            return idx * 50;
                          }
                        }],
                        animationEasing: 'cubicOut',
                        animationDelayUpdate: function (idx: number) {
                          return idx * 5;
                        }
                      }}
                      style={{ height: '100%', width: '100%' }}
                      opts={{ renderer: 'svg' }}
                    />
                  </div>
                ) : (
                  <div className="text-center py-6 text-muted-foreground">
                    <TrendingUp className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">No profit data available for past 7 days</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Expense Categories Bar Chart */}
            <Card className="shadow-lg hover:shadow-xl transition-all duration-300 border border-border/50 bg-card/80 backdrop-blur-sm">
              <CardHeader className="pb-3 p-4">
                <CardTitle className="flex items-center gap-2 text-lg font-semibold">
                  <div className="w-1 h-5 bg-gradient-to-r from-red-500 to-orange-500 rounded-full"></div>
                  Expenses by Category
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-0">
                {Object.keys(dashboardData.expenseCategories).length > 0 ? (
                  <div className="h-80">
                    <ReactECharts
                      option={{
                        tooltip: {
                          trigger: 'axis',
                          axisPointer: {
                            type: 'shadow'
                          },
                          formatter: function(params: any) {
                            const data = params[0];
                            const percentage = dashboardData.totalExpenses > 0 ? 
                              ((data.value / dashboardData.totalExpenses) * 100).toFixed(1) : 0;
                            return `${data.name}<br/>Amount: ₹${data.value.toLocaleString()}<br/>Percentage: ${percentage}%`;
                          }
                        },
                        grid: {
                          left: '3%',
                          right: '4%',
                          bottom: '3%',
                          top: '10%',
                          containLabel: true
                        },
                        xAxis: {
                          type: 'category',
                          data: Object.entries(dashboardData.expenseCategories)
                            .sort(([,a], [,b]) => (b as number) - (a as number))
                            .map(([category]) => category),
                          axisLabel: {
                            rotate: 45,
                            fontSize: 12,
                            color: '#6b7280'
                          },
                          axisLine: {
                            lineStyle: {
                              color: '#e5e7eb'
                            }
                          }
                        },
                        yAxis: {
                          type: 'value',
                          axisLabel: {
                            formatter: '₹{value}',
                            fontSize: 12,
                            color: '#6b7280'
                          },
                          axisLine: {
                            lineStyle: {
                              color: '#e5e7eb'
                            }
                          },
                          splitLine: {
                            lineStyle: {
                              color: '#f3f4f6'
                            }
                          }
                        },
                        series: [{
                          name: 'Expense Amount',
                          type: 'bar',
                          data: Object.entries(dashboardData.expenseCategories)
                            .sort(([,a], [,b]) => (b as number) - (a as number))
                            .map(([, amount]) => amount as number),
                          itemStyle: {
                            color: {
                              type: 'linear',
                              x: 0,
                              y: 0,
                              x2: 0,
                              y2: 1,
                              colorStops: [{
                                offset: 0, color: '#ef4444'
                              }, {
                                offset: 1, color: '#f97316'
                              }]
                            },
                            borderRadius: [4, 4, 0, 0]
                          },
                          emphasis: {
                            itemStyle: {
                              color: {
                                type: 'linear',
                                x: 0,
                                y: 0,
                                x2: 0,
                                y2: 1,
                                colorStops: [{
                                  offset: 0, color: '#dc2626'
                                }, {
                                  offset: 1, color: '#ea580c'
                                }]
                              }
                            }
                          },
                          animationDelay: function (idx: number) {
                            return idx * 100;
                          }
                        }],
                        animationEasing: 'elasticOut',
                        animationDelayUpdate: function (idx: number) {
                          return idx * 5;
                        }
                      }}
                      style={{ height: '100%', width: '100%' }}
                      opts={{ renderer: 'svg' }}
                    />
                  </div>
                ) : (
                  <div className="text-center py-6 text-muted-foreground">
                    <AlertTriangle className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">No expense data available</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {/* Quick Actions */}
        {!loading && (
          <Card className="shadow-lg hover:shadow-xl transition-all duration-300 border border-border/50 bg-card/80 backdrop-blur-sm">
            <CardHeader className="pb-3 p-4">
              <CardTitle className="flex items-center gap-2 text-lg font-semibold">
                <div className="w-1 h-5 bg-gradient-primary rounded-full"></div>
                Quick Actions
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0">
              <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                <Button 
                  variant="outline" 
                  className="w-full justify-start h-auto py-3 hover:bg-primary/10 hover:border-primary group transition-all duration-200" 
                  onClick={() => window.location.href = '/guide'}
                >
                  <div className="flex items-center gap-3 w-full">
                    <div className="p-2 rounded-lg bg-gradient-primary group-hover:scale-105 transition-transform duration-200 flex-shrink-0">
                      <BookOpen className="w-4 h-4 text-white" />
                    </div>
                    <div className="text-left min-w-0 flex-1">
                      <p className="font-medium text-sm">Guide</p>
                      <p className="text-xs text-muted-foreground truncate">Complete guide to using SmartBiz ERP</p>
                    </div>
                  </div>
                </Button>
                
                <Button 
                  variant="outline" 
                  className="w-full justify-start h-auto py-3 hover:bg-emerald-500/10 hover:border-emerald-500 group transition-all duration-200" 
                  onClick={() => window.location.href = '/inventory'}
                >
                  <div className="flex items-center gap-3 w-full">
                    <div className="p-2 rounded-lg bg-gradient-to-br from-emerald-500 to-emerald-600 group-hover:scale-105 transition-transform duration-200 flex-shrink-0">
                      <Package className="w-4 h-4 text-white" />
                    </div>
                    <div className="text-left min-w-0 flex-1">
                      <p className="font-medium text-sm">Manage Inventory</p>
                      <p className="text-xs text-muted-foreground truncate">Add and track stock</p>
                    </div>
                  </div>
                </Button>
                
                <Button 
                  variant="outline" 
                  className="w-full justify-start h-auto py-3 hover:bg-blue-500/10 hover:border-blue-500 group transition-all duration-200" 
                  onClick={() => window.location.href = '/reports'}
                >
                  <div className="flex items-center gap-3 w-full">
                    <div className="p-2 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 group-hover:scale-105 transition-transform duration-200 flex-shrink-0">
                      <BarChart3 className="w-4 h-4 text-white" />
                    </div>
                    <div className="text-left min-w-0 flex-1">
                      <p className="font-medium text-sm">View Analytics</p>
                      <p className="text-xs text-muted-foreground truncate">Business insights and reports</p>
                    </div>
                  </div>
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

      </div>
    </DashboardLayout>
  );
};

export default Dashboard;
