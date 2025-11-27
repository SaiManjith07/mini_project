import React, { useState } from 'react';
import { collection, addDoc, doc, setDoc } from 'firebase/firestore';
import { db, auth } from '@/lib/firebase';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Upload, FileText, CheckCircle, AlertCircle, Download } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface CSVUploadProps {
  collectionName: string;
  sampleFileName: string;
  onDataUploaded?: () => void;
}

const CSVUpload: React.FC<CSVUploadProps> = ({ collectionName, sampleFileName, onDataUploaded }) => {
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<{
    type: 'success' | 'error' | null;
    message: string;
  }>({ type: null, message: '' });
  const { toast } = useToast();

  const parseCSV = (csvText: string): any[] => {
    const lines = csvText.split('\n');
    const headers = lines[0].split(',').map(h => h.trim());
    const data = [];

    for (let i = 1; i < lines.length; i++) {
      if (lines[i].trim()) {
        const values = lines[i].split(',').map(v => v.trim());
        const row: any = {};
        headers.forEach((header, index) => {
          let value = values[index] || '';
          
          // Handle date fields
          if (header.toLowerCase().includes('date')) {
            // Try to parse the date and convert to proper format
            if (value) {
              const date = new Date(value);
              if (!isNaN(date.getTime())) {
                value = date.toISOString().split('T')[0]; // YYYY-MM-DD format
              } else {
                console.warn(`Invalid date found: ${value}`);
                value = ''; // Set empty for invalid dates
              }
            }
          }
          
          // Handle numeric fields
          if (header.toLowerCase().includes('amount') || 
              header.toLowerCase().includes('price') || 
              header.toLowerCase().includes('quantity') ||
              header.toLowerCase().includes('cost')) {
            const numValue = parseFloat(value);
            value = isNaN(numValue) ? 0 : numValue;
          }
          
          row[header] = value;
        });
        data.push(row);
      }
    }

    return data;
  };

  const uploadData = async (data: any[], collectionName: string) => {
    if (!auth.currentUser) return;

    const batch = [];
    for (const item of data) {
      // Ensure all required fields have safe defaults
      const processedItem = { ...item };
      
      // Validate and fix amount field
      if (processedItem.amount !== undefined) {
        const amount = parseFloat(processedItem.amount);
        processedItem.amount = isNaN(amount) ? 0 : amount;
      }
      
      // Validate and fix date field
      if (processedItem.date) {
        const date = new Date(processedItem.date);
        if (isNaN(date.getTime())) {
          console.warn(`Invalid date found: ${processedItem.date}, using current date`);
          processedItem.date = new Date().toISOString().split('T')[0];
        } else {
          processedItem.date = date.toISOString().split('T')[0];
        }
      }
      
      // Calculate profit for sales data
      if (collectionName === 'sales' && processedItem.sellingPrice && processedItem.costPrice) {
        const sellingPrice = parseFloat(processedItem.sellingPrice) || 0;
        const costPrice = parseFloat(processedItem.costPrice) || 0;
        const quantitySold = parseFloat(processedItem.quantitySold) || 0;
        processedItem.profit = (sellingPrice - costPrice) * quantitySold;
      }
      
      batch.push(
        addDoc(collection(db, `users/${auth.currentUser.uid}/${collectionName}`), {
          ...processedItem,
          createdAt: new Date(),
          uploadedAt: new Date()
        })
      );
    }

    await Promise.all(batch);
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setUploadStatus({ type: null, message: '' });

    try {
      const text = await file.text();
      const data = parseCSV(text);

      if (data.length === 0) {
        throw new Error('No data found in CSV file');
      }

      await uploadData(data, collectionName);

      setUploadStatus({
        type: 'success',
        message: `Successfully uploaded ${data.length} ${collectionName} records!`
      });

      toast({
        title: "Upload Successful",
        description: `${data.length} ${collectionName} records uploaded successfully!`,
      });

      if (onDataUploaded) {
        onDataUploaded();
      }

    } catch (error: any) {
      setUploadStatus({
        type: 'error',
        message: `Upload failed: ${error.message}`
      });

      toast({
        title: "Upload Failed",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  const downloadSampleFile = () => {
    // Create sample data based on collection type
    let sampleData = '';
    
    if (collectionName === 'inventory') {
      sampleData = `productName,quantity,sellingPrice,costPrice,category,supplier,lastRestocked,minStockLevel
Laptop Pro,15,1200,900,Electronics,Tech Distributor Inc,2025-10-15,5
Wireless Mouse,50,25,15,Accessories,Peripheral Supply Co,2025-10-16,10
Gaming Keyboard,8,150,100,Electronics,Gaming Gear Ltd,2025-10-14,3
Monitor 24",12,300,200,Electronics,Display Solutions,2025-10-17,4`;
     } else if (collectionName === 'sales') {
       sampleData = `productName,quantitySold,sellingPrice,costPrice,totalRevenue,date,customerName,notes
Laptop Pro,2,1200,900,2400,2025-10-18,John Smith,Corporate purchase
Wireless Mouse,5,25,15,125,2025-10-18,Sarah Johnson,Bulk order
Gaming Keyboard,1,150,100,150,2025-10-18,Mike Wilson,Individual sale
Monitor 24",1,300,200,300,2025-10-17,Lisa Brown,Office upgrade`;
    } else if (collectionName === 'expenses') {
      sampleData = `category,amount,description,date,vendor,paymentMethod
Office Supplies,150,Stationery and office materials,2025-10-18,Office Depot,Credit Card
Marketing,500,Online advertising campaign,2025-10-18,Google Ads,Credit Card
Utilities,200,Electricity bill,2025-10-18,Local Electric Co,Bank Transfer
Rent,1200,Monthly office rent,2025-10-18,Property Management,Check`;
    }

    const blob = new Blob([sampleData], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = sampleFileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  return (
    <Card className="shadow-sm border border-border/50 bg-card/80 backdrop-blur-sm">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-base font-semibold">
          <Upload className="w-4 h-4" />
          Upload CSV Data
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* Upload Section */}
        <div className="border-2 border-dashed border-border rounded-lg p-4 text-center">
          <FileText className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
          <h3 className="text-sm font-semibold mb-1">Upload Your {collectionName.charAt(0).toUpperCase() + collectionName.slice(1)} Data</h3>
          <p className="text-xs text-muted-foreground mb-3">
            Upload CSV files to populate your {collectionName} data
          </p>
          <input
            type="file"
            accept=".csv"
            onChange={handleFileUpload}
            disabled={uploading}
            className="hidden"
            id={`csv-upload-${collectionName}`}
          />
          <label
            htmlFor={`csv-upload-${collectionName}`}
            className={`inline-flex items-center px-3 py-1.5 rounded-lg border cursor-pointer transition-colors text-sm ${
              uploading
                ? 'bg-muted text-muted-foreground cursor-not-allowed'
                : 'bg-primary text-primary-foreground hover:bg-primary/90'
            }`}
          >
            <Upload className="w-3 h-3 mr-1" />
            {uploading ? 'Uploading...' : 'Choose CSV File'}
          </label>
        </div>

        {/* Upload Status */}
        {uploadStatus.type && (
          <div className={`flex items-center gap-2 p-2 rounded-lg text-xs ${
            uploadStatus.type === 'success' 
              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800'
              : 'bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-400 border border-red-200 dark:border-red-800'
          }`}>
            {uploadStatus.type === 'success' ? (
              <CheckCircle className="w-3 h-3" />
            ) : (
              <AlertCircle className="w-3 h-3" />
            )}
            <span className="font-medium">{uploadStatus.message}</span>
          </div>
        )}

        {/* Sample File Download */}
        <div className="bg-muted/30 rounded-lg p-3">
          <h4 className="font-semibold mb-1 text-sm">Need a sample file?</h4>
          <p className="text-xs text-muted-foreground mb-2">
            Download our sample CSV file to see the correct format
          </p>
          <Button
            variant="outline"
            onClick={downloadSampleFile}
            className="flex items-center gap-1 text-xs h-7"
          >
            <Download className="w-3 h-3" />
            Download Sample File
          </Button>
        </div>

        {/* Instructions */}
        <div className="bg-muted/30 rounded-lg p-3">
          <h4 className="font-semibold mb-1 text-sm">Upload Instructions:</h4>
          <ul className="text-xs text-muted-foreground space-y-0.5">
            <li>• File must be in CSV format (.csv)</li>
            <li>• First row should contain column headers</li>
            <li>• Dates should be in YYYY-MM-DD format</li>
            <li>• Numbers will be automatically converted</li>
            <li>• Data will be stored in your personal collection</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
};

export default CSVUpload;