import { useEffect, useState } from "react";
import { collection, query, getDocs, addDoc, updateDoc, deleteDoc, doc, orderBy } from "firebase/firestore";
import { db, auth } from "@/lib/firebase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Plus, Edit, Trash2, AlertTriangle, Package, DollarSign, TrendingDown, TrendingUp, Boxes, Upload, History, Calendar, CheckCircle, BookOpen, Eye, Filter, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "@/components/DashboardLayout";
import CSVUpload from "@/components/CSVUpload";
import { formatIndianCurrency, formatIndianNumber } from "@/utils/chartColors";
import DateUtils from "@/utils/dateUtils";

interface InventoryItem {
  id: string;
  productName: string;
  category: string;
  costPrice: number;
  sellingPrice: number;
  quantity: number;
  currentQuantity?: number;
  minQuantity?: number;
  minStockLevel?: number;
  supplier: string;
  imageUrl?: string;
  uploadedAt?: any;
}

const Inventory = () => {
  const navigate = useNavigate();
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<InventoryItem | null>(null);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [showLowStockOnly, setShowLowStockOnly] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState("");
  const [priceRangeFilter, setPriceRangeFilter] = useState({ min: "", max: "" });
  const [quantityRangeFilter, setQuantityRangeFilter] = useState({ min: "", max: "" });
  const [uploadHistory, setUploadHistory] = useState<any[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [viewUploadedOpen, setViewUploadedOpen] = useState(false);
  const [uploadedItems, setUploadedItems] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    productName: "",
    category: "",
    costPrice: "",
    sellingPrice: "",
    quantity: "",
    supplier: "",
    imageUrl: "",
  });
  const { toast } = useToast();

  useEffect(() => {
    fetchInventory();
    fetchUploadHistory();
  }, []);

  const fetchInventory = async () => {
    if (!auth.currentUser) return;

    try {
      const q = query(collection(db, `users/${auth.currentUser.uid}/inventory`));
      const querySnapshot = await getDocs(q);
      const inventoryData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as InventoryItem[];
      setItems(inventoryData);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to load inventory",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchUploadHistory = async () => {
    if (!auth.currentUser) return;

    try {
      const q = query(collection(db, `users/${auth.currentUser.uid}/uploadHistory`), orderBy("uploadDate", "desc"));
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

  const fetchUploadedItems = async () => {
    if (!auth.currentUser) return;

    try {
      const q = query(collection(db, `users/${auth.currentUser.uid}/inventory`), orderBy("uploadedAt", "desc"));
      const querySnapshot = await getDocs(q);
      const uploadedData = querySnapshot.docs
        .map(doc => ({
          id: doc.id,
          ...doc.data()
        } as InventoryItem))
        .filter(item => item.uploadedAt); // Only show items that were uploaded
      setUploadedItems(uploadedData);
    } catch (error) {
      console.error("Failed to load uploaded items:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to load uploaded items",
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) return;

    try {
      const itemData = {
        productName: formData.productName,
        category: formData.category,
        costPrice: parseFloat(formData.costPrice),
        sellingPrice: parseFloat(formData.sellingPrice),
        quantity: parseInt(formData.quantity),
        supplier: formData.supplier,
        imageUrl: formData.imageUrl,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      if (editingItem) {
        await updateDoc(doc(db, `users/${auth.currentUser.uid}/inventory`, editingItem.id), itemData);
        toast({ title: "Success", description: "Item updated successfully" });
      } else {
        await addDoc(collection(db, `users/${auth.currentUser.uid}/inventory`), itemData);
        toast({ title: "Success", description: "Item added successfully" });
      }

      setDialogOpen(false);
      resetForm();
      fetchInventory();
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to save item",
      });
    }
  };

  const handleDelete = async (id: string) => {
    if (!auth.currentUser) return;
    
    try {
      await deleteDoc(doc(db, `users/${auth.currentUser.uid}/inventory`, id));
      toast({ title: "Success", description: "Item deleted successfully" });
      fetchInventory();
      setDeleteDialogOpen(false);
      setItemToDelete(null);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to delete item",
      });
    }
  };

  const confirmDelete = (item: InventoryItem) => {
    setItemToDelete(item);
    setDeleteDialogOpen(true);
  };

  const handleEdit = (item: InventoryItem) => {
    setEditingItem(item);
    setFormData({
      productName: item.productName,
      category: item.category,
      costPrice: item.costPrice.toString(),
      sellingPrice: item.sellingPrice.toString(),
      quantity: item.quantity.toString(),
      supplier: item.supplier,
      imageUrl: item.imageUrl || "",
    });
    setDialogOpen(true);
  };

  const resetForm = () => {
    setFormData({
      productName: "",
      category: "",
      costPrice: "",
      sellingPrice: "",
      quantity: "",
      supplier: "",
      imageUrl: "",
    });
    setEditingItem(null);
  };

  const totalInventoryValue = items.reduce((sum, item) => {
    const sellingPrice = Number(item.sellingPrice) || 0;
    const quantity = Number(item.quantity) || 0;
    return sum + (sellingPrice * quantity);
  }, 0);
  
  const totalItems = items.length;
  
  const lowStockItems = items.filter(item => {
    const quantity = Number(item.quantity) || 0;
    const lowStockThreshold = 5; // Fixed threshold for low stock
    return quantity < lowStockThreshold;
  });
  
  const totalCostValue = items.reduce((sum, item) => {
    const costPrice = Number(item.costPrice) || 0;
    const quantity = Number(item.quantity) || 0;
    return sum + (costPrice * quantity);
  }, 0);
  
  const averageProfitMargin = totalInventoryValue > 0 ? 
    ((totalInventoryValue - totalCostValue) / totalInventoryValue * 100) : 0;
  
  // Filter items based on search term, low stock filter, and other filters
  const filteredItems = items.filter(item => {
    const matchesSearch = item.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.supplier.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesLowStock = showLowStockOnly ? (() => {
      const quantity = Number(item.quantity) || 0;
      const lowStockThreshold = 5; // Fixed threshold for low stock
      return quantity < lowStockThreshold;
    })() : true;
    
    const matchesCategory = categoryFilter ? item.category === categoryFilter : true;
    
    const matchesPriceRange = (() => {
      const sellingPrice = Number(item.sellingPrice) || 0;
      const minPrice = priceRangeFilter.min ? parseFloat(priceRangeFilter.min) : 0;
      const maxPrice = priceRangeFilter.max ? parseFloat(priceRangeFilter.max) : Infinity;
      return sellingPrice >= minPrice && sellingPrice <= maxPrice;
    })();
    
    const matchesQuantityRange = (() => {
      const quantity = Number(item.quantity) || 0;
      const minQty = quantityRangeFilter.min ? parseFloat(quantityRangeFilter.min) : 0;
      const maxQty = quantityRangeFilter.max ? parseFloat(quantityRangeFilter.max) : Infinity;
      return quantity >= minQty && quantity <= maxQty;
    })();
    
    return matchesSearch && matchesLowStock && matchesCategory && matchesPriceRange && matchesQuantityRange;
  });

  // Toggle low stock filter
  const toggleLowStockFilter = () => {
    setShowLowStockOnly(!showLowStockOnly);
  };

  // Get unique categories for filter dropdown
  const uniqueCategories = [...new Set(items.map(item => item.category))].filter(Boolean);

  // Clear all filters
  const clearAllFilters = () => {
    setCategoryFilter("");
    setPriceRangeFilter({ min: "", max: "" });
    setQuantityRangeFilter({ min: "", max: "" });
  };

  // Check if any filters are active
  const hasActiveFilters = categoryFilter || priceRangeFilter.min || priceRangeFilter.max || quantityRangeFilter.min || quantityRangeFilter.max;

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

      // Check for duplicates and process data
      const uploadResults = await processInventoryUpload(data);
      
      // Save upload history
      await saveUploadHistory(file.name, uploadResults);

      toast({
        title: "Upload Successful",
        description: `${uploadResults.newItems} new items added, ${uploadResults.updatedItems} items updated! Expense records created for inventory costs.`,
      });

      fetchInventory();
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

  const processInventoryUpload = async (data: any[]) => {
    const results = { newItems: 0, updatedItems: 0, skippedItems: 0 };
    const uploadBatch = [];
    const updateBatch = [];
    const expenseBatch = [];
    let totalInventoryCost = 0;
    const categoryExpenses: { [key: string]: number } = {};

    for (const item of data) {
      const processedItem = { ...item };
      
      // Convert numeric fields
      Object.keys(processedItem).forEach(key => {
        const value = processedItem[key];
        if (!isNaN(Number(value)) && value !== '') {
          processedItem[key] = Number(value);
        }
      });

      // Calculate cost for expense tracking
      const itemCost = (processedItem.costPrice || 0) * (processedItem.quantity || 0);
      totalInventoryCost += itemCost;
      
      // Track category-wise expenses
      const category = processedItem.category || 'Uncategorized';
      categoryExpenses[category] = (categoryExpenses[category] || 0) + itemCost;

      // Check if product already exists (by productName)
      const existingItem = items.find(existing => 
        existing.productName.toLowerCase() === processedItem.productName?.toLowerCase()
      );

      if (existingItem) {
        // Update existing item - add to quantity
        const newQuantity = (existingItem.quantity || 0) + (processedItem.quantity || 0);
        
        updateBatch.push(
          updateDoc(doc(db, `users/${auth.currentUser!.uid}/inventory`, existingItem.id), {
            quantity: newQuantity,
            // Update other fields if provided
            ...(processedItem.costPrice && { costPrice: processedItem.costPrice }),
            ...(processedItem.sellingPrice && { sellingPrice: processedItem.sellingPrice }),
            ...(processedItem.category && { category: processedItem.category }),
            ...(processedItem.supplier && { supplier: processedItem.supplier }),
            updatedAt: new Date(),
            lastUploadedAt: new Date()
          })
        );
        results.updatedItems++;
      } else {
        // Add new item
        uploadBatch.push(
          addDoc(collection(db, `users/${auth.currentUser!.uid}/inventory`), {
            ...processedItem,
            createdAt: new Date(),
            uploadedAt: new Date()
          })
        );
        results.newItems++;
      }
    }

    // Create expense records for inventory costs
    if (totalInventoryCost > 0) {
      const today = new Date();
      const expenseDate = new Date(today.getFullYear(), today.getMonth(), today.getDate());
      
      // Create overall inventory expense
      expenseBatch.push(
        addDoc(collection(db, `users/${auth.currentUser!.uid}/expenses`), {
          category: 'Inventory Purchase',
          description: `Inventory upload - ${results.newItems} new items, ${results.updatedItems} updated items`,
          amount: totalInventoryCost,
          paymentMethod: 'Bank Transfer',
          date: expenseDate,
          createdAt: new Date(),
          type: 'inventory_upload'
        })
      );

      // Create category-wise expenses
      Object.entries(categoryExpenses).forEach(([category, amount]) => {
        if (amount > 0) {
          expenseBatch.push(
            addDoc(collection(db, `users/${auth.currentUser!.uid}/expenses`), {
              category: `Inventory - ${category}`,
              description: `Inventory purchase for ${category} category`,
              amount: amount,
              paymentMethod: 'Bank Transfer',
              date: expenseDate,
              createdAt: new Date(),
              type: 'inventory_category'
            })
          );
        }
      });
    }

    // Execute all operations
    await Promise.all([...uploadBatch, ...updateBatch, ...expenseBatch]);
    
    return results;
  };

  const saveUploadHistory = async (fileName: string, results: any) => {
    if (!auth.currentUser) return;
    
    const historyData = {
      fileName,
      uploadDate: new Date(),
      newItems: results.newItems,
      updatedItems: results.updatedItems,
      totalProcessed: results.newItems + results.updatedItems
    };

    await addDoc(collection(db, `users/${auth.currentUser.uid}/uploadHistory`), historyData);
  };

  return (
    <DashboardLayout>
      <div className="space-y-4">
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold">Inventory Management</h1>
            <p className="text-sm text-muted-foreground">Manage your products and stock levels</p>
          </div>
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 w-full sm:w-auto">
            <input
              type="file"
              accept=".csv"
              onChange={handleFileUpload}
              disabled={uploading}
              className="hidden"
              id="csv-upload-inventory"
            />
        <Button
          onClick={() => document.getElementById('csv-upload-inventory')?.click()}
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
                  Add Item
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>{editingItem ? 'Edit Item' : 'Add New Item'}</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="productName">Product Name</Label>
                    <Input
                      id="productName"
                      name="productName"
                      value={formData.productName}
                      onChange={(e) => setFormData({ ...formData, productName: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="category">Category</Label>
                    <Input
                      id="category"
                      name="category"
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      required
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="costPrice">Cost Price</Label>
                      <Input
                        id="costPrice"
                        name="costPrice"
                        type="number"
                        step="0.01"
                        value={formData.costPrice}
                        onChange={(e) => setFormData({ ...formData, costPrice: e.target.value })}
                        required
                      />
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
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="quantity">Quantity</Label>
                      <Input
                        id="quantity"
                        name="quantity"
                        type="number"
                        value={formData.quantity}
                        onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="supplier">Supplier</Label>
                      <Input
                        id="supplier"
                        name="supplier"
                        value={formData.supplier}
                        onChange={(e) => setFormData({ ...formData, supplier: e.target.value })}
                        required
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="imageUrl">Image URL (Optional)</Label>
                    <Input
                      id="imageUrl"
                      name="imageUrl"
                      value={formData.imageUrl}
                      onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                    />
                  </div>
                  <div className="flex justify-end gap-2 pt-4">
                    <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button type="submit">
                      {editingItem ? 'Update Item' : 'Add Item'}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* View Uploaded Items Dialog */}
        <Dialog open={viewUploadedOpen} onOpenChange={setViewUploadedOpen}>
          <DialogContent className="max-w-4xl max-h-[80vh] overflow-hidden">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Eye className="w-5 h-5 text-primary" />
                Uploaded Inventory Items
              </DialogTitle>
            </DialogHeader>
            <div className="overflow-y-auto max-h-[60vh]">
              {uploadedItems.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Image</TableHead>
                      <TableHead>Product Name</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Cost Price</TableHead>
                      <TableHead>Selling Price</TableHead>
                      <TableHead>Quantity</TableHead>
                      <TableHead>Supplier</TableHead>
                      <TableHead>Uploaded Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {uploadedItems.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell>
                          <div className="w-8 h-8 bg-muted rounded-lg flex items-center justify-center">
                            {item.imageUrl ? (
                              <img src={item.imageUrl} alt={item.productName} className="w-full h-full object-cover rounded-lg" />
                            ) : (
                              <Package className="w-4 h-4 text-muted-foreground" />
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="font-medium">{item.productName}</TableCell>
                        <TableCell>{item.category}</TableCell>
                        <TableCell>₹{(item.costPrice || 0).toFixed(2)}</TableCell>
                        <TableCell>₹{(item.sellingPrice || 0).toFixed(2)}</TableCell>
                        <TableCell>{item.quantity || item.currentQuantity || 0}</TableCell>
                        <TableCell>{item.supplier || '—'}</TableCell>
                        <TableCell>
                          {item.uploadedAt ? DateUtils.toLocaleDateString(item.uploadedAt.toDate?.() || item.uploadedAt) : '—'}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="text-center py-8">
                  <Package className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No uploaded items found</h3>
                  <p className="text-muted-foreground">
                    Upload your first CSV file to see uploaded items here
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
                  <p className="text-sm font-medium text-muted-foreground">Total Inventory Value</p>
                  <p className="text-2xl font-bold text-primary">{formatIndianCurrency(totalInventoryValue)}</p>
                  <p className="text-sm text-muted-foreground">Asset Value</p>
                </div>
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
                  <DollarSign className="w-6 h-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-sm border border-border/50 hover:shadow-lg hover:border-primary/30 transition-all duration-300 hover:-translate-y-1">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Items</p>
                  <p className="text-2xl font-bold text-primary">{formatIndianNumber(totalItems)}</p>
                  <p className="text-sm text-muted-foreground">Products in catalog</p>
                </div>
                <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center shadow-lg">
                  <Boxes className="w-6 h-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card 
            className={`shadow-sm border border-border/50 hover:shadow-lg hover:border-primary/30 transition-all duration-300 hover:-translate-y-1 cursor-pointer ${
              showLowStockOnly ? 'ring-2 ring-orange-500 bg-orange-50' : ''
            }`}
            onClick={toggleLowStockFilter}
          >
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    {showLowStockOnly ? 'Showing low stock only' : 'Low Stock Alert'}
                  </p>
                  <p className="text-2xl font-bold text-orange-600">{formatIndianNumber(lowStockItems.length)}</p>
                  <p className="text-sm text-muted-foreground">
                    {showLowStockOnly ? 'Click to show all' : 'Click to filter'}
                  </p>
                </div>
                <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center shadow-lg">
                  <AlertTriangle className="w-6 h-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-sm border border-border/50 hover:shadow-lg hover:border-primary/30 transition-all duration-300 hover:-translate-y-1">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Average Profit Margin</p>
                  <p className="text-2xl font-bold text-green-600">{(averageProfitMargin || 0).toFixed(1)}%</p>
                  <p className="text-sm text-muted-foreground">Overall margin</p>
                </div>
                <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl flex items-center justify-center shadow-lg">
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
                            {DateUtils.toLocaleString(record.uploadDate?.toDate?.() || record.uploadDate)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <div className="flex items-center gap-4 text-sm">
                            <div className="text-green-600">
                              <span className="font-medium">{record.newItems}</span> new
                            </div>
                            <div className="text-blue-600">
                              <span className="font-medium">{record.updatedItems}</span> updated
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
                            fetchUploadedItems();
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

        {/* Inventory List */}
        <Card className="shadow-sm border border-border/50 hover:shadow-md hover:border-primary/30 transition-all duration-200">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold">Inventory List</h3>
              <div className="flex items-center gap-3">
                {showLowStockOnly && (
                  <div className="flex items-center gap-2 px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-sm">
                    <AlertTriangle className="w-4 h-4" />
                    <span>Low Stock Filter Active</span>
                    <button
                      onClick={() => setShowLowStockOnly(false)}
                      className="ml-1 hover:bg-orange-200 rounded-full p-1"
                    >
                      ×
                    </button>
                  </div>
                )}
                <div className="relative">
                  <Package className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
                  <Input
                    placeholder="Search products..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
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

                        {/* Price Range Filter */}
                        <div className="space-y-2">
                          <Label className="text-sm font-medium">Selling Price Range</Label>
                          <div className="flex gap-2">
                            <Input
                              placeholder="Min Price"
                              type="number"
                              value={priceRangeFilter.min}
                              onChange={(e) => setPriceRangeFilter(prev => ({ ...prev, min: e.target.value }))}
                              className="h-9"
                            />
                            <Input
                              placeholder="Max Price"
                              type="number"
                              value={priceRangeFilter.max}
                              onChange={(e) => setPriceRangeFilter(prev => ({ ...prev, max: e.target.value }))}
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

            {/* Inventory Table */}
            <div className="overflow-x-auto">
              <Table className="min-w-[1000px]">
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-16">Image</TableHead>
                    <TableHead className="min-w-[150px]">Product</TableHead>
                    <TableHead className="w-24">Category</TableHead>
                    <TableHead className="w-24">Cost</TableHead>
                    <TableHead className="w-24">Selling</TableHead>
                    <TableHead className="w-20">Qty</TableHead>
                    <TableHead className="min-w-[120px]">Supplier</TableHead>
                    <TableHead className="w-28">Upload Date</TableHead>
                    <TableHead className="w-24 text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredItems.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>
                        <div className="w-8 h-8 bg-muted rounded-lg flex items-center justify-center">
                          {item.imageUrl ? (
                            <img src={item.imageUrl} alt={item.productName} className="w-full h-full object-cover rounded-lg" />
                          ) : (
                            <Package className="w-4 h-4 text-muted-foreground" />
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          {item.productName}
                          {(() => {
                            const quantity = item.quantity || item.currentQuantity || 0;
                            const minStock = item.minQuantity || item.minStockLevel || 10;
                            return quantity < minStock;
                          })() && (
                            <AlertTriangle className="w-3 h-3 text-orange-500" />
                          )}
                        </div>
                      </TableCell>
                      <TableCell>{item.category}</TableCell>
                      <TableCell>₹{(item.costPrice || 0).toFixed(2)}</TableCell>
                      <TableCell>₹{(item.sellingPrice || 0).toFixed(2)}</TableCell>
                      <TableCell>
                        <span className={(() => {
                          const quantity = item.quantity || item.currentQuantity || 0;
                          const minStock = item.minQuantity || item.minStockLevel || 10;
                          return quantity < minStock;
                        })() ? 'text-orange-600 font-medium' : ''}>
                          {item.quantity}
                        </span>
                      </TableCell>
                      <TableCell>{item.supplier}</TableCell>
                      <TableCell>
                        {item.uploadedAt ? DateUtils.toLocaleDateString(item.uploadedAt.toDate?.() || item.uploadedAt) : '—'}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEdit(item)}
                          >
                            <Edit className="w-3 h-3" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => confirmDelete(item)}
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

            {filteredItems.length === 0 && (
              <div className="text-center py-6">
                <Package className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
                <h3 className="text-base font-semibold mb-1">No items found</h3>
                <p className="text-sm text-muted-foreground">
                  {searchTerm ? 'Try adjusting your search terms' : 'Add your first inventory item to get started'}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Delete Confirmation Dialog */}
        <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-orange-500" />
                Confirm Delete
              </DialogTitle>
            </DialogHeader>
            <div className="py-4">
              <p className="text-sm text-muted-foreground mb-4">
                Are you sure you want to delete this product? This action cannot be undone.
              </p>
              {itemToDelete && (
                <div className="bg-muted/50 p-3 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-muted rounded-lg flex items-center justify-center">
                      {itemToDelete.imageUrl ? (
                        <img src={itemToDelete.imageUrl} alt={itemToDelete.productName} className="w-full h-full object-cover rounded-lg" />
                      ) : (
                        <Package className="w-4 h-4 text-muted-foreground" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium">{itemToDelete.productName}</p>
                      <p className="text-sm text-muted-foreground">
                        {itemToDelete.category} • Qty: {itemToDelete.quantity}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
            <DialogFooter className="gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setDeleteDialogOpen(false);
                  setItemToDelete(null);
                }}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={() => itemToDelete && handleDelete(itemToDelete.id)}
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Delete Product
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
};

export default Inventory;