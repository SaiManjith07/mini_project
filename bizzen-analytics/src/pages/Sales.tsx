import { useEffect, useState } from "react";
import { collection, query, getDocs, addDoc, doc, updateDoc, deleteDoc, orderBy } from "firebase/firestore";
import { db, auth } from "@/lib/firebase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Plus, TrendingUp, ShoppingCart, DollarSign, Calendar, Upload, FileText, Download, Info, BookOpen, History, CheckCircle, Eye, Filter, X, BarChart3 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "@/components/DashboardLayout";
import CSVUpload from "@/components/CSVUpload";
import { formatIndianCurrency, formatIndianNumber } from "@/utils/chartColors";
import DateUtils from "@/utils/dateUtils";

interface Sale {
  id: string;
  productId: string;
  productName: string;
  date: string;
  quantitySold: number;
  sellingPrice: number;
  totalRevenue: number;
  profit: number;
  paymentMode: string;
  uploadedAt?: any;
}

interface InventoryItem {
  id: string;
  productName: string;
  sellingPrice: number;
  costPrice: number;
  quantity: number;
  imageUrl?: string;
}

const Sales = () => {
  const [sales, setSales] = useState<Sale[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingSale, setEditingSale] = useState<Sale | null>(null);
  const [showTodaySales, setShowTodaySales] = useState(true);
  const [dateFilter, setDateFilter] = useState<'today' | 'yesterday' | 'week' | 'month' | 'all'>('today');
  const [effectiveBusinessDate, setEffectiveBusinessDate] = useState<string>('');
  const [businessDayLabel, setBusinessDayLabel] = useState<string>('');
  const [isAfternoon, setIsAfternoon] = useState<boolean>(false);
  const [uploadHistory, setUploadHistory] = useState<any[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [viewUploadedOpen, setViewUploadedOpen] = useState(false);
  const [uploadedSales, setUploadedSales] = useState<any[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  const [productFilter, setProductFilter] = useState("");
  const [revenueRangeFilter, setRevenueRangeFilter] = useState({ min: "", max: "" });
  const [quantityRangeFilter, setQuantityRangeFilter] = useState({ min: "", max: "" });
  const [formData, setFormData] = useState({
    productId: "",
    quantitySold: "",
    sellingPrice: "",
    date: new Date().toISOString().split('T')[0],
    paymentMode: "Cash",
  });
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    fetchSales();
    fetchUploadHistory();
    updateBusinessDateLogic();
    
    // Update business date logic every minute to handle rollover
    const interval = setInterval(updateBusinessDateLogic, 60000);
    return () => clearInterval(interval);
  }, []);

  const updateBusinessDateLogic = () => {
    const effectiveDate = DateUtils.getEffectiveBusinessDate();
    const businessLabel = DateUtils.getBusinessDayLabel();
    const afternoon = DateUtils.isAfternoon();
    
    setEffectiveBusinessDate(effectiveDate);
    setBusinessDayLabel(businessLabel);
    setIsAfternoon(afternoon);
    
    // Auto-update date filter based on business logic
    if (afternoon) {
      setDateFilter('yesterday');
    } else {
      setDateFilter('today');
    }
  };

  const fetchUploadHistory = async () => {
    if (!auth.currentUser) return;

    try {
      const q = query(collection(db, `users/${auth.currentUser.uid}/salesUploadHistory`), orderBy("uploadDate", "desc"));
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

  const fetchUploadedSales = async () => {
    if (!auth.currentUser) return;

    try {
      const q = query(collection(db, `users/${auth.currentUser.uid}/sales`), orderBy("uploadedAt", "desc"));
      const querySnapshot = await getDocs(q);
      const uploadedData = querySnapshot.docs
        .map(doc => ({
          id: doc.id,
          ...doc.data()
        } as Sale))
        .filter(sale => sale.uploadedAt); // Only show sales that were uploaded
      setUploadedSales(uploadedData);
    } catch (error) {
      console.error("Failed to load uploaded sales:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to load uploaded sales",
      });
    }
  };

  const fetchSales = async () => {
    await fetchData();
  };

  const fetchData = async () => {
    if (!auth.currentUser) return;

    try {
      const userId = auth.currentUser.uid;

      // Fetch sales
      const salesQuery = query(collection(db, `users/${userId}/sales`));
      const salesSnapshot = await getDocs(salesQuery);
      const salesData = salesSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Sale[];
      setSales(salesData);

      // Fetch inventory
      const inventoryQuery = query(collection(db, `users/${userId}/inventory`));
      const inventorySnapshot = await getDocs(inventoryQuery);
      const inventoryData = inventorySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as InventoryItem[];
      setInventory(inventoryData);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to load sales data",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) return;

    try {
      // Validate form data
      if (!formData.productId) {
        toast({
          variant: "destructive",
          title: "Error",
          description: "Please select a product",
        });
        return;
      }

      if (!formData.quantitySold || parseInt(formData.quantitySold) <= 0) {
        toast({
          variant: "destructive",
          title: "Error",
          description: "Please enter a valid quantity (greater than 0)",
        });
        return;
      }

      if (!formData.sellingPrice || parseFloat(formData.sellingPrice) <= 0) {
        toast({
          variant: "destructive",
          title: "Error",
          description: "Please enter a valid selling price (greater than 0)",
        });
        return;
      }

      const selectedProduct = inventory.find(item => item.id === formData.productId);
      if (!selectedProduct) {
        toast({
          variant: "destructive",
          title: "Error",
          description: "Selected product not found in inventory. Please refresh and try again.",
        });
        return;
      }

      const quantitySold = parseInt(formData.quantitySold);
      const sellingPrice = parseFloat(formData.sellingPrice);
      const totalRevenue = quantitySold * sellingPrice;
      const profit = (sellingPrice - selectedProduct.costPrice) * quantitySold;

      // Check if there's enough inventory
      const currentQuantity = selectedProduct.quantity || 0;
      if (currentQuantity < quantitySold) {
        toast({
          variant: "destructive",
          title: "Insufficient Stock",
          description: `Only ${currentQuantity} units available for "${selectedProduct.productName}". Cannot sell ${quantitySold} units.`,
        });
        return;
      }

      const saleData = {
        productId: formData.productId,
        productName: selectedProduct.productName,
        date: formData.date,
        quantitySold,
        sellingPrice,
        totalRevenue,
        profit,
        paymentMode: formData.paymentMode,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      if (editingSale) {
        // For editing sales, we need to handle inventory adjustments carefully
        const oldQuantitySold = editingSale.quantitySold;
        const quantityDifference = quantitySold - oldQuantitySold;
        
        // Update the sale
        await updateDoc(doc(db, `users/${auth.currentUser.uid}/sales`, editingSale.id), saleData);
        
        // Adjust inventory based on the difference
        if (quantityDifference !== 0) {
          const newQuantity = currentQuantity - quantityDifference;
          if (newQuantity < 0) {
            toast({
              variant: "destructive",
              title: "Insufficient Stock",
              description: `Cannot adjust inventory. Would result in negative quantity.`,
            });
            return;
          }
          
          await updateDoc(doc(db, `users/${auth.currentUser.uid}/inventory`, formData.productId), {
            quantity: newQuantity,
            updatedAt: new Date(),
          });
        }
        
        toast({ title: "Success", description: "Sale updated successfully" });
      } else {
        // For new sales, reduce inventory quantity
        const newQuantity = currentQuantity - quantitySold;
        
        // Add the sale
        await addDoc(collection(db, `users/${auth.currentUser.uid}/sales`), saleData);
        
        // Update inventory quantity
        await updateDoc(doc(db, `users/${auth.currentUser.uid}/inventory`, formData.productId), {
          quantity: newQuantity,
          updatedAt: new Date(),
        });
        
        toast({ 
          title: "Success", 
          description: `Sale recorded successfully. ${quantitySold} units deducted from inventory.` 
        });
      }

      setDialogOpen(false);
      resetForm();
      fetchSales(); // This will also refresh inventory data
    } catch (error) {
      console.error("Error saving sale:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to save sale",
      });
    }
  };

  const handleDelete = async (id: string) => {
    if (!auth.currentUser) return;
    
    try {
      // Find the sale to get the quantity sold
      const saleToDelete = sales.find(sale => sale.id === id);
      if (!saleToDelete) {
        toast({
          variant: "destructive",
          title: "Error",
          description: "Sale not found",
        });
        return;
      }

      // Find the corresponding inventory item
      const inventoryItem = inventory.find(item => item.id === saleToDelete.productId);
      if (inventoryItem) {
        // Restore the inventory quantity
        const currentQuantity = inventoryItem.quantity || 0;
        const restoredQuantity = currentQuantity + saleToDelete.quantitySold;
        
        await updateDoc(doc(db, `users/${auth.currentUser.uid}/inventory`, saleToDelete.productId), {
          quantity: restoredQuantity,
          updatedAt: new Date(),
        });
      }

      // Delete the sale
      await deleteDoc(doc(db, `users/${auth.currentUser.uid}/sales`, id));
      
      toast({ 
        title: "Success", 
        description: `Sale deleted successfully. ${saleToDelete.quantitySold} units restored to inventory.` 
      });
      
      fetchSales();
    } catch (error) {
      console.error("Error deleting sale:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to delete sale",
      });
    }
  };

  const handleEdit = (sale: Sale) => {
    setEditingSale(sale);
    setFormData({
      productId: sale.productId,
      quantitySold: sale.quantitySold.toString(),
      sellingPrice: sale.sellingPrice.toString(),
      date: sale.date,
      paymentMode: sale.paymentMode || "Cash",
    });
    setDialogOpen(true);
  };

  const resetForm = () => {
    setFormData({
      productId: "",
      quantitySold: "",
      sellingPrice: "",
      date: DateUtils.getDateString(new Date()) || new Date().toISOString().split('T')[0],
      paymentMode: "Cash",
    });
    setEditingSale(null);
  };

  // Calculate metrics for different time periods using effective business date
  const today = DateUtils.getDateString(new Date()) || new Date().toISOString().split('T')[0];
  const yesterday = DateUtils.getDateString(new Date(Date.now() - 24 * 60 * 60 * 1000)) || new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  const weekStart = DateUtils.getDateString(new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)) || new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  const monthStart = DateUtils.getDateString(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)) || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  // Use effective business date for filtering
  const effectiveTodaySales = sales.filter(sale => {
    const saleBusinessDate = DateUtils.getEffectiveBusinessDateForDate(sale.date);
    return saleBusinessDate === effectiveBusinessDate;
  });
  
  const todaySales = sales.filter(sale => sale.date === today);
  const yesterdaySales = sales.filter(sale => sale.date === yesterday);
  const weekSales = sales.filter(sale => sale.date >= weekStart);
  const monthSales = sales.filter(sale => sale.date >= monthStart);

  // Dynamic metrics based on selected time period
  const getCurrentMetrics = () => {
    let currentSales = [];
    let periodLabel = "";
    let periodSubLabel = "";

    switch (dateFilter) {
      case 'today':
        currentSales = effectiveTodaySales;
        periodLabel = businessDayLabel;
        periodSubLabel = isAfternoon ? "Business Day (After 12 PM)" : "Business Day (Before 12 PM)";
        break;
      case 'yesterday':
        currentSales = yesterdaySales;
        periodLabel = "Yesterday";
        periodSubLabel = "Previous Day";
        break;
      case 'week':
        currentSales = weekSales;
        periodLabel = "This Week";
        periodSubLabel = "7 Days";
        break;
      case 'month':
        currentSales = monthSales;
        periodLabel = "This Month";
        periodSubLabel = "30 Days";
        break;
      case 'all':
      default:
        currentSales = sales;
        periodLabel = "All Time";
        periodSubLabel = "Lifetime";
        break;
    }

    const totalRevenue = currentSales.reduce((sum, sale) => {
      const sellingPrice = Number(sale.sellingPrice) || 0;
      const quantitySold = Number(sale.quantitySold) || 0;
      return sum + (sellingPrice * quantitySold);
    }, 0);
    
    const totalProfit = currentSales.reduce((sum, sale) => {
      const sellingPrice = Number(sale.sellingPrice) || 0;
      const quantitySold = Number(sale.quantitySold) || 0;
      const costPrice = Number(sale.costPrice) || 0;
      return sum + ((sellingPrice - costPrice) * quantitySold);
    }, 0);
    
    const totalItems = currentSales.reduce((sum, sale) => sum + (Number(sale.quantitySold) || 0), 0);
    
    const totalProfitAllTime = sales.reduce((sum, sale) => {
      const sellingPrice = Number(sale.sellingPrice) || 0;
      const quantitySold = Number(sale.quantitySold) || 0;
      const costPrice = Number(sale.costPrice) || 0;
      return sum + ((sellingPrice - costPrice) * quantitySold);
    }, 0);

    return {
      totalRevenue,
      totalProfit,
      totalItems,
      totalProfitAllTime,
      periodLabel,
      periodSubLabel,
      currentSales
    };
  };

  const currentMetrics = getCurrentMetrics();

  const getCurrentSales = () => {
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
    
    let filteredSales = [];
    switch (dateFilter) {
      case 'today':
        filteredSales = sales.filter(sale => sale.date === today);
        break;
      case 'yesterday':
        filteredSales = sales.filter(sale => sale.date === yesterdayStr);
        break;
      case 'week':
        filteredSales = sales.filter(sale => sale.date >= startOfWeekStr);
        break;
      case 'month':
        filteredSales = sales.filter(sale => sale.date >= startOfMonthStr);
        break;
      case 'all':
      default:
        filteredSales = sales;
    }

    // Apply additional filters
    return filteredSales.filter(sale => {
      const matchesProduct = productFilter ? 
        sale.productName.toLowerCase().includes(productFilter.toLowerCase()) : true;
      
      const matchesRevenueRange = (() => {
        const sellingPrice = Number(sale.sellingPrice) || 0;
        const quantitySold = Number(sale.quantitySold) || 0;
        const revenue = sellingPrice * quantitySold;
        const minRevenue = revenueRangeFilter.min ? parseFloat(revenueRangeFilter.min) : 0;
        const maxRevenue = revenueRangeFilter.max ? parseFloat(revenueRangeFilter.max) : Infinity;
        return revenue >= minRevenue && revenue <= maxRevenue;
      })();
      
      const matchesQuantityRange = (() => {
        const quantity = Number(sale.quantitySold) || 0;
        const minQty = quantityRangeFilter.min ? parseFloat(quantityRangeFilter.min) : 0;
        const maxQty = quantityRangeFilter.max ? parseFloat(quantityRangeFilter.max) : Infinity;
        return quantity >= minQty && quantity <= maxQty;
      })();
      
      return matchesProduct && matchesRevenueRange && matchesQuantityRange;
    });
  };

  // Get unique products for filter dropdown
  const uniqueProducts = [...new Set(sales.map(sale => sale.productName))].filter(Boolean);

  // Clear all filters
  const clearAllFilters = () => {
    setProductFilter("");
    setRevenueRangeFilter({ min: "", max: "" });
    setQuantityRangeFilter({ min: "", max: "" });
  };

  // Helper function to get inventory image for a sale
  const getInventoryImageForSale = (sale: Sale): string | null => {
    const inventoryItem = inventory.find(item => 
      item.productName.toLowerCase() === sale.productName.toLowerCase()
    );
    return inventoryItem?.imageUrl || null;
  };

  // Check if any filters are active
  const hasActiveFilters = productFilter || revenueRangeFilter.min || revenueRangeFilter.max || quantityRangeFilter.min || quantityRangeFilter.max;

  // File upload functions
  const [uploading, setUploading] = useState(false);

  const parseCSV = (csvText: string): any[] => {
    const lines = csvText.split('\n');
    const headers = lines[0].split(',').map(h => h.trim());
    const data = [];

    for (let i = 1; i < lines.length; i++) {
      if (lines[i].trim()) {
        const values = lines[i].split(',').map(v => v.trim());
        const row: any = {};
        headers.forEach((header, index) => {
          row[header] = values[index] || '';
        });
        data.push(row);
      }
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

      // Upload data to Firebase and update inventory
      const batch = [];
      const inventoryUpdates = new Map(); // Track inventory updates by productId
      
      for (const item of data) {
        const processedItem = { ...item };
        Object.keys(processedItem).forEach(key => {
          const value = processedItem[key];
          if (!isNaN(Number(value)) && value !== '') {
            processedItem[key] = Number(value);
          }
        });
        
        // Calculate profit for sales data
        if (processedItem.sellingPrice && processedItem.costPrice) {
          processedItem.profit = (processedItem.sellingPrice - processedItem.costPrice) * processedItem.quantitySold;
        }
        
        // Find the corresponding inventory item with improved matching
        const productName = processedItem.productName?.trim();
        if (!productName) {
          throw new Error(`Product name is required for row ${i + 2}`);
        }
        
        const inventoryItem = inventory.find(invItem => {
          const invName = invItem.productName?.trim().toLowerCase();
          const csvName = productName.toLowerCase();
          
          // Exact match first
          if (invName === csvName) return true;
          
          // Partial match for similar names
          if (invName && csvName && (
            invName.includes(csvName) || 
            csvName.includes(invName) ||
            invName.replace(/\s+/g, '') === csvName.replace(/\s+/g, '')
          )) return true;
          
          return false;
        });
        
        if (!inventoryItem) {
          throw new Error(`Product "${productName}" not found in inventory. Please check the product name spelling.`);
        }
        
        const quantitySold = processedItem.quantitySold || 0;
        const currentQuantity = inventoryItem.quantity || 0;
        
        // Validate quantity
        if (!quantitySold || quantitySold <= 0) {
          throw new Error(`Invalid quantity for "${productName}". Quantity must be greater than 0.`);
        }
        
        // Check if there's enough inventory
        if (currentQuantity < quantitySold) {
          throw new Error(`Insufficient stock for "${productName}". Available: ${currentQuantity}, Required: ${quantitySold}`);
        }
        
        // Track inventory update
        if (inventoryUpdates.has(inventoryItem.id)) {
          inventoryUpdates.set(inventoryItem.id, inventoryUpdates.get(inventoryItem.id) + quantitySold);
        } else {
          inventoryUpdates.set(inventoryItem.id, quantitySold);
        }
        
        batch.push(
          addDoc(collection(db, `users/${auth.currentUser!.uid}/sales`), {
            ...processedItem,
            productId: inventoryItem?.id || '', // Link to inventory item
            createdAt: new Date(),
            uploadedAt: new Date()
          })
        );
      }

      // Execute sales uploads
      await Promise.all(batch);
      
      // Update inventory quantities
      for (const [productId, totalQuantitySold] of inventoryUpdates) {
        const inventoryItem = inventory.find(item => item.id === productId);
        if (inventoryItem) {
          const newQuantity = (inventoryItem.quantity || 0) - totalQuantitySold;
          await updateDoc(doc(db, `users/${auth.currentUser!.uid}/inventory`, productId), {
            quantity: newQuantity,
            updatedAt: new Date(),
          });
        }
      }

      // Save upload history
      await saveUploadHistory(file.name, data.length);

      toast({
        title: "Upload Successful",
        description: `${data.length} sales records uploaded successfully! Inventory quantities updated automatically.`,
      });

      fetchSales();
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

    await addDoc(collection(db, `users/${auth.currentUser.uid}/salesUploadHistory`), historyData);
  };

  const downloadSampleFile = () => {
    const sampleData = `productName,quantitySold,sellingPrice,costPrice,totalRevenue,date,paymentMode,customerName,notes
Laptop Pro,2,1200,900,2400,2025-10-18,Cash,John Smith,Corporate purchase
Wireless Mouse,5,25,15,125,2025-10-18,Card,Sarah Johnson,Bulk order
Gaming Keyboard,1,150,100,150,2025-10-18,UPI,Mike Wilson,Individual sale
Monitor 24",1,300,200,300,2025-10-17,Bank Transfer,Lisa Brown,Office upgrade`;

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

  return (
    <DashboardLayout>
      <div className="space-y-4">
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold">Sales Tracker</h1>
            <p className="text-sm text-muted-foreground">Record and monitor your sales transactions</p>
            {/* Business Date Indicator */}
            <div className="mt-2 flex items-center gap-2">
              <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                isAfternoon 
                  ? 'bg-orange-100 text-orange-800 border border-orange-200' 
                  : 'bg-green-100 text-green-800 border border-green-200'
              }`}>
                <Calendar className="w-3 h-3 mr-1" />
                {businessDayLabel} ({effectiveBusinessDate})
                {isAfternoon && <span className="ml-1">🌅</span>}
              </div>
              <div className="text-xs text-muted-foreground">
                {isAfternoon ? 'After 12 PM - Showing Yesterday\'s Data' : 'Before 12 PM - Showing Today\'s Data'}
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 w-full sm:w-auto">
            <Button
              onClick={() => navigate('/analytics/sales')}
              variant="outline"
              className="inline-flex items-center text-xs sm:text-sm"
              size="sm"
            >
              <BarChart3 className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
              <span className="hidden sm:inline">View Analytics</span>
              <span className="sm:hidden">Analytics</span>
            </Button>
            <input
              type="file"
              accept=".csv"
              onChange={handleFileUpload}
              disabled={uploading}
              className="hidden"
              id="csv-upload-sales"
            />
            <Button
              onClick={() => document.getElementById('csv-upload-sales')?.click()}
              disabled={uploading}
              className="inline-flex items-center"
            >
              <Upload className="w-4 h-4 mr-2" />
              {uploading ? 'Uploading…' : 'Upload'}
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
                  Record Sale
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
              <DialogHeader>
                  <DialogTitle>{editingSale ? 'Edit Sale' : 'Record New Sale'}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="productId">Product</Label>
                    <Select value={formData.productId} onValueChange={(value) => setFormData({ ...formData, productId: value })}>
                    <SelectTrigger>
                        <SelectValue placeholder="Select a product" />
                    </SelectTrigger>
                    <SelectContent>
                      {inventory.map((item) => (
                        <SelectItem key={item.id} value={item.id}>
                            {item.productName} - ₹{item.sellingPrice} (Stock: {item.quantity || 0})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {formData.productId && (() => {
                    const selectedItem = inventory.find(item => item.id === formData.productId);
                    if (!selectedItem) return null;
                    
                    const currentStock = selectedItem.quantity || 0;
                    const minStock = selectedItem.minQuantity || selectedItem.minStockLevel || 10;
                    const isLowStock = currentStock < minStock;
                    
                    return (
                      <div className={`text-sm ${isLowStock ? 'text-orange-600 font-medium' : 'text-muted-foreground'}`}>
                        Available stock: {currentStock} units
                        {isLowStock && (
                          <span className="ml-2 text-xs bg-orange-100 text-orange-800 px-2 py-1 rounded">
                            ⚠️ Low Stock (Min: {minStock})
                          </span>
                        )}
                      </div>
                    );
                  })()}
                </div>
                  <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                      <Label htmlFor="quantitySold">Quantity</Label>
                  <Input
                    id="quantitySold"
                        name="quantitySold"
                    type="number"
                    min="1"
                    value={formData.quantitySold}
                    onChange={(e) => setFormData({ ...formData, quantitySold: e.target.value })}
                    required
                  />
                  {formData.productId && formData.quantitySold && (() => {
                    const selectedItem = inventory.find(item => item.id === formData.productId);
                    if (!selectedItem) return null;
                    
                    const quantityToSell = parseInt(formData.quantitySold) || 0;
                    const currentStock = selectedItem.quantity || 0;
                    const minStock = selectedItem.minQuantity || selectedItem.minStockLevel || 10;
                    const remainingStock = currentStock - quantityToSell;
                    const willBeLowStock = remainingStock < minStock;
                    const exceedsStock = quantityToSell > currentStock;
                    
                    if (exceedsStock) {
                      return (
                        <div className="text-sm text-red-600 font-medium">
                          ❌ Cannot sell {quantityToSell} units. Only {currentStock} available.
                        </div>
                      );
                    }
                    
                    if (willBeLowStock) {
                      return (
                        <div className="text-sm text-orange-600 font-medium">
                          ⚠️ Warning: This sale will result in low stock ({remainingStock} units remaining, min: {minStock})
                        </div>
                      );
                    }
                    
                    return (
                      <div className="text-sm text-green-600">
                        ✅ Stock after sale: {remainingStock} units
                      </div>
                    );
                  })()}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="sellingPrice">Selling Price</Label>
                      <Input
                        id="sellingPrice"
                        name="sellingPrice"
                        type="number"
                        step="0.01"
                        value={formData.sellingPrice}
                        onChange={(e) => setFormData({ ...formData, sellingPrice: e.target.value })}
                        required
                      />
                    </div>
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
                <div className="space-y-2">
                  <Label htmlFor="paymentMode">Payment Mode</Label>
                  <Select value={formData.paymentMode} onValueChange={(value) => setFormData({ ...formData, paymentMode: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select payment mode" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Cash">Cash</SelectItem>
                      <SelectItem value="Card">Card</SelectItem>
                      <SelectItem value="UPI">UPI</SelectItem>
                      <SelectItem value="Bank Transfer">Bank Transfer</SelectItem>
                      <SelectItem value="Cheque">Cheque</SelectItem>
                      <SelectItem value="Digital Wallet">Digital Wallet</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                  <div className="flex justify-end gap-2 pt-4">
                    <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button type="submit">
                      {editingSale ? 'Update Sale' : 'Record Sale'}
                </Button>
                  </div>
              </form>
            </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* View Uploaded Sales Dialog */}
        <Dialog open={viewUploadedOpen} onOpenChange={setViewUploadedOpen}>
          <DialogContent className="max-w-4xl max-h-[80vh] overflow-hidden">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Eye className="w-5 h-5 text-primary" />
                Uploaded Sales Records
              </DialogTitle>
            </DialogHeader>
            <div className="overflow-y-auto max-h-[60vh]">
              {uploadedSales.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Image</TableHead>
                      <TableHead>Product Name</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Quantity Sold</TableHead>
                      <TableHead>Selling Price</TableHead>
                      <TableHead>Total Revenue</TableHead>
                      <TableHead>Profit</TableHead>
                      <TableHead>Payment Mode</TableHead>
                      <TableHead>Uploaded Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {uploadedSales.map((sale) => (
                      <TableRow key={sale.id}>
                        <TableCell>
                          <div className="w-8 h-8 bg-muted rounded-lg flex items-center justify-center">
                            {getInventoryImageForSale(sale) ? (
                              <img src={getInventoryImageForSale(sale)!} alt={sale.productName} className="w-full h-full object-cover rounded-lg" />
                            ) : (
                              <ShoppingCart className="w-4 h-4 text-muted-foreground" />
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="font-medium">{sale.productName}</TableCell>
                        <TableCell>{DateUtils.toLocaleDateString(sale.date)}</TableCell>
                        <TableCell>{sale.quantitySold}</TableCell>
                        <TableCell>₹{(sale.sellingPrice || 0).toFixed(2)}</TableCell>
                        <TableCell className="font-semibold">₹{(sale.totalRevenue || 0).toFixed(2)}</TableCell>
                        <TableCell className="text-green-600 font-semibold">₹{(sale.profit || 0).toFixed(2)}</TableCell>
                        <TableCell>
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                            {sale.paymentMode || 'Cash'}
                          </span>
                        </TableCell>
                        <TableCell>
                          {sale.uploadedAt ? new Date(sale.uploadedAt.toDate?.() || sale.uploadedAt).toLocaleDateString() : '—'}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="text-center py-8">
                  <ShoppingCart className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No uploaded sales found</h3>
                  <p className="text-muted-foreground">
                    Upload your first CSV file to see uploaded sales here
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
                  <p className="text-sm font-medium text-muted-foreground">Items Sold {currentMetrics.periodLabel}</p>
                  <p className="text-2xl font-bold text-primary">{currentMetrics.totalItems}</p>
                  <p className="text-sm text-green-600 font-medium">{currentMetrics.periodSubLabel}</p>
                </div>
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
                  <ShoppingCart className="w-6 h-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-sm border border-border/50 hover:shadow-lg hover:border-primary/30 transition-all duration-300 hover:-translate-y-1">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Revenue {currentMetrics.periodLabel}</p>
                  <p className="text-2xl font-bold text-primary">{formatIndianCurrency(currentMetrics.totalRevenue)}</p>
                  <p className="text-sm text-green-600 font-medium">{currentMetrics.periodSubLabel}</p>
                </div>
                <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center shadow-lg">
                  <DollarSign className="w-6 h-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-sm border border-border/50 hover:shadow-lg hover:border-primary/30 transition-all duration-300 hover:-translate-y-1">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Profit {currentMetrics.periodLabel}</p>
                  <p className="text-2xl font-bold text-primary">{formatIndianCurrency(currentMetrics.totalProfit)}</p>
                  <p className="text-sm text-green-600 font-medium">{currentMetrics.periodSubLabel}</p>
                </div>
                <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl flex items-center justify-center shadow-lg">
                  <TrendingUp className="w-6 h-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-sm border border-border/50 hover:shadow-lg hover:border-primary/30 transition-all duration-300 hover:-translate-y-1">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Profit (All Time)</p>
                  <p className="text-2xl font-bold text-primary">{formatIndianCurrency(currentMetrics.totalProfitAllTime)}</p>
                  <p className="text-sm text-muted-foreground">Lifetime earnings</p>
                </div>
                <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                  <TrendingUp className="w-6 h-6 text-white" />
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
                            fetchUploadedSales();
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
              <h3 className="text-lg font-semibold">Sales History</h3>
              <div className="flex gap-2">
          <Button
                  variant={dateFilter === 'today' ? "default" : "outline"}
                  size="sm"
                  onClick={() => setDateFilter('today')}
                >
                  Today ({todaySales.length} items)
          </Button>
          <Button
            variant={dateFilter === 'yesterday' ? "default" : "outline"}
                  size="sm"
                  onClick={() => setDateFilter('yesterday')}
          >
                  Yesterday ({yesterdaySales.length} items)
          </Button>
          <Button
            variant={dateFilter === 'week' ? "default" : "outline"}
                  size="sm"
                  onClick={() => setDateFilter('week')}
          >
                  This Week ({weekSales.length} items)
          </Button>
          <Button
            variant={dateFilter === 'month' ? "default" : "outline"}
                  size="sm"
                  onClick={() => setDateFilter('month')}
          >
                  This Month ({monthSales.length} items)
          </Button>
          <Button
            variant={dateFilter === 'all' ? "default" : "outline"}
                  size="sm"
                  onClick={() => setDateFilter('all')}
          >
                  All Time ({sales.length} items)
          </Button>
        </div>
                </div>
            </CardContent>
          </Card>

        {/* Sales Table */}
        <Card className="shadow-sm border border-border/50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold">Sales Records</h3>
              <div className="flex items-center gap-3">
                <div className="relative">
                  <ShoppingCart className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
                  <Input
                    placeholder="Search products..."
                    value={productFilter}
                    onChange={(e) => setProductFilter(e.target.value)}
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
                        
                        {/* Revenue Range Filter */}
                        <div className="space-y-2">
                          <Label className="text-sm font-medium">Revenue Range</Label>
                          <div className="flex gap-2">
                            <Input
                              placeholder="Min Revenue"
                              type="number"
                              value={revenueRangeFilter.min}
                              onChange={(e) => setRevenueRangeFilter(prev => ({ ...prev, min: e.target.value }))}
                              className="h-9"
                            />
                            <Input
                              placeholder="Max Revenue"
                              type="number"
                              value={revenueRangeFilter.max}
                              onChange={(e) => setRevenueRangeFilter(prev => ({ ...prev, max: e.target.value }))}
                              className="h-9"
                            />
                          </div>
                        </div>

                        {/* Quantity Range Filter */}
                        <div className="space-y-2">
                          <Label className="text-sm font-medium">Quantity Range</Label>
                          <div className="flex gap-2">
                            <Input
                              placeholder="Min Qty"
                              type="number"
                              value={quantityRangeFilter.min}
                              onChange={(e) => setQuantityRangeFilter(prev => ({ ...prev, min: e.target.value }))}
                              className="h-9"
                            />
                            <Input
                              placeholder="Max Qty"
                              type="number"
                              value={quantityRangeFilter.max}
                              onChange={(e) => setQuantityRangeFilter(prev => ({ ...prev, max: e.target.value }))}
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
                      <TableHead className="min-w-[120px]">Product</TableHead>
                      <TableHead className="w-24">Date</TableHead>
                      <TableHead className="w-20">Qty</TableHead>
                      <TableHead className="w-24">Price</TableHead>
                      <TableHead className="w-24">Revenue</TableHead>
                      <TableHead className="w-24">Profit</TableHead>
                      <TableHead className="w-32">Payment</TableHead>
                      <TableHead className="w-24 text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                  {getCurrentSales().map((sale) => (
                      <TableRow key={sale.id}>
                        <TableCell>
                        <div className="w-8 h-8 bg-muted rounded-lg flex items-center justify-center">
                          {getInventoryImageForSale(sale) ? (
                            <img src={getInventoryImageForSale(sale)!} alt={sale.productName} className="w-full h-full object-cover rounded-lg" />
                          ) : (
                            <ShoppingCart className="w-4 h-4 text-muted-foreground" />
                          )}
                          </div>
                        </TableCell>
                        <TableCell className="font-medium">{sale.productName}</TableCell>
                        <TableCell>{DateUtils.toLocaleDateString(sale.date)}</TableCell>
                        <TableCell>{sale.quantitySold}</TableCell>
                      <TableCell>₹{(sale.sellingPrice || 0).toFixed(2)}</TableCell>
                      <TableCell className="font-semibold">₹{(sale.totalRevenue || 0).toFixed(2)}</TableCell>
                      <TableCell className="text-green-600 font-semibold">₹{(sale.profit || 0).toFixed(2)}</TableCell>
                      <TableCell>
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          {sale.paymentMode || 'Cash'}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEdit(sale)}
                          >
                            Edit
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(sale.id)}
                          >
                            Delete
                          </Button>
                        </div>
                      </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
            </div>

            {getCurrentSales().length === 0 && (
              <div className="text-center py-6">
                <ShoppingCart className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
                <h3 className="text-base font-semibold mb-1">No sales found</h3>
                <p className="text-sm text-muted-foreground">
                  Record your first sale to get started
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default Sales;
