// Email verification service
import { sendEmailVerification, updateProfile } from 'firebase/auth';
import { doc, setDoc, getDoc, updateDoc, deleteDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';
import realEmailService from './realEmailService';

interface VerificationData {
  email: string;
  verificationCode: string;
  expiresAt: Date;
  attempts: number;
}

class EmailVerificationService {
  // Generate a 6-digit verification code
  private generateVerificationCode(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  // Send verification email using real email service
  private async sendVerificationEmail(email: string, code: string): Promise<boolean> {
    try {
      console.log(`📧 Attempting to send verification email to: ${email}`);
      console.log(`🔐 Verification code: ${code}`);
      
      // Use real email service to send the verification email
      const emailSent = await realEmailService.sendVerificationEmail(email, code);
      
      if (emailSent) {
        console.log(`✅ Verification email sent successfully to ${email}`);
        return true;
      } else {
        console.log(`❌ Failed to send verification email to ${email}`);
        return false;
      }
    } catch (error) {
      console.error('❌ Failed to send verification email:', error);
      return false;
    }
  }

  // Send verification code to email
  async sendVerificationCode(email: string): Promise<{ success: boolean; message: string }> {
    try {
      console.log('🚀 Starting email verification process for:', email);
      
      // Check if email is already registered
      console.log('🔍 Checking if email is already registered...');
      const usersSnapshot = await getDocs(
        query(collection(db, 'users'), where('email', '==', email))
      );
      
      console.log('📊 Users query result:', usersSnapshot.empty ? 'No existing users found' : 'User already exists');
      
      if (!usersSnapshot.empty) {
        return {
          success: false,
          message: 'This email is already registered. Please use a different email or try logging in.'
        };
      }

      // Generate verification code
      const verificationCode = this.generateVerificationCode();
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes from now
      
      console.log('🔐 Generated verification code:', verificationCode);
      console.log('⏰ Code expires at:', expiresAt);

      // Store verification data temporarily
      const verificationData: VerificationData = {
        email,
        verificationCode,
        expiresAt,
        attempts: 0
      };

      console.log('💾 Attempting to store verification data in Firestore...');
      console.log('📝 Verification data:', verificationData);

      // Store in Firestore with email as key
      await setDoc(doc(db, 'emailVerifications', email), verificationData);
      console.log('✅ Successfully stored verification data in Firestore');

      // Send verification email
      console.log('📧 Calling sendVerificationEmail...');
      const emailSent = await this.sendVerificationEmail(email, verificationCode);

      if (emailSent) {
        console.log('🎉 Email verification process completed successfully');
        return {
          success: true,
          message: `Verification code sent to ${email}. Please check your email and enter the code below.`
        };
      } else {
        console.log('❌ Email sending failed');
        return {
          success: false,
          message: 'Failed to send verification email. Please try again.'
        };
      }
    } catch (error: any) {
      console.error('❌ Error sending verification code:', error);
      console.error('🔍 Error details:', {
        code: error.code,
        message: error.message,
        stack: error.stack
      });
      
      // Provide more specific error messages
      let errorMessage = 'An error occurred while sending verification code. Please try again.';
      
      if (error.code === 'permission-denied') {
        errorMessage = 'Permission denied. Please check your Firebase security rules.';
        console.error('🚫 Permission denied - Firebase rules may not be applied');
      } else if (error.code === 'unavailable') {
        errorMessage = 'Service temporarily unavailable. Please try again later.';
        console.error('🔌 Service unavailable - Check Firebase connection');
      } else if (error.code === 'unauthenticated') {
        errorMessage = 'Authentication required. Please refresh the page and try again.';
        console.error('🔐 Authentication error - User may not be logged in');
      } else if (error.code === 'failed-precondition') {
        errorMessage = 'Firebase configuration error. Please check your Firebase setup.';
        console.error('⚙️ Firebase configuration error');
      }
      
      console.error('📤 Returning error message:', errorMessage);
      
      return {
        success: false,
        message: errorMessage
      };
    }
  }

  // Verify the code entered by user
  async verifyCode(email: string, enteredCode: string): Promise<{ success: boolean; message: string }> {
    try {
      // Get verification data
      const verificationDoc = await getDoc(doc(db, 'emailVerifications', email));
      
      if (!verificationDoc.exists()) {
        return {
          success: false,
          message: 'No verification code found for this email. Please request a new code.'
        };
      }

      const verificationData = verificationDoc.data() as VerificationData;

      // Check if code has expired
      if (new Date() > verificationData.expiresAt) {
        // Delete expired verification data
        await deleteDoc(doc(db, 'emailVerifications', email));
        return {
          success: false,
          message: 'Verification code has expired. Please request a new code.'
        };
      }

      // Check attempt limit
      if (verificationData.attempts >= 3) {
        // Delete verification data after too many attempts
        await deleteDoc(doc(db, 'emailVerifications', email));
        return {
          success: false,
          message: 'Too many failed attempts. Please request a new verification code.'
        };
      }

      // Verify the code
      if (enteredCode === verificationData.verificationCode) {
        // Mark email as verified
        await setDoc(doc(db, 'verifiedEmails', email), {
          email,
          verifiedAt: new Date().toISOString(),
          verified: true
        });

        // Delete verification data
        await deleteDoc(doc(db, 'emailVerifications', email));

        return {
          success: true,
          message: 'Email verified successfully! You can now complete your registration.'
        };
      } else {
        // Increment attempts
        await updateDoc(doc(db, 'emailVerifications', email), {
          attempts: verificationData.attempts + 1
        });

        const remainingAttempts = 3 - (verificationData.attempts + 1);
        return {
          success: false,
          message: `Invalid verification code. ${remainingAttempts} attempts remaining.`
        };
      }
    } catch (error: any) {
      console.error('Error verifying code:', error);
      
      // Provide more specific error messages
      let errorMessage = 'An error occurred while verifying the code. Please try again.';
      
      if (error.code === 'permission-denied') {
        errorMessage = 'Permission denied. Please check your Firebase security rules.';
      } else if (error.code === 'unavailable') {
        errorMessage = 'Service temporarily unavailable. Please try again later.';
      } else if (error.code === 'unauthenticated') {
        errorMessage = 'Authentication required. Please refresh the page and try again.';
      }
      
      return {
        success: false,
        message: errorMessage
      };
    }
  }

  // Check if email is verified
  async isEmailVerified(email: string): Promise<boolean> {
    try {
      const verifiedDoc = await getDoc(doc(db, 'verifiedEmails', email));
      return verifiedDoc.exists() && verifiedDoc.data()?.verified === true;
    } catch (error: any) {
      console.error('Error checking email verification:', error);
      
      // For verification check, we'll return false on error to be safe
      // This means the user will need to verify their email
      return false;
    }
  }

  // Resend verification code
  async resendVerificationCode(email: string): Promise<{ success: boolean; message: string }> {
    try {
      // Delete existing verification data
      await deleteDoc(doc(db, 'emailVerifications', email));
      
      // Send new verification code
      return await this.sendVerificationCode(email);
    } catch (error: any) {
      console.error('Error resending verification code:', error);
      
      // Provide more specific error messages
      let errorMessage = 'Failed to resend verification code. Please try again.';
      
      if (error.code === 'permission-denied') {
        errorMessage = 'Permission denied. Please check your Firebase security rules.';
      } else if (error.code === 'unavailable') {
        errorMessage = 'Service temporarily unavailable. Please try again later.';
      } else if (error.code === 'unauthenticated') {
        errorMessage = 'Authentication required. Please refresh the page and try again.';
      }
      
      return {
        success: false,
        message: errorMessage
      };
    }
  }
}

export default EmailVerificationService;
