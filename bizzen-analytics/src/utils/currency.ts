// Currency formatting utilities for Bizzen Analytics
// Supports multiple currencies with proper formatting

export const formatCurrency = (amount: number, currency: string = 'INR'): string => {
  if (isNaN(amount) || !isFinite(amount)) {
    amount = 0;
  }

  if (currency === 'INR') {
    return `₹${amount.toLocaleString('en-IN')}`;
  } else if (currency === 'USD') {
    return `$${amount.toLocaleString('en-US')}`;
  } else if (currency === 'EUR') {
    return `€${amount.toLocaleString('en-EU')}`;
  } else if (currency === 'GBP') {
    return `£${amount.toLocaleString('en-GB')}`;
  } else if (currency === 'CAD') {
    return `C$${amount.toLocaleString('en-CA')}`;
  } else if (currency === 'AUD') {
    return `A$${amount.toLocaleString('en-AU')}`;
  } else if (currency === 'JPY') {
    return `¥${amount.toLocaleString('en-JP')}`;
  }
  
  // Default formatting
  return `${amount.toLocaleString()}`;
};

export const formatIndianCurrency = (amount: number): string => {
  if (isNaN(amount) || !isFinite(amount)) {
    amount = 0;
  }
  return `₹${amount.toLocaleString('en-IN')}`;
};

export const formatCurrencyCompact = (amount: number, currency: string = 'INR'): string => {
  if (isNaN(amount) || !isFinite(amount)) {
    amount = 0;
  }

  const absAmount = Math.abs(amount);
  
  if (absAmount >= 10000000) { // 1 crore
    const crores = absAmount / 10000000;
    const symbol = currency === 'INR' ? '₹' : currency === 'USD' ? '$' : currency === 'EUR' ? '€' : currency === 'GBP' ? '£' : '';
    return `${symbol}${crores.toFixed(1)}Cr`;
  } else if (absAmount >= 100000) { // 1 lakh
    const lakhs = absAmount / 100000;
    const symbol = currency === 'INR' ? '₹' : currency === 'USD' ? '$' : currency === 'EUR' ? '€' : currency === 'GBP' ? '£' : '';
    return `${symbol}${lakhs.toFixed(1)}L`;
  } else if (absAmount >= 1000) { // 1 thousand
    const thousands = absAmount / 1000;
    const symbol = currency === 'INR' ? '₹' : currency === 'USD' ? '$' : currency === 'EUR' ? '€' : currency === 'GBP' ? '£' : '';
    return `${symbol}${thousands.toFixed(1)}K`;
  } else {
    return formatCurrency(amount, currency);
  }
};

export const parseCurrency = (value: string, currency: string = 'INR'): number => {
  if (!value || typeof value !== 'string') {
    return 0;
  }

  // Remove currency symbols and spaces
  let cleanValue = value.replace(/[₹$€£¥,]/g, '').trim();
  
  // Handle Indian number format (lakhs, crores)
  if (currency === 'INR') {
    if (cleanValue.toLowerCase().includes('cr')) {
      const num = parseFloat(cleanValue.replace(/cr/gi, ''));
      return num * 10000000;
    } else if (cleanValue.toLowerCase().includes('l')) {
      const num = parseFloat(cleanValue.replace(/l/gi, ''));
      return num * 100000;
    } else if (cleanValue.toLowerCase().includes('k')) {
      const num = parseFloat(cleanValue.replace(/k/gi, ''));
      return num * 1000;
    }
  }

  // Parse as regular number
  const parsed = parseFloat(cleanValue);
  return isNaN(parsed) ? 0 : parsed;
};

export const getCurrencySymbol = (currency: string): string => {
  switch (currency) {
    case 'INR': return '₹';
    case 'USD': return '$';
    case 'EUR': return '€';
    case 'GBP': return '£';
    case 'CAD': return 'C$';
    case 'AUD': return 'A$';
    case 'JPY': return '¥';
    default: return '';
  }
};

export const getCurrencyName = (currency: string): string => {
  switch (currency) {
    case 'INR': return 'Indian Rupee';
    case 'USD': return 'US Dollar';
    case 'EUR': return 'Euro';
    case 'GBP': return 'British Pound';
    case 'CAD': return 'Canadian Dollar';
    case 'AUD': return 'Australian Dollar';
    case 'JPY': return 'Japanese Yen';
    default: return currency;
  }
};

// Format numbers with Indian locale (for quantities, percentages, etc.)
export const formatIndianNumber = (value: number): string => {
  if (isNaN(value) || !isFinite(value)) {
    return '0';
  }
  return value.toLocaleString('en-IN');
};

// Format percentage
export const formatPercentage = (value: number, decimals: number = 1): string => {
  if (isNaN(value) || !isFinite(value)) {
    return '0%';
  }
  return `${(value || 0).toFixed(decimals)}%`;
};

// Format profit margin with color indication
export const formatProfitMargin = (value: number): { text: string; color: string } => {
  if (isNaN(value) || !isFinite(value)) {
    return { text: '0%', color: 'text-gray-500' };
  }
  
  const formatted = `${(value || 0).toFixed(1)}%`;
  
  if (value > 20) {
    return { text: formatted, color: 'text-green-600' };
  } else if (value > 10) {
    return { text: formatted, color: 'text-blue-600' };
  } else if (value > 0) {
    return { text: formatted, color: 'text-yellow-600' };
  } else {
    return { text: formatted, color: 'text-red-600' };
  }
};
