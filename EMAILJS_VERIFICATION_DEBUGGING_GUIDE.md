# 🔧 EmailJS Verification Debugging Guide

## 🚨 **Issue: Verification requests not reaching EmailJS**

This guide will help you debug and fix the email verification issue.

## 🔍 **Step 1: Check Browser Console**

Open your browser's Developer Tools (F12) and look for these messages:

### **✅ Expected Success Messages:**
```
🔧 Initializing EmailJS with config: {SERVICE_ID: "service_l7enys9", ...}
✅ EmailJS initialized successfully for verification
📧 Service ID: service_l7enys9
📄 Verification Template ID: template_8zf5bx7
🔑 Public Key: ENM5xx8d...
🚀 Starting EmailJS verification process for: user@example.com
🔐 Generated verification code: 123456
📋 Verification Parameters: {to_email: "user@example.com", ...}
📤 Attempting to send email via EmailJS...
📨 EmailJS Response: {status: 200, text: "OK"}
✅ Verification email sent successfully
```

### **❌ Common Error Messages:**
```
❌ EmailJS configuration incomplete
❌ EmailJS still using placeholder values
❌ Failed to initialize EmailJS
❌ Template not found
❌ Service not found
❌ Invalid public key
❌ Network error
```

## 🔧 **Step 2: Use the Debugger Component**

I've created a debugger component to help test your EmailJS setup:

### **Add to your app temporarily:**
```typescript
// In your main App.tsx or any page
import EmailJSDebugger from '@/components/EmailJSDebugger';

// Add this route or component
<EmailJSDebugger />
```

### **What the debugger shows:**
- ✅ **Configuration Status** - Shows if all settings are correct
- ✅ **Connection Test** - Tests EmailJS without sending email
- ✅ **Verification Test** - Sends actual test email
- ✅ **Detailed Error Messages** - Shows exactly what's wrong

## 🛠️ **Step 3: Common Issues & Solutions**

### **Issue 1: Configuration Not Set**
**Error:** `❌ EmailJS configuration incomplete`

**Solution:**
1. Check `src/config/emailjs.ts`
2. Verify all values are set:
   ```typescript
   export const EMAILJS_CONFIG = {
     SERVICE_ID: 'service_l7enys9', // ✅ Must start with 'service_'
     VERIFICATION_TEMPLATE_ID: 'template_8zf5bx7', // ✅ Must start with 'template_'
     PUBLIC_KEY: 'ENM5xx8dlxw083Dvf', // ✅ Your actual public key
   };
   ```

### **Issue 2: Template Not Found**
**Error:** `Template not found`

**Solution:**
1. Go to [EmailJS Dashboard](https://dashboard.emailjs.com/)
2. Navigate to **Email Templates**
3. Verify template `template_8zf5bx7` exists
4. Check template is **Active** (not draft)
5. Verify template has correct variables:
   - `{{to_email}}`
   - `{{to_name}}`
   - `{{from_name}}`
   - `{{date}}`
   - `{{verification_code}}`

### **Issue 3: Service Not Found**
**Error:** `Service not found`

**Solution:**
1. Go to [EmailJS Dashboard](https://dashboard.emailjs.com/)
2. Navigate to **Email Services**
3. Verify service `service_l7enys9` exists
4. Check service is **Active**
5. Verify service is properly configured (Gmail, Outlook, etc.)

### **Issue 4: Invalid Public Key**
**Error:** `Invalid public key`

**Solution:**
1. Go to [EmailJS Dashboard](https://dashboard.emailjs.com/)
2. Navigate to **Account** → **General**
3. Copy your **Public Key**
4. Update `src/config/emailjs.ts`:
   ```typescript
   PUBLIC_KEY: 'your_actual_public_key_here'
   ```

### **Issue 5: Network/CORS Issues**
**Error:** `Network error` or `CORS error`

**Solution:**
1. Check internet connection
2. Verify EmailJS service is not blocked by firewall
3. Try from different network
4. Check if your domain is whitelisted in EmailJS

## 📧 **Step 4: EmailJS Dashboard Setup**

### **1. Create Email Service:**
1. Go to [EmailJS Dashboard](https://dashboard.emailjs.com/)
2. Click **Add New Service**
3. Choose **Gmail** (recommended)
4. Connect your Gmail account
5. Note the **Service ID** (starts with `service_`)

### **2. Create Email Template:**
1. Go to **Email Templates**
2. Click **Create New Template**
3. Set **Template ID:** `template_8zf5bx7`
4. Set **Subject:** `Email Verification - Bizzen Analytics`
5. Copy your HTML template code
6. Make sure template is **Active**

### **3. Get Public Key:**
1. Go to **Account** → **General**
2. Copy your **Public Key**
3. Update configuration file

## 🧪 **Step 5: Testing Process**

### **Test 1: Configuration Check**
```javascript
// Open browser console and run:
const service = new EmailJSVerificationService();
console.log(service.getConfigStatus());
```

### **Test 2: Connection Test**
```javascript
// Test EmailJS connection:
const service = new EmailJSVerificationService();
service.testEmailJSConnection().then(result => console.log(result));
```

### **Test 3: Send Test Email**
1. Use the debugger component
2. Enter your email address
3. Click "Send Test Verification Email"
4. Check your inbox (and spam folder)

## 📋 **Step 6: Verification Checklist**

- [ ] **Service ID** is correct and starts with `service_`
- [ ] **Template ID** is correct and starts with `template_`
- [ ] **Public Key** is correct and not placeholder
- [ ] **EmailJS Service** is active in dashboard
- [ ] **EmailJS Template** is active in dashboard
- [ ] **Template variables** match the code
- [ ] **Internet connection** is working
- [ ] **Browser console** shows no errors
- [ ] **Test email** is received

## 🚀 **Step 7: Quick Fix Commands**

### **Reset EmailJS Configuration:**
```typescript
// In src/config/emailjs.ts
export const EMAILJS_CONFIG = {
  SERVICE_ID: 'service_l7enys9',
  VERIFICATION_TEMPLATE_ID: 'template_8zf5bx7', 
  PUBLIC_KEY: 'ENM5xx8dlxw083Dvf',
};
```

### **Test in Browser Console:**
```javascript
// Test the service
const service = new EmailJSVerificationService();
console.log('Initialized:', service.isInitialized());
console.log('Config:', service.getConfigStatus());
```

## 📞 **Step 8: Still Not Working?**

If you're still having issues:

1. **Check EmailJS Dashboard** - Verify all services and templates are active
2. **Try Different Email** - Test with Gmail, Yahoo, Outlook
3. **Check Spam Folder** - Emails might be filtered
4. **Browser Console** - Look for specific error messages
5. **Network Tab** - Check if requests are being sent
6. **EmailJS Logs** - Check dashboard for delivery logs

## ✅ **Expected Working Flow:**

1. User clicks "Verify Email"
2. Console shows: `✅ EmailJS initialized successfully`
3. Console shows: `🔐 Generated verification code: 123456`
4. Console shows: `📤 Attempting to send email via EmailJS...`
5. Console shows: `📨 EmailJS Response: {status: 200}`
6. Console shows: `✅ Verification email sent successfully`
7. User receives email with verification code
8. User enters code and completes registration

**Follow these steps to identify and fix the issue!** 🔧
