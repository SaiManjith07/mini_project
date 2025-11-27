import { useEffect, useState } from "react";
import { collection, query, getDocs, addDoc, deleteDoc, doc, orderBy, updateDoc } from "firebase/firestore";
import { db, auth } from "@/lib/firebase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Plus, Trash2, Wallet, TrendingDown, Calendar, Receipt, Upload, FileText, Download, Info, History, CheckCircle, BookOpen, Eye, Filter, X, BarChart3 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "@/components/DashboardLayout";
import CSVUpload from "@/components/CSVUpload";
import { formatIndianCurrency, formatIndianNumber } from "@/utils/chartColors";
import DateUtils from "@/utils/dateUtils";

interface Expense {
  id: string;
  category: string;
  description: string;
  amount: number;
  date: string;
  vendor: string;
  paymentMethod: string;
  imageUrl?: string;
  uploadedAt?: any;
}

interface InventoryItem {
  id: string;
  productName: string;
}

const Expenses = () => {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [uploadHistory, setUploadHistory] = useState<any[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [viewUploadedOpen, setViewUploadedOpen] = useState(false);
  const [uploadedExpenses, setUploadedExpenses] = useState<any[]>([]);
  const [uploading, setUploading] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState("");
  const [amountRangeFilter, setAmountRangeFilter] = useState({ min: "", max: "" });
  const [vendorFilter, setVendorFilter] = useState("");
  const [dateFilter, setDateFilter] = useState<'today' | 'yesterday' | 'week' | 'month' | 'all'>('today');
  const [formData, setFormData] = useState({
    category: "",
    description: "",
    amount: "",
    date: new Date().toISOString().split('T')[0],
    vendor: "",
    paymentMethod: "",
  });
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    fetchExpenses();
    fetchUploadHistory();
  }, []);

  // Refresh data when user changes
  useEffect(() => {
    if (auth.currentUser) {
      fetchExpenses();
      fetchUploadHistory();
    }
  }, [auth.currentUser]);

  const fetchExpenses = async () => {
    if (!auth.currentUser) {
      console.log("No authenticated user found");
      setLoading(false);
      return;
    }

    try {
      const userId = auth.currentUser.uid;
      console.log("Fetching expenses for user:", userId);
      
      // Fetch expenses
      const q = query(collection(db, `users/${userId}/expenses`));
      const querySnapshot = await getDocs(q);
      const expensesData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Expense[];
      
      console.log("Fetched expenses:", expensesData.length, "records");
      setExpenses(expensesData.sort((a, b) => DateUtils.compareDates(b.date, a.date)));
      
      // Fetch inventory for product linking
      const inventoryQuery = query(collection(db, `users/${userId}/inventory`));
      const inventorySnapshot = await getDocs(inventoryQuery);
      const inventoryData = inventorySnapshot.docs.map(doc => ({
        id: doc.id,
        productName: doc.data().productName
      })) as InventoryItem[];
      setInventory(inventoryData);
    } catch (error) {
      console.error("Error fetching expenses:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to load expenses",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchUploadHistory = async () => {
    if (!auth.currentUser) return;

    try {
      const q = query(collection(db, `users/${auth.currentUser.uid}/expenseUploadHistory`), orderBy("uploadDate", "desc"));
      const querySnapshot = await getDocs(q);
      const historyData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setUploadHistory(historyData);
    } catch (error) {
      console.error("Failed to load upload history:", error);
    }
  };

  const fetchUploadedExpenses = async () => {
    if (!auth.currentUser) return;

    try {
      const q = query(collection(db, `users/${auth.currentUser.uid}/expenses`), orderBy("uploadedAt", "desc"));
      const querySnapshot = await getDocs(q);
      const uploadedData = querySnapshot.docs
        .map(doc => ({
          id: doc.id,
          ...doc.data()
        } as Expense))
        .filter(expense => expense.uploadedAt); // Only show expenses that were uploaded
      setUploadedExpenses(uploadedData);
    } catch (error) {
      console.error("Failed to load uploaded expenses:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to load uploaded expenses",
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) return;

    try {
      const expenseData = {
        category: formData.category,
        description: formData.description,
        amount: parseFloat(formData.amount),
        date: formData.date,
        vendor: formData.vendor,
        paymentMethod: formData.paymentMethod,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      if (editingExpense) {
        await updateDoc(doc(db, `users/${auth.currentUser.uid}/expenses`, editingExpense.id), expenseData);
        toast({ title: "Success", description: "Expense updated successfully" });
      } else {
        await addDoc(collection(db, `users/${auth.currentUser.uid}/expenses`), expenseData);
        toast({ title: "Success", description: "Expense added successfully" });
      }

      setDialogOpen(false);
      resetForm();
      fetchExpenses();
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to save expense",
      });
    }
  };

  const handleDelete = async (id: string) => {
    if (!auth.currentUser) return;
    
    try {
      await deleteDoc(doc(db, `users/${auth.currentUser.uid}/expenses`, id));
      toast({ title: "Success", description: "Expense deleted successfully" });
      fetchExpenses();
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to delete expense",
      });
    }
  };

  const handleEdit = (expense: Expense) => {
    setEditingExpense(expense);
    setFormData({
      category: expense.category,
      description: expense.description,
      amount: expense.amount.toString(),
      date: expense.date,
      vendor: expense.vendor,
      paymentMethod: expense.paymentMethod,
    });
    setDialogOpen(true);
  };

  const resetForm = () => {
    setFormData({
      category: "",
      description: "",
      amount: "",
      date: new Date().toISOString().split('T')[0],
      vendor: "",
      paymentMethod: "",
    });
    setEditingExpense(null);
  };

  // Get expenses filtered by date period
  const getExpensesByDateFilter = () => {
    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];
    
    const startOfWeek = new Date();
    startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());
    const startOfWeekStr = startOfWeek.toISOString().split('T')[0];
    
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    const startOfMonthStr = startOfMonth.toISOString().split('T')[0];
    
    let filteredByDate = [];
    switch (dateFilter) {
      case 'today':
        filteredByDate = expenses.filter(expense => expense.date === today);
        break;
      case 'yesterday':
        filteredByDate = expenses.filter(expense => expense.date === yesterdayStr);
        break;
      case 'week':
        filteredByDate = expenses.filter(expense => expense.date >= startOfWeekStr);
        break;
      case 'month':
        filteredByDate = expenses.filter(expense => expense.date >= startOfMonthStr);
        break;
      case 'all':
      default:
        filteredByDate = expenses;
    }
    return filteredByDate;
  };

  // Get current period expenses for metrics
  const currentPeriodExpenses = getExpensesByDateFilter();
  
  // Calculate metrics for current period
  const totalExpenses = currentPeriodExpenses.reduce((sum, expense) => {
    const amount = Number(expense.amount) || 0;
    return sum + amount;
  }, 0);
  
  const totalTransactions = currentPeriodExpenses.length;
  const averageExpensePerTransaction = totalTransactions > 0 ? totalExpenses / totalTransactions : 0;
  
  // Category breakdown for current period
  const categoryBreakdown = currentPeriodExpenses.reduce((acc, expense) => {
    const amount = Number(expense.amount) || 0;
    acc[expense.category] = (acc[expense.category] || 0) + amount;
    return acc;
  }, {} as Record<string, number>);

  // Calculate expense efficiency metrics
  const monthlyExpenses = expenses.reduce((acc, expense) => {
    const month = DateUtils.getMonthString(expense.date);
    if (!month) {
      console.warn('Invalid date found:', expense.date);
      return acc; // Skip this expense if date is invalid
    }
    
    const amount = Number(expense.amount) || 0;
    acc[month] = (acc[month] || 0) + amount;
    return acc;
  }, {} as Record<string, number>);

  const currentMonth = new Date().toISOString().slice(0, 7);
  const previousMonth = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 7);
  const currentMonthExpenses = monthlyExpenses[currentMonth] || 0;
  const previousMonthExpenses = monthlyExpenses[previousMonth] || 0;
  const monthlyGrowthRate = previousMonthExpenses > 0 ? 
    ((currentMonthExpenses - previousMonthExpenses) / previousMonthExpenses) * 100 : 0;

  // Calculate expense trend (last 7 days vs previous 7 days)
  const today = new Date();
  const sevenDaysAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
  const fourteenDaysAgo = new Date(today.getTime() - 14 * 24 * 60 * 60 * 1000);
  
  const last7DaysExpenses = expenses
    .filter(expense => DateUtils.isDateInRange(expense.date, sevenDaysAgo, today))
    .reduce((sum, expense) => sum + (Number(expense.amount) || 0), 0);
    
  const previous7DaysExpenses = expenses
    .filter(expense => DateUtils.isDateInRange(expense.date, fourteenDaysAgo, sevenDaysAgo))
    .reduce((sum, expense) => sum + (Number(expense.amount) || 0), 0);

  const weeklyTrend = previous7DaysExpenses > 0 ? 
    ((last7DaysExpenses - previous7DaysExpenses) / previous7DaysExpenses) * 100 : 0;

  // Filter expenses based on search and filters
  const filteredExpenses = getExpensesByDateFilter().filter(expense => {
    const matchesCategory = categoryFilter ? expense.category === categoryFilter : true;
    
    const matchesAmountRange = (() => {
      const amount = Number(expense.amount) || 0;
      const minAmount = amountRangeFilter.min ? parseFloat(amountRangeFilter.min) : 0;
      const maxAmount = amountRangeFilter.max ? parseFloat(amountRangeFilter.max) : Infinity;
      return amount >= minAmount && amount <= maxAmount;
    })();
    
    const matchesVendor = vendorFilter ? 
      expense.vendor.toLowerCase().includes(vendorFilter.toLowerCase()) : true;
    
    return matchesCategory && matchesAmountRange && matchesVendor;
  });

  // Get unique categories for filter dropdown
  const uniqueCategories = [...new Set(expenses.map(expense => expense.category))].filter(Boolean);

  // Get unique vendors for filter dropdown
  const uniqueVendors = [...new Set(expenses.map(expense => expense.vendor))].filter(Boolean);

  // Clear all filters
  const clearAllFilters = () => {
    setCategoryFilter("");
    setAmountRangeFilter({ min: "", max: "" });
    setVendorFilter("");
  };

  // Check if any filters are active
  const hasActiveFilters = categoryFilter || amountRangeFilter.min || amountRangeFilter.max || vendorFilter;

  const expenseCategories = [
    'Office Supplies',
    'Marketing',
    'Utilities',
    'Rent',
    'Travel',
    'Equipment',
    'Software',
    'Professional Services',
    'Insurance',
    'Other'
  ];

  const parseCSV = (csvText: string): any[] => {
    const lines = csvText.split('\n').filter(line => line.trim());
    if (lines.length < 2) {
      throw new Error('CSV file must have at least a header row and one data row');
    }

    // Parse CSV with proper handling of quoted fields
    const parseCSVLine = (line: string): string[] => {
      const result = [];
      let current = '';
      let inQuotes = false;
      
      for (let i = 0; i < line.length; i++) {
        const char = line[i];
        if (char === '"') {
          inQuotes = !inQuotes;
        } else if (char === ',' && !inQuotes) {
          result.push(current.trim());
          current = '';
        } else {
          current += char;
        }
      }
      result.push(current.trim());
      return result;
    };

    const headers = parseCSVLine(lines[0]).map(h => h.replace(/"/g, '').trim());
    const data = [];

    // Required fields validation
    const requiredFields = ['category', 'amount', 'description', 'date', 'vendor', 'paymentMethod'];
    const missingFields = requiredFields.filter(field => !headers.includes(field));
    
    if (missingFields.length > 0) {
      throw new Error(`Missing required columns: ${missingFields.join(', ')}. Required columns are: ${requiredFields.join(', ')}`);
    }

    for (let i = 1; i < lines.length; i++) {
      if (lines[i].trim()) {
        const values = parseCSVLine(lines[i]).map(v => v.replace(/"/g, '').trim());
        const row: any = {};
        headers.forEach((header, index) => {
          row[header] = values[index] || '';
        });
        
        // Validate required fields
        const missingRowFields = requiredFields.filter(field => !row[field] || row[field].trim() === '');
        if (missingRowFields.length > 0) {
          throw new Error(`Row ${i + 1}: Missing required fields: ${missingRowFields.join(', ')}`);
        }
        
        // Validate amount
        const amount = parseFloat(row.amount);
        if (isNaN(amount) || amount <= 0) {
          throw new Error(`Row ${i + 1}: Invalid amount "${row.amount}". Amount must be a positive number.`);
        }
        
        // Validate date format
        const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
        if (!dateRegex.test(row.date)) {
          throw new Error(`Row ${i + 1}: Invalid date format "${row.date}". Date must be in YYYY-MM-DD format.`);
        }
        
        // Validate date is not in the future
        const expenseDate = new Date(row.date);
        const today = new Date();
        if (expenseDate > today) {
          throw new Error(`Row ${i + 1}: Date "${row.date}" cannot be in the future.`);
        }
        
        data.push(row);
      }
    }

    if (data.length === 0) {
      throw new Error('No valid data rows found in CSV file');
    }

    return data;
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);

    try {
      const text = await file.text();
      const data = parseCSV(text);

      if (data.length === 0) {
        throw new Error('No data found in CSV file');
      }

      // Upload data to Firebase
      const batch = [];
      for (const item of data) {
        const processedItem = { ...item };
        Object.keys(processedItem).forEach(key => {
          const value = processedItem[key];
          if (!isNaN(Number(value)) && value !== '') {
            processedItem[key] = Number(value);
          }
        });
        
        batch.push(
          addDoc(collection(db, `users/${auth.currentUser!.uid}/expenses`), {
            ...processedItem,
            createdAt: new Date(),
            uploadedAt: new Date()
          })
        );
      }

      await Promise.all(batch);

      // Save upload history
      await saveUploadHistory(file.name, data.length);

      toast({
        title: "Upload Successful",
        description: `${data.length} expense records uploaded successfully!`,
      });

      fetchExpenses();
      fetchUploadHistory();

    } catch (error: any) {
      toast({
        title: "Upload Failed",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  const saveUploadHistory = async (fileName: string, recordCount: number) => {
    if (!auth.currentUser) return;
    
    const historyData = {
      fileName,
      uploadDate: new Date(),
      recordCount,
      totalProcessed: recordCount
    };

    await addDoc(collection(db, `users/${auth.currentUser.uid}/expenseUploadHistory`), historyData);
  };

  const downloadSampleFile = () => {
    const sampleData = `category,amount,description,date,vendor,paymentMethod,imageUrl
Office Supplies,150,Stationery and office materials,2025-10-20,Office Depot,Credit Card,https://images.unsplash.com/photo-1586281380349-632531db7ed4?w=400&h=300&fit=crop
Marketing,500,Online advertising campaign,2025-10-20,Google Ads,Credit Card,https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400&h=300&fit=crop
Utilities,200,Electricity bill,2025-10-20,Local Electric Co,Bank Transfer,https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?w=400&h=300&fit=crop
Rent,1200,Monthly office rent,2025-10-20,Property Management,Check,https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=400&h=300&fit=crop
Software Licenses,300,Monthly software subscriptions,2025-10-19,Microsoft,Credit Card,https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400&h=300&fit=crop
Insurance,150,Business insurance premium,2025-10-18,State Farm,Bank Transfer,https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=400&h=300&fit=crop`;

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
      <div className="space-y-4">
        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center py-8">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading expenses...</p>
            </div>
          </div>
        )}

        {/* Content - only show when not loading */}
        {!loading && (
          <>
            {/* Header Section */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold">Expense Management</h1>
            <p className="text-sm text-muted-foreground">Track and categorize your business expenses</p>
          </div>
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 w-full sm:w-auto">
            <Button
              onClick={() => navigate('/analytics/expenses')}
              variant="outline"
              className="inline-flex items-center"
            >
              <BarChart3 className="w-4 h-4 mr-2" />
              View Analytics
            </Button>
            <input
              type="file"
              accept=".csv"
              onChange={handleFileUpload}
              disabled={uploading}
              className="hidden"
              id="csv-upload-expenses"
            />
            <Button
              onClick={() => document.getElementById('csv-upload-expenses')?.click()}
              disabled={uploading}
              className="inline-flex items-center"
            >
              <Upload className="w-4 h-4 mr-2" />
              {uploading ? 'Uploading…' : 'Upload CSV'}
            </Button>
            <Button
              variant="outline"
              onClick={() => navigate('/guide')}
              className="inline-flex items-center"
            >
              <BookOpen className="w-4 h-4 mr-2" />
              Guidelines
            </Button>
            <Dialog open={dialogOpen} onOpenChange={(open) => {
              setDialogOpen(open);
              if (!open) resetForm();
            }}>
              <DialogTrigger asChild>
                <Button className="bg-primary hover:bg-primary/90">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Expense
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>{editingExpense ? 'Edit Expense' : 'Add New Expense'}</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="category">Category</Label>
                    <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a category" />
                      </SelectTrigger>
                      <SelectContent>
                        {expenseCategories.map((category) => (
                          <SelectItem key={category} value={category}>
                            {category}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Input
                      id="description"
                      name="description"
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      required
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="amount">Amount</Label>
                      <Input
                        id="amount"
                        name="amount"
                        type="number"
                        step="0.01"
                        value={formData.amount}
                        onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="date">Date</Label>
                      <Input
                        id="date"
                        name="date"
                        type="date"
                        value={formData.date}
                        onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                        required
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="vendor">Vendor</Label>
                      <Input
                        id="vendor"
                        name="vendor"
                        value={formData.vendor}
                        onChange={(e) => setFormData({ ...formData, vendor: e.target.value })}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="paymentMethod">Payment Method</Label>
                      <Select value={formData.paymentMethod} onValueChange={(value) => setFormData({ ...formData, paymentMethod: value })}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select payment method" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Credit Card">Credit Card</SelectItem>
                          <SelectItem value="Debit Card">Debit Card</SelectItem>
                          <SelectItem value="Bank Transfer">Bank Transfer</SelectItem>
                          <SelectItem value="Check">Check</SelectItem>
                          <SelectItem value="Cash">Cash</SelectItem>
                          <SelectItem value="Other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="flex justify-end gap-2 pt-4">
                    <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button type="submit">
                      {editingExpense ? 'Update Expense' : 'Add Expense'}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* View Uploaded Expenses Dialog */}
        <Dialog open={viewUploadedOpen} onOpenChange={setViewUploadedOpen}>
          <DialogContent className="max-w-4xl max-h-[80vh] overflow-hidden">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Eye className="w-5 h-5 text-primary" />
                Uploaded Expense Records
              </DialogTitle>
            </DialogHeader>
            <div className="overflow-y-auto max-h-[60vh]">
              {uploadedExpenses.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Image</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Vendor</TableHead>
                      <TableHead>Payment Method</TableHead>
                      <TableHead>Uploaded Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {uploadedExpenses.map((expense) => (
                      <TableRow key={expense.id}>
                        <TableCell>
                          <div className="w-8 h-8 bg-muted rounded-lg flex items-center justify-center">
                            {expense.imageUrl ? (
                              <img src={expense.imageUrl} alt={expense.description} className="w-full h-full object-cover rounded-lg" />
                            ) : (
                              <Receipt className="w-4 h-4 text-muted-foreground" />
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          {DateUtils.toLocaleDateString(expense.date)}
                        </TableCell>
                        <TableCell>
                          <span className="text-blue-600 font-medium">{expense.category}</span>
                        </TableCell>
                        <TableCell>{expense.description}</TableCell>
                        <TableCell className="font-semibold">₹{(expense.amount || 0).toFixed(2)}</TableCell>
                        <TableCell>{expense.vendor}</TableCell>
                        <TableCell>{expense.paymentMethod}</TableCell>
                        <TableCell>
                          {expense.uploadedAt ? new Date(expense.uploadedAt.toDate?.() || expense.uploadedAt).toLocaleDateString() : '—'}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="text-center py-8">
                  <Receipt className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No uploaded expenses found</h3>
                  <p className="text-muted-foreground">
                    Upload your first CSV file to see uploaded expenses here
                  </p>
                </div>
              )}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setViewUploadedOpen(false)}>
                Close
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="shadow-sm border border-border/50 hover:shadow-lg hover:border-primary/30 transition-all duration-300 hover:-translate-y-1">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Expenses</p>
                  <p className="text-2xl font-bold text-primary">{formatIndianCurrency(totalExpenses)}</p>
                  <p className="text-sm text-muted-foreground">
                    {dateFilter === 'today' ? 'Today' : 
                     dateFilter === 'yesterday' ? 'Yesterday' :
                     dateFilter === 'week' ? 'This Week' :
                     dateFilter === 'month' ? 'This Month' : 'All Time'}
                  </p>
                </div>
                <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-red-600 rounded-xl flex items-center justify-center shadow-lg">
                  <Wallet className="w-6 h-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-sm border border-border/50 hover:shadow-lg hover:border-primary/30 transition-all duration-300 hover:-translate-y-1">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Transactions</p>
                  <p className="text-2xl font-bold text-primary">{formatIndianNumber(totalTransactions)}</p>
                  <p className="text-sm text-muted-foreground">
                    {dateFilter === 'today' ? 'Today' : 
                     dateFilter === 'yesterday' ? 'Yesterday' :
                     dateFilter === 'week' ? 'This Week' :
                     dateFilter === 'month' ? 'This Month' : 'All Time'}
                  </p>
                </div>
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
                  <Receipt className="w-6 h-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-sm border border-border/50 hover:shadow-lg hover:border-primary/30 transition-all duration-300 hover:-translate-y-1">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Category Breakdown</p>
                  <div className="space-y-1">
                    {Object.entries(categoryBreakdown).slice(0, 3).map(([category, amount]) => (
                      <div key={category} className="text-sm">
                        <span className="text-blue-600 font-medium">{category}:</span> {formatIndianCurrency(amount)}
                      </div>
                    ))}
                  </div>
                </div>
                <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center shadow-lg">
                  <TrendingDown className="w-6 h-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-sm border border-border/50 hover:shadow-lg hover:border-primary/30 transition-all duration-300 hover:-translate-y-1">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Expense Efficiency</p>
                  <p className="text-2xl font-bold text-primary">{formatIndianCurrency(averageExpensePerTransaction)}</p>
                  <p className="text-sm text-muted-foreground">
                    Avg per transaction
                    {weeklyTrend !== 0 && (
                      <span className={`ml-2 ${weeklyTrend > 0 ? 'text-red-600' : 'text-green-600'}`}>
                        {weeklyTrend > 0 ? '↗' : '↘'} {Math.abs(weeklyTrend).toFixed(1)}%
                      </span>
                    )}
                  </p>
                </div>
                <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                  <TrendingDown className="w-6 h-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Upload History Section */}
        <Card className="shadow-sm border border-border/50 hover:shadow-md hover:border-primary/30 transition-all duration-200">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <History className="w-5 h-5 text-primary" />
                <CardTitle className="text-lg">Upload History</CardTitle>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowHistory(!showHistory)}
                className="flex items-center gap-2"
              >
                <Calendar className="w-4 h-4" />
                {showHistory ? 'Hide History' : 'Show History'}
              </Button>
            </div>
          </CardHeader>
          {showHistory && (
            <CardContent className="pt-0">
              {uploadHistory.length > 0 ? (
                <div className="space-y-3">
                  {uploadHistory.map((record: any) => (
                    <div key={record.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                          <CheckCircle className="w-4 h-4 text-green-600" />
                        </div>
                        <div>
                          <p className="font-medium text-sm">{record.fileName}</p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(record.uploadDate?.toDate?.() || record.uploadDate).toLocaleString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <div className="flex items-center gap-4 text-sm">
                            <div className="text-green-600">
                              <span className="font-medium">{record.recordCount}</span> records
                            </div>
                            <div className="text-muted-foreground">
                              <span className="font-medium">{record.totalProcessed}</span> total
                            </div>
                          </div>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            fetchUploadedExpenses();
                            setViewUploadedOpen(true);
                          }}
                          className="flex items-center gap-1"
                        >
                          <Eye className="w-3 h-3" />
                          View Uploaded
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-6">
                  <History className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
                  <h3 className="text-base font-semibold mb-1">No upload history</h3>
                  <p className="text-sm text-muted-foreground">
                    Upload your first CSV file to see history here
                  </p>
                </div>
              )}
            </CardContent>
          )}
        </Card>

        {/* Date Range Filters */}
        <Card className="shadow-sm border border-border/50">
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              <h3 className="text-lg font-semibold">Expense History</h3>
              <div className="flex gap-2">
                {(() => {
                  const today = new Date().toISOString().split('T')[0];
                  const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().split('T')[0];
                  const startOfWeek = new Date();
                  startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());
                  const startOfWeekStr = startOfWeek.toISOString().split('T')[0];
                  const startOfMonth = new Date();
                  startOfMonth.setDate(1);
                  const startOfMonthStr = startOfMonth.toISOString().split('T')[0];
                  
                  return [
                    { key: 'today', label: 'Today', count: expenses.filter(e => e.date === today).length },
                    { key: 'yesterday', label: 'Yesterday', count: expenses.filter(e => e.date === yesterday).length },
                    { key: 'week', label: 'This Week', count: expenses.filter(e => e.date >= startOfWeekStr).length },
                    { key: 'month', label: 'This Month', count: expenses.filter(e => e.date >= startOfMonthStr).length },
                    { key: 'all', label: 'All Time', count: expenses.length }
                  ];
                })().map(({ key, label, count }) => (
                  <Button
                    key={key}
                    variant={dateFilter === key ? "default" : "outline"}
                    size="sm"
                    onClick={() => setDateFilter(key as any)}
                  >
                    {label} ({count})
                  </Button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Expense Records */}
        <Card className="shadow-sm border border-border/50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold">Expense Records</h3>
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Receipt className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
                  <Input
                    placeholder="Search vendors..."
                    value={vendorFilter}
                    onChange={(e) => setVendorFilter(e.target.value)}
                    className="pl-12 w-72 h-10"
                  />
                </div>
                <div className="relative">
                  <Button
                    variant="outline"
                    onClick={() => setShowFilters(!showFilters)}
                    className="flex items-center gap-2"
                  >
                    <Filter className="w-4 h-4" />
                    Filters
                    {hasActiveFilters && (
                      <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                    )}
                  </Button>
                  
                  {showFilters && (
                    <div className="absolute right-0 top-full mt-2 w-80 bg-white border border-gray-200 rounded-lg shadow-lg p-4 z-50">
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <h4 className="font-medium">Filter Options</h4>
                          <div className="flex items-center gap-2">
                            {hasActiveFilters && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={clearAllFilters}
                                className="flex items-center gap-1"
                              >
                                <X className="w-3 h-3" />
                                Clear All
                              </Button>
                            )}
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setShowFilters(false)}
                            >
                              Close
                            </Button>
                          </div>
                        </div>
                        
                        {/* Category Filter */}
                        <div className="space-y-2">
                          <Label className="text-sm font-medium">Category</Label>
                          <select 
                            value={categoryFilter} 
                            onChange={(e) => setCategoryFilter(e.target.value)}
                            className="w-full h-9 px-3 py-2 border border-gray-300 rounded-md bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          >
                            <option value="">All Categories</option>
                            {uniqueCategories.map((category) => (
                              <option key={category} value={category}>
                                {category}
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* Amount Range Filter */}
                        <div className="space-y-2">
                          <Label className="text-sm font-medium">Amount Range</Label>
                          <div className="flex gap-2">
                            <Input
                              placeholder="Min Amount"
                              type="number"
                              value={amountRangeFilter.min}
                              onChange={(e) => setAmountRangeFilter(prev => ({ ...prev, min: e.target.value }))}
                              className="h-9"
                            />
                            <Input
                              placeholder="Max Amount"
                              type="number"
                              value={amountRangeFilter.max}
                              onChange={(e) => setAmountRangeFilter(prev => ({ ...prev, max: e.target.value }))}
                              className="h-9"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <Table className="min-w-[800px]">
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-16">Image</TableHead>
                    <TableHead className="w-24">Date</TableHead>
                    <TableHead className="w-24">Category</TableHead>
                    <TableHead className="min-w-[150px]">Description</TableHead>
                    <TableHead className="w-24">Amount</TableHead>
                    <TableHead className="w-32">Payment</TableHead>
                    <TableHead className="w-24 text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredExpenses.map((expense) => (
                    <TableRow key={expense.id}>
                      <TableCell>
                        <div className="w-8 h-8 bg-muted rounded-lg flex items-center justify-center">
                          {expense.imageUrl ? (
                            <img src={expense.imageUrl} alt={expense.description} className="w-full h-full object-cover rounded-lg" />
                          ) : (
                            <Receipt className="w-4 h-4 text-muted-foreground" />
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        {DateUtils.toLocaleDateString(expense.date)}
                      </TableCell>
                      <TableCell>
                        <span className="text-blue-600 font-medium">{expense.category}</span>
                      </TableCell>
                      <TableCell>{expense.description}</TableCell>
                      <TableCell className="font-semibold">₹{(expense.amount || 0).toFixed(2)}</TableCell>
                      <TableCell>
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          {expense.paymentMethod || 'Cash'}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEdit(expense)}
                          >
                            Edit
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(expense.id)}
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {filteredExpenses.length === 0 && (
              <div className="text-center py-6">
                <Wallet className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
                <h3 className="text-base font-semibold mb-1">No expenses found</h3>
                <p className="text-sm text-muted-foreground">
                  Add your first expense to get started
                </p>
              </div>
            )}
          </CardContent>
        </Card>
          </>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Expenses;