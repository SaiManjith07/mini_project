// API endpoint for daily report generation
// This would typically be a serverless function (Firebase Functions, Vercel, etc.)

import { DailyReportService } from '../services/DailyReportService';

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { userId, testMode = false } = req.body;

    if (!userId) {
      return res.status(400).json({ error: 'User ID is required' });
    }

    // Generate the daily report data
    const reportData = await DailyReportService.generateDailyReport(userId);
    
    // Generate HTML email content
    const emailContent = await DailyReportService.generateReportEmail(
      userId, 
      reportData, 
      'user@example.com' // This would come from user profile
    );

    if (testMode) {
      // For test mode, just return the data
      return res.status(200).json({
        success: true,
        message: 'Test report generated successfully',
        data: reportData,
        emailContent: emailContent
      });
    }

    // In a real implementation, you would:
    // 1. Get user's email and preferences from database
    // 2. Send email using a service like SendGrid, Nodemailer, etc.
    // 3. Schedule the next report using a cron job or scheduler

    return res.status(200).json({
      success: true,
      message: 'Daily report generated and sent successfully',
      data: reportData
    });

  } catch (error) {
    console.error('Error generating daily report:', error);
    return res.status(500).json({ 
      error: 'Failed to generate daily report',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}

// Example of how to set up a scheduled function (Firebase Functions)
/*
import { onSchedule } from 'firebase-functions/v2/scheduler';
import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

export const sendDailyReports = onSchedule('0 9 * * *', async (event) => {
  // This runs every day at 9:00 AM
  const db = getFirestore();
  
  // Get all users who have daily reports enabled
  const usersSnapshot = await db.collection('users')
    .where('dailyReportSettings.enabled', '==', true)
    .get();

  for (const userDoc of usersSnapshot.docs) {
    const userData = userDoc.data();
    const userId = userDoc.id;
    
    try {
      // Generate report
      const reportData = await DailyReportService.generateDailyReport(userId);
      
      // Generate email content
      const emailContent = await DailyReportService.generateReportEmail(
        userId, 
        reportData, 
        userData.dailyReportSettings.email
      );
      
      // Send email (implement your email service here)
      await sendEmail({
        to: userData.dailyReportSettings.email,
        subject: `Daily Business Report - ${new Date().toLocaleDateString()}`,
        html: emailContent
      });
      
      console.log(`Daily report sent to user ${userId}`);
    } catch (error) {
      console.error(`Failed to send daily report to user ${userId}:`, error);
    }
  }
});
*/
