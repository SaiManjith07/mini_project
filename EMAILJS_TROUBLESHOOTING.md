# EmailJS Troubleshooting Guide

## Common Issues and Solutions

### 1. **Template Configuration Issues**
The most common problem is incorrect template setup in EmailJS dashboard.

#### Check Your EmailJS Template:
1. Go to [EmailJS Dashboard](https://dashboard.emailjs.com/)
2. Navigate to **Email Templates**
3. Find template `template_7f1gxbq`
4. Verify the template has these variables:
   - `{{to_email}}` - Recipient email
   - `{{to_name}}` - Recipient name
   - `{{from_name}}` - Sender name
   - `{{message}}` - HTML content

#### Template Content Should Look Like:
```html
Subject: Daily Business Report - {{date}}

To: {{to_name}} <{{to_email}}>
From: {{from_name}}

{{message}}
```

### 2. **Service Configuration Issues**
Check your EmailJS service settings:

1. Go to **Email Services** in EmailJS dashboard
2. Verify service `service_l7enys9` is active
3. Check if Gmail is properly connected
4. Ensure the service has permission to send emails

### 3. **Public Key Issues**
Verify your public key is correct:
- Current: `ENM5xx8dlxw083Dvf`
- Check in EmailJS Account Settings

### 4. **Gmail Security Settings**
If using Gmail service:
1. Enable 2-factor authentication on your Gmail account
2. Generate an App Password for EmailJS
3. Use the App Password in EmailJS service configuration

### 5. **Template Variables Mismatch**
The code sends these variables, ensure your template uses them:
- `to_email`, `to_name`, `from_name`, `date`
- `total_revenue`, `total_expenses`, `total_profit`
- `today_sales`, `profit_class`, `report_summary`
- `revenue_performance`, `expense_performance`
- `profit_margin`, `top_product`
- `low_stock_alert`, `low_stock_items`
- `profit_insight`, `expense_insight`
- `message` (HTML content)

### 6. **Rate Limiting**
EmailJS has rate limits:
- Free plan: 200 emails/month
- Check your usage in EmailJS dashboard

### 7. **Spam Folder**
Check the recipient's spam/junk folder.

### 8. **Browser Console Errors**
Open browser console (F12) and look for:
- EmailJS initialization errors
- Template parameter errors
- Network errors

## Quick Fix Steps:

1. **Verify Template Variables**: Ensure your EmailJS template uses `{{message}}` for HTML content
2. **Check Service Status**: Verify service is active in EmailJS dashboard
3. **Test with Simple Template**: Create a basic template with just `{{to_email}}` and `{{message}}`
4. **Check Console Logs**: Look for specific error messages
5. **Verify Gmail Settings**: If using Gmail, check App Password configuration

## Debug Code Addition:
Add this to your EmailJS service for better debugging:

```javascript
// Add detailed logging
console.log('Template Params:', templateParams);
console.log('Service ID:', EMAILJS_CONFIG.SERVICE_ID);
console.log('Template ID:', EMAILJS_CONFIG.REPORT_TEMPLATE_ID);
console.log('Public Key:', EMAILJS_CONFIG.PUBLIC_KEY);
```

