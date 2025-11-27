import { AlertCircle, FileSpreadsheet, Download } from "lucide-react";
import * as XLSX from "xlsx";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface FileUploadGuideProps {
  type: "inventory" | "sales" | "expenses";
}

const FileUploadGuide = ({ type }: FileUploadGuideProps) => {
  const templates = {
    inventory: {
      columns: ["productName", "category", "costPrice", "sellingPrice", "quantity", "supplier", "imageUrl"],
      example: "Laptop,Electronics,500,800,10,ABC Suppliers,https://example.com/laptop.jpg",
      description: "Upload your inventory items with product details, stock levels, and optional product images."
    },
    sales: {
      columns: ["productName", "date", "quantitySold", "sellingPrice"],
      example: `Laptop,${new Date().toISOString().split('T')[0]},2,800`,
      description: "Upload sales records. Product must exist in inventory first."
    },
    expenses: {
      columns: ["category", "description", "amount", "date"],
      example: `Rent,Monthly office rent,1500,${new Date().toISOString().split('T')[0]}`,
      description: "Upload expense records with category and details."
    }
  };

  const template = templates[type];

  const generateSampleData = () => {
    const sampleData: any[] = [];

    if (type === "inventory") {
      const categories = ["Electronics", "Furniture", "Clothing", "Food & Beverage", "Stationery", "Hardware"];
      const products = [
        { name: "Laptop", cat: "Electronics", cost: 500, sell: 800 },
        { name: "Desktop Computer", cat: "Electronics", cost: 600, sell: 950 },
        { name: "Wireless Mouse", cat: "Electronics", cost: 15, sell: 25 },
        { name: "Keyboard", cat: "Electronics", cost: 30, sell: 50 },
        { name: "Monitor 24 inch", cat: "Electronics", cost: 120, sell: 200 },
        { name: "Office Chair", cat: "Furniture", cost: 80, sell: 150 },
        { name: "Office Desk", cat: "Furniture", cost: 150, sell: 280 },
        { name: "Filing Cabinet", cat: "Furniture", cost: 90, sell: 170 },
        { name: "T-Shirt", cat: "Clothing", cost: 8, sell: 20 },
        { name: "Jeans", cat: "Clothing", cost: 20, sell: 45 },
        { name: "Sneakers", cat: "Clothing", cost: 35, sell: 75 },
        { name: "Coffee Beans 1kg", cat: "Food & Beverage", cost: 12, sell: 25 },
        { name: "Green Tea Box", cat: "Food & Beverage", cost: 8, sell: 15 },
        { name: "Notebook A4", cat: "Stationery", cost: 2, sell: 5 },
        { name: "Pen Set", cat: "Stationery", cost: 5, sell: 12 },
        { name: "Printer Paper Ream", cat: "Stationery", cost: 15, sell: 28 },
        { name: "Hammer", cat: "Hardware", cost: 12, sell: 22 },
        { name: "Screwdriver Set", cat: "Hardware", cost: 18, sell: 35 },
        { name: "Power Drill", cat: "Hardware", cost: 65, sell: 120 },
        { name: "LED Bulb Pack", cat: "Electronics", cost: 10, sell: 18 },
        { name: "USB Cable", cat: "Electronics", cost: 5, sell: 12 },
        { name: "Phone Stand", cat: "Electronics", cost: 8, sell: 15 },
        { name: "Bookshelf", cat: "Furniture", cost: 70, sell: 130 },
        { name: "Lamp", cat: "Furniture", cost: 25, sell: 45 },
        { name: "Jacket", cat: "Clothing", cost: 40, sell: 85 },
        { name: "Cap", cat: "Clothing", cost: 10, sell: 20 },
        { name: "Backpack", cat: "Clothing", cost: 30, sell: 60 },
        { name: "Water Bottle", cat: "Food & Beverage", cost: 8, sell: 15 },
        { name: "Stapler", cat: "Stationery", cost: 6, sell: 12 },
        { name: "Tape Dispenser", cat: "Stationery", cost: 4, sell: 9 },
      ];

      const suppliers = ["ABC Suppliers", "Global Trade Co", "Tech Wholesale", "Premium Goods Ltd", "Direct Import Inc"];

      products.forEach((product) => {
        sampleData.push({
          productName: product.name,
          category: product.cat,
          costPrice: product.cost,
          sellingPrice: product.sell,
          quantity: Math.floor(Math.random() * 100) + 5,
          supplier: suppliers[Math.floor(Math.random() * suppliers.length)]
        });
      });
    } else if (type === "sales") {
      const products = ["Laptop", "Desktop Computer", "Wireless Mouse", "Keyboard", "Monitor 24 inch", 
                        "Office Chair", "Office Desk", "T-Shirt", "Jeans", "Sneakers", "Coffee Beans 1kg",
                        "Notebook A4", "Pen Set", "Printer Paper Ream", "Hammer", "Screwdriver Set",
                        "Power Drill", "LED Bulb Pack", "USB Cable", "Phone Stand", "Bookshelf", "Lamp",
                        "Jacket", "Cap", "Backpack", "Water Bottle", "Stapler", "Tape Dispenser", "Green Tea Box", "Filing Cabinet"];
      
      const prices = [800, 950, 25, 50, 200, 150, 280, 20, 45, 75, 25, 5, 12, 28, 22, 35, 120, 18, 12, 15, 130, 45, 85, 20, 60, 15, 12, 9, 15, 170];

      // Get today's date
      const today = new Date();
      const todayString = today.toISOString().split('T')[0];

      for (let i = 0; i < 30; i++) {
        const idx = i % products.length;
        sampleData.push({
          productName: products[idx],
          date: todayString, // Use today's date for all sales records
          quantitySold: Math.floor(Math.random() * 10) + 1,
          sellingPrice: prices[idx]
        });
      }
    } else if (type === "expenses") {
      const categories = ["Rent", "Utilities", "Salaries", "Marketing", "Supplies", "Other"];
      const descriptions = {
        Rent: ["Monthly office rent", "Warehouse rent", "Retail space rent"],
        Utilities: ["Electricity bill", "Water bill", "Internet service", "Phone service"],
        Salaries: ["Staff salaries", "Manager salary", "Part-time wages"],
        Marketing: ["Social media ads", "Google Ads campaign", "Flyer printing", "Billboard advertising"],
        Supplies: ["Office supplies", "Cleaning supplies", "Packaging materials", "Shipping materials"],
        Other: ["Equipment maintenance", "Software subscription", "Insurance premium", "License renewal"]
      };

      for (let i = 0; i < 30; i++) {
        const category = categories[i % categories.length];
        const descList = descriptions[category as keyof typeof descriptions];
        const desc = descList[Math.floor(Math.random() * descList.length)];
        const amount = category === "Rent" ? Math.floor(Math.random() * 2000) + 1000 :
                       category === "Salaries" ? Math.floor(Math.random() * 3000) + 2000 :
                       Math.floor(Math.random() * 500) + 50;
        // Use today's date for all expense records
        const today = new Date().toISOString().split('T')[0];

        sampleData.push({
          category,
          description: desc,
          amount,
          date: today
        });
      }
    }

    return sampleData;
  };

  const downloadTemplate = () => {
    const sampleData = generateSampleData();
    const ws = XLSX.utils.json_to_sheet(sampleData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, type.charAt(0).toUpperCase() + type.slice(1));
    XLSX.writeFile(wb, `${type}_template_sample.xlsx`);
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <AlertCircle className="w-4 h-4 mr-2" />
          Upload Guide
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5" />
            {type.charAt(0).toUpperCase() + type.slice(1)} File Upload Guide
          </DialogTitle>
          <DialogDescription>
            {template.description}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              <strong>Supported formats:</strong> .xlsx, .xls, .csv
            </AlertDescription>
          </Alert>

          <div className="space-y-2">
            <h4 className="font-semibold text-sm">Required Columns (in exact order):</h4>
            <div className="bg-muted p-3 rounded-md">
              <code className="text-sm">{template.columns.join(", ")}</code>
            </div>
          </div>

          <div className="space-y-2">
            <h4 className="font-semibold text-sm">Example Row:</h4>
            <div className="bg-muted p-3 rounded-md">
              <code className="text-sm">{template.example}</code>
            </div>
          </div>

          <div className="space-y-2">
            <h4 className="font-semibold text-sm">Important Notes:</h4>
            <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
              <li>First row must contain column headers (exact names as shown above)</li>
              <li>All columns are required - don't leave any empty</li>
              <li>Dates must be in format: YYYY-MM-DD (e.g., 2025-01-15)</li>
              <li>Numbers should not contain currency symbols or commas</li>
              {type === "inventory" && (
                <>
                  <li>If product already exists, it will be updated (not duplicated)</li>
                  <li>Category examples: Electronics, Furniture, Clothing, etc.</li>
                  <li>Product images: You can include product image URLs (optional column)</li>
                </>
              )}
              {type === "sales" && (
                <>
                  <li>Product must exist in inventory before uploading sales</li>
                  <li>Inventory quantity will automatically reduce after upload</li>
                </>
              )}
              {type === "expenses" && (
                <li>Valid categories: Rent, Utilities, Salaries, Marketing, Supplies, Other</li>
              )}
            </ul>
          </div>

          <div className="bg-primary/5 p-4 rounded-md border border-primary/10">
            <h4 className="font-semibold text-sm mb-2 flex items-center gap-2">
              <Download className="w-4 h-4" />
              Download Template
            </h4>
            <p className="text-sm text-muted-foreground mb-3">
              Create a spreadsheet with the columns listed above to get started.
            </p>
            <Button variant="outline" size="sm" className="w-full" onClick={downloadTemplate}>
              Download {type.charAt(0).toUpperCase() + type.slice(1)} Template (30 Samples)
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default FileUploadGuide;
