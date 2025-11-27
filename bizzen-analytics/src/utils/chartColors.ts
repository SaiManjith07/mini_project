// Professional Color Palette for Analytics Charts
export const CHART_COLORS = {
  // Primary Colors
  primary: '#3b82f6',      // Blue
  secondary: '#10b981',    // Green
  accent: '#f59e0b',       // Amber
  danger: '#ef4444',       // Red
  
  // Extended Palette
  purple: '#8b5cf6',       // Purple
  cyan: '#06b6d4',         // Cyan
  lime: '#84cc16',         // Lime
  orange: '#f97316',       // Orange
  pink: '#ec4899',         // Pink
  indigo: '#6366f1',       // Indigo
  
  // Neutral Colors
  gray: '#6b7280',         // Gray
  slate: '#64748b',        // Slate
  zinc: '#71717a',         // Zinc
  
  // Status Colors
  success: '#10b981',      // Green
  warning: '#f59e0b',      // Amber
  error: '#ef4444',        // Red
  info: '#3b82f6',         // Blue
};

// Color Palette Arrays for Different Chart Types
export const COLOR_PALETTES = {
  // Standard 8-color palette
  standard: [
    CHART_COLORS.primary,    // Blue
    CHART_COLORS.secondary,  // Green
    CHART_COLORS.accent,     // Amber
    CHART_COLORS.danger,     // Red
    CHART_COLORS.purple,     // Purple
    CHART_COLORS.cyan,       // Cyan
    CHART_COLORS.lime,       // Lime
    CHART_COLORS.orange,     // Orange
  ],
  
  // Extended 12-color palette
  extended: [
    CHART_COLORS.primary,    // Blue
    CHART_COLORS.secondary,  // Green
    CHART_COLORS.accent,     // Amber
    CHART_COLORS.danger,     // Red
    CHART_COLORS.purple,     // Purple
    CHART_COLORS.cyan,       // Cyan
    CHART_COLORS.lime,       // Lime
    CHART_COLORS.orange,     // Orange
    CHART_COLORS.pink,       // Pink
    CHART_COLORS.indigo,     // Indigo
    CHART_COLORS.gray,       // Gray
    CHART_COLORS.slate,      // Slate
  ],
  
  // Status-based palette
  status: [
    CHART_COLORS.success,    // Green
    CHART_COLORS.warning,    // Amber
    CHART_COLORS.error,      // Red
    CHART_COLORS.info,       // Blue
  ],
  
  // Performance-based palette (for ERP charts)
  performance: [
    CHART_COLORS.success,    // Green (90-100%)
    CHART_COLORS.info,       // Blue (80-89%)
    CHART_COLORS.warning,    // Amber (60-79%)
    CHART_COLORS.error,      // Red (<60%)
  ],
};

// Helper function to get color by index
export const getColorByIndex = (index: number, palette: keyof typeof COLOR_PALETTES = 'standard'): string => {
  const colors = COLOR_PALETTES[palette];
  return colors[index % colors.length];
};

// Helper function to get color by value (for performance charts)
export const getColorByValue = (value: number, thresholds: { high: number; medium: number; low: number } = { high: 90, medium: 70, low: 50 }): string => {
  if (value >= thresholds.high) return CHART_COLORS.success;
  if (value >= thresholds.medium) return CHART_COLORS.info;
  if (value >= thresholds.low) return CHART_COLORS.warning;
  return CHART_COLORS.error;
};

// Helper function to create itemStyle with color
export const createItemStyle = (color: string) => ({ color });

// Helper function to create gradient itemStyle
export const createGradientItemStyle = (color: string, opacity: number = 0.3) => ({
  color: {
    type: 'linear',
    x: 0, y: 0, x2: 0, y2: 1,
    colorStops: [
      { offset: 0, color: color },
      { offset: 1, color: `${color}${Math.round(opacity * 255).toString(16).padStart(2, '0')}` }
    ]
  }
});

// Indian number formatting utility
export const formatIndianNumber = (value: number): string => {
  if (value === 0) return '0';
  
  const absValue = Math.abs(value);
  
  // For values >= 1 crore (1,00,00,000)
  if (absValue >= 10000000) {
    const crores = value / 10000000;
    return `${(crores || 0).toFixed(1)} Cr`;
  }
  
  // For values >= 1 lakh (1,00,000)
  if (absValue >= 100000) {
    const lakhs = value / 100000;
    return `${(lakhs || 0).toFixed(1)} L`;
  }
  
  // For values >= 1 thousand (1,000)
  if (absValue >= 1000) {
    const thousands = value / 1000;
    return `${(thousands || 0).toFixed(1)}K`;
  }
  
  // For values < 1000
  return value.toLocaleString('en-IN');
};

// Indian currency formatting utility
export const formatIndianCurrency = (value: number): string => {
  return `₹${formatIndianNumber(value)}`;
};
