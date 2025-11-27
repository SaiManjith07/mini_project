// Daily report scheduler service
import EmailService from './emailService';
import DailyReportService from './dailyReportService';

class ReportScheduler {
  private emailService: EmailService;
  private reportService: DailyReportService;
  private intervalId: NodeJS.Timeout | null = null;
  private isRunning = false;

  constructor() {
    this.emailService = new EmailService();
    this.reportService = new DailyReportService();
  }

  // Start the scheduler
  start(): void {
    if (this.isRunning) {
      console.log('⚠️ Report scheduler is already running');
      return;
    }

    console.log('🚀 Starting daily report scheduler');
    this.isRunning = true;

    // Check every minute if it's time to send reports
    this.intervalId = setInterval(() => {
      this.checkAndSendReports();
    }, 60000); // Check every minute

    console.log('✅ Daily report scheduler started');
  }

  // Stop the scheduler
  stop(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.isRunning = false;
    console.log('🛑 Daily report scheduler stopped');
  }

  // Check if it's time to send reports and send them
  private async checkAndSendReports(): Promise<void> {
    try {
      if (!this.reportService.shouldSendReports()) {
        return; // Not 9 AM yet
      }

      console.log('⏰ It\'s 9 AM! Time to send daily reports');

      // Generate reports for all users
      const reports = await this.reportService.generateAllUsersReports();

      if (reports.length === 0) {
        console.log('📭 No users found to send reports to');
        return;
      }

      // Check if it's weekend for double reports
      if (this.reportService.shouldSendDoubleReports()) {
        console.log('📅 Weekend detected - sending double reports');
        await this.sendWeekendReports(reports);
      } else {
        console.log('📅 Regular day - sending single reports');
        await this.sendRegularReports(reports);
      }

    } catch (error) {
      console.error('❌ Error in checkAndSendReports:', error);
    }
  }

  // Send regular daily reports
  private async sendRegularReports(reports: any[]): Promise<void> {
    try {
      console.log(`📧 Sending ${reports.length} daily reports`);
      
      const results = await Promise.all(
        reports.map(report => this.emailService.sendDailyReport(report))
      );

      const successCount = results.filter(result => result).length;
      console.log(`✅ Successfully sent ${successCount}/${reports.length} daily reports`);

      // Log any failures
      results.forEach((success, index) => {
        if (!success) {
          console.error(`❌ Failed to send report to: ${reports[index].userEmail}`);
        }
      });

    } catch (error) {
      console.error('❌ Error sending regular reports:', error);
    }
  }

  // Send weekend double reports
  private async sendWeekendReports(reports: any[]): Promise<void> {
    try {
      console.log(`📅 Sending weekend double reports for ${reports.length} users`);

      // Send first batch of reports
      console.log('📧 Sending first batch of weekend reports');
      await this.sendRegularReports(reports);

      // Wait 2 hours before sending second batch
      console.log('⏳ Waiting 2 hours before sending second batch...');
      setTimeout(async () => {
        try {
          console.log('📧 Sending second batch of weekend reports');
          
          // Generate fresh reports for second batch
          const freshReports = await this.reportService.generateAllUsersReports();
          await this.sendRegularReports(freshReports);
          
          console.log('✅ Weekend double reports completed');
        } catch (error) {
          console.error('❌ Error sending second batch of weekend reports:', error);
        }
      }, 2 * 60 * 60 * 1000); // 2 hours in milliseconds

    } catch (error) {
      console.error('❌ Error sending weekend reports:', error);
    }
  }

  // Manually trigger report sending (for testing)
  async triggerReports(): Promise<void> {
    console.log('🔧 Manually triggering daily reports');
    await this.checkAndSendReports();
  }

  // Get scheduler status
  getStatus(): { isRunning: boolean; nextCheck: string } {
    const now = new Date();
    const nextCheck = new Date(now.getTime() + 60000); // Next minute
    
    return {
      isRunning: this.isRunning,
      nextCheck: nextCheck.toLocaleString()
    };
  }

  // Test email functionality
  async testEmail(userEmail: string, userName: string): Promise<boolean> {
    try {
      console.log(`🧪 Testing email functionality for ${userEmail}`);
      
      // Generate a test report
      const testReport = await this.reportService.generateDailyReport(
        'test-user-id',
        userEmail,
        userName
      );

      // Send test email
      const success = await this.emailService.sendDailyReport(testReport);
      
      if (success) {
        console.log('✅ Test email sent successfully');
      } else {
        console.log('❌ Test email failed');
      }
      
      return success;
    } catch (error) {
      console.error('❌ Error testing email:', error);
      return false;
    }
  }
}

// Create singleton instance
const reportScheduler = new ReportScheduler();

export default reportScheduler;
