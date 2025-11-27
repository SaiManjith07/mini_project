// Real email service using EmailJS
import emailjs from '@emailjs/browser';
import { EMAILJS_CONFIG } from '@/config/emailjs';

interface EmailServiceConfig {
  serviceId: string;
  templateId: string;
  publicKey: string;
}

class RealEmailService {
  private config: EmailServiceConfig | null = null;
  private isInitialized = false;

  constructor() {
    // Initialize EmailJS with configuration from config file
    this.config = {
      serviceId: EMAILJS_CONFIG.SERVICE_ID,
      templateId: EMAILJS_CONFIG.VERIFICATION_TEMPLATE_ID, // template_8zf5bx7
      publicKey: EMAILJS_CONFIG.PUBLIC_KEY,
    };
  }

  // Initialize EmailJS
  initialize(config?: EmailServiceConfig) {
    if (config) {
      this.config = config;
    }
    
    if (this.config && this.config.publicKey) {
      emailjs.init(this.config.publicKey);
      this.isInitialized = true;
      console.log('✅ EmailJS initialized successfully');
    } else {
      console.warn('⚠️ EmailJS not initialized - using console fallback');
    }
  }

  // Send verification email
  async sendVerificationEmail(to: string, verificationCode: string): Promise<boolean> {
    try {
      if (!this.isInitialized || !this.config) {
        console.warn('⚠️ EmailJS not initialized, falling back to console');
        return this.fallbackToConsole(to, verificationCode);
      }

      console.log(`📧 Sending real verification email to: ${to}`);
      console.log(`🔐 Verification code: ${verificationCode}`);

      const templateParams = {
        to_email: to,
        verification_code: verificationCode,
        from_name: 'Bizzen Analytics',
        message: `Your verification code is: ${verificationCode}. This code expires in 10 minutes.`,
        subject: 'Email Verification - Bizzen Analytics'
      };

      const response = await emailjs.send(
        this.config.serviceId,
        this.config.templateId,
        templateParams
      );

      console.log('✅ Real email sent successfully:', response);
      return true;

    } catch (error) {
      console.error('❌ Failed to send real email:', error);
      console.log('🔄 Falling back to console method');
      return this.fallbackToConsole(to, verificationCode);
    }
  }

  // Send daily report email
  async sendDailyReport(to: string, reportData: any, reportHtml: string): Promise<boolean> {
    try {
      if (!this.isInitialized || !this.config) {
        console.warn('⚠️ EmailJS not initialized, falling back to console');
        return this.fallbackDailyReportToConsole(to, reportData);
      }

      console.log(`📧 Sending daily report email to: ${to}`);

      const templateParams = {
        to_email: to,
        from_name: 'Bizzen Analytics',
        subject: 'Daily Business Report - Bizzen Analytics',
        report_html: reportHtml,
        report_summary: `Revenue: $${reportData.totalRevenue || 0}, Expenses: $${reportData.totalExpenses || 0}, Profit: $${reportData.totalProfit || 0}`,
        date: new Date().toLocaleDateString()
      };

      const response = await emailjs.send(
        this.config.serviceId,
        EMAILJS_CONFIG.REPORT_TEMPLATE_ID, // template_7f1gxbq
        templateParams
      );

      console.log('✅ Daily report email sent successfully:', response);
      return true;

    } catch (error) {
      console.error('❌ Failed to send daily report email:', error);
      console.log('🔄 Falling back to console method');
      return this.fallbackDailyReportToConsole(to, reportData);
    }
  }

  // Fallback to console for verification emails
  private fallbackToConsole(to: string, verificationCode: string): boolean {
    console.log('📧 [CONSOLE FALLBACK] Sending verification email to:', to);
    console.log('🔐 [CONSOLE FALLBACK] Verification code:', verificationCode);
    console.log('📝 [CONSOLE FALLBACK] Email content:');
    console.log(`
    Subject: Email Verification - Bizzen Analytics
    To: ${to}
    
    Hello,
    
    Your verification code is: ${verificationCode}
    
    This code expires in 10 minutes.
    
    If you didn't request this verification, please ignore this email.
    
    Best regards,
    Bizzen Analytics Team
    `);
    console.log('✅ [CONSOLE FALLBACK] Email "sent" successfully');
    return true;
  }

  // Fallback to console for daily reports
  private fallbackDailyReportToConsole(to: string, reportData: any): boolean {
    console.log('📧 [CONSOLE FALLBACK] Sending daily report to:', to);
    console.log('📊 [CONSOLE FALLBACK] Report data:', reportData);
    console.log('✅ [CONSOLE FALLBACK] Daily report "sent" successfully');
    return true;
  }

  // Check if EmailJS is properly configured
  isConfigured(): boolean {
    return this.isInitialized && 
           this.config !== null && 
           this.config.serviceId !== EMAILJS_CONFIG.SERVICE_ID &&
           this.config.templateId === EMAILJS_CONFIG.VERIFICATION_TEMPLATE_ID &&
           this.config.publicKey !== EMAILJS_CONFIG.PUBLIC_KEY;
  }

  // Get configuration status
  getConfigStatus(): { initialized: boolean; configured: boolean; missing: string[] } {
    const missing: string[] = [];
    
    if (!this.isInitialized) missing.push('EmailJS not initialized');
    if (!this.config) missing.push('No configuration');
    if (this.config?.serviceId === EMAILJS_CONFIG.SERVICE_ID) missing.push('Service ID not configured');
    if (this.config?.templateId !== EMAILJS_CONFIG.VERIFICATION_TEMPLATE_ID) missing.push(`Template ID not configured (expected: ${EMAILJS_CONFIG.VERIFICATION_TEMPLATE_ID})`);
    if (this.config?.publicKey === EMAILJS_CONFIG.PUBLIC_KEY) missing.push('Public key not configured');

    return {
      initialized: this.isInitialized,
      configured: this.isConfigured(),
      missing
    };
  }
}

// Create singleton instance
const realEmailService = new RealEmailService();

export default realEmailService;
