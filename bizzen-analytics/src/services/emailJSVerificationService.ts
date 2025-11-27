// EmailJS-based email verification service
import emailjs from '@emailjs/browser';
import { EMAILJS_CONFIG } from '@/config/emailjs';

interface VerificationData {
  email: string;
  verificationCode: string;
  expiresAt: Date;
  attempts: number;
}

class EmailJSVerificationService {
  private initialized = false;

  constructor() {
    this.initializeEmailJS();
  }

      private initializeEmailJS() {
        try {
          console.log('🔧 Initializing EmailJS with config:', EMAILJS_CONFIG);

          // Check if configuration is properly set
          if (!EMAILJS_CONFIG.SERVICE_ID ||
              !EMAILJS_CONFIG.VERIFICATION_TEMPLATE_ID ||
              !EMAILJS_CONFIG.PUBLIC_KEY) {
            console.error('❌ EmailJS configuration incomplete:', {
              SERVICE_ID: EMAILJS_CONFIG.SERVICE_ID,
              VERIFICATION_TEMPLATE_ID: EMAILJS_CONFIG.VERIFICATION_TEMPLATE_ID,
              PUBLIC_KEY: EMAILJS_CONFIG.PUBLIC_KEY ? 'SET' : 'MISSING'
            });
            this.initialized = false;
            return;
          }

          // Check for placeholder values
          if (EMAILJS_CONFIG.SERVICE_ID === 'service_your_service_id' ||
              EMAILJS_CONFIG.VERIFICATION_TEMPLATE_ID === 'template_your_template_id' ||
              EMAILJS_CONFIG.PUBLIC_KEY === 'your_public_key') {
            console.error('❌ EmailJS still using placeholder values. Please update EMAILJS_CONFIG with actual credentials.');
            this.initialized = false;
            return;
          }

          emailjs.init(EMAILJS_CONFIG.PUBLIC_KEY);
          this.initialized = true;
          console.log('✅ EmailJS initialized successfully for verification');
          console.log('📧 Service ID:', EMAILJS_CONFIG.SERVICE_ID);
          console.log('📄 Verification Template ID:', EMAILJS_CONFIG.VERIFICATION_TEMPLATE_ID);
          console.log('🔑 Public Key:', EMAILJS_CONFIG.PUBLIC_KEY.substring(0, 8) + '...');
        } catch (error) {
          console.error('❌ Failed to initialize EmailJS:', error);
          console.error('❌ Error details:', {
            message: error instanceof Error ? error.message : 'Unknown error',
            stack: error instanceof Error ? error.stack : undefined
          });
          this.initialized = false;
        }
      }

  isInitialized(): boolean {
    return this.initialized;
  }

  // Generate a 6-digit verification code
  private generateVerificationCode(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  // Send verification code to email using EmailJS
  async sendVerificationCode(email: string): Promise<{ success: boolean; message: string }> {
    try {
      console.log('🚀 Starting EmailJS verification process for:', email);

      if (!this.initialized) {
        return {
          success: false,
          message: 'EmailJS service is not properly initialized. Please check your configuration.'
        };
      }

      // Generate verification code
      const verificationCode = this.generateVerificationCode();
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes from now
      
      console.log('🔐 Generated verification code:', verificationCode);
      console.log('⏰ Code expires at:', expiresAt);

          // Use the new verification template with proper parameters
          const templateParams = {
            to_email: email.trim(),
            to_name: 'User',
            from_name: 'Bizzen Analytics',
            date: new Date().toLocaleDateString('en-US', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            }),
            verification_code: verificationCode
          };

      console.log('📋 Verification Parameters:', templateParams);
      console.log('📧 Sending to Service ID:', EMAILJS_CONFIG.SERVICE_ID);
      console.log('📄 Using Template ID:', EMAILJS_CONFIG.VERIFICATION_TEMPLATE_ID);
      console.log('🔑 Using Public Key:', EMAILJS_CONFIG.PUBLIC_KEY.substring(0, 8) + '...');

      // Send email using EmailJS
      console.log('📤 Attempting to send email via EmailJS...');
      const response = await emailjs.send(
        EMAILJS_CONFIG.SERVICE_ID,
        EMAILJS_CONFIG.VERIFICATION_TEMPLATE_ID,
        templateParams
      );

      console.log('📨 EmailJS Response:', response);
      console.log('📨 Response Status:', response.status);
      console.log('📨 Response Text:', response.text);

      if (response.status === 200) {
        console.log('✅ Verification email sent successfully');
        
        // Store verification data in localStorage (temporary solution)
        const verificationData: VerificationData = {
          email,
          verificationCode,
          expiresAt,
          attempts: 0
        };
        
        localStorage.setItem(`verification_${email}`, JSON.stringify(verificationData));
        
        return {
          success: true,
          message: `Verification code sent to ${email}. Please check your email and enter the code below.`
        };
      } else {
        console.error('❌ EmailJS returned non-200 status:', response.status);
        return {
          success: false,
          message: `Email service returned status ${response.status}. Please try again.`
        };
      }
    } catch (error: any) {
      console.error('❌ Error sending verification code:', error);
      console.error('❌ Error details:', {
        message: error.message,
        code: error.code,
        stack: error.stack
      });
      
      let errorMessage = 'An error occurred while sending verification code. Please try again.';
      
      if (error.message?.includes('Template not found')) {
        errorMessage = 'Email template not found. Please check your EmailJS template configuration.';
      } else if (error.message?.includes('Service not found')) {
        errorMessage = 'Email service not found. Please check your EmailJS service configuration.';
      } else if (error.message?.includes('Invalid template')) {
        errorMessage = 'Invalid email template. Please check your EmailJS template setup.';
      } else if (error.message?.includes('permission')) {
        errorMessage = 'Permission denied. Please check your EmailJS configuration.';
      } else if (error.message?.includes('network') || error.message?.includes('fetch')) {
        errorMessage = 'Network error. Please check your internet connection and try again.';
      }
      
      return {
        success: false,
        message: errorMessage
      };
    }
  }

  // Verify the code entered by user
  async verifyCode(email: string, enteredCode: string): Promise<{ success: boolean; message: string }> {
    try {
      // Get verification data from localStorage
      const storedData = localStorage.getItem(`verification_${email}`);
      
      if (!storedData) {
        return {
          success: false,
          message: 'No verification code found for this email. Please request a new code.'
        };
      }

      const verificationData: VerificationData = JSON.parse(storedData);

      // Check if code has expired
      if (new Date() > new Date(verificationData.expiresAt)) {
        // Delete expired verification data
        localStorage.removeItem(`verification_${email}`);
        return {
          success: false,
          message: 'Verification code has expired. Please request a new code.'
        };
      }

      // Check attempt limit
      if (verificationData.attempts >= 3) {
        // Delete verification data after too many attempts
        localStorage.removeItem(`verification_${email}`);
        return {
          success: false,
          message: 'Too many failed attempts. Please request a new verification code.'
        };
      }

      // Verify the code
      if (enteredCode === verificationData.verificationCode) {
        // Mark email as verified in localStorage
        localStorage.setItem(`verified_${email}`, JSON.stringify({
          email,
          verifiedAt: new Date().toISOString(),
          verified: true
        }));

        // Delete verification data
        localStorage.removeItem(`verification_${email}`);

        return {
          success: true,
          message: 'Email verified successfully! You can now complete your registration.'
        };
      } else {
        // Increment attempts
        verificationData.attempts += 1;
        localStorage.setItem(`verification_${email}`, JSON.stringify(verificationData));

        const remainingAttempts = 3 - verificationData.attempts;
        return {
          success: false,
          message: `Invalid verification code. ${remainingAttempts} attempts remaining.`
        };
      }
    } catch (error: any) {
      console.error('Error verifying code:', error);
      
      return {
        success: false,
        message: 'An error occurred while verifying the code. Please try again.'
      };
    }
  }

  // Check if email is verified
  async isEmailVerified(email: string): Promise<boolean> {
    try {
      const verifiedData = localStorage.getItem(`verified_${email}`);
      if (verifiedData) {
        const data = JSON.parse(verifiedData);
        return data.verified === true;
      }
      return false;
    } catch (error: any) {
      console.error('Error checking email verification:', error);
      return false;
    }
  }

  // Resend verification code
  async resendVerificationCode(email: string): Promise<{ success: boolean; message: string }> {
    try {
      console.log('🔄 Resending verification code for:', email);
      
      // Delete existing verification data
      localStorage.removeItem(`verification_${email}`);
      
      // Send new verification code
      return await this.sendVerificationCode(email);
    } catch (error: any) {
      console.error('Error resending verification code:', error);
      
      return {
        success: false,
        message: 'Failed to resend verification code. Please try again.'
      };
    }
  }

      // Get configuration status for debugging
      getConfigStatus(): { initialized: boolean; config: any; missing: string[] } {
        const missing: string[] = [];

        if (!EMAILJS_CONFIG.SERVICE_ID) missing.push('Service ID');
        if (!EMAILJS_CONFIG.VERIFICATION_TEMPLATE_ID) missing.push('Verification Template ID');
        if (!EMAILJS_CONFIG.PUBLIC_KEY) missing.push('Public Key');

        return {
          initialized: this.initialized,
          config: EMAILJS_CONFIG,
          missing
        };
      }

      // Test EmailJS connectivity
      async testEmailJSConnection(): Promise<{ success: boolean; message: string; details?: any }> {
        console.log('🧪 Testing EmailJS connection...');
        
        if (!this.initialized) {
          return {
            success: false,
            message: 'EmailJS not initialized. Check configuration.',
            details: this.getConfigStatus()
          };
        }

        try {
          // Test with minimal parameters
          const testParams = {
            to_email: 'test@example.com',
            to_name: 'Test User',
            from_name: 'Bizzen Analytics',
            verification_code: '123456'
          };

          console.log('🧪 Testing with parameters:', testParams);
          
          const response = await emailjs.send(
            EMAILJS_CONFIG.SERVICE_ID,
            EMAILJS_CONFIG.VERIFICATION_TEMPLATE_ID,
            testParams
          );

          console.log('🧪 Test response:', response);

          return {
            success: response.status === 200,
            message: response.status === 200 ? 'EmailJS connection successful' : `EmailJS returned status ${response.status}`,
            details: response
          };
        } catch (error: any) {
          console.error('🧪 Test failed:', error);
          return {
            success: false,
            message: `EmailJS test failed: ${error.message}`,
            details: error
          };
        }
      }
}

// Export singleton instance
export const emailJSVerificationService = new EmailJSVerificationService();
export default emailJSVerificationService;
