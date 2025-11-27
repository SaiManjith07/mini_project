# 📧 EmailJS Complete Implementation Guide

## Step 1: Create EmailJS Account

### 1.1 Sign Up
1. Go to [EmailJS.com](https://www.emailjs.com/)
2. Click **"Sign Up"**
3. Use your email address
4. Verify your email

### 1.2 Access Dashboard
1. Go to [EmailJS Dashboard](https://dashboard.emailjs.com/)
2. You'll see your account overview

## Step 2: Create Email Service

### 2.1 Add Email Service
1. In dashboard, click **"Email Services"**
2. Click **"Add New Service"**
3. Choose **"Gmail"** (recommended)

### 2.2 Configure Gmail Service
1. **Service Name:** `Bizzen Analytics Service`
2. **Gmail Account:** Your Gmail address
3. **Authentication Method:** App Password (recommended)

### 2.3 Gmail App Password Setup
1. Go to [Google Account Settings](https://myaccount.google.com/)
2. Click **"Security"**
3. Enable **"2-Step Verification"** if not already enabled
4. Go to **"App passwords"**
5. Generate new app password for **"Mail"**
6. Copy the 16-character password
7. Paste it in EmailJS Gmail service configuration

### 2.4 Save Service
1. Click **"Create"**
2. Note your **Service ID** (starts with `service_`)
3. Example: `service_abc123`

## Step 3: Create Email Template

### 3.1 Add Email Template
1. In dashboard, click **"Email Templates"**
2. Click **"Create New Template"**
3. **Template Name:** `Daily Report Template`

### 3.2 Template Content
**Subject:** `Daily Business Report - {{date}}`

**Content:**
```
Hello {{to_name}},

Here's your daily business report for {{date}}.

Business Summary:
- Total Revenue: ₹{{total_revenue}}
- Total Expenses: ₹{{total_expenses}}
- Net Profit: ₹{{total_profit}}
- Today's Sales: {{today_sales}}

{{message}}

Best regards,
{{from_name}}
```

### 3.3 Save Template
1. Click **"Save"**
2. Note your **Template ID** (starts with `template_`)
3. Example: `template_xyz789`

## Step 4: Get Public Key

### 4.1 Account Settings
1. In dashboard, click **"Account"**
2. Go to **"General"** tab
3. Find **"Public Key"**
4. Copy the public key
5. Example: `user_abc123def456`

## Step 5: Update Configuration

### 5.1 Update emailjs.ts
Replace the configuration file with your actual values:

```typescript
export const EMAILJS_CONFIG = {
  SERVICE_ID: 'service_your_service_id', // From Step 2.4
  TEMPLATE_ID: 'template_your_template_id', // From Step 3.3
  PUBLIC_KEY: 'your_public_key', // From Step 4.1
};
```

## Step 6: Test Implementation

### 6.1 Simple Test
1. Go to your dashboard
2. Use the **"Simple Test"** button
3. Enter your email and name
4. Click **"Send Test Email"**
5. Check your inbox

### 6.2 Verify Success
- Browser console should show: `✅ Test email sent successfully`
- Email should arrive in your inbox
- EmailJS dashboard should show sent count

## Step 7: Troubleshooting

### 7.1 Common Issues
- **No email received:** Check spam folder
- **Service error:** Verify Gmail app password
- **Template error:** Check variable names match exactly
- **Rate limit:** Check free plan limits (200 emails/month)

### 7.2 Debug Steps
1. Open browser console (F12)
2. Look for error messages
3. Check EmailJS dashboard for service status
4. Verify template variables match code

## Step 8: Production Setup

### 8.1 Environment Variables
Add to `.env.local`:
```
VITE_EMAILJS_SERVICE_ID=service_your_service_id
VITE_EMAILJS_TEMPLATE_ID=template_your_template_id
VITE_EMAILJS_PUBLIC_KEY=your_public_key
```

### 8.2 Update Configuration
```typescript
export const EMAILJS_CONFIG = {
  SERVICE_ID: import.meta.env.VITE_EMAILJS_SERVICE_ID,
  TEMPLATE_ID: import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
  PUBLIC_KEY: import.meta.env.VITE_EMAILJS_PUBLIC_KEY,
};
```

## Step 9: Advanced Features

### 9.1 Multiple Templates
Create additional templates for:
- Welcome emails
- Password reset
- Invoice notifications
- Low stock alerts

### 9.2 Template Variables
Use these variables in templates:
- `{{to_name}}` - Recipient name
- `{{to_email}}` - Recipient email
- `{{from_name}}` - Sender name
- `{{date}}` - Current date
- `{{message}}` - Custom message
- `{{total_revenue}}` - Business metrics
- `{{total_expenses}}` - Business metrics
- `{{total_profit}}` - Business metrics

## Step 10: Monitoring

### 10.1 EmailJS Dashboard
Monitor:
- Email delivery status
- Usage statistics
- Service health
- Template performance

### 10.2 Analytics
Track:
- Email open rates
- Click-through rates
- Delivery failures
- User engagement

## ✅ Success Checklist

- [ ] EmailJS account created
- [ ] Gmail service configured with app password
- [ ] Email template created with correct variables
- [ ] Public key obtained
- [ ] Configuration updated with real values
- [ ] Simple test email sent successfully
- [ ] Email received in inbox
- [ ] Console shows success messages
- [ ] EmailJS dashboard shows sent count

## 🚨 Emergency Contacts

- **EmailJS Support:** [support@emailjs.com](mailto:support@emailjs.com)
- **Documentation:** [EmailJS Docs](https://www.emailjs.com/docs/)
- **Community:** [EmailJS GitHub](https://github.com/emailjs-com/emailjs-sdk)

