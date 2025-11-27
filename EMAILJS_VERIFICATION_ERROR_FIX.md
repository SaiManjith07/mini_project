# 🚨 EmailJS Verification Error Fix

## 🔍 **Problem Identified**

The "failed to verification code" error is likely caused by:

1. **EmailJS Configuration Check** - The service is checking for placeholder values
2. **Template Not Created** - The verification template `template_8zf5bx7` may not exist
3. **Service Configuration** - EmailJS service may not be properly configured

## ✅ **Step 1: Fix EmailJS Verification Service**

Replace your `emailJSVerificationService.ts` with this improved version:

```typescript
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
        console.warn('⚠️ EmailJS configuration incomplete:', EMAILJS_CONFIG);
        this.initialized = false;
        return;
      }

      emailjs.init(EMAILJS_CONFIG.PUBLIC_KEY);
      this.initialized = true;
      console.log('✅ EmailJS initialized successfully for verification');
      console.log('📧 Service ID:', EMAILJS_CONFIG.SERVICE_ID);
      console.log('📄 Verification Template ID:', EMAILJS_CONFIG.VERIFICATION_TEMPLATE_ID);
    } catch (error) {
      console.error('❌ Failed to initialize EmailJS:', error);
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
        console.error('❌ EmailJS not initialized');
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

      // Prepare template parameters for EmailJS
      const templateParams = {
        to_email: email.trim(),
        verification_code: verificationCode,
        from_name: 'Bizzen Analytics',
        message: `Your verification code is: ${verificationCode}. This code expires in 10 minutes.`,
        subject: 'Email Verification - Bizzen Analytics',
        date: new Date().toLocaleDateString('en-US', {
          weekday: 'long',
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        })
      };

      console.log('📋 Verification Parameters:', templateParams);
      console.log('📧 Sending to Service ID:', EMAILJS_CONFIG.SERVICE_ID);
      console.log('📄 Using Template ID:', EMAILJS_CONFIG.VERIFICATION_TEMPLATE_ID);

      // Send email using EmailJS
      const response = await emailjs.send(
        EMAILJS_CONFIG.SERVICE_ID,
        EMAILJS_CONFIG.VERIFICATION_TEMPLATE_ID,
        templateParams
      );

      console.log('📨 EmailJS Response:', response);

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
        console.error('❌ Failed to send verification email:', response);
        return {
          success: false,
          message: `Failed to send verification email. Status: ${response.status}`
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
      console.log('🔍 Verifying code for email:', email);
      
      // Get verification data from localStorage
      const storedData = localStorage.getItem(`verification_${email}`);
      
      if (!storedData) {
        console.log('❌ No verification data found for:', email);
        return {
          success: false,
          message: 'No verification code found for this email. Please request a new code.'
        };
      }

      const verificationData: VerificationData = JSON.parse(storedData);
      console.log('📋 Verification data:', verificationData);

      // Check if code has expired
      if (new Date() > new Date(verificationData.expiresAt)) {
        console.log('❌ Verification code expired');
        // Delete expired verification data
        localStorage.removeItem(`verification_${email}`);
        return {
          success: false,
          message: 'Verification code has expired. Please request a new code.'
        };
      }

      // Check attempt limit
      if (verificationData.attempts >= 3) {
        console.log('❌ Too many attempts');
        // Delete verification data after too many attempts
        localStorage.removeItem(`verification_${email}`);
        return {
          success: false,
          message: 'Too many failed attempts. Please request a new verification code.'
        };
      }

      // Verify the code
      if (enteredCode === verificationData.verificationCode) {
        console.log('✅ Verification code matched');
        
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
        console.log('❌ Verification code mismatch');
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
}

// Export singleton instance
export const emailJSVerificationService = new EmailJSVerificationService();
export default emailJSVerificationService;
```

## ✅ **Step 2: Create EmailJS Verification Template**

### **Go to EmailJS Dashboard:**

1. **Visit:** [EmailJS Dashboard](https://dashboard.emailjs.com/)
2. **Navigate to:** Email Templates
3. **Create New Template:**
   - Template ID: `template_8zf5bx7`
   - Template Name: "Email Verification - Bizzen Analytics"

### **Template Content:**

**Subject:**
```
Email Verification - Bizzen Analytics
```

**Body (HTML):**
```html
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Email Verification</title>
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 20px;">
    <div style="max-width: 600px; margin: 0 auto; background: white; border-radius: 8px; padding: 30px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
        
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; border-radius: 8px; text-align: center; margin-bottom: 30px;">
            <h1 style="margin: 0; font-size: 24px;">🔐 Email Verification</h1>
            <p style="margin: 5px 0 0 0;">Bizzen Analytics</p>
        </div>
        
        <h2>Hello!</h2>
        
        <p>Thank you for registering with <strong>Bizzen Analytics</strong>!</p>
        
        <p>To complete your registration, please use the verification code below:</p>
        
        <div style="background: #f8f9fa; border: 2px solid #667eea; border-radius: 8px; padding: 20px; text-align: center; margin: 20px 0;">
            <p><strong>Your Verification Code:</strong></p>
            <div style="font-size: 32px; font-weight: bold; color: #667eea; letter-spacing: 4px; margin: 10px 0;">{{verification_code}}</div>
            <p><small>This code expires in 10 minutes</small></p>
        </div>
        
        <div style="background: #fff3cd; border: 1px solid #ffeaa7; border-radius: 4px; padding: 15px; margin: 15px 0; color: #856404;">
            <strong>⚠️ Important:</strong> If you didn't request this verification, please ignore this email.
        </div>
        
        <p>Enter this code in the verification form to complete your registration.</p>
        
        <p>Best regards,<br>
        <strong>Bizzen Analytics Team</strong></p>
        
        <div style="background: #f8f9fa; padding: 15px; text-align: center; color: #666; font-size: 12px; margin-top: 30px; border-radius: 4px;">
            <p>This email was sent on {{date}}</p>
            <p>© 2025 Bizzen Analytics. All rights reserved.</p>
        </div>
    </div>
</body>
</html>
```

**Body (Plain Text):**
```
Email Verification - Bizzen Analytics

Hello!

Thank you for registering with Bizzen Analytics!

To complete your registration, please use the verification code below:

Your Verification Code: {{verification_code}}

This code expires in 10 minutes.

IMPORTANT: If you didn't request this verification, please ignore this email.

Enter this code in the verification form to complete your registration.

Best regards,
Bizzen Analytics Team

---
This email was sent on {{date}}
© 2025 Bizzen Analytics. All rights reserved.
```

## ✅ **Step 3: Test the Fix**

### **Debug Steps:**

1. **Open Browser Console** (F12)
2. **Try email verification**
3. **Check console logs** for detailed error messages
4. **Look for these specific messages:**
   - `✅ EmailJS initialized successfully for verification`
   - `📧 Service ID: service_l7enys9`
   - `📄 Verification Template ID: template_8zf5bx7`

### **Common Issues & Solutions:**

1. **Template Not Found:**
   - Create template `template_8zf5bx7` in EmailJS Dashboard
   - Use the template content above

2. **Service Not Found:**
   - Verify Service ID `service_l7enys9` exists
   - Check EmailJS service is active

3. **Permission Denied:**
   - Verify Public Key `ENM5xx8dlxw083Dvf` is correct
   - Check EmailJS account status

## 🚀 **Expected Result**

After implementing these fixes:

- ✅ **Detailed error logging** in console
- ✅ **Better error messages** for users
- ✅ **Proper EmailJS initialization**
- ✅ **Working email verification**

**Try the verification again and check the browser console for specific error details!** 🔍
