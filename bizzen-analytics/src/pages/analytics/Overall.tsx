import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "@/components/DashboardLayout";
import AnalyticsNav from "@/components/AnalyticsNav";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { collection, getDocs, orderBy, query } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { onAuthStateChanged, User } from "firebase/auth";
import ReactECharts from "echarts-for-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DollarSign, Wallet, TrendingUp, Package, AlertTriangle, Receipt } from "lucide-react";
import { CHART_COLORS, COLOR_PALETTES, getColorByIndex, getColorByValue, formatIndianCurrency, formatIndianNumber } from "@/utils/chartColors";
import DateUtils from "@/utils/dateUtils";

export default function OverallAnalytics() {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [sales, setSales] = useState<any[]>([]);
  const [expenses, setExpenses] = useState<any[]>([]);
  const [inventory, setInventory] = useState<any[]>([]);
  const [period, setPeriod] = useState<"month" | "week" | "day">("month");
  const [selectedModule, setSelectedModule] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      if (!user) {
        setError("User not authenticated");
        setLoading(false);
        navigate('/login');
      }
    });

    return () => unsubscribe();
  }, [navigate]);

  useEffect(() => {
    const load = async () => {
      if (!user) return;
      
      try {
        setLoading(true);
        setError(null);
        
        const s = await getDocs(query(collection(db, `users/${user.uid}/sales`), orderBy("date", "desc")));
        const e = await getDocs(query(collection(db, `users/${user.uid}/expenses`), orderBy("date", "desc")));
        setSales(s.docs.map(d => ({ id: d.id, ...d.data() })));
        setExpenses(e.docs.map(d => ({ id: d.id, ...d.data() })));
        
        const inv = await getDocs(query(collection(db, `users/${user.uid}/inventory`)));
        setInventory(inv.docs.map(d => ({ id: d.id, ...d.data() })));
        
        setLoading(false);
      } catch (err) {
        console.error("Error loading data:", err);
        setError("Failed to load data");
        setLoading(false);
      }
    };
    load();
  }, [user]);

  const seriesBy = (p: "month" | "week" | "day") => {
    const bucket = (date: Date) => {
      if (p === "day") return date.toISOString().slice(0,10);
      if (p === "week") {
        const d = new Date(date); d.setDate(d.getDate() - d.getDay());
        return d.toISOString().slice(0,10);
      }
      return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}`;
    };
    const map: Record<string,{sales:number;expenses:number}> = {};
    
    // Consistent revenue calculation
    sales.forEach(s => {
      const date = DateUtils.createSafeDate(s.date);
      if (!date) {
        console.warn('Invalid date found in sales:', s.date);
        return; // Skip this sale if date is invalid
      }
      const k = bucket(date); 
      map[k] ??= {sales:0,expenses:0}; 
      const revenue = s.totalRevenue || (s.sellingPrice || 0) * (s.quantitySold || 0);
      map[k].sales += revenue;
    });
    
    expenses.forEach(x => {
      const date = DateUtils.createSafeDate(x.date);
      if (!date) {
        console.warn('Invalid date found in expenses:', x.date);
        return; // Skip this expense if date is invalid
      }
      const k = bucket(date); 
      map[k] ??= {sales:0,expenses:0}; 
      map[k].expenses += (x.amount || 0);
    });
    
    return Object.entries(map)
      .sort((a,b) => a[0].localeCompare(b[0]))
      .map(([k,v]) => ({
        k, 
        ...v, 
        profit: Math.max(0, v.sales - v.expenses) // Ensure profit is never negative in display
      }));
  };

  const data = seriesBy(period);

  const salesVsExpensesWithProfit = {
    tooltip: { trigger: 'axis' },
    legend: { data: ['Sales','Expenses','Profit'] },
    xAxis: { type: 'category', data: data.map(d=>d.k) },
    yAxis: { type: 'value' },
    series: [
      { name: 'Sales', type: 'bar', data: data.map(d=>d.sales), itemStyle:{ color: CHART_COLORS.primary } },
      { name: 'Expenses', type: 'bar', data: data.map(d=>d.expenses), itemStyle:{ color: CHART_COLORS.danger } },
      { name: 'Profit', type: 'line', smooth:true, data: data.map(d=>d.profit), itemStyle:{ color: CHART_COLORS.secondary } },
    ],
    grid: { left: '3%', right: '4%', bottom: '12%', containLabel: true }
  };

  // KPIs - Robust calculations with error handling
  const totalSales = useMemo(() => {
    return sales.reduce((sum, sale) => {
      const revenue = sale.totalRevenue || (sale.sellingPrice || 0) * (sale.quantitySold || 0);
      return sum + (isNaN(revenue) ? 0 : revenue);
    }, 0);
  }, [sales]);

  const totalExpenses = useMemo(() => {
    return expenses.reduce((sum, expense) => {
      const amount = expense.amount || 0;
      return sum + (isNaN(amount) ? 0 : amount);
    }, 0);
  }, [expenses]);

  const netProfit = useMemo(() => {
    return totalSales - totalExpenses;
  }, [totalSales, totalExpenses]);

  const topProduct = useMemo(() => {
    const productMap: Record<string, number> = {};
    sales.forEach(sale => {
      const productName = sale.productName || "Unknown Product";
      const revenue = sale.totalRevenue || (sale.sellingPrice || 0) * (sale.quantitySold || 0);
      if (!isNaN(revenue)) {
        productMap[productName] = (productMap[productName] || 0) + revenue;
      }
    });
    const sortedProducts = Object.entries(productMap).sort((a, b) => b[1] - a[1]);
    return sortedProducts[0]?.[0] || "No Sales Data";
  }, [sales]);

  const lowStock = useMemo(() => {
    return inventory.filter((item: any) => {
      const quantity = item.quantity || item.currentQuantity || 0;
      return quantity < 5 && !isNaN(quantity);
    }).slice(0, 5);
  }, [inventory]);

  // Total transactions calculation
  const totalTransactions = useMemo(() => {
    return sales.length + expenses.length;
  }, [sales, expenses]);

  // Sales, Revenue & Profit Trend Chart
  const salesRevenueProfitTrend = useMemo(() => {
    const trendMap: Record<string, { sales: number, revenue: number, profit: number }> = {};
    
    // Process sales data
    sales.forEach(sale => {
      const date = DateUtils.getDateString(sale.date);
      if (!date) {
        console.warn('Invalid date found in sales:', sale.date);
        return; // Skip this sale if date is invalid
      }
      
      const revenue = sale.totalRevenue || (sale.sellingPrice || 0) * (sale.quantitySold || 0);
      
      if (!trendMap[date]) {
        trendMap[date] = { sales: 0, revenue: 0, profit: 0 };
      }
      
      trendMap[date].sales += sale.quantitySold || 0;
      trendMap[date].revenue += revenue;
    });
    
    // Process expenses data
    expenses.forEach(expense => {
      const date = DateUtils.getDateString(expense.date);
      if (!date) {
        console.warn('Invalid date found in expenses:', expense.date);
        return; // Skip this expense if date is invalid
      }
      
      const amount = expense.amount || 0;
      
      if (!trendMap[date]) {
        trendMap[date] = { sales: 0, revenue: 0, profit: 0 };
      }
      
      trendMap[date].profit -= amount; // Subtract expenses from profit
    });
    
    // Calculate profit for each date
    Object.keys(trendMap).forEach(date => {
      trendMap[date].profit = trendMap[date].revenue + trendMap[date].profit; // revenue - expenses
    });
    
    return Object.entries(trendMap)
      .sort((a, b) => a[0].localeCompare(b[0]))
      .slice(-30); // Last 30 days
  }, [sales, expenses]);

  const salesRevenueProfitChart = {
    tooltip: { 
      trigger: 'axis',
      formatter: function(params: any) {
        let result = `${params[0].axisValue}<br/>`;
        params.forEach((param: any) => {
          const value = param.value;
          const unit = param.seriesName === 'Sales (Units)' ? ' units' : ' ₹';
          result += `${param.marker}${param.seriesName}: ${value.toLocaleString()}${unit}<br/>`;
        });
        return result;
      }
    },
    legend: { 
      data: ['Sales (Units)', 'Revenue', 'Profit'],
      top: 10
    },
    xAxis: { 
      type: 'category', 
      data: salesRevenueProfitTrend.map(([date]) => date),
      axisLabel: { 
        rotate: 45,
        interval: 0,
        fontSize: 10
      }
    },
    yAxis: [
      {
        type: 'value',
        name: 'Units Sold',
        position: 'left',
        axisLabel: {
          formatter: function(value: number) {
            return value >= 1000 ? `${(value/1000).toFixed(1)}K` : value.toString();
          }
        }
      },
      {
        type: 'value',
        name: 'Amount (₹)',
        position: 'right',
        axisLabel: {
          formatter: function(value: number) {
            return value >= 1000000 ? `${(value/1000000).toFixed(1)}M` : 
                   value >= 100000 ? `${(value/100000).toFixed(1)}L` :
                   value >= 1000 ? `${(value/1000).toFixed(1)}K` : value.toString();
          }
        }
      }
    ],
    series: [
      { 
        name: 'Sales (Units)', 
        type: 'bar', 
        data: salesRevenueProfitTrend.map(([, data]) => data.sales),
        itemStyle: { color: CHART_COLORS.primary },
        yAxisIndex: 0
      },
      { 
        name: 'Revenue', 
        type: 'line', 
        data: salesRevenueProfitTrend.map(([, data]) => data.revenue),
        itemStyle: { color: CHART_COLORS.secondary },
        smooth: true,
        yAxisIndex: 1
      },
      { 
        name: 'Profit', 
        type: 'line', 
        data: salesRevenueProfitTrend.map(([, data]) => data.profit),
        itemStyle: { color: CHART_COLORS.accent },
        smooth: true,
        yAxisIndex: 1
      }
    ],
    grid: { left: '3%', right: '4%', bottom: '15%', top: '15%', containLabel: true }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Analytics — Overall</h1>
          <AnalyticsNav />
        </div>

        {loading && (
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading analytics data...</p>
            </div>
          </div>
        )}

        {error && (
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
              <p className="text-red-600 font-medium">{error}</p>
              <p className="text-muted-foreground mt-2">Please check your connection and try again.</p>
            </div>
          </div>
        )}

        {!loading && !error && (
          <>
            {/* KPI cards */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="shadow-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-muted-foreground">Total Sales Revenue</div>
                <div className="text-2xl font-bold">{formatIndianCurrency(totalSales)}</div>
              </div>
              <div className="p-3 rounded-xl bg-blue-100 dark:bg-blue-900/20">
                <DollarSign className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="shadow-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-muted-foreground">Total Expenses</div>
                <div className="text-2xl font-bold">{formatIndianCurrency(totalExpenses)}</div>
              </div>
              <div className="p-3 rounded-xl bg-red-100 dark:bg-red-900/20">
                <Wallet className="w-6 h-6 text-red-600 dark:text-red-400" />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="shadow-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-muted-foreground">Net Profit</div>
                <div className={`text-2xl font-bold ${netProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>{formatIndianCurrency(netProfit)}</div>
              </div>
              <div className={`p-3 rounded-xl ${netProfit >= 0 ? 'bg-green-100 dark:bg-green-900/20' : 'bg-red-100 dark:bg-red-900/20'}`}>
                <TrendingUp className={`w-6 h-6 ${netProfit >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`} />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="shadow-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-muted-foreground">Total Transactions</div>
                <div className="text-2xl font-bold">{formatIndianNumber(totalTransactions)}</div>
                <div className="text-xs text-muted-foreground mt-1">
                  {formatIndianNumber(sales.length)} sales + {formatIndianNumber(expenses.length)} expenses
                </div>
              </div>
              <div className="p-3 rounded-xl bg-purple-100 dark:bg-purple-900/20">
                <Receipt className="w-6 h-6 text-purple-600 dark:text-purple-400" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue={period} onValueChange={(v)=>setPeriod(v as any)} className="space-y-4">
        <TabsList>
          <TabsTrigger value="month">Monthly</TabsTrigger>
          <TabsTrigger value="week">Weekly</TabsTrigger>
          <TabsTrigger value="day">Daily</TabsTrigger>
        </TabsList>
        <TabsContent value={period}>
          <Card className="shadow-card">
            <CardContent className="p-6">
              <ReactECharts option={salesVsExpensesWithProfit} style={{height:'420px'}} />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="shadow-card">
          <CardContent className="p-6">
            <div className="mb-3 font-semibold">Sales, Revenue & Profit Trend</div>
            <ReactECharts 
              option={salesRevenueProfitChart} 
              style={{height:'360px'}} 
            />
          </CardContent>
        </Card>
        <Card className="shadow-card"><CardContent className="p-6">
          <div className="mb-3 font-semibold">Low Stock Alerts</div>
          <Table>
            <TableHeader><TableRow><TableHead>Product</TableHead><TableHead>Current Stock</TableHead><TableHead>Category</TableHead></TableRow></TableHeader>
            <TableBody>
              {lowStock.map((item:any)=>(
                <TableRow key={item.id}>
                  <TableCell>{item.productName || '—'}</TableCell>
                  <TableCell className="text-red-600 font-semibold">{item.quantity || item.currentQuantity || 0}</TableCell>
                  <TableCell>{item.category || '—'}</TableCell>
                </TableRow>
              ))}
              {lowStock.length===0 && (<TableRow><TableCell colSpan={3} className="text-muted-foreground">No low stock items (all products have 5+ units)</TableCell></TableRow>)}
            </TableBody>
          </Table>
        </CardContent></Card>
      </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}


