import { useState, useMemo } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Search, Filter, X, Calendar, DollarSign, Package } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

export interface FilterOption {
  key: string;
  label: string;
  type: 'text' | 'select' | 'date' | 'number' | 'range';
  options?: { value: string; label: string }[];
}

export interface SearchFilters {
  [key: string]: string | number | Date | { min: number; max: number };
}

interface AdvancedSearchProps {
  filters: FilterOption[];
  onSearch: (query: string, filters: SearchFilters) => void;
  placeholder?: string;
  className?: string;
}

export const AdvancedSearch = ({ 
  filters, 
  onSearch, 
  placeholder = "Search...",
  className = ""
}: AdvancedSearchProps) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilters, setActiveFilters] = useState<SearchFilters>({});
  const [showFilters, setShowFilters] = useState(false);

  const handleSearch = () => {
    onSearch(searchQuery, activeFilters);
  };

  const handleFilterChange = (key: string, value: any) => {
    setActiveFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const removeFilter = (key: string) => {
    setActiveFilters(prev => {
      const newFilters = { ...prev };
      delete newFilters[key];
      return newFilters;
    });
  };

  const clearAllFilters = () => {
    setActiveFilters({});
    setSearchQuery('');
  };

  const activeFilterCount = Object.keys(activeFilters).length;

  return (
    <Card className={className}>
      <CardContent className="p-4">
        <div className="space-y-4">
          {/* Search Input */}
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                placeholder={placeholder}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                className="pl-10"
              />
            </div>
            <Button onClick={handleSearch} size="sm">
              Search
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowFilters(!showFilters)}
              className="relative"
            >
              <Filter className="w-4 h-4 mr-2" />
              Filters
              {activeFilterCount > 0 && (
                <Badge variant="secondary" className="ml-2 h-5 w-5 p-0 flex items-center justify-center text-xs">
                  {activeFilterCount}
                </Badge>
              )}
            </Button>
          </div>

          {/* Active Filters */}
          {activeFilterCount > 0 && (
            <div className="flex flex-wrap gap-2">
              {Object.entries(activeFilters).map(([key, value]) => {
                const filter = filters.find(f => f.key === key);
                if (!filter) return null;

                const displayValue = typeof value === 'object' && value !== null
                  ? `${value.min} - ${value.max}`
                  : String(value);

                return (
                  <Badge key={key} variant="secondary" className="flex items-center gap-1">
                    {filter.label}: {displayValue}
                    <X
                      className="w-3 h-3 cursor-pointer hover:text-destructive"
                      onClick={() => removeFilter(key)}
                    />
                  </Badge>
                );
              })}
              <Button
                variant="ghost"
                size="sm"
                onClick={clearAllFilters}
                className="h-6 px-2 text-xs"
              >
                Clear all
              </Button>
            </div>
          )}

          {/* Filter Options */}
          {showFilters && (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filters.map((filter) => (
                <div key={filter.key} className="space-y-2">
                  <label className="text-sm font-medium">{filter.label}</label>
                  {renderFilterInput(filter, activeFilters[filter.key], (value) => 
                    handleFilterChange(filter.key, value)
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

const renderFilterInput = (
  filter: FilterOption,
  value: any,
  onChange: (value: any) => void
) => {
  switch (filter.type) {
    case 'text':
      return (
        <Input
          placeholder={`Filter by ${filter.label.toLowerCase()}`}
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
        />
      );

    case 'select':
      return (
        <Select value={value || ''} onValueChange={onChange}>
          <SelectTrigger>
            <SelectValue placeholder={`Select ${filter.label.toLowerCase()}`} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">All</SelectItem>
            {filter.options?.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      );

    case 'date':
      return (
        <Input
          type="date"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
        />
      );

    case 'number':
      return (
        <Input
          type="number"
          placeholder={`Enter ${filter.label.toLowerCase()}`}
          value={value || ''}
          onChange={(e) => onChange(Number(e.target.value))}
        />
      );

    case 'range':
      return (
        <div className="flex gap-2">
          <Input
            type="number"
            placeholder="Min"
            value={value?.min || ''}
            onChange={(e) => onChange({ 
              min: Number(e.target.value), 
              max: value?.max || 0 
            })}
          />
          <Input
            type="number"
            placeholder="Max"
            value={value?.max || ''}
            onChange={(e) => onChange({ 
              min: value?.min || 0, 
              max: Number(e.target.value) 
            })}
          />
        </div>
      );

    default:
      return null;
  }
};

// Hook for search functionality
export const useSearch = <T>(
  data: T[],
  searchFields: (keyof T)[],
  filters: FilterOption[]
) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFilters, setSearchFilters] = useState<SearchFilters>({});

  const filteredData = useMemo(() => {
    let result = data;

    // Text search
    if (searchQuery) {
      result = result.filter(item =>
        searchFields.some(field => {
          const value = item[field];
          return value && String(value).toLowerCase().includes(searchQuery.toLowerCase());
        })
      );
    }

    // Apply filters
    Object.entries(searchFilters).forEach(([key, filterValue]) => {
      if (filterValue === '' || filterValue === null || filterValue === undefined) return;

      result = result.filter(item => {
        const itemValue = (item as any)[key];
        
        if (typeof filterValue === 'object' && filterValue !== null) {
          // Range filter
          const { min, max } = filterValue as { min: number; max: number };
          return itemValue >= min && itemValue <= max;
        } else {
          // Exact match or contains
          return String(itemValue).toLowerCase().includes(String(filterValue).toLowerCase());
        }
      });
    });

    return result;
  }, [data, searchQuery, searchFilters]);

  return {
    filteredData,
    searchQuery,
    setSearchQuery,
    searchFilters,
    setSearchFilters,
  };
};

// Predefined filter sets for different entities
export const inventoryFilters: FilterOption[] = [
  {
    key: 'category',
    label: 'Category',
    type: 'select',
    options: [
      { value: 'Electronics', label: 'Electronics' },
      { value: 'Clothing', label: 'Clothing' },
      { value: 'Books', label: 'Books' },
      { value: 'Home', label: 'Home' },
      { value: 'Sports', label: 'Sports' },
    ]
  },
  {
    key: 'supplier',
    label: 'Supplier',
    type: 'text'
  },
  {
    key: 'quantity',
    label: 'Quantity',
    type: 'range'
  },
  {
    key: 'costPrice',
    label: 'Cost Price',
    type: 'range'
  },
  {
    key: 'sellingPrice',
    label: 'Selling Price',
    type: 'range'
  }
];

export const salesFilters: FilterOption[] = [
  {
    key: 'productName',
    label: 'Product',
    type: 'text'
  },
  {
    key: 'date',
    label: 'Date',
    type: 'date'
  },
  {
    key: 'customerName',
    label: 'Customer',
    type: 'text'
  },
  {
    key: 'paymentMethod',
    label: 'Payment Method',
    type: 'select',
    options: [
      { value: 'cash', label: 'Cash' },
      { value: 'card', label: 'Card' },
      { value: 'transfer', label: 'Transfer' },
      { value: 'credit', label: 'Credit' },
    ]
  },
  {
    key: 'totalAmount',
    label: 'Amount',
    type: 'range'
  }
];

export const expensesFilters: FilterOption[] = [
  {
    key: 'category',
    label: 'Category',
    type: 'select',
    options: [
      { value: 'Office Supplies', label: 'Office Supplies' },
      { value: 'Marketing', label: 'Marketing' },
      { value: 'Utilities', label: 'Utilities' },
      { value: 'Rent', label: 'Rent' },
      { value: 'Travel', label: 'Travel' },
      { value: 'Equipment', label: 'Equipment' },
    ]
  },
  {
    key: 'vendor',
    label: 'Vendor',
    type: 'text'
  },
  {
    key: 'date',
    label: 'Date',
    type: 'date'
  },
  {
    key: 'amount',
    label: 'Amount',
    type: 'range'
  },
  {
    key: 'paymentMethod',
    label: 'Payment Method',
    type: 'select',
    options: [
      { value: 'Credit Card', label: 'Credit Card' },
      { value: 'Debit Card', label: 'Debit Card' },
      { value: 'Bank Transfer', label: 'Bank Transfer' },
      { value: 'Check', label: 'Check' },
      { value: 'Cash', label: 'Cash' },
    ]
  }
];
