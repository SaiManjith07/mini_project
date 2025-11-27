// Excel/CSV Upload Utility Functions
import * as XLSX from 'xlsx';
import { InventoryService } from './database';
import { CalculationService } from './calculations';
import { InventoryUploadData, UploadResult, InventoryItem } from '../types/database';

export class UploadService {
  // Parse Excel file and return inventory data
  static parseExcelFile(file: File): Promise<InventoryUploadData[]> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = (e) => {
        try {
          const data = e.target?.result;
          const workbook = XLSX.read(data, { type: 'binary' });
          const sheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[sheetName];
          const jsonData = XLSX.utils.sheet_to_json(worksheet);
          
          const inventoryData: InventoryUploadData[] = jsonData.map((row: any) => ({
            productName: row['Product Name'] || row['productName'] || row['Product'] || '',
            sku: row['SKU'] || row['sku'] || row['Product Code'] || '',
            category: row['Category'] || row['category'] || 'General',
            quantity: parseFloat(row['Quantity'] || row['quantity'] || row['Qty'] || '0'),
            costPrice: parseFloat(row['Cost Price'] || row['costPrice'] || row['Cost'] || '0'),
            sellingPrice: parseFloat(row['Selling Price'] || row['sellingPrice'] || row['Price'] || '0'),
            supplier: row['Supplier'] || row['supplier'] || '',
            description: row['Description'] || row['description'] || '',
            imageUrl: row['Image URL'] || row['imageUrl'] || row['Image'] || '',
          }));
          
          resolve(inventoryData);
        } catch (error) {
          reject(new Error('Failed to parse Excel file: ' + error));
        }
      };
      
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsBinaryString(file);
    });
  }

  // Parse CSV file and return inventory data
  static parseCSVFile(file: File): Promise<InventoryUploadData[]> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = (e) => {
        try {
          const csv = e.target?.result as string;
          const lines = csv.split('\n');
          const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
          
          const inventoryData: InventoryUploadData[] = [];
          
          for (let i = 1; i < lines.length; i++) {
            if (lines[i].trim()) {
              const values = lines[i].split(',').map(v => v.trim().replace(/"/g, ''));
              const row: any = {};
              
              headers.forEach((header, index) => {
                row[header] = values[index] || '';
              });
              
              inventoryData.push({
                productName: row['Product Name'] || row['productName'] || row['Product'] || '',
                sku: row['SKU'] || row['sku'] || row['Product Code'] || '',
                category: row['Category'] || row['category'] || 'General',
                quantity: parseFloat(row['Quantity'] || row['quantity'] || row['Qty'] || '0'),
                costPrice: parseFloat(row['Cost Price'] || row['costPrice'] || row['Cost'] || '0'),
                sellingPrice: parseFloat(row['Selling Price'] || row['sellingPrice'] || row['Price'] || '0'),
                supplier: row['Supplier'] || row['supplier'] || '',
                description: row['Description'] || row['description'] || '',
                imageUrl: row['Image URL'] || row['imageUrl'] || row['Image'] || '',
              });
            }
          }
          
          resolve(inventoryData);
        } catch (error) {
          reject(new Error('Failed to parse CSV file: ' + error));
        }
      };
      
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsText(file);
    });
  }

  // Upload inventory data and update existing items
  static async uploadInventoryData(
    userId: string,
    file: File,
    updateExisting: boolean = true
  ): Promise<UploadResult> {
    try {
      let inventoryData: InventoryUploadData[];
      
      // Determine file type and parse accordingly
      const fileExtension = file.name.split('.').pop()?.toLowerCase();
      
      if (fileExtension === 'xlsx' || fileExtension === 'xls') {
        inventoryData = await this.parseExcelFile(file);
      } else if (fileExtension === 'csv') {
        inventoryData = await this.parseCSVFile(file);
      } else {
        throw new Error('Unsupported file format. Please use Excel (.xlsx, .xls) or CSV files.');
      }

      // Validate data
      const validationResult = this.validateInventoryData(inventoryData);
      if (!validationResult.isValid) {
        return {
          success: false,
          processed: 0,
          updated: 0,
          created: 0,
          errors: validationResult.errors,
          totalQuantityUploaded: 0,
        };
      }

      // Get existing inventory items
      const existingItems = await InventoryService.getInventoryItems(userId);
      const existingItemsMap = new Map(
        existingItems.map(item => [item.productName.toLowerCase(), item])
      );

      let processed = 0;
      let updated = 0;
      let created = 0;
      let totalQuantityUploaded = 0;
      const errors: string[] = [];

      // Process each item
      for (const itemData of inventoryData) {
        try {
          const existingItem = existingItemsMap.get(itemData.productName.toLowerCase());
          
          if (existingItem && updateExisting) {
            // Update existing item
            await InventoryService.updateInventoryQuantity(
              userId,
              existingItem.id,
              itemData.quantity,
              true // Mark as upload
            );
            
            // Update other fields if provided
            const updates: Partial<InventoryItem> = {};
            if (itemData.costPrice > 0) updates.costPrice = itemData.costPrice;
            if (itemData.sellingPrice > 0) updates.sellingPrice = itemData.sellingPrice;
            if (itemData.category) updates.category = itemData.category;
            if (itemData.supplier) updates.supplier = itemData.supplier;
            if (itemData.description) updates.description = itemData.description;
            if (itemData.imageUrl) updates.imageUrl = itemData.imageUrl;
            
            if (Object.keys(updates).length > 0) {
              await InventoryService.updateInventoryItem(userId, existingItem.id, updates);
            }
            
            updated++;
          } else {
            // Create new item
            await InventoryService.addInventoryItem(userId, {
              productName: itemData.productName,
              sku: itemData.sku,
              category: itemData.category,
              currentQuantity: itemData.quantity,
              minQuantity: 0, // Default value
              maxQuantity: itemData.quantity * 2, // Default to 2x uploaded quantity
              costPrice: itemData.costPrice || 0,
              sellingPrice: itemData.sellingPrice || 0,
              supplier: itemData.supplier,
              description: itemData.description,
              imageUrl: itemData.imageUrl,
              lastUploadedQuantity: itemData.quantity,
              uploadDate: new Date(),
            });
            
            created++;
          }
          
          totalQuantityUploaded += itemData.quantity;
          processed++;
          
        } catch (error) {
          errors.push(`Failed to process ${itemData.productName}: ${error}`);
        }
      }

      // Trigger calculations for today
      await CalculationService.triggerCalculations(userId, new Date());

      return {
        success: errors.length === 0,
        processed,
        updated,
        created,
        errors,
        totalQuantityUploaded,
      };

    } catch (error) {
      return {
        success: false,
        processed: 0,
        updated: 0,
        created: 0,
        errors: [`Upload failed: ${error}`],
        totalQuantityUploaded: 0,
      };
    }
  }

  // Validate inventory data before processing
  private static validateInventoryData(data: InventoryUploadData[]): {
    isValid: boolean;
    errors: string[];
  } {
    const errors: string[] = [];
    
    if (data.length === 0) {
      errors.push('No data found in the file');
      return { isValid: false, errors };
    }

    data.forEach((item, index) => {
      if (!item.productName || item.productName.trim() === '') {
        errors.push(`Row ${index + 2}: Product name is required`);
      }
      
      if (isNaN(item.quantity) || item.quantity < 0) {
        errors.push(`Row ${index + 2}: Invalid quantity value`);
      }
      
      if (item.costPrice && (isNaN(item.costPrice) || item.costPrice < 0)) {
        errors.push(`Row ${index + 2}: Invalid cost price value`);
      }
      
      if (item.sellingPrice && (isNaN(item.sellingPrice) || item.sellingPrice < 0)) {
        errors.push(`Row ${index + 2}: Invalid selling price value`);
      }
    });

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  // Generate Excel template for inventory upload
  static generateExcelTemplate(): void {
    const templateData = [
      {
        'Product Name': 'Wireless Headphones',
        'SKU': 'WH001',
        'Category': 'Electronics',
        'Quantity': 100,
        'Cost Price': 50.00,
        'Selling Price': 75.00,
        'Supplier': 'TechCorp Ltd',
        'Description': 'High-quality wireless headphones with noise cancellation',
        'Image URL': '/images/products/wireless-headphones.jpg',
      },
      {
        'Product Name': 'Cotton T-Shirt',
        'SKU': 'TS002',
        'Category': 'Clothing',
        'Quantity': 50,
        'Cost Price': 15.00,
        'Selling Price': 25.00,
        'Supplier': 'Fashion Plus',
        'Description': 'Comfortable cotton t-shirt in various sizes',
        'Image URL': '/images/products/cotton-tshirt.jpg',
      },
      {
        'Product Name': 'Office Chair',
        'SKU': 'OC003',
        'Category': 'Furniture',
        'Quantity': 25,
        'Cost Price': 120.00,
        'Selling Price': 180.00,
        'Supplier': 'Office Solutions',
        'Description': 'Ergonomic office chair with lumbar support',
        'Image URL': '/images/products/office-chair.jpg',
      },
    ];

    const worksheet = XLSX.utils.json_to_sheet(templateData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Inventory Template');
    
    // Generate and download the file
    XLSX.writeFile(workbook, 'inventory_template.xlsx');
  }

  // Generate CSV template for inventory upload
  static generateCSVTemplate(): void {
    const templateData = [
      'Product Name,SKU,Category,Quantity,Cost Price,Selling Price,Supplier,Description,Image URL',
      'Wireless Headphones,WH001,Electronics,100,50.00,75.00,TechCorp Ltd,High-quality wireless headphones with noise cancellation,/images/products/wireless-headphones.jpg',
      'Cotton T-Shirt,TS002,Clothing,50,15.00,25.00,Fashion Plus,Comfortable cotton t-shirt in various sizes,/images/products/cotton-tshirt.jpg',
      'Office Chair,OC003,Furniture,25,120.00,180.00,Office Solutions,Ergonomic office chair with lumbar support,/images/products/office-chair.jpg',
    ].join('\n');

    const blob = new Blob([templateData], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'inventory_template.csv';
    link.click();
    window.URL.revokeObjectURL(url);
  }

  // Get upload statistics for a user
  static async getUploadStatistics(userId: string, month?: Date): Promise<{
    totalUploads: number;
    totalQuantityUploaded: number;
    lastUploadDate?: Date;
    monthlyQuantity: number;
  }> {
    const inventoryItems = await InventoryService.getInventoryItems(userId);
    const currentMonth = month || new Date();
    
    let totalUploads = 0;
    let totalQuantityUploaded = 0;
    let lastUploadDate: Date | undefined;
    let monthlyQuantity = 0;
    
    inventoryItems.forEach(item => {
      if (item.uploadDate) {
        totalUploads++;
        totalQuantityUploaded += item.lastUploadedQuantity || 0;
        
        if (!lastUploadDate || item.uploadDate > lastUploadDate) {
          lastUploadDate = item.uploadDate;
        }
        
        // Check if upload was in the current month
        if (item.uploadDate.getMonth() === currentMonth.getMonth() && 
            item.uploadDate.getFullYear() === currentMonth.getFullYear()) {
          monthlyQuantity += item.lastUploadedQuantity || 0;
        }
      }
    });
    
    return {
      totalUploads,
      totalQuantityUploaded,
      lastUploadDate,
      monthlyQuantity,
    };
  }
}
