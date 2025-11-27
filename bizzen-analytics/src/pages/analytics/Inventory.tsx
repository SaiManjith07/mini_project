import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "@/components/DashboardLayout";
import AnalyticsNav from "@/components/AnalyticsNav";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { auth, db } from "@/lib/firebase";
import { collection, getDocs, query } from "firebase/firestore";
import { onAuthStateChanged, User } from "firebase/auth";
import ReactECharts from "echarts-for-react";
import { Package, DollarSign, AlertTriangle, Truck, BarChart3, TrendingUp, Users, Layers } from "lucide-react";
import { CHART_COLORS, COLOR_PALETTES, getColorByIndex, formatIndianCurrency, formatIndianNumber } from "@/utils/chartColors";
import DateUtils from "@/utils/dateUtils";

export default function InventoryAnalytics() {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [inv, setInv] = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [showAllCategories, setShowAllCategories] = useState(false);
  const [selectedSupplier, setSelectedSupplier] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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
      
      try {
        setLoading(true);
        setError(null);
        
        console.log('Loading inventory data for user:', user.uid);
        const r = await getDocs(query(collection(db, `users/${user.uid}/inventory`)));
        const data = r.docs.map(d=>({id:d.id, ...d.data()}));
        console.log('Loaded inventory data:', data.length, 'items');
        setInv(data);
      } catch (err) {
        console.error('Error loading inventory:', err);
        setError('Failed to load inventory data');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user]);

  const inventoryValue = useMemo(() => {
    return inv.reduce((sum, item) => {
      const quantity = item.quantity || 0;
      const costPrice = item.costPrice || 0;
      return sum + (isNaN(quantity) || isNaN(costPrice) ? 0 : quantity * costPrice);
    }, 0);
  }, [inv]);

  const potentialRevenue = useMemo(() => {
    return inv.reduce((sum, item) => {
      const quantity = item.quantity || 0;
      const sellingPrice = item.sellingPrice || 0;
      return sum + (isNaN(quantity) || isNaN(sellingPrice) ? 0 : quantity * sellingPrice);
    }, 0);
  }, [inv]);
  
  // Low stock alerts for the table - Fixed calculation
  const restockAlerts = useMemo(() => {
    return inv.filter(item => {
      const quantity = item.quantity || item.currentQuantity || 0;
      const lowStockThreshold = 5; // Fixed threshold for low stock
      return !isNaN(quantity) && quantity < lowStockThreshold;
    });
  }, [inv]);
  
  // Numerical KPI metrics - Fixed calculations
  const totalItems = inv.length;
  const totalQuantity = useMemo(() => {
    return inv.reduce((sum, item) => {
      const quantity = item.quantity || 0;
      return sum + (isNaN(quantity) ? 0 : quantity);
    }, 0);
  }, [inv]);
  const averageProfitMargin = useMemo(() => {
    const totalProfit = inv.reduce((sum, item) => {
      const sellingPrice = item.sellingPrice || 0;
      const costPrice = item.costPrice || 0;
      const quantity = item.quantity || 0;
      
      if (!isNaN(sellingPrice) && !isNaN(costPrice) && !isNaN(quantity) && quantity > 0) {
        return sum + ((sellingPrice - costPrice) * quantity);
      }
      return sum;
    }, 0);
    
    const totalCost = inv.reduce((sum, item) => {
      const costPrice = item.costPrice || 0;
      const quantity = item.quantity || 0;
      
      if (!isNaN(costPrice) && !isNaN(quantity) && quantity > 0) {
        return sum + (costPrice * quantity);
      }
      return sum;
    }, 0);
    
    return totalCost > 0 ? (totalProfit / totalCost) * 100 : 0;
  }, [inv]);
  
  const totalSuppliers = useMemo(() => {
    const uniqueSuppliers = new Set(inv.map(item => item.supplier || 'Unknown'));
    return uniqueSuppliers.size;
  }, [inv]);

  // Product by Supplier Analysis - Fixed calculation
  const productBySupplier = useMemo(() => {
    const supplierMap: Record<string, { products: number, totalValue: number, categories: Set<string> }> = {};
    
    inv.forEach(item => {
      const supplier = item.supplier || 'Unknown';
      const quantity = item.quantity || 0;
      const costPrice = item.costPrice || 0;
      
      if (!supplierMap[supplier]) {
        supplierMap[supplier] = { products: 0, totalValue: 0, categories: new Set() };
      }
      
      supplierMap[supplier].products += 1;
      
      if (!isNaN(quantity) && !isNaN(costPrice)) {
        supplierMap[supplier].totalValue += quantity * costPrice;
      }
      
      if (item.category) {
        supplierMap[supplier].categories.add(item.category);
      }
    });
    
    return Object.entries(supplierMap)
      .sort((a, b) => b[1].products - a[1].products)
      .slice(0, 10); // Top 10 suppliers
  }, [inv]);

  const productBySupplierChart = {
    tooltip: {
      trigger: 'axis',
      formatter: function(params: any) {
        const data = params[0];
        const supplier = data.name;
        const supplierData = productBySupplier.find(s => s[0] === supplier);
        if (supplierData) {
          const [, data] = supplierData;
          return `${supplier}<br/>
                  Products: ${data.products}<br/>
                  Total Value: ₹${data.totalValue.toLocaleString()}<br/>
                  Categories: ${data.categories.size}<br/>
                  <span style="color: #666; font-size: 12px;">Click to see products</span>`;
        }
        return `${supplier}<br/>Products: ${data.value}<br/>
                <span style="color: #666; font-size: 12px;">Click to see products</span>`;
      }
    },
    legend: { data: ['Products Count'] },
    xAxis: {
      type: 'category',
      data: productBySupplier.map(s => s[0]),
      axisLabel: {
        rotate: 45,
        interval: 0,
        fontSize: 10
      }
    },
    yAxis: {
      type: 'value',
      name: 'Products',
      axisLabel: {
        formatter: '{value}'
      }
    },
    series: [{
      name: 'Products Count',
      type: 'bar',
      data: productBySupplier.map(s => s[1].products),
      itemStyle: {
        color: function(params: any) {
          const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#84cc16', '#f97316', '#ec4899', '#6366f1'];
          return colors[params.dataIndex % colors.length];
        }
      },
      label: {
        show: true,
        position: 'top',
        formatter: '{c}'
      }
    }],
    grid: {
      left: '3%',
      right: '4%',
      bottom: '20%',
      containLabel: true
    }
  };
  // Top Category Analysis with Drill-through
  const categoryAnalysis = useMemo(() => {
    const categoryMap: Record<string, { value: number, count: number, products: any[] }> = {};
    
    inv.forEach(item => {
      const category = item.category || 'Other';
      if (!categoryMap[category]) {
        categoryMap[category] = { value: 0, count: 0, products: [] };
      }
      categoryMap[category].value += (item.quantity || 0) * (item.costPrice || 0);
      categoryMap[category].count += 1;
      categoryMap[category].products.push(item);
    });
    
    const sortedCategories = Object.entries(categoryMap)
      .sort((a, b) => b[1].value - a[1].value);
    
    return {
      topCategory: sortedCategories[0] || ['No Data', { value: 0, count: 0, products: [] }],
      allCategories: sortedCategories,
      totalValue: sortedCategories.reduce((sum, [, data]) => sum + data.value, 0)
    };
  }, [inv]);

  const topCategoryChart = {
    tooltip: {
      trigger: 'item',
      formatter: function(params: any) {
        const data = params.data;
        const categoryData = categoryAnalysis.allCategories.find(c => c[0] === data.name);
        if (categoryData) {
          const [, info] = categoryData;
          return `${data.name}<br/>
                  Value: ₹${data.value.toLocaleString()}<br/>
                  Products: ${info.count}<br/>
                  Percentage: ${data.percentage}%<br/>
                  <span style="color: #666; font-size: 12px;">Click to drill down</span>`;
        }
        return `${data.name}: ₹${data.value.toLocaleString()} (${data.percentage}%)`;
      }
    },
    series: [{
      type: 'pie',
      radius: ['45%', '70%'],
      center: ['50%', '50%'],
      data: showAllCategories ? 
        categoryAnalysis.allCategories.slice(0, 10).map(([name, data], index) => ({
          name,
          value: data.value,
          itemStyle: { 
            color: ['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6', '#ef4444', '#8b5cf6', '#06b6d4', '#84cc16', '#f97316', '#ec4899'][index % 10] 
          }
        })) :
        [{
          name: categoryAnalysis.topCategory[0],
          value: categoryAnalysis.topCategory[1].value,
          itemStyle: { color: '#10b981' }
        }, {
          name: 'Other Categories',
          value: categoryAnalysis.totalValue - categoryAnalysis.topCategory[1].value,
          itemStyle: { color: '#e5e7eb' }
        }],
      label: {
        show: true,
        formatter: '{b}: {d}%'
      },
      labelLine: {
        show: true
      },
      emphasis: {
        itemStyle: {
          shadowBlur: 10,
          shadowOffsetX: 0,
          shadowColor: 'rgba(0, 0, 0, 0.5)'
        }
      }
    }]
  };
  const restockTimeline = { tooltip:{trigger:'axis'}, xAxis:{type:'category', data: (()=>{const m:Record<string,number>={}; inv.forEach(item=>{ if(item.lastRestocked){ const k=String(item.lastRestocked).slice(0,10); m[k]=(m[k]||0)+1; }}); return Object.keys(m).sort(); })() }, yAxis:{type:'value'}, series:[{ type:'line', smooth:true, data:(()=>{const m:Record<string,number>={}; inv.forEach(item=>{ if(item.lastRestocked){ const k=String(item.lastRestocked).slice(0,10); m[k]=(m[k]||0)+1; }}); return Object.entries(m).sort((a,b)=>a[0].localeCompare(b[0])).map(d=>d[1]); })(), itemStyle:{ color:'#f59e0b' }, areaStyle:{} }], grid:{left:'3%', right:'4%', bottom:'10%', containLabel:true} };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold">Analytics — Inventory</h1>
            <AnalyticsNav />
          </div>
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading inventory data...</p>
            </div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout>
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold">Analytics — Inventory</h1>
            <AnalyticsNav />
          </div>
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
              <p className="text-red-600 font-medium">{error}</p>
              <p className="text-muted-foreground mt-2">Please check your connection and try again.</p>
            </div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Analytics — Inventory</h1>
          <AnalyticsNav />
        </div>

        {/* KPI cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card className="shadow-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-muted-foreground">Inventory Value</div>
                  <div className="text-2xl font-bold">{formatIndianCurrency(inventoryValue)}</div>
                </div>
                <div className="p-3 rounded-xl bg-blue-100 dark:bg-blue-900/20">
                  <Package className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="shadow-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-muted-foreground">Potential Revenue</div>
                  <div className="text-2xl font-bold">{formatIndianCurrency(potentialRevenue)}</div>
                </div>
                <div className="p-3 rounded-xl bg-green-100 dark:bg-green-900/20">
                  <DollarSign className="w-6 h-6 text-green-600 dark:text-green-400" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="shadow-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-muted-foreground">Total Items</div>
                  <div className="text-2xl font-bold">{formatIndianNumber(totalItems)}</div>
                </div>
                <div className="p-3 rounded-xl bg-orange-100 dark:bg-orange-900/20">
                  <BarChart3 className="w-6 h-6 text-orange-600 dark:text-orange-400" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="shadow-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-muted-foreground">Total Quantity</div>
                  <div className="text-2xl font-bold">{formatIndianNumber(totalQuantity)}</div>
                </div>
                <div className="p-3 rounded-xl bg-purple-100 dark:bg-purple-900/20">
                  <Layers className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card className="shadow-card">
            <CardContent className="p-6">
              <div className="mb-4 font-semibold">Products by Supplier</div>
              <ReactECharts 
                option={productBySupplierChart} 
                style={{height:'360px'}}
                onEvents={{
                  click: (params: any) => {
                    setSelectedSupplier(params.name);
                  }
                }}
              />
              {selectedSupplier && (
                <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium text-gray-800">Products from "{selectedSupplier}"</h4>
                    <button
                      onClick={() => setSelectedSupplier(null)}
                      className="text-gray-500 hover:text-gray-700 text-sm"
                    >
                      ✕ Close
                    </button>
                  </div>
                  <div className="max-h-32 overflow-y-auto">
                    {inv
                      .filter(item => (item.supplier || 'Unknown') === selectedSupplier)
                      .slice(0, 8)
                      .map((product: any) => (
                        <div key={product.id} className="text-sm text-gray-600 py-1 flex justify-between">
                          <span>{product.productName}</span>
                          <span className="text-gray-500">
                            Qty: {product.quantity || 0} | ₹{(product.costPrice || 0).toFixed(0)}
                          </span>
                        </div>
                      ))}
                    {inv.filter(item => (item.supplier || 'Unknown') === selectedSupplier).length > 8 && (
                      <div className="text-xs text-gray-500 mt-1">
                        ... and {inv.filter(item => (item.supplier || 'Unknown') === selectedSupplier).length - 8} more products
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
                <div className="font-semibold">
                  {showAllCategories ? 'Top 10 Categories' : 'Top Category'}
                </div>
                <button
                  onClick={() => setShowAllCategories(!showAllCategories)}
                  className="px-3 py-1 text-xs bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-md transition-colors"
                >
                  {showAllCategories ? 'Show Top Only' : 'Show Top 10'}
                </button>
              </div>
              <ReactECharts 
                option={topCategoryChart} 
                style={{height:'360px'}}
                onEvents={{
                  click: (params: any) => {
                    if (params.data.name !== 'Other Categories') {
                      setSelectedCategory(params.data.name);
                    }
                  }
                }}
              />
              {selectedCategory && (
                <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium text-gray-800">Products in "{selectedCategory}"</h4>
                    <button
                      onClick={() => setSelectedCategory(null)}
                      className="text-gray-500 hover:text-gray-700 text-sm"
                    >
                      ✕ Close
                    </button>
                  </div>
                  <div className="max-h-32 overflow-y-auto">
                    {categoryAnalysis.allCategories
                      .find(c => c[0] === selectedCategory)?.[1]?.products
                      .slice(0, 5)
                      .map((product: any) => (
                        <div key={product.id} className="text-sm text-gray-600 py-1">
                          {product.productName} - Qty: {product.quantity || 0}
                        </div>
                      ))}
                    {categoryAnalysis.allCategories
                      .find(c => c[0] === selectedCategory)?.[1]?.products.length > 5 && (
                      <div className="text-xs text-gray-500 mt-1">
                        ... and {categoryAnalysis.allCategories.find(c => c[0] === selectedCategory)?.[1]?.products.length - 5} more
                      </div>
                    )}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          <Card className="shadow-card"><CardContent className="p-6"><div className="mb-4 font-semibold">Restock Timeline</div><ReactECharts option={restockTimeline} style={{height:'360px'}} /></CardContent></Card>
          <Card className="shadow-card"><CardContent className="p-6"><div className="mb-4 font-semibold">Low Stock</div>
            <Table>
              <TableHeader><TableRow><TableHead>Product</TableHead><TableHead>Qty</TableHead><TableHead>Min</TableHead><TableHead>Supplier</TableHead><TableHead>Upload Date</TableHead></TableRow></TableHeader>
              <TableBody>
                {restockAlerts.slice(0,10).map(item=> (
                  <TableRow key={item.id}>
                    <TableCell>{item.productName||'—'}</TableCell>
                    <TableCell>{item.quantity || item.currentQuantity || 0}</TableCell>
                    <TableCell>{item.minQuantity || item.minStockLevel || 10}</TableCell>
                    <TableCell>{item.supplier||'—'}</TableCell>
                    <TableCell>
                      {item.uploadedAt ? DateUtils.toLocaleDateString(item.uploadedAt.toDate?.() || item.uploadedAt) : '—'}
                    </TableCell>
                  </TableRow>
                ))}
                {restockAlerts.length===0 && (<TableRow><TableCell colSpan={5} className="text-muted-foreground">No low stock items</TableCell></TableRow>)}
              </TableBody>
            </Table>
          </CardContent></Card>
        </div>
      </div>
    </DashboardLayout>
  );
}


