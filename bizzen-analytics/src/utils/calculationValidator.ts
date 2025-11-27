// Professional Calculation Validation Service
// Ensures all calculations are accurate and robust

export interface CalculationValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  suggestions: string[];
  data: any;
}

export interface SalesCalculationData {
  sellingPrice: number;
  quantitySold: number;
  totalRevenue: number;
  profit?: number;
  costPrice?: number;
}

export interface ExpenseCalculationData {
  amount: number;
  category: string;
  date: string;
}

export interface InventoryCalculationData {
  quantity: number;
  sellingPrice: number;
  costPrice?: number;
  minStockLevel?: number;
  totalValue: number;
  isLowStock: boolean;
}

export class CalculationValidator {
  private static readonly MAX_SAFE_INTEGER = Number.MAX_SAFE_INTEGER;
  private static readonly MIN_SAFE_INTEGER = Number.MIN_SAFE_INTEGER;
  private static readonly PRECISION_THRESHOLD = 0.01;

  // Validate sales calculations
  static validateSalesCalculation(data: SalesCalculationData): CalculationValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];
    const suggestions: string[] = [];

    // Validate selling price
    if (!this.isValidNumber(data.sellingPrice)) {
      errors.push(`Invalid selling price: ${data.sellingPrice}`);
    } else if (data.sellingPrice < 0) {
      errors.push(`Selling price cannot be negative: ${data.sellingPrice}`);
    } else if (data.sellingPrice > this.MAX_SAFE_INTEGER) {
      errors.push(`Selling price exceeds maximum safe value: ${data.sellingPrice}`);
    }

    // Validate quantity
    if (!this.isValidNumber(data.quantitySold)) {
      errors.push(`Invalid quantity sold: ${data.quantitySold}`);
    } else if (data.quantitySold < 0) {
      errors.push(`Quantity sold cannot be negative: ${data.quantitySold}`);
    } else if (!Number.isInteger(data.quantitySold)) {
      warnings.push(`Quantity sold should be a whole number: ${data.quantitySold}`);
    }

    // Validate total revenue calculation
    if (this.isValidNumber(data.sellingPrice) && this.isValidNumber(data.quantitySold)) {
      const expectedRevenue = data.sellingPrice * data.quantitySold;
      const actualRevenue = data.totalRevenue;
      
      if (!this.isValidNumber(actualRevenue)) {
        errors.push(`Invalid total revenue: ${actualRevenue}`);
      } else {
        const difference = Math.abs(expectedRevenue - actualRevenue);
        if (difference > this.PRECISION_THRESHOLD) {
          errors.push(`Revenue calculation mismatch. Expected: ${expectedRevenue}, Actual: ${actualRevenue}`);
        }
      }
    }

    // Validate profit calculation if cost price is provided
    if (data.costPrice !== undefined && data.profit !== undefined) {
      if (!this.isValidNumber(data.costPrice)) {
        errors.push(`Invalid cost price: ${data.costPrice}`);
      } else if (data.costPrice < 0) {
        errors.push(`Cost price cannot be negative: ${data.costPrice}`);
      }

      if (this.isValidNumber(data.costPrice) && this.isValidNumber(data.sellingPrice) && this.isValidNumber(data.quantitySold)) {
        const expectedProfit = (data.sellingPrice - data.costPrice) * data.quantitySold;
        const actualProfit = data.profit;
        
        if (!this.isValidNumber(actualProfit)) {
          errors.push(`Invalid profit: ${actualProfit}`);
        } else {
          const difference = Math.abs(expectedProfit - actualProfit);
          if (difference > this.PRECISION_THRESHOLD) {
            errors.push(`Profit calculation mismatch. Expected: ${expectedProfit}, Actual: ${actualProfit}`);
          }
        }
      }
    }

    // Business logic validations
    if (data.sellingPrice > 0 && data.quantitySold > 0) {
      const avgPrice = data.totalRevenue / data.quantitySold;
      if (Math.abs(avgPrice - data.sellingPrice) > this.PRECISION_THRESHOLD) {
        warnings.push(`Average price (${avgPrice.toFixed(2)}) doesn't match selling price (${data.sellingPrice})`);
      }
    }

    // Suggestions
    if (data.sellingPrice > 100000) {
      suggestions.push('Consider breaking down large sales into smaller transactions for better tracking');
    }

    if (data.quantitySold > 1000) {
      suggestions.push('Large quantity sales detected - consider bulk pricing strategies');
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
      suggestions,
      data
    };
  }

  // Validate expense calculations
  static validateExpenseCalculation(data: ExpenseCalculationData): CalculationValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];
    const suggestions: string[] = [];

    // Validate amount
    if (!this.isValidNumber(data.amount)) {
      errors.push(`Invalid expense amount: ${data.amount}`);
    } else if (data.amount < 0) {
      errors.push(`Expense amount cannot be negative: ${data.amount}`);
    } else if (data.amount > this.MAX_SAFE_INTEGER) {
      errors.push(`Expense amount exceeds maximum safe value: ${data.amount}`);
    }

    // Validate category
    if (!data.category || typeof data.category !== 'string' || data.category.trim() === '') {
      warnings.push('Expense category is empty or invalid');
    }

    // Validate date
    if (!data.date) {
      warnings.push('Expense date is missing');
    } else {
      const expenseDate = new Date(data.date);
      if (isNaN(expenseDate.getTime())) {
        errors.push(`Invalid expense date: ${data.date}`);
      } else {
        const now = new Date();
        const daysDiff = Math.abs(now.getTime() - expenseDate.getTime()) / (1000 * 60 * 60 * 24);
        if (daysDiff > 365) {
          warnings.push(`Expense date is more than a year old: ${data.date}`);
        }
      }
    }

    // Business logic validations
    if (data.amount > 100000) {
      suggestions.push('Large expense detected - consider categorizing as capital expenditure');
    }

    if (data.amount < 1) {
      suggestions.push('Very small expense amount - verify if this is correct');
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
      suggestions,
      data
    };
  }

  // Validate inventory calculations
  static validateInventoryCalculation(data: InventoryCalculationData): CalculationValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];
    const suggestions: string[] = [];

    // Validate quantity
    if (!this.isValidNumber(data.quantity)) {
      errors.push(`Invalid inventory quantity: ${data.quantity}`);
    } else if (data.quantity < 0) {
      errors.push(`Inventory quantity cannot be negative: ${data.quantity}`);
    } else if (!Number.isInteger(data.quantity)) {
      warnings.push(`Inventory quantity should be a whole number: ${data.quantity}`);
    }

    // Validate selling price
    if (!this.isValidNumber(data.sellingPrice)) {
      errors.push(`Invalid selling price: ${data.sellingPrice}`);
    } else if (data.sellingPrice < 0) {
      errors.push(`Selling price cannot be negative: ${data.sellingPrice}`);
    }

    // Validate cost price if provided
    if (data.costPrice !== undefined) {
      if (!this.isValidNumber(data.costPrice)) {
        errors.push(`Invalid cost price: ${data.costPrice}`);
      } else if (data.costPrice < 0) {
        errors.push(`Cost price cannot be negative: ${data.costPrice}`);
      }
    }

    // Validate total value calculation
    if (this.isValidNumber(data.quantity) && this.isValidNumber(data.sellingPrice)) {
      const expectedValue = data.quantity * data.sellingPrice;
      const actualValue = data.totalValue;
      
      if (!this.isValidNumber(actualValue)) {
        errors.push(`Invalid total value: ${actualValue}`);
      } else {
        const difference = Math.abs(expectedValue - actualValue);
        if (difference > this.PRECISION_THRESHOLD) {
          errors.push(`Total value calculation mismatch. Expected: ${expectedValue}, Actual: ${actualValue}`);
        }
      }
    }

    // Validate minimum stock level
    if (data.minStockLevel !== undefined) {
      if (!this.isValidNumber(data.minStockLevel)) {
        errors.push(`Invalid minimum stock level: ${data.minStockLevel}`);
      } else if (data.minStockLevel < 0) {
        errors.push(`Minimum stock level cannot be negative: ${data.minStockLevel}`);
      } else if (!Number.isInteger(data.minStockLevel)) {
        warnings.push(`Minimum stock level should be a whole number: ${data.minStockLevel}`);
      }
    }

    // Validate low stock calculation
    if (data.minStockLevel !== undefined && this.isValidNumber(data.quantity)) {
      const expectedLowStock = data.quantity < data.minStockLevel;
      if (expectedLowStock !== data.isLowStock) {
        errors.push(`Low stock calculation mismatch. Expected: ${expectedLowStock}, Actual: ${data.isLowStock}`);
      }
    }

    // Business logic validations
    if (data.costPrice !== undefined && data.sellingPrice !== undefined) {
      const margin = ((data.sellingPrice - data.costPrice) / data.sellingPrice) * 100;
      if (margin < 0) {
        warnings.push(`Negative profit margin detected: ${margin.toFixed(2)}%`);
      } else if (margin > 100) {
        warnings.push(`Unusually high profit margin: ${margin.toFixed(2)}%`);
      }
    }

    // Suggestions
    if (data.quantity > 10000) {
      suggestions.push('Large inventory quantity detected - consider bulk storage optimization');
    }

    if (data.totalValue > 1000000) {
      suggestions.push('High-value inventory item - consider insurance and security measures');
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
      suggestions,
      data
    };
  }

  // Validate profit calculations
  static validateProfitCalculation(
    totalRevenue: number,
    totalExpenses: number,
    netProfit: number,
    profitMargin: number
  ): CalculationValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];
    const suggestions: string[] = [];

    // Validate inputs
    if (!this.isValidNumber(totalRevenue)) {
      errors.push(`Invalid total revenue: ${totalRevenue}`);
    } else if (totalRevenue < 0) {
      errors.push(`Total revenue cannot be negative: ${totalRevenue}`);
    }

    if (!this.isValidNumber(totalExpenses)) {
      errors.push(`Invalid total expenses: ${totalExpenses}`);
    } else if (totalExpenses < 0) {
      errors.push(`Total expenses cannot be negative: ${totalExpenses}`);
    }

    // Validate net profit calculation
    if (this.isValidNumber(totalRevenue) && this.isValidNumber(totalExpenses)) {
      const expectedNetProfit = totalRevenue - totalExpenses;
      const actualNetProfit = netProfit;
      
      if (!this.isValidNumber(actualNetProfit)) {
        errors.push(`Invalid net profit: ${actualNetProfit}`);
      } else {
        const difference = Math.abs(expectedNetProfit - actualNetProfit);
        if (difference > this.PRECISION_THRESHOLD) {
          errors.push(`Net profit calculation mismatch. Expected: ${expectedNetProfit}, Actual: ${actualNetProfit}`);
        }
      }
    }

    // Validate profit margin calculation
    if (this.isValidNumber(totalRevenue) && this.isValidNumber(netProfit)) {
      let expectedProfitMargin = 0;
      if (totalRevenue > 0) {
        expectedProfitMargin = (netProfit / totalRevenue) * 100;
      } else if (totalExpenses > 0) {
        expectedProfitMargin = -100; // 100% loss when no revenue but have expenses
      }
      
      const actualProfitMargin = profitMargin;
      
      if (!this.isValidNumber(actualProfitMargin)) {
        errors.push(`Invalid profit margin: ${actualProfitMargin}`);
      } else {
        const difference = Math.abs(expectedProfitMargin - actualProfitMargin);
        if (difference > this.PRECISION_THRESHOLD) {
          errors.push(`Profit margin calculation mismatch. Expected: ${expectedProfitMargin.toFixed(2)}%, Actual: ${actualProfitMargin.toFixed(2)}%`);
        }
      }
    }

    // Business logic validations
    if (totalExpenses > totalRevenue) {
      warnings.push('Expenses exceed revenue - business is operating at a loss');
    }

    if (profitMargin > 50) {
      suggestions.push('High profit margin detected - consider competitive pricing strategies');
    } else if (profitMargin < 5) {
      suggestions.push('Low profit margin detected - consider cost optimization or price increases');
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
      suggestions,
      data: {
        totalRevenue,
        totalExpenses,
        netProfit,
        profitMargin
      }
    };
  }

  // Utility method to check if a number is valid
  private static isValidNumber(value: any): boolean {
    if (value === null || value === undefined) {
      return false;
    }
    
    const num = Number(value);
    return !isNaN(num) && isFinite(num);
  }

  // Comprehensive validation for all calculations
  static validateAllCalculations(data: {
    sales: SalesCalculationData[];
    expenses: ExpenseCalculationData[];
    inventory: InventoryCalculationData[];
    profit: {
      totalRevenue: number;
      totalExpenses: number;
      netProfit: number;
      profitMargin: number;
    };
  }): {
    isValid: boolean;
    salesValidation: CalculationValidationResult[];
    expensesValidation: CalculationValidationResult[];
    inventoryValidation: CalculationValidationResult[];
    profitValidation: CalculationValidationResult;
    summary: {
      totalErrors: number;
      totalWarnings: number;
      totalSuggestions: number;
    };
  } {
    const salesValidation = data.sales.map(sale => this.validateSalesCalculation(sale));
    const expensesValidation = data.expenses.map(expense => this.validateExpenseCalculation(expense));
    const inventoryValidation = data.inventory.map(item => this.validateInventoryCalculation(item));
    const profitValidation = this.validateProfitCalculation(
      data.profit.totalRevenue,
      data.profit.totalExpenses,
      data.profit.netProfit,
      data.profit.profitMargin
    );

    const totalErrors = [
      ...salesValidation.flatMap(v => v.errors),
      ...expensesValidation.flatMap(v => v.errors),
      ...inventoryValidation.flatMap(v => v.errors),
      ...profitValidation.errors
    ].length;

    const totalWarnings = [
      ...salesValidation.flatMap(v => v.warnings),
      ...expensesValidation.flatMap(v => v.warnings),
      ...inventoryValidation.flatMap(v => v.warnings),
      ...profitValidation.warnings
    ].length;

    const totalSuggestions = [
      ...salesValidation.flatMap(v => v.suggestions),
      ...expensesValidation.flatMap(v => v.suggestions),
      ...inventoryValidation.flatMap(v => v.suggestions),
      ...profitValidation.suggestions
    ].length;

    return {
      isValid: totalErrors === 0,
      salesValidation,
      expensesValidation,
      inventoryValidation,
      profitValidation,
      summary: {
        totalErrors,
        totalWarnings,
        totalSuggestions
      }
    };
  }
}

// Export utility functions for easy use
export const validateCalculation = CalculationValidator.validateAllCalculations;
export const validateSales = CalculationValidator.validateSalesCalculation;
export const validateExpenses = CalculationValidator.validateExpenseCalculation;
export const validateInventory = CalculationValidator.validateInventoryCalculation;
export const validateProfit = CalculationValidator.validateProfitCalculation;
