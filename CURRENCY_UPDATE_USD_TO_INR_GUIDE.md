# 💰 Currency Update: USD to INR (Rupees) Implementation

## 🔄 **Complete Currency Conversion Guide**

I'll help you update the entire application to use Indian Rupees (₹) instead of US Dollars ($) for all numerical columns like price, selling price, profit, etc.

## ✅ **Step 1: Update BusinessProfile.tsx**

Replace the currency configuration in your BusinessProfile component:

```typescript
// In BusinessProfile.tsx, update the default currency and options
const [profile, setProfile] = useState<UserProfile>({
  // ... other fields
  currency: "INR", // Changed from "USD" to "INR"
  // ... rest of the fields
});

// Update the currency select options
<Select
  value={profile.currency} 
  onValueChange={(value) => handleFieldChange('currency', value)}
>
  <SelectTrigger>
    <SelectValue placeholder="Select currency" />
  </SelectTrigger>
  <SelectContent>
    <SelectItem value="INR">INR (₹)</SelectItem>
    <SelectItem value="USD">USD ($)</SelectItem>
    <SelectItem value="EUR">EUR (€)</SelectItem>
    <SelectItem value="GBP">GBP (£)</SelectItem>
    <SelectItem value="CAD">CAD (C$)</SelectItem>
    <SelectItem value="AUD">AUD (A$)</SelectItem>
  </SelectContent>
</Select>

// Update the annual revenue placeholder
<Input
  id="annualRevenue"
  name="annualRevenue"
  type="text"
  value={profile.annualRevenue}
  onChange={handleChange}
  placeholder="₹10,00,000" // Changed from "$100,000"
/>
```

## ✅ **Step 2: Update EmailJS Configuration**

Update your EmailJS configuration to include verification template:

```typescript
// In src/config/emailjs.ts
export const EMAILJS_CONFIG = {
  // Your EmailJS Service ID (starts with 'service_')
  SERVICE_ID: 'service_l7enys9', // Your actual service ID
  
  // Your EmailJS Template ID for daily reports
  TEMPLATE_ID: 'template_xhtel5p', // Your actual template ID
  
  // Your EmailJS Template ID for email verification
  VERIFICATION_TEMPLATE_ID: 'template_8zf5bx7', // Your verification template ID
  
  // Your EmailJS Public Key
  PUBLIC_KEY: 'ENM5xx8dlxw083Dvf', // Your actual public key
};
```

## ✅ **Step 3: Create EmailJS Email Verification Service**

Create a new service for EmailJS-based email verification:

```typescript
// Create src/services/emailJSVerificationService.ts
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
      // Check if configuration is properly set
      if (EMAILJS_CONFIG.SERVICE_ID === 'service_your_service_id' ||
          EMAILJS_CONFIG.VERIFICATION_TEMPLATE_ID === 'template_your_template_id' ||
          EMAILJS_CONFIG.PUBLIC_KEY === 'your_public_key') {
        console.warn('⚠️ EmailJS not configured. Please update EMAILJS_CONFIG with your actual credentials.');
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
          message: 'Failed to send verification email. Please try again.'
        };
      }
    } catch (error: any) {
      console.error('❌ Error sending verification code:', error);
      
      let errorMessage = 'An error occurred while sending verification code. Please try again.';
      
      if (error.code === 'permission-denied') {
        errorMessage = 'Permission denied. Please check your EmailJS configuration.';
      } else if (error.code === 'unavailable') {
        errorMessage = 'Service temporarily unavailable. Please try again later.';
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
}

// Export singleton instance
export const emailJSVerificationService = new EmailJSVerificationService();
export default emailJSVerificationService;
```

## ✅ **Step 4: Update Register.tsx with EmailJS Verification**

Update your Register component to use EmailJS verification:

```typescript
// In Register.tsx, replace the email verification imports and logic
import EmailJSVerificationService from "@/services/emailJSVerificationService";

const Register = () => {
  // ... existing state
  const [showEmailVerification, setShowEmailVerification] = useState(false);
  const [verifyingEmail, setVerifyingEmail] = useState(false);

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
      const verificationService = new EmailJSVerificationService();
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

  const handleEmailVerified = () => {
    setShowEmailVerification(false);
    // Continue with registration
  };

  const handleEmailVerificationBack = () => {
    setShowEmailVerification(false);
  };

  // ... rest of your component
};
```

## ✅ **Step 5: Update EmailJS Template for Verification**

Create an EmailJS template with ID `template_8zf5bx7` for email verification:

**Template Content:**
```html
Subject: Email Verification - Bizzen Analytics

Hello,

Thank you for registering with Bizzen Analytics!

Your verification code is: {{verification_code}}

This code expires in 10 minutes.

Please enter this code in the verification form to complete your registration.

If you didn't request this verification, please ignore this email.

Best regards,
Bizzen Analytics Team

---
This email was sent on {{date}}
```

**Template Variables:**
- `{{verification_code}}` - The 6-digit verification code
- `{{date}}` - Current date
- `{{to_email}}` - Recipient's email address
- `{{from_name}}` - Sender's name (Bizzen Analytics)

## ✅ **Step 6: Update Currency Formatting Throughout App**

Update all currency displays to use ₹ symbol:

```typescript
// Create src/utils/currency.ts
export const formatCurrency = (amount: number, currency: string = 'INR'): string => {
  if (currency === 'INR') {
    return `₹${amount.toLocaleString('en-IN')}`;
  } else if (currency === 'USD') {
    return `$${amount.toLocaleString('en-US')}`;
  } else if (currency === 'EUR') {
    return `€${amount.toLocaleString('en-EU')}`;
  } else if (currency === 'GBP') {
    return `£${amount.toLocaleString('en-GB')}`;
  }
  return `${amount.toLocaleString()}`;
};

export const formatIndianCurrency = (amount: number): string => {
  return `₹${amount.toLocaleString('en-IN')}`;
};
```

## ✅ **Step 7: Update Dashboard Currency Display**

Update your Dashboard component to use rupees:

```typescript
// In Dashboard.tsx, update currency formatting
import { formatIndianCurrency } from "@/utils/currency";

// Update all currency displays
value={formatIndianCurrency(dashboardData.totalRevenue)}
value={formatIndianCurrency(dashboardData.totalExpenses)}
value={formatIndianCurrency(dashboardData.netProfit)}
```

## ✅ **Step 8: Update Sample Data**

Update your sample CSV files to use rupee values:

```csv
// In sample-sales-data.csv
Product Name,Quantity Sold,Selling Price,Date
Samsung Galaxy S24 Ultra,5,₹89999,2025-01-15
iPhone 15 Pro Max,3,₹124999,2025-01-15
MacBook Pro M3,2,₹199999,2025-01-15
```

## 🎯 **Benefits of This Implementation**

1. **✅ EmailJS Integration** - No Firebase permission issues
2. **✅ Rupee Currency** - All amounts displayed in ₹
3. **✅ Professional Templates** - Clean email verification
4. **✅ Local Storage** - Temporary verification data storage
5. **✅ Error Handling** - Comprehensive error management
6. **✅ User Experience** - Smooth verification flow

## 🚀 **Result**

After implementing these changes:

- ✅ **All numerical columns** will be treated as rupees (₹)
- ✅ **Email verification** will work via EmailJS
- ✅ **No Firebase permission errors**
- ✅ **Professional email templates**
- ✅ **Consistent currency formatting**

**Your application will now use Indian Rupees throughout and have working email verification via EmailJS!** 🎉
