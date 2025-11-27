// EmailJS Configuration for Bizzen Analytics
// Follow the complete setup guide: EMAILJS_COMPLETE_SETUP.md

export const EMAILJS_CONFIG = {
  // Your EmailJS Service ID (starts with 'service_')
  // Get this from EmailJS Dashboard → Email Services
  SERVICE_ID: import.meta.env.VITE_EMAILJS_SERVICE_ID ?? 'service_l7enys9', // Your actual service ID

  // Your EmailJS Template ID (starts with 'template_')
  // Get this from EmailJS Dashboard → Email Templates
  // Use the professional template from EMAILJS_PROFESSIONAL_TEMPLATE.md
  TEMPLATE_ID: import.meta.env.VITE_EMAILJS_TEMPLATE_ID ?? 'template_xhtel5p', // Your actual template ID

  // Your EmailJS Template ID for email verification
  VERIFICATION_TEMPLATE_ID: import.meta.env.VITE_EMAILJS_VERIFICATION_TEMPLATE_ID ?? 'template_8zf5bx7', // Your new verification template

  // Your EmailJS Public Key
  // Get this from EmailJS Dashboard → Account → General
  PUBLIC_KEY: import.meta.env.VITE_EMAILJS_PUBLIC_KEY ?? 'ENM5xx8dlxw083Dvf', // Your actual public key
};

// Validate EmailJS configuration
const validateEmailJSConfig = () => {
  const requiredFields = ['SERVICE_ID', 'TEMPLATE_ID', 'VERIFICATION_TEMPLATE_ID', 'PUBLIC_KEY'];
  const missingFields = requiredFields.filter(field => !EMAILJS_CONFIG[field as keyof typeof EMAILJS_CONFIG]);
  
  if (missingFields.length > 0) {
    console.warn('⚠️ EmailJS configuration missing fields:', missingFields);
    console.warn('⚠️ Using fallback values. Set environment variables for production.');
  }
  
  console.log('🔧 EmailJS Config:', {
    serviceId: EMAILJS_CONFIG.SERVICE_ID ? `${EMAILJS_CONFIG.SERVICE_ID.substring(0, 10)}...` : 'MISSING',
    templateId: EMAILJS_CONFIG.TEMPLATE_ID ? `${EMAILJS_CONFIG.TEMPLATE_ID.substring(0, 10)}...` : 'MISSING',
    verificationTemplateId: EMAILJS_CONFIG.VERIFICATION_TEMPLATE_ID ? `${EMAILJS_CONFIG.VERIFICATION_TEMPLATE_ID.substring(0, 10)}...` : 'MISSING',
    publicKey: EMAILJS_CONFIG.PUBLIC_KEY ? `${EMAILJS_CONFIG.PUBLIC_KEY.substring(0, 8)}...` : 'MISSING',
    hasEnvVars: {
      serviceId: !!import.meta.env.VITE_EMAILJS_SERVICE_ID,
      templateId: !!import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
      verificationTemplateId: !!import.meta.env.VITE_EMAILJS_VERIFICATION_TEMPLATE_ID,
      publicKey: !!import.meta.env.VITE_EMAILJS_PUBLIC_KEY
    }
  });
};

// Validate configuration on import
validateEmailJSConfig();

// Template Variables Reference:
// The professional template uses these variables:
// - {{to_name}} - Recipient's name
// - {{to_email}} - Recipient's email address
// - {{from_name}} - Sender's name (Bizzen Analytics)
// - {{date}} - Current date
// - {{shop_name}} - Business name
// - {{total_revenue}} - Total revenue amount
// - {{total_expenses}} - Total expenses amount
// - {{total_profit}} - Net profit amount
// - {{profit_margin}} - Profit margin percentage
// - {{profit_class}} - CSS class for profit styling
// - {{today_sales}} - Number of sales today
// - {{top_product}} - Top performing product
// - {{low_stock_items}} - Number of low stock items
// - {{low_stock_alert}} - Boolean for low stock alert
// - {{report_summary}} - Overall business summary
// - {{revenue_performance}} - Revenue performance analysis
// - {{expense_performance}} - Expense performance analysis
// - {{profit_insight}} - Profit analysis insights
// - {{expense_insight}} - Expense analysis insights

// Setup Instructions:
// 1. Go to https://dashboard.emailjs.com/
// 2. Create an email service (Gmail recommended)
// 3. Create an email template using EMAILJS_PROFESSIONAL_TEMPLATE.md
// 4. Get your Service ID, Template ID, and Public Key
// 5. Replace the placeholder values above with your actual credentials
// 6. Test using the Send Test Report button in Business Profile
