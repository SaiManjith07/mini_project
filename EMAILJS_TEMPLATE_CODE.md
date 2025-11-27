# EmailJS Template - Copy & Paste Ready

## Template Configuration

### Template Name
```
Daily Business Report Template
```

### Subject Line
```
Daily Business Report - {{date}}
```

### Email Content (Copy this exactly)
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

## How to Use This Template

### Step 1: EmailJS Dashboard
1. Go to [EmailJS Dashboard](https://dashboard.emailjs.com/)
2. Click **"Email Templates"**
3. Click **"Create New Template"**

### Step 2: Template Settings
1. **Template Name:** `Daily Business Report Template`
2. **Subject:** Copy the subject line above
3. **Content:** Copy the email content above exactly

### Step 3: Save Template
1. Click **"Save"**
2. Note your **Template ID** (starts with `template_`)
3. Use this Template ID in your configuration

## Template Variables Used

The template uses these variables that your code will send:

- `{{to_name}}` - Recipient's name
- `{{to_email}}` - Recipient's email address  
- `{{from_name}}` - Sender's name (Bizzen Analytics)
- `{{date}}` - Current date
- `{{total_revenue}}` - Total revenue amount
- `{{total_expenses}}` - Total expenses amount
- `{{total_profit}}` - Net profit amount
- `{{today_sales}}` - Number of sales today
- `{{message}}` - Additional message content

## HTML Version (Optional)

If you want HTML formatting, use this instead:

```html
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Daily Business Report</title>
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
    <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
        <h2 style="color: #2563eb;">Daily Business Report</h2>
        
        <p>Hello {{to_name}},</p>
        
        <p>Here's your daily business report for <strong>{{date}}</strong>.</p>
        
        <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="margin-top: 0; color: #1f2937;">Business Summary:</h3>
            <ul style="list-style: none; padding: 0;">
                <li style="margin: 8px 0;">💰 Total Revenue: ₹{{total_revenue}}</li>
                <li style="margin: 8px 0;">💸 Total Expenses: ₹{{total_expenses}}</li>
                <li style="margin: 8px 0;">📈 Net Profit: ₹{{total_profit}}</li>
                <li style="margin: 8px 0;">🛒 Today's Sales: {{today_sales}}</li>
            </ul>
        </div>
        
        <div style="background-color: #ecfdf5; padding: 15px; border-radius: 6px; border-left: 4px solid #10b981;">
            <p style="margin: 0;">{{message}}</p>
        </div>
        
        <p style="margin-top: 30px;">Best regards,<br><strong>{{from_name}}</strong></p>
    </div>
</body>
</html>
```

## Testing Your Template

After creating the template:

1. **Get Template ID** from EmailJS dashboard
2. **Update configuration** in `emailjs.ts`:
   ```typescript
   export const EMAILJS_CONFIG = {
     SERVICE_ID: 'service_your_service_id',
     TEMPLATE_ID: 'template_your_template_id', // Use your actual template ID
     PUBLIC_KEY: 'your_public_key',
   };
   ```
3. **Test from dashboard** using the Test Email button

## Troubleshooting

- **Variables not showing:** Ensure exact variable names `{{to_name}}`, `{{date}}`, etc.
- **Email not received:** Check spam folder, verify Gmail service is active
- **Template error:** Use plain text version first, then try HTML version
- **Variables empty:** Check that your code sends all required parameters

