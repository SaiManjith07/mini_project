# 🚀 EmailJS Quick Start - 5 Minutes Setup

## ⚡ Immediate Steps (5 minutes)

### Step 1: Create EmailJS Account (2 minutes)
1. Go to [EmailJS.com](https://www.emailjs.com/)
2. Click **"Sign Up"** → Use your email
3. Verify your email address

### Step 2: Create Gmail Service (2 minutes)
1. Go to [EmailJS Dashboard](https://dashboard.emailjs.com/)
2. Click **"Email Services"** → **"Add New Service"**
3. Choose **"Gmail"**
4. **Service Name:** `Bizzen Analytics`
5. **Gmail Account:** Your Gmail address
6. **Authentication:** Use App Password (see Gmail setup below)

#### Gmail App Password Setup:
1. Go to [Google Account](https://myaccount.google.com/)
2. **Security** → **2-Step Verification** (enable if not already)
3. **App passwords** → **Mail** → Generate password
4. Copy the 16-character password
5. Paste in EmailJS Gmail service

### Step 3: Create Email Template (1 minute)
1. **Email Templates** → **"Create New Template"**
2. **Template Name:** `Business Report`
3. **Subject:** `Daily Business Report - {{date}}`
4. **Content:**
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

### Step 4: Get Your Credentials
1. **Service ID:** Copy from Email Services (starts with `service_`)
2. **Template ID:** Copy from Email Templates (starts with `template_`)
3. **Public Key:** Account → General → Public Key

### Step 5: Update Configuration
Edit `bizzen-analytics/src/config/emailjs.ts`:

```typescript
export const EMAILJS_CONFIG = {
  SERVICE_ID: 'service_your_actual_service_id',
  TEMPLATE_ID: 'template_your_actual_template_id',
  PUBLIC_KEY: 'your_actual_public_key',
};
```

### Step 6: Test Immediately
1. Go to your dashboard
2. Scroll to **"Test Email Reports"** section
3. Enter your email and name
4. Click **"Test Email"**
5. Check your inbox!

## ✅ Success Indicators

- ✅ Browser console shows: `EmailJS initialized successfully`
- ✅ Dashboard shows: `EmailJS is ready` (green)
- ✅ Test email arrives in inbox
- ✅ EmailJS dashboard shows sent count

## 🚨 Common Issues & Quick Fixes

### Issue: "EmailJS not configured"
**Fix:** Update `emailjs.ts` with your actual credentials

### Issue: "Failed to send email"
**Fix:** Check Gmail App Password is correct

### Issue: "No email received"
**Fix:** Check spam folder, verify Gmail service is active

### Issue: "Template error"
**Fix:** Ensure template uses exact variable names: `{{to_name}}`, `{{to_email}}`, `{{message}}`

## 📧 What You'll Get

### Test Email:
- Simple confirmation email
- Verifies EmailJS is working
- Basic template with your name and date

### Daily Report:
- Complete business metrics
- Revenue, expenses, profit data
- Professional formatting
- Sample business insights

## 🎯 Next Steps

Once basic email works:
1. **Customize template** with your branding
2. **Add more variables** for richer content
3. **Create multiple templates** for different purposes
4. **Set up automated reports** with real business data

## 📞 Need Help?

- **Complete Guide:** `EMAILJS_COMPLETE_SETUP.md`
- **Troubleshooting:** `EMAILJS_QUICK_FIX.md`
- **EmailJS Support:** [support@emailjs.com](mailto:support@emailjs.com)

---

**Total Setup Time: 5 minutes** ⏱️
**Difficulty: Easy** ⭐
**Success Rate: 95%** 🎯

