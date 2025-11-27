# Expenses CSV Upload Format Guide

## Overview
This guide explains the correct format for uploading expense data via CSV files to the Bizzen Analytics system.

## Required CSV Format

### Column Headers (Required)
Your CSV file must include these exact column headers:
- `category` - Expense category
- `amount` - Expense amount (positive number)
- `description` - Description of the expense
- `date` - Date in YYYY-MM-DD format
- `vendor` - Vendor/supplier name
- `paymentMethod` - Payment method used
- `imageUrl` - Optional image URL for receipt

### Sample CSV Format
```csv
category,amount,description,date,vendor,paymentMethod,imageUrl
Office Supplies,150,Stationery and office materials,2025-10-20,Office Depot,Credit Card,https://images.unsplash.com/photo-1586281380349-632531db7ed4?w=400&h=300&fit=crop
Marketing,500,Online advertising campaign,2025-10-20,Google Ads,Credit Card,https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400&h=300&fit=crop
Utilities,200,Electricity bill,2025-10-20,Local Electric Co,Bank Transfer,https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?w=400&h=300&fit=crop
Rent,1200,Monthly office rent,2025-10-20,Property Management,Check,https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=400&h=300&fit=crop
```

## Data Validation Rules

### 1. Required Fields
All required fields must have values:
- `category` - Cannot be empty
- `amount` - Must be a positive number
- `description` - Cannot be empty
- `date` - Must be in YYYY-MM-DD format
- `vendor` - Cannot be empty
- `paymentMethod` - Cannot be empty

### 2. Amount Validation
- Must be a positive number
- Can include decimal places (e.g., 150.50)
- Cannot be zero or negative

### 3. Date Validation
- Must be in YYYY-MM-DD format (e.g., 2025-10-20)
- Cannot be in the future
- Must be a valid date

### 4. Category Options
Recommended categories:
- Office Supplies
- Marketing
- Utilities
- Rent
- Travel
- Equipment
- Software
- Professional Services
- Insurance
- Other

### 5. Payment Method Options
Recommended payment methods:
- Credit Card
- Debit Card
- Bank Transfer
- Check
- Cash
- Other

## Common Issues and Solutions

### Issue 1: "Missing required columns"
**Problem**: CSV file doesn't have all required column headers.
**Solution**: Ensure your CSV has these exact headers: `category`, `amount`, `description`, `date`, `vendor`, `paymentMethod`

### Issue 2: "Invalid amount"
**Problem**: Amount field contains non-numeric values or negative numbers.
**Solution**: Ensure amounts are positive numbers (e.g., 150, 150.50)

### Issue 3: "Invalid date format"
**Problem**: Date is not in YYYY-MM-DD format.
**Solution**: Use format like 2025-10-20 (not 10/20/2025 or 20-10-2025)

### Issue 4: "Date cannot be in the future"
**Problem**: Date is set to a future date.
**Solution**: Use current or past dates only

### Issue 5: "Missing required fields"
**Problem**: Some rows have empty required fields.
**Solution**: Fill in all required fields for each row

## Best Practices

1. **Download Sample File**: Use the "Download Sample" button to get a properly formatted template
2. **Test with Small Files**: Start with a few rows to test the format
3. **Check Data Types**: Ensure amounts are numbers, dates are in correct format
4. **Avoid Special Characters**: Keep descriptions simple and avoid complex formatting
5. **Backup Your Data**: Keep a copy of your original data before uploading

## File Size Limits
- Maximum file size: 10MB
- Recommended: Keep files under 1000 rows for best performance

## Supported File Formats
- CSV files only (.csv extension)
- UTF-8 encoding recommended
- Comma-separated values

## Troubleshooting

If you encounter issues:
1. Check the error message for specific details
2. Verify all required columns are present
3. Ensure data types are correct
4. Download the sample file and compare your format
5. Try uploading a smaller test file first

## Support
For additional help, refer to the application's help section or contact support.
