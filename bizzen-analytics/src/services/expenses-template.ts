// Expenses Template Generator
export class ExpensesTemplateService {
  // Generate Excel template for expenses upload
  static generateExpensesExcelTemplate(): void {
    const templateData = [
      {
        'Category': 'Supplies',
        'Description': 'Office stationery and supplies',
        'Amount': 150.00,
        'Expense Date': '2024-01-15',
        'Vendor': 'Office Depot',
        'Receipt Number': 'RCP001',
        'Notes': 'Monthly office supplies order'
      },
      {
        'Category': 'Marketing',
        'Description': 'Social media advertising campaign',
        'Amount': 500.00,
        'Expense Date': '2024-01-16',
        'Vendor': 'Facebook Ads',
        'Receipt Number': 'FB001',
        'Notes': 'Q1 marketing campaign launch'
      },
      {
        'Category': 'Utilities',
        'Description': 'Monthly electricity bill',
        'Amount': 200.00,
        'Expense Date': '2024-01-17',
        'Vendor': 'Electric Company',
        'Receipt Number': 'ELC001',
        'Notes': 'Office electricity for January'
      },
      {
        'Category': 'Rent',
        'Description': 'Office rent payment',
        'Amount': 2000.00,
        'Expense Date': '2024-01-01',
        'Vendor': 'Property Management Co',
        'Receipt Number': 'RENT001',
        'Notes': 'Monthly office rent'
      },
    ];

    const worksheet = XLSX.utils.json_to_sheet(templateData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Expenses Template');
    
    // Generate and download the file
    XLSX.writeFile(workbook, 'expenses_template.xlsx');
  }

  // Generate CSV template for expenses upload
  static generateExpensesCSVTemplate(): void {
    const templateData = [
      'Category,Description,Amount,Expense Date,Vendor,Receipt Number,Notes',
      'Supplies,Office stationery and supplies,150.00,2024-01-15,Office Depot,RCP001,Monthly office supplies order',
      'Marketing,Social media advertising campaign,500.00,2024-01-16,Facebook Ads,FB001,Q1 marketing campaign launch',
      'Utilities,Monthly electricity bill,200.00,2024-01-17,Electric Company,ELC001,Office electricity for January',
      'Rent,Office rent payment,2000.00,2024-01-01,Property Management Co,RENT001,Monthly office rent',
    ].join('\n');

    const blob = new Blob([templateData], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'expenses_template.csv';
    link.click();
    window.URL.revokeObjectURL(url);
  }
}
