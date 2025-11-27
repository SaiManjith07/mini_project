import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Mail, TestTube, AlertCircle, CheckCircle, XCircle } from 'lucide-react';
import EmailJSVerificationService from '@/services/emailJSVerificationService';

const EmailJSDebugger = () => {
  const [testEmail, setTestEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [testResults, setTestResults] = useState<any>(null);
  const { toast } = useToast();

  const verificationService = new EmailJSVerificationService();

  const testConnection = async () => {
    setLoading(true);
    try {
      const result = await verificationService.testEmailJSConnection();
      setTestResults(result);
      
      toast({
        title: result.success ? "Connection Test Successful" : "Connection Test Failed",
        description: result.message,
        variant: result.success ? "default" : "destructive"
      });
    } catch (error) {
      console.error('Test error:', error);
      toast({
        variant: "destructive",
        title: "Test Error",
        description: "An error occurred during testing."
      });
    } finally {
      setLoading(false);
    }
  };

  const testVerificationEmail = async () => {
    if (!testEmail) {
      toast({
        variant: "destructive",
        title: "Email Required",
        description: "Please enter an email address to test."
      });
      return;
    }

    setLoading(true);
    try {
      const result = await verificationService.sendVerificationCode(testEmail);
      
      toast({
        title: result.success ? "Test Email Sent" : "Test Email Failed",
        description: result.message,
        variant: result.success ? "default" : "destructive"
      });
    } catch (error) {
      console.error('Verification test error:', error);
      toast({
        variant: "destructive",
        title: "Test Error",
        description: "An error occurred during verification test."
      });
    } finally {
      setLoading(false);
    }
  };

  const getConfigStatus = () => {
    return verificationService.getConfigStatus();
  };

  const configStatus = getConfigStatus();

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TestTube className="w-5 h-5" />
            EmailJS Debugger & Tester
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          
          {/* Configuration Status */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Configuration Status</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Service ID</Label>
                <div className="flex items-center gap-2">
                  {configStatus.config.SERVICE_ID ? (
                    <CheckCircle className="w-4 h-4 text-green-600" />
                  ) : (
                    <XCircle className="w-4 h-4 text-red-600" />
                  )}
                  <span className="font-mono text-sm">
                    {configStatus.config.SERVICE_ID || 'Not Set'}
                  </span>
                </div>
              </div>
              
              <div className="space-y-2">
                <Label>Verification Template ID</Label>
                <div className="flex items-center gap-2">
                  {configStatus.config.VERIFICATION_TEMPLATE_ID ? (
                    <CheckCircle className="w-4 h-4 text-green-600" />
                  ) : (
                    <XCircle className="w-4 h-4 text-red-600" />
                  )}
                  <span className="font-mono text-sm">
                    {configStatus.config.VERIFICATION_TEMPLATE_ID || 'Not Set'}
                  </span>
                </div>
              </div>
              
              <div className="space-y-2">
                <Label>Public Key</Label>
                <div className="flex items-center gap-2">
                  {configStatus.config.PUBLIC_KEY ? (
                    <CheckCircle className="w-4 h-4 text-green-600" />
                  ) : (
                    <XCircle className="w-4 h-4 text-red-600" />
                  )}
                  <span className="font-mono text-sm">
                    {configStatus.config.PUBLIC_KEY ? 
                      `${configStatus.config.PUBLIC_KEY.substring(0, 8)}...` : 
                      'Not Set'
                    }
                  </span>
                </div>
              </div>
              
              <div className="space-y-2">
                <Label>Initialization Status</Label>
                <div className="flex items-center gap-2">
                  {configStatus.initialized ? (
                    <CheckCircle className="w-4 h-4 text-green-600" />
                  ) : (
                    <XCircle className="w-4 h-4 text-red-600" />
                  )}
                  <span className="text-sm">
                    {configStatus.initialized ? 'Initialized' : 'Not Initialized'}
                  </span>
                </div>
              </div>
            </div>
            
            {configStatus.missing.length > 0 && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-5 h-5 text-red-600 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-red-800">Missing Configuration</h4>
                    <p className="text-sm text-red-700">
                      The following configuration items are missing: {configStatus.missing.join(', ')}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Connection Test */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Connection Test</h3>
            <p className="text-sm text-muted-foreground">
              Test the EmailJS connection without sending an actual email.
            </p>
            <Button 
              onClick={testConnection} 
              disabled={loading}
              className="w-full"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Testing Connection...
                </>
              ) : (
                <>
                  <TestTube className="w-4 h-4 mr-2" />
                  Test EmailJS Connection
                </>
              )}
            </Button>
            
            {testResults && (
              <div className={`border rounded-lg p-4 ${
                testResults.success ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'
              }`}>
                <div className="flex items-start gap-2">
                  {testResults.success ? (
                    <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
                  ) : (
                    <XCircle className="w-5 h-5 text-red-600 mt-0.5" />
                  )}
                  <div>
                    <h4 className={`font-medium ${
                      testResults.success ? 'text-green-800' : 'text-red-800'
                    }`}>
                      {testResults.success ? 'Connection Successful' : 'Connection Failed'}
                    </h4>
                    <p className={`text-sm ${
                      testResults.success ? 'text-green-700' : 'text-red-700'
                    }`}>
                      {testResults.message}
                    </p>
                    {testResults.details && (
                      <details className="mt-2">
                        <summary className="cursor-pointer text-xs text-gray-600">
                          View Details
                        </summary>
                        <pre className="mt-2 text-xs bg-gray-100 p-2 rounded overflow-auto">
                          {JSON.stringify(testResults.details, null, 2)}
                        </pre>
                      </details>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Verification Email Test */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Verification Email Test</h3>
            <p className="text-sm text-muted-foreground">
              Send a test verification email to check if the template works correctly.
            </p>
            <div className="space-y-2">
              <Label htmlFor="testEmail">Test Email Address</Label>
              <Input
                id="testEmail"
                type="email"
                value={testEmail}
                onChange={(e) => setTestEmail(e.target.value)}
                placeholder="Enter email address to test"
              />
            </div>
            <Button 
              onClick={testVerificationEmail} 
              disabled={loading || !testEmail}
              className="w-full"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Sending Test Email...
                </>
              ) : (
                <>
                  <Mail className="w-4 h-4 mr-2" />
                  Send Test Verification Email
                </>
              )}
            </Button>
          </div>

          {/* Instructions */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="font-medium text-blue-800 mb-2">Debugging Steps</h4>
            <ol className="text-sm text-blue-700 space-y-1 list-decimal list-inside">
              <li>Check that all configuration items show green checkmarks</li>
              <li>Run the connection test to verify EmailJS connectivity</li>
              <li>Send a test verification email to your own address</li>
              <li>Check browser console for detailed error messages</li>
              <li>Verify template exists in EmailJS dashboard</li>
              <li>Check EmailJS service is active and properly configured</li>
            </ol>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default EmailJSDebugger;
