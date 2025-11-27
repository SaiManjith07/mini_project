// Sales Template Generator
export class SalesTemplateService {
  // Generate Excel template for sales upload
  static generateSalesExcelTemplate(): void {
    const templateData = [
      {
        'Product Name': 'Wireless Headphones',
        'SKU': 'WH001',
        'Quantity Sold': 2,
        'Unit Price': 75.00,
        'Total Amount': 150.00,
        'Customer Name': 'John Smith',
        'Customer Phone': '+1234567890',
        'Payment Method': 'card',
        'Sale Date': '2024-01-15',
        'Notes': 'Customer was very satisfied with the product'
      },
      {
        'Product Name': 'Cotton T-Shirt',
        'SKU': 'TS002',
        'Quantity Sold': 3,
        'Unit Price': 25.00,
        'Total Amount': 75.00,
        'Customer Name': 'Sarah Johnson',
        'Customer Phone': '+1234567891',
        'Payment Method': 'cash',
        'Sale Date': '2024-01-15',
        'Notes': 'Bulk purchase for team uniforms'
      },
      {
        'Product Name': 'Office Chair',
        'SKU': 'OC003',
        'Quantity Sold': 1,
        'Unit Price': 180.00,
        'Total Amount': 180.00,
        'Customer Name': 'Mike Wilson',
        'Customer Phone': '+1234567892',
        'Payment Method': 'transfer',
        'Sale Date': '2024-01-16',
        'Notes': 'Corporate order - delivery scheduled'
      },
    ];

    const worksheet = XLSX.utils.json_to_sheet(templateData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Sales Template');
    
    // Generate and download the file
    XLSX.writeFile(workbook, 'sales_template.xlsx');
  }

  // Generate CSV template for sales upload
  static generateSalesCSVTemplate(): void {
    const templateData = [
      'Product Name,SKU,Quantity Sold,Unit Price,Total Amount,Customer Name,Customer Phone,Payment Method,Sale Date,Notes',
      'Wireless Headphones,WH001,2,75.00,150.00,John Smith,+1234567890,card,2024-01-15,Customer was very satisfied with the product',
      'Cotton T-Shirt,TS002,3,25.00,75.00,Sarah Johnson,+1234567891,cash,2024-01-15,Bulk purchase for team uniforms',
      'Office Chair,OC003,1,180.00,180.00,Mike Wilson,+1234567892,transfer,2024-01-16,Corporate order - delivery scheduled',
    ].join('\n');

    const blob = new Blob([templateData], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'sales_template.csv';
    link.click();
    window.URL.revokeObjectURL(url);
  }
}
