import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ChevronDown, ChevronUp } from "lucide-react";

interface UploadedDataPreviewProps {
  data: any[];
  type: "inventory" | "sales" | "expenses";
}

const UploadedDataPreview = ({ data, type }: UploadedDataPreviewProps) => {
  const [isExpanded, setIsExpanded] = useState(false);
  
  const displayData = isExpanded ? data : data.slice(0, 10);
  const hasMore = data.length > 10;

  const getColumns = () => {
    if (type === "inventory") {
      return ["Product Name", "Category", "Cost Price", "Selling Price", "Quantity", "Supplier"];
    } else if (type === "sales") {
      return ["Product Name", "Date", "Quantity Sold", "Selling Price"];
    } else {
      return ["Category", "Description", "Amount", "Date"];
    }
  };

  const renderRow = (item: any, index: number) => {
    if (type === "inventory") {
      return (
        <tr key={index} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
          <td className="px-4 py-3 text-sm">{item.productName}</td>
          <td className="px-4 py-3 text-sm">{item.category}</td>
          <td className="px-4 py-3 text-sm">${item.costPrice}</td>
          <td className="px-4 py-3 text-sm">${item.sellingPrice}</td>
          <td className="px-4 py-3 text-sm">{item.quantity}</td>
          <td className="px-4 py-3 text-sm">{item.supplier}</td>
        </tr>
      );
    } else if (type === "sales") {
      return (
        <tr key={index} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
          <td className="px-4 py-3 text-sm">{item.productName}</td>
          <td className="px-4 py-3 text-sm">{item.date}</td>
          <td className="px-4 py-3 text-sm">{item.quantitySold}</td>
          <td className="px-4 py-3 text-sm">${item.sellingPrice}</td>
        </tr>
      );
    } else {
      return (
        <tr key={index} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
          <td className="px-4 py-3 text-sm">{item.category}</td>
          <td className="px-4 py-3 text-sm">{item.description}</td>
          <td className="px-4 py-3 text-sm">${item.amount}</td>
          <td className="px-4 py-3 text-sm">{item.date}</td>
        </tr>
      );
    }
  };

  return (
    <Card className="mt-6 shadow-card">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Uploaded Data Preview</span>
          <span className="text-sm font-normal text-muted-foreground">
            Showing {displayData.length} of {data.length} items
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border border-border/50 overflow-hidden">
          <div className="overflow-x-auto max-h-[500px] overflow-y-auto">
            <table className="w-full">
              <thead className="bg-muted/50 sticky top-0">
                <tr>
                  {getColumns().map((col, idx) => (
                    <th key={idx} className="px-4 py-3 text-left text-sm font-semibold text-foreground">
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {displayData.map((item, index) => renderRow(item, index))}
              </tbody>
            </table>
          </div>
        </div>
        
        {hasMore && (
          <div className="mt-4 flex justify-center">
            <Button
              variant="outline"
              onClick={() => setIsExpanded(!isExpanded)}
              className="gap-2"
            >
              {isExpanded ? (
                <>
                  <ChevronUp className="w-4 h-4" />
                  Show Less
                </>
              ) : (
                <>
                  <ChevronDown className="w-4 h-4" />
                  Show {data.length - 10} More Items
                </>
              )}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default UploadedDataPreview;
