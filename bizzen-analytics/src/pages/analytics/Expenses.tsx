import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "@/components/DashboardLayout";
import AnalyticsNav from "@/components/AnalyticsNav";
import { Card, CardContent } from "@/components/ui/card";
import { auth, db } from "@/lib/firebase";
import { collection, getDocs, orderBy, query } from "firebase/firestore";
import { onAuthStateChanged, User } from "firebase/auth";
import ReactECharts from "echarts-for-react";
import { Wallet, Package, Calendar, CreditCard, Receipt, TrendingUp, BarChart3, Users } from "lucide-react";
import { CHART_COLORS, COLOR_PALETTES, getColorByIndex, formatIndianCurrency, formatIndianNumber } from "@/utils/chartColors";
import DateUtils from "@/utils/dateUtils";

export default function ExpensesAnalytics() {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [expenses, setExpenses] = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<string | null>(null);
  const [selectedCompany, setSelectedCompany] = useState<string | null>(null);
  const [selectedInventoryCategory, setSelectedInventoryCategory] = useState<string | null>(null);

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
      const e = await getDocs(query(collection(db, `users/${user.uid}/expenses`), orderBy('date','desc')));
      setExpenses(e.docs.map(d=>({id:d.id, ...d.data()})));
    };
    load();
  }, [user]);

  const totalExpenses = useMemo(() => {
    return expenses.reduce((sum, expense) => {
      const amount = expense.amount || 0;
      return sum + (isNaN(amount) ? 0 : amount);
    }, 0);
  }, [expenses]);
  
  // Additional numerical metrics - Fixed calculations
  const totalTransactions = expenses.length;
  const avgTransactionAmount = useMemo(() => {
    return totalTransactions > 0 ? totalExpenses / totalTransactions : 0;
  }, [totalExpenses, totalTransactions]);
  const totalCategories = useMemo(() => {
    const uniqueCategories = new Set(expenses.map(expense => expense.category || 'Other'));
    return uniqueCategories.size;
  }, [expenses]);
  const totalCompanies = useMemo(() => {
    const uniqueCompanies = new Set(expenses.map(expense => expense.vendor || expense.payee || 'Unknown'));
    return uniqueCompanies.size;
  }, [expenses]);

  const inventoryExpenses = useMemo(() => {
    const inventoryExpenses = expenses.filter(expense => 
      expense.type === 'inventory_upload' || 
      expense.category?.includes('Inventory Purchase') ||
      expense.category?.includes('Inventory -')
    );
    return inventoryExpenses.reduce((sum, expense) => sum + (expense.amount || 0), 0);
  }, [expenses]);

  const inventoryByCategory = useMemo(() => {
    const map: Record<string, number> = {};
    
    expenses.forEach(expense => {
      if (expense.type === 'inventory_category' && expense.category?.includes('Inventory -')) {
        const category = expense.category.replace('Inventory - ', '');
        const amount = expense.amount || 0;
        if (!isNaN(amount) && amount > 0) {
          map[category] = (map[category] || 0) + amount;
        }
      }
    });
    
    return Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, 8);
  }, [expenses]);
  
  // Additional numerical metrics - Fixed calculations
  const maxExpenseAmount = useMemo(() => {
    if (expenses.length === 0) return 0;
    const amounts = expenses.map(expense => expense.amount || 0).filter(amount => !isNaN(amount));
    return amounts.length > 0 ? Math.max(...amounts) : 0;
  }, [expenses]);

  const minExpenseAmount = useMemo(() => {
    if (expenses.length === 0) return 0;
    const amounts = expenses.map(expense => expense.amount || 0).filter(amount => !isNaN(amount));
    return amounts.length > 0 ? Math.min(...amounts) : 0;
  }, [expenses]);
  
  const byCategory = useMemo(() => {
    const map: Record<string, number> = {};
    expenses.forEach(expense => {
      const category = expense.category || 'Other';
      const amount = expense.amount || 0;
      if (!isNaN(amount) && amount > 0) {
        map[category] = (map[category] || 0) + amount;
      }
    });
    return map;
  }, [expenses]);
  const topCategory = Object.entries(byCategory).sort((a,b)=>b[1]-a[1])[0]?.[0] || '—';
  const byDate = useMemo(() => {
    const map: Record<string, number> = {};
    expenses.forEach(expense => {
      const date = DateUtils.getDateString(expense.date);
      if (!date) {
        console.warn('Invalid date found in expenses:', expense.date);
        return; // Skip this expense if date is invalid
      }
      const amount = expense.amount || 0;
      if (!isNaN(amount) && amount > 0) {
        map[date] = (map[date] || 0) + amount;
      }
    });
    return Object.entries(map).sort((a, b) => a[0].localeCompare(b[0]));
  }, [expenses]);
  const days = new Set(byDate.map(d => d[0])).size || 1;
  const avgDaily = useMemo(() => {
    return days > 0 ? totalExpenses / days : 0;
  }, [totalExpenses, days]);
  const byMethod = useMemo(() => {
    const map: Record<string, number> = {};
    expenses.forEach(expense => {
      const method = expense.paymentMethod || 'Unknown';
      const amount = expense.amount || 0;
      if (!isNaN(amount) && amount > 0) {
        map[method] = (map[method] || 0) + amount;
      }
    });
    return map;
  }, [expenses]);

  const topMethod = Object.entries(byMethod).sort((a, b) => b[1] - a[1])[0]?.[0] || '—';

  const byCompany = useMemo(() => {
    const map: Record<string, number> = {};
    expenses.forEach(expense => {
      const company = expense.vendor || expense.payee || 'Unknown';
      const amount = expense.amount || 0;
      if (!isNaN(amount) && amount > 0) {
        map[company] = (map[company] || 0) + amount;
      }
    });
    return Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, 8);
  }, [expenses]);

  const trendOption = { tooltip:{trigger:'axis'}, xAxis:{type:'category', data:byDate.map(d=>d[0])}, yAxis:{type:'value'}, series:[{type:'line', smooth:true, data:byDate.map(d=>d[1]), itemStyle:{color: CHART_COLORS.danger}, areaStyle:{}}], grid:{left:'3%', right:'4%', bottom:'10%', containLabel:true} };
  const categoryPie = { 
    tooltip:{
      trigger:'item', 
      formatter:'{b}: ${c} ({d}%)<br/><span style="color:#666;font-size:12px;">Click to see expenses</span>'
    }, 
    series:[{ 
      type:'pie', 
      radius:['45%','70%'], 
      data:(() => {
        const sortedCategories = Object.entries(byCategory).sort((a, b) => b[1] - a[1]);
        const top10 = sortedCategories.slice(0, 10);
        const remaining = sortedCategories.slice(10);
        
        let chartData = top10.map(([name, value], index) => ({
          name,
          value,
          itemStyle: { color: getColorByIndex(index, 'standard') }
        }));
        
        // Add "Others" category if there are remaining categories
        if (remaining.length > 0) {
          const othersTotal = remaining.reduce((sum, [, value]) => sum + value, 0);
          chartData.push({
            name: `Others (${remaining.length} categories)`,
            value: othersTotal,
            itemStyle: { color: getColorByIndex(10, 'standard') }
          });
        }
        
        return chartData;
      })()
    }] 
  };
  const methodBar = { 
    tooltip:{
      trigger:'axis',
      formatter: function(params: any) {
        const data = params[0];
        return `${data.name}<br/>Amount: ₹${data.value.toLocaleString()}<br/><span style="color:#666;font-size:12px;">Click to see expenses</span>`;
      }
    }, 
    xAxis:{type:'category', data:Object.keys(byMethod)}, 
    yAxis:{type:'value'}, 
    series:[{type:'bar', data:Object.values(byMethod), itemStyle:{ color: CHART_COLORS.indigo }}], 
    grid:{left:'3%', right:'4%', bottom:'10%', containLabel:true} 
  };
  const companyBar = { 
    tooltip:{
      trigger:'axis',
      formatter: function(params: any) {
        const data = params[0];
        return `${data.name}<br/>Amount: ₹${data.value.toLocaleString()}<br/><span style="color:#666;font-size:12px;">Click to see expenses</span>`;
      }
    }, 
    xAxis:{type:'category', data:byCompany.map(c=>c[0])}, 
    yAxis:{type:'value'}, 
    series:[{type:'bar', data:byCompany.map(c=>c[1]), itemStyle:{ color: CHART_COLORS.accent }}], 
    grid:{left:'6%', right:'6%', bottom:'10%', containLabel:true} 
  };

  const inventoryCategoryBar = { 
    tooltip:{
      trigger:'axis',
      formatter: function(params: any) {
        const data = params[0];
        return `${data.name}<br/>Amount: ₹${data.value.toLocaleString()}<br/><span style="color:#666;font-size:12px;">Click to see inventory expenses</span>`;
      }
    }, 
    xAxis:{type:'category', data:inventoryByCategory.length > 0 ? inventoryByCategory.map(c=>c[0]) : ['No Data']}, 
    yAxis:{type:'value'}, 
    series:[{type:'bar', data:inventoryByCategory.length > 0 ? inventoryByCategory.map(c=>c[1]) : [0], itemStyle:{ color: CHART_COLORS.accent }}], 
    grid:{left:'6%', right:'6%', bottom:'10%', containLabel:true},
    title: {
      text: inventoryByCategory.length === 0 ? 'No Inventory Expenses Yet' : '',
      left: 'center',
      top: 'middle',
      textStyle: {
        color: '#999',
        fontSize: 14
      }
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Analytics — Expenses</h1>
          <AnalyticsNav />
        </div>

        {/* KPI cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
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
                  <div className="text-sm text-muted-foreground">Total Transactions</div>
                  <div className="text-2xl font-bold">{formatIndianNumber(totalTransactions)}</div>
                </div>
                <div className="p-3 rounded-xl bg-orange-100 dark:bg-orange-900/20">
                  <Receipt className="w-6 h-6 text-orange-600 dark:text-orange-400" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="shadow-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-muted-foreground">Avg Transaction</div>
                  <div className="text-2xl font-bold">{formatIndianCurrency(avgTransactionAmount)}</div>
                </div>
                <div className="p-3 rounded-xl bg-blue-100 dark:bg-blue-900/20">
                  <BarChart3 className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="shadow-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-muted-foreground">Inventory Expenses</div>
                  <div className="text-2xl font-bold">{formatIndianCurrency(inventoryExpenses)}</div>
                </div>
                <div className="p-3 rounded-xl bg-purple-100 dark:bg-purple-900/20">
                  <Package className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card className="shadow-card"><CardContent className="p-6"><div className="mb-4 font-semibold">Expense Trend</div><ReactECharts option={trendOption} style={{height:'360px'}} /></CardContent></Card>
          <Card className="shadow-card">
            <CardContent className="p-6">
              <div className="mb-4 font-semibold">Expense by Category</div>
              <ReactECharts 
                option={categoryPie} 
                style={{height:'360px'}} 
                onEvents={{
                  click: (params: any) => {
                    // Handle "Others" category specially
                    if (params.name.startsWith('Others (')) {
                      // For "Others" category, we'll show a special message
                      setSelectedCategory('OTHERS_CATEGORY');
                    } else {
                      setSelectedCategory(params.name);
                    }
                  }
                }}
              />
              {selectedCategory && (
                <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-medium text-gray-800 dark:text-gray-200">
                      {selectedCategory === 'OTHERS_CATEGORY' 
                        ? 'Other Categories (Not in Top 10)' 
                        : `Expenses in "${selectedCategory}" Category`}
                    </h4>
                    <button
                      onClick={() => setSelectedCategory(null)}
                      className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 text-sm"
                    >
                      ✕ Close
                    </button>
                  </div>
                  <div className="max-h-48 overflow-y-auto">
                    {(() => {
                      if (selectedCategory === 'OTHERS_CATEGORY') {
                        // Show expenses from categories not in top 10
                        const sortedCategories = Object.entries(byCategory).sort((a, b) => b[1] - a[1]);
                        const top10Categories = sortedCategories.slice(0, 10).map(([name]) => name);
                        const otherExpenses = expenses.filter(expense => {
                          const category = expense.category || 'Other';
                          return !top10Categories.includes(category);
                        });
                        return otherExpenses.slice(0, 10);
                      } else {
                        return expenses.filter(expense => (expense.category || 'Other') === selectedCategory).slice(0, 10);
                      }
                    })()
                      .map((expense: any) => (
                        <div key={expense.id} className="text-sm text-gray-600 dark:text-gray-300 py-2 flex justify-between items-center border-b border-gray-200 dark:border-gray-700 last:border-b-0">
                          <div>
                            <span className="font-medium">{expense.description || expense.vendor || expense.payee || 'Unknown Expense'}</span>
                            <span className="text-gray-500 dark:text-gray-400 ml-2">
                              {expense.paymentMethod || 'Unknown Method'}
                            </span>
                          </div>
                          <div className="text-right">
                            <div className="font-medium">₹{(expense.amount || 0).toLocaleString()}</div>
                            <div className="text-xs text-gray-500 dark:text-gray-400">
                              {DateUtils.toLocaleDateString(expense.date)}
                            </div>
                          </div>
                        </div>
                      ))}
                    {(() => {
                      if (selectedCategory === 'OTHERS_CATEGORY') {
                        const sortedCategories = Object.entries(byCategory).sort((a, b) => b[1] - a[1]);
                        const top10Categories = sortedCategories.slice(0, 10).map(([name]) => name);
                        const otherExpenses = expenses.filter(expense => {
                          const category = expense.category || 'Other';
                          return !top10Categories.includes(category);
                        });
                        return otherExpenses.length > 10 && (
                          <div className="text-xs text-gray-500 dark:text-gray-400 mt-2 text-center">
                            ... and {otherExpenses.length - 10} more expenses
                          </div>
                        );
                      } else {
                        const categoryExpenses = expenses.filter(expense => (expense.category || 'Other') === selectedCategory);
                        return categoryExpenses.length > 10 && (
                          <div className="text-xs text-gray-500 dark:text-gray-400 mt-2 text-center">
                            ... and {categoryExpenses.length - 10} more expenses
                          </div>
                        );
                      }
                    })()}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          <Card className="shadow-card">
            <CardContent className="p-6">
              <div className="mb-4 font-semibold">Payment Method</div>
              <ReactECharts 
                option={methodBar} 
                style={{height:'360px'}} 
                onEvents={{
                  click: (params: any) => {
                    setSelectedPaymentMethod(params.name);
                  }
                }}
              />
              {selectedPaymentMethod && (
                <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-medium text-gray-800 dark:text-gray-200">
                      Expenses via "{selectedPaymentMethod}" Payment Method
                    </h4>
                    <button
                      onClick={() => setSelectedPaymentMethod(null)}
                      className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 text-sm"
                    >
                      ✕ Close
                    </button>
                  </div>
                  <div className="max-h-48 overflow-y-auto">
                    {expenses
                      .filter(expense => (expense.paymentMethod || 'Unknown') === selectedPaymentMethod)
                      .slice(0, 10)
                      .map((expense: any) => (
                        <div key={expense.id} className="text-sm text-gray-600 dark:text-gray-300 py-2 flex justify-between items-center border-b border-gray-200 dark:border-gray-700 last:border-b-0">
                          <div>
                            <span className="font-medium">{expense.description || expense.vendor || expense.payee || 'Unknown Expense'}</span>
                            <span className="text-gray-500 dark:text-gray-400 ml-2">
                              {expense.category || 'Other'}
                            </span>
                          </div>
                          <div className="text-right">
                            <div className="font-medium">₹{(expense.amount || 0).toLocaleString()}</div>
                            <div className="text-xs text-gray-500 dark:text-gray-400">
                              {DateUtils.toLocaleDateString(expense.date)}
                            </div>
                          </div>
                        </div>
                      ))}
                    {expenses.filter(expense => (expense.paymentMethod || 'Unknown') === selectedPaymentMethod).length > 10 && (
                      <div className="text-xs text-gray-500 dark:text-gray-400 mt-2 text-center">
                        ... and {expenses.filter(expense => (expense.paymentMethod || 'Unknown') === selectedPaymentMethod).length - 10} more expenses
                      </div>
                    )}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
          <Card className="shadow-card">
            <CardContent className="p-6">
              <div className="mb-4 font-semibold">Inventory Category-wise Expenses</div>
              {inventoryByCategory.length > 0 ? (
                <ReactECharts 
                  option={inventoryCategoryBar} 
                  style={{height:'360px'}} 
                  onEvents={{
                    click: (params: any) => {
                      setSelectedInventoryCategory(params.name);
                    }
                  }}
                />
              ) : (
                <div className="flex items-center justify-center h-[360px] bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <div className="text-center">
                    <Package className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                    <h3 className="text-lg font-medium text-gray-600 dark:text-gray-300 mb-2">No Inventory Expenses Yet</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                      Upload inventory data to see category-wise expense breakdown
                    </p>
                    <div className="text-xs text-gray-400 dark:text-gray-500">
                      Go to Inventory page → Upload CSV → Expenses will appear here
                    </div>
                  </div>
                </div>
              )}
              {selectedInventoryCategory && (
                <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-medium text-gray-800 dark:text-gray-200">
                      Inventory Expenses for "{selectedInventoryCategory}" Category
                    </h4>
                    <button
                      onClick={() => setSelectedInventoryCategory(null)}
                      className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 text-sm"
                    >
                      ✕ Close
                    </button>
                  </div>
                  <div className="max-h-48 overflow-y-auto">
                    {expenses
                      .filter(expense => expense.type === 'inventory_category' && 
                        expense.category?.includes(`Inventory - ${selectedInventoryCategory}`))
                      .slice(0, 10)
                      .map((expense: any) => (
                        <div key={expense.id} className="text-sm text-gray-600 dark:text-gray-300 py-2 flex justify-between items-center border-b border-gray-200 dark:border-gray-700 last:border-b-0">
                          <div>
                            <span className="font-medium">{expense.description || 'Inventory Purchase'}</span>
                            <span className="text-gray-500 dark:text-gray-400 ml-2">
                              {expense.category || 'Other'}
                            </span>
                          </div>
                          <div className="text-right">
                            <div className="font-medium">₹{(expense.amount || 0).toLocaleString()}</div>
                            <div className="text-xs text-gray-500 dark:text-gray-400">
                              {DateUtils.toLocaleDateString(expense.date)}
                            </div>
                          </div>
                        </div>
                      ))}
                    {expenses.filter(expense => expense.type === 'inventory_category' && 
                      expense.category?.includes(`Inventory - ${selectedInventoryCategory}`)).length > 10 && (
                      <div className="text-xs text-gray-500 dark:text-gray-400 mt-2 text-center">
                        ... and {expenses.filter(expense => expense.type === 'inventory_category' && 
                          expense.category?.includes(`Inventory - ${selectedInventoryCategory}`)).length - 10} more expenses
                      </div>
                    )}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}


