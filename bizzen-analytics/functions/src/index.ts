// Firebase Functions for scheduled daily reports
import { onSchedule } from 'firebase-functions/v2/scheduler';
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, query, where, getDocs } from 'firebase/firestore';
import { DailyReportService } from '../services/dailyReportService';
import EmailService from '../services/emailService';

// Initialize Firebase
const app = initializeApp();
const db = getFirestore(app);

// Schedule daily reports at 9:00 AM every day
export const sendDailyReports = onSchedule('0 9 * * *', async (event) => {
  console.log('🕘 Starting scheduled daily reports at 9:00 AM');
  
  try {
    // Get all users who have daily reports enabled
    const usersSnapshot = await getDocs(
      query(
        collection(db, 'users'),
        where('dailyReportSettings.enabled', '==', true)
      )
    );

    console.log(`📊 Found ${usersSnapshot.docs.length} users with daily reports enabled`);

    const emailService = new EmailService();
    let successCount = 0;
    let errorCount = 0;

    for (const userDoc of usersSnapshot.docs) {
      const userData = userDoc.data();
      const userId = userDoc.id;
      
      try {
        console.log(`📧 Generating report for user: ${userId}`);
        
        // Generate report data
        const reportData = await DailyReportService.generateDailyReport(userId);
        
        // Convert to email service format
        const emailData = {
          userEmail: userData.dailyReportSettings?.email || userData.email,
          userName: userData.name || userData.businessName || 'Business Owner',
          reportDate: new Date().toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
          }),
          inventory: {
            totalItems: reportData.inventory.totalItems,
            lowStockItems: reportData.inventory.restockNeeded,
            totalValue: reportData.inventory.totalValue,
            newItems: 0 // This would need to be calculated based on recent additions
          },
          sales: {
            totalRevenue: reportData.sales.totalRevenue,
            totalItemsSold: reportData.sales.totalItems,
            totalProfit: reportData.profit.netProfit,
            topSellingProduct: reportData.sales.topProducts[0]?.name || 'N/A',
            transactions: reportData.sales.transactions
          },
          expenses: {
            totalAmount: reportData.expenses.totalAmount,
            transactions: reportData.expenses.transactions,
            topCategory: reportData.expenses.topCategories[0]?.category || 'N/A',
            averageExpense: reportData.expenses.totalAmount / Math.max(reportData.expenses.transactions, 1)
          }
        };

        // Send email
        const emailSent = await emailService.sendDailyReport(emailData);
        
        if (emailSent) {
          successCount++;
          console.log(`✅ Daily report sent successfully to user ${userId}`);
        } else {
          errorCount++;
          console.error(`❌ Failed to send daily report to user ${userId}`);
        }
        
      } catch (error) {
        errorCount++;
        console.error(`❌ Error processing report for user ${userId}:`, error);
      }
    }

    console.log(`📊 Daily reports completed: ${successCount} successful, ${errorCount} failed`);
    
    // Log summary
    if (successCount > 0) {
      console.log(`✅ Successfully sent ${successCount} daily reports`);
    }
    if (errorCount > 0) {
      console.error(`❌ Failed to send ${errorCount} daily reports`);
    }

  } catch (error) {
    console.error('❌ Critical error in scheduled daily reports:', error);
  }
});

// Manual trigger function for testing
export const triggerDailyReports = onSchedule('0 10 * * *', async (event) => {
  console.log('🧪 Manual trigger for daily reports (testing)');
  
  try {
    // Get a test user (first user with reports enabled)
    const usersSnapshot = await getDocs(
      query(
        collection(db, 'users'),
        where('dailyReportSettings.enabled', '==', true)
      )
    );

    if (usersSnapshot.docs.length === 0) {
      console.log('⚠️ No users found with daily reports enabled');
      return;
    }

    const testUser = usersSnapshot.docs[0];
    const userData = testUser.data();
    const userId = testUser.id;

    console.log(`🧪 Testing daily report for user: ${userId}`);

    // Generate test report
    const reportData = await DailyReportService.generateDailyReport(userId);
    
    console.log('📊 Test report generated successfully:', {
      sales: reportData.sales,
      expenses: reportData.expenses,
      inventory: reportData.inventory,
      profit: reportData.profit
    });

    console.log('✅ Test daily report generation completed');

  } catch (error) {
    console.error('❌ Error in test daily report:', error);
  }
});
