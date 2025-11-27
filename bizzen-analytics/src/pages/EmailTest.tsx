import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Mail, Send, CheckCircle, AlertCircle } from "lucide-react";
import { emailJSService } from '@/services/emailJSService';

const EmailTestPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [lastTestResult, setLastTestResult] = useState<{success: boolean; message: string} | null>(null);
  const { toast } = useToast();

  const sendTestEmail = async () => {
    if (!email || !name) {
      toast({
        variant: "destructive",
        title: "Missing Information",
        description: "Please enter both email and name.",
      });
      return;
    }

    setIsLoading(true);
    setLastTestResult(null);

    try {
      // Check if EmailJS is initialized
      if (!emailJSService.isInitialized()) {
        const errorMsg = "EmailJS is not properly initialized. Please check your configuration.";
        setLastTestResult({ success: false, message: errorMsg });
        toast({
          variant: "destructive",
          title: "Email Service Not Ready",
          description: errorMsg,
        });
        return;
      }

      console.log('📧 Sending test email to:', email);
      const success = await emailJSService.sendTestEmail(email, name);
      
      if (success) {
        const successMsg = "Test email sent successfully! Check your inbox.";
        setLastTestResult({ success: true, message: successMsg });
        toast({
          title: "Test Email Sent",
          description: successMsg,
        });
      } else {
        const errorMsg = "Failed to send test email. Please check your EmailJS configuration.";
        setLastTestResult({ success: false, message: errorMsg });
        toast({
          variant: "destructive",
          title: "Test Failed",
          description: errorMsg,
        });
      }
    } catch (error) {
      const errorMsg = `Error sending test email: ${error}`;
      setLastTestResult({ success: false, message: errorMsg });
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to send test email.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container mx-auto p-6 max-w-2xl">
      <div className="space-y-6">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-3xl font-bold mb-2">EmailJS Test</h1>
          <p className="text-muted-foreground">
            Test your EmailJS configuration by sending a sample daily report
          </p>
        </div>

        {/* EmailJS Status */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Mail className="w-5 h-5" />
              EmailJS Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              {emailJSService.isInitialized() ? (
                <>
                  <CheckCircle className="w-5 h-5 text-green-500" />
                  <span className="text-green-700 font-medium">EmailJS is initialized and ready</span>
                </>
              ) : (
                <>
                  <AlertCircle className="w-5 h-5 text-red-500" />
                  <span className="text-red-700 font-medium">EmailJS is not initialized</span>
                </>
              )}
            </div>
            <p className="text-sm text-muted-foreground mt-2">
              Service ID: service_l7enys9 | Template ID: template_7f1gxbq
            </p>
          </CardContent>
        </Card>

        {/* Test Form */}
        <Card>
          <CardHeader>
            <CardTitle>Send Test Email</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                disabled={isLoading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="name">Your Name</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="John Doe"
                disabled={isLoading}
              />
            </div>

            <Button
              onClick={sendTestEmail}
              disabled={isLoading || !email || !name}
              className="w-full flex items-center gap-2"
            >
              <Send className="w-4 h-4" />
              {isLoading ? 'Sending...' : 'Send Test Email'}
            </Button>
          </CardContent>
        </Card>

        {/* Test Result */}
        {lastTestResult && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {lastTestResult.success ? (
                  <CheckCircle className="w-5 h-5 text-green-500" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-red-500" />
                )}
                Test Result
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className={lastTestResult.success ? 'text-green-700' : 'text-red-700'}>
                {lastTestResult.message}
              </p>
            </CardContent>
          </Card>
        )}

        {/* Instructions */}
        <Card>
          <CardHeader>
            <CardTitle>How to Test</CardTitle>
          </CardHeader>
          <CardContent>
            <ol className="list-decimal list-inside space-y-2 text-sm">
              <li>Enter your email address and name above</li>
              <li>Click "Send Test Email"</li>
              <li>Check your email inbox (including spam folder)</li>
              <li>You should receive a beautifully formatted daily report</li>
            </ol>
            
            <div className="mt-4 p-4 bg-blue-50 rounded-lg">
              <h4 className="font-medium text-blue-900 mb-2">What the test email includes:</h4>
              <ul className="text-sm text-blue-700 space-y-1">
                <li>• Sample business metrics and KPIs</li>
                <li>• Revenue, expenses, and profit analysis</li>
                <li>• Inventory insights and alerts</li>
                <li>• Professional HTML formatting</li>
                <li>• Actionable business recommendations</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default EmailTestPage;

