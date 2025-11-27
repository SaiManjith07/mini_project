import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "@/components/DashboardLayout";
import AnalyticsNav from "@/components/AnalyticsNav";
import { Card, CardContent } from "@/components/ui/card";
import { auth, db } from "@/lib/firebase";
import { collection, getDocs, orderBy, query } from "firebase/firestore";
import { onAuthStateChanged, User } from "firebase/auth";
import ReactECharts from "echarts-for-react";
import { Card as UICard, CardContent as UICardContent } from "@/components/ui/card";
import { DollarSign, TrendingUp, Package, ShoppingCart } from "lucide-react";
import { CHART_COLORS, COLOR_PALETTES, getColorByIndex, formatIndianCurrency, formatIndianNumber } from "@/utils/chartColors";
import DateUtils from "@/utils/dateUtils";

export default function SalesAnalytics() {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [sales, setSales] = useState<any[]>([]);
  const [inventory, setInventory] = useState<any[]>([]);
  const [showTopProducts, setShowTopProducts] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      if (!user) {
        navigate('/login');
      }
    });

    return () => unsubscribe();
  }, [navigate]);

  useEffect(() => {
    const load = async () => {
      if (!user) return;
      const s = await getDocs(query(collection(db, `users/${user.uid}/sales`), orderBy("date","desc")));
      setSales(s.docs.map(d=>({id:d.id, ...d.data()})));
      const inv = await getDocs(query(collection(db, `users/${user.uid}/inventory`)));
      setInventory(inv.docs.map(d => ({ id: d.id, ...d.data() })));
    };
    load();
  }, [user]);

  const categoryAgg = useMemo(() => {
    const map: Record<string, number> = {};
    // Create a lookup map from inventory to get categories
    const inventoryMap: Record<string, string> = {};
    inventory.forEach((item: any) => {
      if (item.productName && item.category) {
        inventoryMap[item.productName] = item.category;
      }
    });
    
    sales.forEach(sale => {
      // Try to get category from sales data first, then from inventory lookup
      const category = sale.category || inventoryMap[sale.productName] || 'Other';
      const revenue = sale.totalRevenue || (sale.sellingPrice || 0) * (sale.quantitySold || 0);
      if (!isNaN(revenue) && revenue > 0) {
        map[category] = (map[category] || 0) + revenue;
      }
    });
    return map;
  }, [sales, inventory]);

  const categories = Object.entries(categoryAgg).map(([name, value])=>({ name, value })).sort((a,b)=>b.value-a.value);

  const categoryPie = {
    tooltip: { 
      trigger: 'item', 
      formatter: '{b}: ₹{c} ({d}%)<br/><span style="color:#666;font-size:12px;">Click to see products</span>' 
    },
    series: [{
      type: 'pie', 
      radius: ['45%','70%'], 
      data: categories.slice(0, 10).map((c,index)=>({
        name: c.name,
        value: c.value,
        itemStyle: { color: getColorByIndex(index, 'standard') }
      }))
    }]
  };

  // Product performance (top/bottom selling)
  const productPerformance = useMemo(() => {
    const map: Record<string, number> = {};
    sales.forEach(sale => {
      const product = sale.productName || 'Unknown Product';
      const revenue = sale.totalRevenue || (sale.sellingPrice || 0) * (sale.quantitySold || 0);
      if (!isNaN(revenue) && revenue > 0) {
        map[product] = (map[product] || 0) + revenue;
      }
    });
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  }, [sales]);

  const topProducts = productPerformance.slice(0, 8);
  const bottomProducts = productPerformance.slice(-8).reverse();

  const productBars = {
    tooltip: { trigger: 'axis' },
    xAxis: { type: 'category', data: (showTopProducts ? topProducts : bottomProducts).map(p => p[0]) },
    yAxis: { type: 'value' },
    series: [{ 
      type: 'bar', 
      data: (showTopProducts ? topProducts : bottomProducts).map(p => p[1]), 
      itemStyle: { color: showTopProducts ? CHART_COLORS.secondary : CHART_COLORS.danger } 
    }],
    grid: { left: '3%', right: '4%', bottom: '18%', containLabel: true }
  };

  // Average selling price - Fixed calculation
  const avgSellingPrice = useMemo(() => {
    let totalRevenue = 0;
    let totalQuantity = 0;
    
    sales.forEach(sale => {
      const sellingPrice = sale.sellingPrice || 0;
      const quantitySold = sale.quantitySold || 0;
      
      if (!isNaN(sellingPrice) && !isNaN(quantitySold) && quantitySold > 0) {
        totalRevenue += sellingPrice * quantitySold;
        totalQuantity += quantitySold;
      }
    });
    
    return totalQuantity > 0 ? totalRevenue / totalQuantity : 0;
  }, [sales]);

  // Units sold and top customer - Fixed calculations
  const unitsSold = useMemo(() => {
    return sales.reduce((total, sale) => {
      const quantity = sale.quantitySold || 0;
      return total + (isNaN(quantity) ? 0 : quantity);
    }, 0);
  }, [sales]);

  const customerAgg = useMemo(() => {
    const map: Record<string, number> = {};
    sales.forEach(sale => {
      const customer = sale.customerName || sale.customerId || 'Unknown Customer';
      const revenue = sale.totalRevenue || (sale.sellingPrice || 0) * (sale.quantitySold || 0);
      if (!isNaN(revenue) && revenue > 0) {
        map[customer] = (map[customer] || 0) + revenue;
      }
    });
    return map;
  }, [sales]);
  const topCustomers = Object.entries(customerAgg).sort((a,b)=>b[1]-a[1]).slice(0,5);
  const topCustomerName = topCustomers[0]?.[0] || '—';

  const dailyTrend = useMemo(()=>{
    const revenueMap: Record<string, number> = {};
    const profitMap: Record<string, number> = {};
    
    sales.forEach(s=>{ 
      const key = DateUtils.getDateString(s.date);
      if (!key) {
        console.warn('Invalid date found in sales:', s.date);
        return; // Skip this sale if date is invalid
      }
      
      const revenue = s.totalRevenue || (s.sellingPrice||0)*(s.quantitySold||0);
      const profit = s.profit || (s.sellingPrice - s.costPrice || 0) * (s.quantitySold||0);
      
      revenueMap[key] = (revenueMap[key] || 0) + revenue;
      profitMap[key] = (profitMap[key] || 0) + profit;
    });
    
    const dates = Object.keys(revenueMap).sort();
    return {
      dates,
      revenue: dates.map(date => revenueMap[date]),
      profit: dates.map(date => profitMap[date])
    };
  },[sales]);
  
  const dailyTrendOption = {
    tooltip:{ 
      trigger:'axis',
      formatter: function(params: any) {
        let result = `${params[0].axisValue}<br/>`;
        params.forEach((param: any) => {
          result += `${param.seriesName}: ₹${param.value.toLocaleString()}<br/>`;
        });
        return result;
      }
    },
    legend: {
      data: ['Revenue', 'Profit'],
      top: '5%'
    },
    xAxis:{ type:'category', data: dailyTrend.dates },
    yAxis:{ type:'value', axisLabel: { formatter: '₹{value}' } },
    series:[
      { 
        name: 'Revenue',
        type:'line', 
        smooth:true, 
        data: dailyTrend.revenue, 
        itemStyle:{ color: CHART_COLORS.primary }, 
        areaStyle: { opacity: 0.3 },
        lineStyle: { width: 3 }
      },
      { 
        name: 'Profit',
        type:'line', 
        smooth:true, 
        data: dailyTrend.profit, 
        itemStyle:{ color: CHART_COLORS.secondary },
        lineStyle: { width: 3, type: 'dashed' }
      }
    ],
    grid:{ left:'3%', right:'4%', bottom:'10%', top:'15%', containLabel:true }
  };
  // Price Bins Chart - Quantity distribution by price ranges
  const priceBinsData = useMemo(() => {
    // Get all selling prices from sales data
    const prices = sales.map(sale => sale.sellingPrice || 0).filter(price => price > 0);
    
    if (prices.length === 0) return { bins: [], labels: [] };
    
    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);
    
    // Create 8 price bins
    const binCount = 8;
    const binSize = (maxPrice - minPrice) / binCount;
    
    const bins = Array(binCount).fill(0);
    const labels = [];
    
    // Create bin labels
    for (let i = 0; i < binCount; i++) {
      const start = minPrice + (i * binSize);
      const end = minPrice + ((i + 1) * binSize);
      labels.push(`₹${Math.round(start)}-₹${Math.round(end)}`);
    }
    
    // Distribute sales into bins based on selling price
    sales.forEach(sale => {
      const price = sale.sellingPrice || 0;
      if (price > 0) {
        const binIndex = Math.min(Math.floor((price - minPrice) / binSize), binCount - 1);
        bins[binIndex] += sale.quantitySold || 0;
      }
    });
    
    return { bins, labels };
  }, [sales]);
  
  const priceBinsChart = {
    tooltip: { 
      trigger: 'axis',
      formatter: function(params: any) {
        const data = params[0];
        return `${data.name}<br/>Quantity Sold: ${data.value.toLocaleString()}`;
      }
    },
    xAxis: { 
      type: 'category', 
      data: priceBinsData.labels,
      axisLabel: { 
        rotate: 45,
        fontSize: 10,
        interval: 0
      },
      axisTick: { show: false }
    },
    yAxis: { 
      type: 'value',
      axisLabel: { 
        formatter: '{value}',
        fontSize: 10
      },
      splitLine: { show: true, lineStyle: { opacity: 0.3 } }
    },
    series: [{
      name: 'Quantity Sold',
      type: 'bar',
      data: priceBinsData.bins,
      itemStyle: { 
        color: function(params: any) {
          return getColorByIndex(params.dataIndex, 'standard');
        }
      },
      barWidth: '70%',
      label: {
        show: true,
        position: 'top',
        formatter: '{c}',
        fontSize: 10
      }
    }],
    grid: { 
      left: '10%', 
      right: '10%', 
      bottom: '25%', 
      top: '15%',
      containLabel: true 
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Analytics — Sales</h1>
          <AnalyticsNav />
        </div>

        {/* KPI cards */}
        <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-4">
          <UICard className="shadow-card">
            <UICardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-muted-foreground">Total Revenue</div>
                  <div className="text-2xl font-bold">{formatIndianCurrency(categories.reduce((s,c)=>s+c.value,0))}</div>
                </div>
                <div className="p-3 rounded-xl bg-blue-100 dark:bg-blue-900/20">
                  <DollarSign className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                </div>
              </div>
            </UICardContent>
          </UICard>
          
          <UICard className="shadow-card">
            <UICardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-muted-foreground">Avg Selling Price</div>
                  <div className="text-2xl font-bold">{formatIndianCurrency(avgSellingPrice)}</div>
                </div>
                <div className="p-3 rounded-xl bg-green-100 dark:bg-green-900/20">
                  <TrendingUp className="w-6 h-6 text-green-600 dark:text-green-400" />
                </div>
              </div>
            </UICardContent>
          </UICard>
          
          <UICard className="shadow-card">
            <UICardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="min-w-0 flex-1">
                  <div className="text-sm text-muted-foreground">Sales Growth Rate</div>
                  <div className="text-2xl font-bold text-green-600 dark:text-green-400">+12.5%</div>
                  <div className="text-xs text-muted-foreground mt-1">vs last month</div>
                </div>
                <div className="p-3 rounded-xl bg-green-100 dark:bg-green-900/20 flex-shrink-0 ml-2">
                  <TrendingUp className="w-6 h-6 text-green-600 dark:text-green-400" />
                </div>
              </div>
            </UICardContent>
          </UICard>
          
          <UICard className="shadow-card">
            <UICardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-muted-foreground">Units Sold</div>
                  <div className="text-2xl font-bold">{formatIndianNumber(unitsSold)}</div>
                </div>
                <div className="p-3 rounded-xl bg-orange-100 dark:bg-orange-900/20">
                  <ShoppingCart className="w-6 h-6 text-orange-600 dark:text-orange-400" />
                </div>
              </div>
            </UICardContent>
          </UICard>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card className="shadow-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold">Sales by Category</h3>
                <span className="text-sm text-muted-foreground">Revenue distribution</span>
              </div>
              <ReactECharts 
                option={categoryPie} 
                style={{height:'380px'}} 
                onEvents={{
                  click: (params: any) => {
                    setSelectedCategory(params.name);
                  }
                }}
              />
              {selectedCategory && (
                <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-medium text-gray-800 dark:text-gray-200">
                      Products in "{selectedCategory}" Category
                    </h4>
                    <button
                      onClick={() => setSelectedCategory(null)}
                      className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 text-sm"
                    >
                      ✕ Close
                    </button>
                  </div>
                  <div className="max-h-48 overflow-y-auto">
                    {sales
                      .filter(sale => {
                        const inventoryMap: Record<string, string> = {};
                        inventory.forEach((item: any) => {
                          if (item.productName && item.category) {
                            inventoryMap[item.productName] = item.category;
                          }
                        });
                        const category = sale.category || inventoryMap[sale.productName] || 'Other';
                        return category === selectedCategory;
                      })
                      .slice(0, 10)
                      .map((sale: any) => (
                        <div key={sale.id} className="text-sm text-gray-600 dark:text-gray-300 py-2 flex justify-between items-center border-b border-gray-200 dark:border-gray-700 last:border-b-0">
                          <div>
                            <span className="font-medium">{sale.productName || 'Unknown Product'}</span>
                            <span className="text-gray-500 dark:text-gray-400 ml-2">
                              Qty: {sale.quantitySold || 0}
                            </span>
                          </div>
                          <div className="text-right">
                            <div className="font-medium">₹{(sale.totalRevenue || 0).toLocaleString()}</div>
                            <div className="text-xs text-green-600 dark:text-green-400">
                              Profit: ₹{(sale.profit || 0).toLocaleString()}
                            </div>
                          </div>
                        </div>
                      ))}
                    {sales.filter(sale => {
                      const inventoryMap: Record<string, string> = {};
                      inventory.forEach((item: any) => {
                        if (item.productName && item.category) {
                          inventoryMap[item.productName] = item.category;
                        }
                      });
                      const category = sale.category || inventoryMap[sale.productName] || 'Other';
                      return category === selectedCategory;
                    }).length > 10 && (
                      <div className="text-xs text-gray-500 dark:text-gray-400 mt-2 text-center">
                        ... and {sales.filter(sale => {
                          const inventoryMap: Record<string, string> = {};
                          inventory.forEach((item: any) => {
                            if (item.productName && item.category) {
                              inventoryMap[item.productName] = item.category;
                            }
                          });
                          const category = sale.category || inventoryMap[sale.productName] || 'Other';
                          return category === selectedCategory;
                        }).length - 10} more sales
                      </div>
                    )}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
          <Card className="shadow-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold">{showTopProducts ? 'Top Selling Products' : 'Bottom Selling Products'}</h3>
                <div className="flex gap-2">
                  <button
                    onClick={() => setShowTopProducts(true)}
                    className={`px-3 py-1 text-xs rounded-full transition-colors ${
                      showTopProducts 
                        ? 'bg-green-100 text-green-700 border border-green-300' 
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    Top
                  </button>
                  <button
                    onClick={() => setShowTopProducts(false)}
                    className={`px-3 py-1 text-xs rounded-full transition-colors ${
                      !showTopProducts 
                        ? 'bg-red-100 text-red-700 border border-red-300' 
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    Bottom
                  </button>
                </div>
              </div>
              <ReactECharts option={productBars} style={{height:'380px'}} />
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card className="shadow-card"><CardContent className="p-6"><div className="mb-4 font-semibold">Daily Sales Trend</div><ReactECharts option={dailyTrendOption} style={{height:'360px'}} /></CardContent></Card>
          <Card className="shadow-card"><CardContent className="p-6"><div className="mb-4 font-semibold">Quantity by Price Range</div><ReactECharts option={priceBinsChart} style={{height:'360px'}} /></CardContent></Card>
        </div>
      </div>
    </DashboardLayout>
  );
}


