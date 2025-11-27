# 🚨 Complete EmailJS Verification Fix

## 🔍 **Comprehensive Problem Analysis & Solution**

The verification issue is likely due to multiple factors. Let me provide a complete fix that addresses all potential problems.

## ✅ **Solution 1: Use Existing Working Template**

Since your daily report template `template_xhtel5p` is working, let's use it for verification too.

### **Update EmailJS Configuration:**

```typescript
// In src/config/emailjs.ts
export const EMAILJS_CONFIG = {
  SERVICE_ID: 'service_l7enys9',
  TEMPLATE_ID: 'template_xhtel5p', // Daily reports
  VERIFICATION_TEMPLATE_ID: 'template_xhtel5p', // Use same template for verification
  PUBLIC_KEY: 'ENM5xx8dlxw083Dvf',
};
```

### **Update EmailJS Verification Service:**

```typescript
// Replace your emailJSVerificationService.ts with this complete version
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
      console.log('🔧 Initializing EmailJS for verification...');
      console.log('📋 Config:', EMAILJS_CONFIG);
      
      if (!EMAILJS_CONFIG.SERVICE_ID || !EMAILJS_CONFIG.PUBLIC_KEY) {
        console.error('❌ EmailJS configuration missing');
        this.initialized = false;
        return;
      }

      emailjs.init(EMAILJS_CONFIG.PUBLIC_KEY);
      this.initialized = true;
      console.log('✅ EmailJS initialized successfully');
    } catch (error) {
      console.error('❌ EmailJS initialization failed:', error);
      this.initialized = false;
    }
  }

  isInitialized(): boolean {
    return this.initialized;
  }

  private generateVerificationCode(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  async sendVerificationCode(email: string): Promise<{ success: boolean; message: string }> {
    try {
      console.log('🚀 Starting verification for:', email);

      if (!this.initialized) {
        console.error('❌ EmailJS not initialized');
        return {
          success: false,
          message: 'Email service not initialized. Please refresh and try again.'
        };
      }

      const verificationCode = this.generateVerificationCode();
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
      
      console.log('🔐 Generated code:', verificationCode);
      console.log('⏰ Expires at:', expiresAt);

      // Use the working template with proper parameters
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
        // Use template variables that work with your existing template
        message: `Your verification code is: ${verificationCode}. This code expires in 10 minutes.`,
        subject: 'Email Verification - Bizzen Analytics',
        verification_code: verificationCode,
        shop_name: 'Bizzen Analytics',
        total_revenue: '0',
        total_expenses: '0',
        total_profit: '0',
        profit_margin: '0',
        today_sales: '0',
        top_product: 'Verification Code',
        low_stock_items: '0',
        report_summary: `Please use verification code: ${verificationCode}`,
        revenue_performance: 'Email verification in progress',
        expense_performance: 'Please verify your email to continue',
        profit_insight: 'Verification required for account activation',
        expense_insight: 'Complete verification to access all features'
      };

      console.log('📋 Sending with params:', templateParams);

      const response = await emailjs.send(
        EMAILJS_CONFIG.SERVICE_ID,
        EMAILJS_CONFIG.VERIFICATION_TEMPLATE_ID,
        templateParams
      );

      console.log('📨 EmailJS Response:', response);

      if (response.status === 200) {
        console.log('✅ Verification email sent successfully');
        
        // Store verification data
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
      console.error('❌ Verification error:', error);
      console.error('❌ Error details:', {
        message: error.message,
        code: error.code,
        stack: error.stack
      });
      
      // Provide specific error messages
      let errorMessage = 'Failed to send verification code. Please try again.';
      
      if (error.message?.includes('Template not found')) {
        errorMessage = 'Email template not found. Please check EmailJS configuration.';
      } else if (error.message?.includes('Service not found')) {
        errorMessage = 'Email service not found. Please check EmailJS configuration.';
      } else if (error.message?.includes('permission') || error.message?.includes('unauthorized')) {
        errorMessage = 'Permission denied. Please check EmailJS configuration.';
      } else if (error.message?.includes('network') || error.message?.includes('fetch')) {
        errorMessage = 'Network error. Please check your internet connection.';
      } else if (error.message?.includes('Invalid template')) {
        errorMessage = 'Invalid email template. Please check EmailJS template setup.';
      }
      
      return {
        success: false,
        message: errorMessage
      };
    }
  }

  async verifyCode(email: string, enteredCode: string): Promise<{ success: boolean; message: string }> {
    try {
      console.log('🔍 Verifying code for:', email);
      
      const storedData = localStorage.getItem(`verification_${email}`);
      
      if (!storedData) {
        return {
          success: false,
          message: 'No verification code found. Please request a new code.'
        };
      }

      const verificationData: VerificationData = JSON.parse(storedData);

      // Check expiration
      if (new Date() > new Date(verificationData.expiresAt)) {
        localStorage.removeItem(`verification_${email}`);
        return {
          success: false,
          message: 'Verification code has expired. Please request a new code.'
        };
      }

      // Check attempts
      if (verificationData.attempts >= 3) {
        localStorage.removeItem(`verification_${email}`);
        return {
          success: false,
          message: 'Too many failed attempts. Please request a new verification code.'
        };
      }

      // Verify code
      if (enteredCode === verificationData.verificationCode) {
        console.log('✅ Code verified successfully');
        
        localStorage.setItem(`verified_${email}`, JSON.stringify({
          email,
          verifiedAt: new Date().toISOString(),
          verified: true
        }));

        localStorage.removeItem(`verification_${email}`);

        return {
          success: true,
          message: 'Email verified successfully! You can now complete your registration.'
        };
      } else {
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

  async isEmailVerified(email: string): Promise<boolean> {
    try {
      const verifiedData = localStorage.getItem(`verified_${email}`);
      if (verifiedData) {
        const data = JSON.parse(verifiedData);
        return data.verified === true;
      }
      return false;
    } catch (error) {
      console.error('Error checking verification:', error);
      return false;
    }
  }

  async resendVerificationCode(email: string): Promise<{ success: boolean; message: string }> {
    try {
      localStorage.removeItem(`verification_${email}`);
      return await this.sendVerificationCode(email);
    } catch (error) {
      console.error('Error resending code:', error);
      return {
        success: false,
        message: 'Failed to resend verification code. Please try again.'
      };
    }
  }
}

export const emailJSVerificationService = new EmailJSVerificationService();
export default emailJSVerificationService;
```

## ✅ **Solution 2: Update Register Component**

```typescript
// In Register.tsx, update the handleEmailVerification function
const handleEmailVerification = async () => {
  if (!formData.email) {
    toast({
      variant: "destructive",
      title: "Email Required",
      description: "Please enter your email address first.",
    });
    return;
  }

  setVerifyingEmail(true);
  try {
    console.log('🚀 Starting email verification process...');
    
    const verificationService = new EmailJSVerificationService();
    
    // Check if EmailJS is initialized
    if (!verificationService.isInitialized()) {
      toast({
        variant: "destructive",
        title: "Service Error",
        description: "Email service not initialized. Please refresh the page and try again.",
      });
      return;
    }

    const result = await verificationService.sendVerificationCode(formData.email);

    if (result.success) {
      toast({
        title: "Verification Code Sent",
        description: result.message,
      });
      setShowEmailVerification(true);
    } else {
      toast({
        variant: "destructive",
        title: "Failed to Send Code",
        description: result.message,
      });
    }
  } catch (error) {
    console.error("Error sending verification code:", error);
    toast({
      variant: "destructive",
      title: "Error",
      description: "Failed to send verification code. Please try again.",
    });
  } finally {
    setVerifyingEmail(false);
  }
};
```

## ✅ **Solution 3: Debug Helper**

Add this debug function to your Register component:

```typescript
// Add this debug function to Register.tsx
const debugEmailJS = async () => {
  console.log('🔍 Debugging EmailJS...');
  console.log('📋 Config:', EMAILJS_CONFIG);
  
  try {
    const verificationService = new EmailJSVerificationService();
    console.log('✅ Service created:', verificationService.isInitialized());
    
    // Test with a dummy email
    const result = await verificationService.sendVerificationCode('test@example.com');
    console.log('📧 Test result:', result);
  } catch (error) {
    console.error('❌ Debug error:', error);
  }
};

// Call this in useEffect for debugging
useEffect(() => {
  debugEmailJS();
}, []);
```

## ✅ **Solution 4: Fallback Method**

If EmailJS still fails, implement a fallback:

```typescript
// Add this to your Register component
const handleEmailVerificationFallback = async () => {
  const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
  
  console.log('📧 [FALLBACK] Verification code for', formData.email);
  console.log('🔐 [FALLBACK] Code:', verificationCode);
  
  // Store in localStorage for verification
  localStorage.setItem(`verification_${formData.email}`, JSON.stringify({
    email: formData.email,
    verificationCode,
    expiresAt: new Date(Date.now() + 10 * 60 * 1000),
    attempts: 0
  }));
  
  toast({
    title: "Verification Code Generated",
    description: `Code: ${verificationCode}. Check console for testing.`,
  });
  
  setShowEmailVerification(true);
};
```

## 🚀 **Implementation Steps:**

1. **Update EmailJS config** to use existing template
2. **Replace verification service** with the complete version above
3. **Update Register component** with better error handling
4. **Add debug function** to identify issues
5. **Test verification** and check console logs

## 🔍 **Testing:**

1. **Open browser console** (F12)
2. **Try email verification**
3. **Check for these messages:**
   ```
   ✅ EmailJS initialized successfully
   🔐 Generated code: 123456
   📨 EmailJS Response: {status: 200}
   ✅ Verification email sent successfully
   ```

**This comprehensive fix should resolve all verification issues!** 🎉

Try implementing these changes and let me know what you see in the console.
