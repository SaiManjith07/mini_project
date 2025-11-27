// Email service for sending daily reports using EmailJS
import { emailJSService, DailyReportData } from './emailJSService';

class EmailService {
  // Send daily report using EmailJS
  async sendDailyReport(data: DailyReportData): Promise<boolean> {
    try {
      console.log('📧 Sending daily report email to:', data.userEmail);
      
      // Use EmailJS service to send the report
      const success = await emailJSService.sendDailyReport(data);
      
      if (success) {
        console.log('✅ Daily report email sent successfully');
        return true;
      } else {
        console.error('❌ Failed to send daily report email');
        return false;
      }
    } catch (error) {
      console.error('❌ Error sending daily report email:', error);
      return false;
    }
  }

  // Send multiple emails (for weekends)
  async sendMultipleReports(reports: DailyReportData[]): Promise<boolean> {
    try {
      console.log(`📧 Sending ${reports.length} daily reports`);
      
      const success = await emailJSService.sendMultipleReports(reports);
      
      if (success) {
        console.log(`✅ Successfully sent all ${reports.length} reports`);
        return true;
      } else {
        console.error('❌ Failed to send some reports');
        return false;
      }
    } catch (error) {
      console.error('❌ Failed to send multiple reports:', error);
      return false;
    }
  }

  // Send test email
  async sendTestEmail(userEmail: string, userName: string): Promise<boolean> {
    try {
      console.log('📧 Sending test email to:', userEmail);
      
      const success = await emailJSService.sendTestEmail(userEmail, userName);
      
      if (success) {
        console.log('✅ Test email sent successfully');
        return true;
      } else {
        console.error('❌ Failed to send test email');
        return false;
      }
    } catch (error) {
      console.error('❌ Error sending test email:', error);
      return false;
    }
  }

  // Check if email service is available
  isAvailable(): boolean {
    return emailJSService.isInitialized();
  }
}

export default EmailService;
