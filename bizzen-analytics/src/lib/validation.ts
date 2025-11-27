import { z } from "zod";

// Inventory validation schema
export const inventorySchema = z.object({
  productName: z.string().min(1, "Product name is required").max(100, "Product name too long"),
  category: z.string().min(1, "Category is required"),
  costPrice: z.number().min(0, "Cost price must be positive"),
  sellingPrice: z.number().min(0, "Selling price must be positive"),
  quantity: z.number().int().min(0, "Quantity must be non-negative"),
  supplier: z.string().optional(),
  imageUrl: z.string().url("Invalid URL format").optional().or(z.literal("")),
});

// Sales validation schema
export const salesSchema = z.object({
  productId: z.string().min(1, "Product selection is required"),
  quantitySold: z.number().int().min(1, "Quantity must be at least 1"),
  sellingPrice: z.number().min(0, "Selling price must be positive"),
  date: z.string().min(1, "Date is required"),
});

// Expenses validation schema
export const expensesSchema = z.object({
  category: z.string().min(1, "Category is required"),
  description: z.string().min(1, "Description is required").max(500, "Description too long"),
  amount: z.number().min(0, "Amount must be positive"),
  date: z.string().min(1, "Date is required"),
  vendor: z.string().min(1, "Vendor is required"),
  paymentMethod: z.string().min(1, "Payment method is required"),
});

// User profile validation schema
export const userProfileSchema = z.object({
  businessName: z.string().min(1, "Business name is required").max(100),
  startDate: z.string().min(1, "Start date is required"),
  businessType: z.string().min(1, "Business type is required"),
  productCategory: z.string().min(1, "Product category is required"),
  description: z.string().max(1000, "Description too long"),
  targetCustomers: z.string().max(500, "Target customers description too long"),
  address: z.string().max(200, "Address too long"),
  phone: z.string().regex(/^[\+]?[1-9][\d]{0,15}$/, "Invalid phone number"),
  email: z.string().email("Invalid email format"),
  numberOfEmployees: z.number().int().min(0, "Number of employees must be non-negative"),
  annualRevenue: z.string().optional(),
});

// CSV upload validation
export const csvUploadSchema = z.object({
  file: z.instanceof(File, "Please select a file"),
  type: z.enum(["inventory", "sales", "expenses"], "Invalid file type"),
});

// Utility functions
export const validateForm = <T>(schema: z.ZodSchema<T>, data: unknown): { success: boolean; data?: T; errors?: string[] } => {
  try {
    const validatedData = schema.parse(data);
    return { success: true, data: validatedData };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { 
        success: false, 
        errors: error.errors.map(err => `${err.path.join('.')}: ${err.message}`)
      };
    }
    return { success: false, errors: ["Validation failed"] };
  }
};

// Date validation helpers
export const isValidDate = (dateString: string): boolean => {
  const date = new Date(dateString);
  return date instanceof Date && !isNaN(date.getTime());
};

export const isFutureDate = (dateString: string): boolean => {
  const date = new Date(dateString);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return date > today;
};

// Number validation helpers
export const isValidPrice = (price: number): boolean => {
  return price >= 0 && price <= 999999.99;
};

export const isValidQuantity = (quantity: number): boolean => {
  return Number.isInteger(quantity) && quantity >= 0 && quantity <= 999999;
};

// Business logic validation
export const validateInventoryUpdate = (currentQuantity: number, soldQuantity: number): boolean => {
  return currentQuantity >= soldQuantity;
};

export const validateProfitMargin = (costPrice: number, sellingPrice: number): boolean => {
  return sellingPrice >= costPrice;
};
