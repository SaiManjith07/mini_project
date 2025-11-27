import emailjs from '@emailjs/browser';
import { EMAILJS_CONFIG } from '../config/emailjs';

class EmailJSService {
  private initialized = false;

  constructor() {
    this.initializeEmailJS();
  }

  private initializeEmailJS() {
    try {
      // Check if configuration is properly set
      if (EMAILJS_CONFIG.SERVICE_ID === 'service_your_service_id' || 
          EMAILJS_CONFIG.TEMPLATE_ID === 'template_your_template_id' ||
          EMAILJS_CONFIG.PUBLIC_KEY === 'your_public_key') {
        console.warn('⚠️ EmailJS not configured. Please update EMAILJS_CONFIG with your actual credentials.');
        this.initialized = false;
        return;
      }

      emailjs.init(EMAILJS_CONFIG.PUBLIC_KEY);
      this.initialized = true;
      console.log('✅ EmailJS initialized successfully');
      console.log('📧 Service ID:', EMAILJS_CONFIG.SERVICE_ID);
      console.log('📄 Template ID:', EMAILJS_CONFIG.TEMPLATE_ID);
    } catch (error) {
      console.error('❌ Failed to initialize EmailJS:', error);
      this.initialized = false;
    }
  }

  isInitialized(): boolean {
    return this.initialized;
  }

  // Send simple test email
  async sendTestEmail(userEmail: string, userName: string): Promise<boolean> {
    if (!this.initialized) {
      console.error('❌ EmailJS not initialized');
      return false;
    }

    try {
      console.log('📧 Sending test email to:', userEmail);

      // Prepare template parameters
      const templateParams = {
        to_email: userEmail,
        to_name: userName,
        from_name: 'Bizzen Analytics',
        date: new Date().toLocaleDateString('en-US', {
          weekday: 'long',
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        }),
        message: `Hello ${userName},\n\nThis is a test email from Bizzen Analytics to verify that your email settings are working correctly.\n\nYour email: ${userEmail}\nDate: ${new Date().toLocaleDateString()}\n\nIf you receive this email, your EmailJS configuration is working properly!\n\nBest regards,\nBizzen Analytics Team`
      };

      console.log('📋 Template Parameters:', templateParams);

      // Send email using EmailJS
      const response = await emailjs.send(
        EMAILJS_CONFIG.SERVICE_ID,
        EMAILJS_CONFIG.TEMPLATE_ID,
        templateParams
      );

      console.log('📨 EmailJS Response:', response);

      if (response.status === 200) {
        console.log('✅ Test email sent successfully');
        return true;
      } else {
        console.error('❌ Failed to send email:', response);
        return false;
      }
    } catch (error) {
      console.error('❌ Error sending test email:', error);
      console.error('❌ Error details:', {
        message: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined
      });
      return false;
    }
  }

  // Send daily business report
  async sendDailyReport(userEmail: string, userName: string, shopName: string, reportData?: any): Promise<boolean> {
    if (!this.initialized) {
      console.error('❌ EmailJS not initialized');
      return false;
    }

    // Validate input parameters
    if (!userEmail || !userName || !shopName) {
      console.error('❌ Missing required parameters:', { userEmail, userName, shopName });
      return false;
    }

    try {
      console.log('📧 Sending daily report to:', userEmail);

      // Use provided report data or generate sample data with validation
      const data = reportData || {
        total_revenue: 15000,
        total_expenses: 8500,
        total_profit: 6500,
        today_sales: 25,
        profit_margin: 43.3,
        top_product: 'Samsung Galaxy S24 Ultra',
        low_stock_items: 3,
        report_summary: 'Great day! Your business generated a net profit of ₹6,500 with a 43.3% profit margin.',
        revenue_performance: 'Excellent revenue performance with ₹15,000 generated.',
        expense_performance: 'Good expense control with ₹8,500 in expenses.',
        profit_insight: 'Outstanding profit margin of 43.3%! Your pricing strategy is working excellently.',
        expense_insight: 'Expenses are well-distributed across categories.'
      };

      // Validate and sanitize numeric data
      const safeData = {
        total_revenue: this.safeNumber(data.total_revenue, 0),
        total_expenses: this.safeNumber(data.total_expenses, 0),
        total_profit: this.safeNumber(data.total_profit, 0),
        today_sales: Math.round(this.safeNumber(data.today_sales, 0)),
        profit_margin: this.safeNumber(data.profit_margin, 0),
        low_stock_items: Math.round(this.safeNumber(data.low_stock_items, 0)),
        top_product: data.top_product || 'No sales today',
        report_summary: data.report_summary || 'Daily business report generated successfully.',
        revenue_performance: data.revenue_performance || 'Revenue performance analysis.',
        expense_performance: data.expense_performance || 'Expense performance analysis.',
        profit_insight: data.profit_insight || 'Profit analysis insights.',
        expense_insight: data.expense_insight || 'Expense analysis insights.'
      };

      // Prepare template parameters for professional HTML email
      const templateParams = {
        to_email: userEmail.trim(),
        to_name: userName.trim(),
        shop_name: shopName.trim(),
        from_name: 'Bizzen Analytics',
        date: new Date().toLocaleDateString('en-US', {
          weekday: 'long',
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        }),
        total_revenue: safeData.total_revenue.toLocaleString(),
        total_expenses: safeData.total_expenses.toLocaleString(),
        total_profit: safeData.total_profit.toLocaleString(),
        today_sales: safeData.today_sales,
        profit_margin: safeData.profit_margin.toFixed(1),
        top_product: safeData.top_product,
        low_stock_items: safeData.low_stock_items,
        report_summary: safeData.report_summary,
        revenue_performance: safeData.revenue_performance,
        expense_performance: safeData.expense_performance,
        profit_insight: safeData.profit_insight,
        expense_insight: safeData.expense_insight,
        profit_class: (safeData.total_profit >= 0) ? 'profit-positive' : 'profit-negative',
        low_stock_alert: (safeData.low_stock_items > 0) ? 'true' : 'false',
        message: this.generateProfessionalMessage(safeData, shopName)
      };

      console.log('📋 Daily Report Parameters:', templateParams);

      // Send email using EmailJS
      const response = await emailjs.send(
        EMAILJS_CONFIG.SERVICE_ID,
        EMAILJS_CONFIG.TEMPLATE_ID,
        templateParams
      );

      console.log('📨 Daily Report Response:', response);

      if (response.status === 200) {
        console.log('✅ Daily report sent successfully');
        return true;
      } else {
        console.error('❌ Failed to send daily report:', response);
        return false;
      }
    } catch (error) {
      console.error('❌ Error sending daily report:', error);
      console.error('❌ Error details:', {
        message: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined
      });
      return false;
    }
  }

  // Utility method for safe number handling
  private safeNumber(value: any, defaultValue: number = 0): number {
    if (value === null || value === undefined || value === '') {
      return defaultValue;
    }
    
    const parsed = Number(value);
    if (isNaN(parsed) || !isFinite(parsed)) {
      console.warn(`⚠️ Invalid number value "${value}", using default: ${defaultValue}`);
      return defaultValue;
    }
    
    return parsed;
  }

  // Generate professional message for email
  private generateProfessionalMessage(data: any, shopName: string): string {
    const profitStatus = data.total_profit >= 0 ? 'profitable' : 'loss';
    const profitEmoji = data.total_profit >= 0 ? '📈' : '📉';
    
    return `📊 Daily Business Report for ${shopName}

${profitEmoji} Financial Summary:
• Total Revenue: ₹${data.total_revenue?.toLocaleString() || '0'}
• Total Expenses: ₹${data.total_expenses?.toLocaleString() || '0'}
• Net Profit: ₹${data.total_profit?.toLocaleString() || '0'} (${profitStatus})
• Profit Margin: ${data.profit_margin?.toFixed(1) || '0.0'}%

🛒 Sales Performance:
• Today's Transactions: ${data.today_sales || 0}
• Top Product: ${data.top_product || 'No sales today'}

📦 Inventory Status:
• Low Stock Items: ${data.low_stock_items || 0}

💡 Business Insights:
${data.report_summary || 'Daily business report generated successfully.'}

This automated report was generated by Bizzen Analytics to help you stay informed about your business performance.`;
  }
}

// Export singleton instance
export const emailJSService = new EmailJSService();
export default emailJSService;