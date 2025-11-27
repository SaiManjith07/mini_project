# EmailJS Simple Test Template

## Quick Test Template for EmailJS Dashboard

### Template ID: template_7f1gxbq

**Subject:** Test Email from Bizzen Analytics

**Content:**
```
To: {{to_name}} <{{to_email}}>
From: {{from_name}}

Hello {{to_name}},

This is a test email from Bizzen Analytics to verify that EmailJS is working correctly.

Test Details:
- Email: {{to_email}}
- Name: {{to_name}}
- Date: {{date}}
- Service: service_l7enys9
- Template: template_7f1gxbq

If you receive this email, your EmailJS configuration is working properly!

Best regards,
{{from_name}}
```

### Alternative Simple Template (if above doesn't work):

**Subject:** Simple Test

**Content:**
```
Hello {{to_name}},

This is a simple test email.

Your email: {{to_email}}
Date: {{date}}

Best regards,
{{from_name}}
```

## Steps to Fix:

1. **Go to EmailJS Dashboard**: https://dashboard.emailjs.com/
2. **Navigate to Email Templates**
3. **Find template_7f1gxbq**
4. **Replace the template content** with the simple test above
5. **Save the template**
6. **Test again** from your dashboard

## Common Template Issues:

1. **Missing Variables**: Ensure template uses `{{to_email}}`, `{{to_name}}`, `{{from_name}}`
2. **HTML Content**: If using HTML, wrap in `<html>` tags
3. **Variable Names**: Must match exactly what the code sends
4. **Special Characters**: Avoid complex HTML in simple templates

## Debug Steps:

1. **Check Browser Console** (F12) for detailed logs
2. **Verify Service Status** in EmailJS dashboard
3. **Test with Simple Template** first
4. **Check EmailJS Usage** limits
5. **Verify Gmail Settings** if using Gmail service

