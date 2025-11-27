# 🔧 EmailJS Troubleshooting Guide - Step by Step

## 🚨 **Most Common Issues & Solutions**

### 1. **Template Configuration Problem** (Most Likely)
**Issue:** EmailJS sends successfully but recipient doesn't receive emails.

**Solution:**
1. Go to [EmailJS Dashboard](https://dashboard.emailjs.com/)
2. Navigate to **Email Templates** → Find `template_7f1gxbq`
3. Replace template content with this simple version:

```html
Subject: Test Email from Bizzen Analytics

To: {{to_name}} <{{to_email}}>
From: {{from_name}}

Hello {{to_name}},

This is a test email from Bizzen Analytics.

Your email: {{to_email}}
Date: {{date}}

If you receive this, EmailJS is working!

Best regards,
{{from_name}}
```

### 2. **Gmail Service Configuration**
**Issue:** Gmail service not properly configured.

**Solution:**
1. In EmailJS Dashboard → **Email Services**
2. Find `service_l7enys9` → Click **Settings**
3. Ensure Gmail is connected with:
   - **App Password** (not regular password)
   - **2-Factor Authentication** enabled on Gmail
   - **Less Secure Apps** disabled (use App Password instead)

### 3. **Rate Limiting**
**Issue:** Free plan limits exceeded.

**Solution:**
- Check EmailJS Dashboard → **Usage** tab
- Free plan: 200 emails/month
- Upgrade if needed

### 4. **Spam Folder**
**Issue:** Emails going to spam.

**Solution:**
- Check recipient's spam/junk folder
- Add sender to contacts
- Use professional email addresses

## 🔍 **Debug Steps**

### Step 1: Check Browser Console
1. Open your website
2. Press **F12** → **Console** tab
3. Try sending a test email
4. Look for these logs:
   ```
   ✅ EmailJS initialized successfully
   📧 Sending test email to: your@email.com
   🔧 EmailJS Config: {serviceId: "service_l7enys9", ...}
   📋 Template Parameters: {...}
   📨 EmailJS Response: {status: 200, ...}
   ✅ Test email sent successfully
   ```

### Step 2: Verify EmailJS Configuration
Check these values in your code:
- **Service ID:** `service_l7enys9`
- **Template ID:** `template_7f1gxbq`
- **Public Key:** `ENM5xx8dlxw083Dvf`

### Step 3: Test with Simple Template
1. Use the **Simple Test** button in dashboard
2. This sends basic text without HTML
3. If this works, the issue is with HTML template

### Step 4: Check EmailJS Dashboard
1. Go to [EmailJS Dashboard](https://dashboard.emailjs.com/)
2. Check **Email Services** → Is `service_l7enys9` active?
3. Check **Email Templates** → Does `template_7f1gxbq` exist?
4. Check **Usage** → Any limits exceeded?

## 🛠️ **Quick Fixes**

### Fix 1: Update Template Variables
Ensure your EmailJS template uses these exact variable names:
- `{{to_email}}` - Recipient email
- `{{to_name}}` - Recipient name  
- `{{from_name}}` - Sender name
- `{{date}}` - Current date
- `{{message}}` - Email content

### Fix 2: Gmail App Password
1. Go to Gmail → **Account Settings**
2. Enable **2-Factor Authentication**
3. Generate **App Password** for EmailJS
4. Use App Password in EmailJS service settings

### Fix 3: Simple Test First
1. Use **Simple Test** button in dashboard
2. This sends basic text email
3. If this works, HTML template is the issue
4. If this fails, EmailJS service is the issue

## 📧 **What Each Test Does**

### Simple Test
- Sends basic text email
- Uses minimal template variables
- Good for testing EmailJS connection
- No HTML content

### Full Report Test  
- Sends complete HTML daily report
- Uses all template variables
- Includes business metrics and insights
- Beautiful formatted email

## 🚨 **Emergency Fix**

If nothing works, try this minimal template:

```html
Subject: Test

Hello {{to_name}},

Test email from {{from_name}}.

Email: {{to_email}}
Date: {{date}}

Thanks!
```

## 📞 **Still Not Working?**

1. **Check Console Logs** - Look for specific error messages
2. **Verify Service Status** - Ensure EmailJS service is active
3. **Test Different Email** - Try with different email address
4. **Check Spam Folder** - Look in junk/spam folder
5. **Contact EmailJS Support** - If all else fails

## ✅ **Success Indicators**

You'll know it's working when:
- Browser console shows "✅ Test email sent successfully"
- Dashboard shows green success message
- Email arrives in inbox (not spam)
- EmailJS Dashboard shows sent count increasing

