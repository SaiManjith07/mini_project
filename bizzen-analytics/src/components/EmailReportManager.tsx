import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { 
  Mail, 
  Clock, 
  Calendar, 
  Send, 
  Settings, 
  Play, 
  Pause, 
  TestTube,
  CheckCircle,
  AlertCircle,
  Info
} from "lucide-react";
import reportScheduler from '@/services/reportScheduler';
import DailyReportService from '@/services/dailyReportService';
import { emailJSService } from '@/services/emailJSService';

interface EmailReportSettings {
  enabled: boolean;
  emailTime: string;
  weekendDoubleReports: boolean;
  userEmail: string;
  userName: string;
}

const EmailReportManager: React.FC = () => {
  const [settings, setSettings] = useState<EmailReportSettings>({
    enabled: false,
    emailTime: '09:00',
    weekendDoubleReports: true,
    userEmail: '',
    userName: ''
  });
  
  const [schedulerStatus, setSchedulerStatus] = useState<{isRunning: boolean; nextCheck: string}>({
    isRunning: false,
    nextCheck: ''
  });
  
  const [isLoading, setIsLoading] = useState(false);
  const [lastReportSent, setLastReportSent] = useState<string>('');
  const { toast } = useToast();

  // Load user data and settings on component mount
  useEffect(() => {
    loadUserSettings();
    updateSchedulerStatus();
    
    // Update scheduler status every minute
    const interval = setInterval(updateSchedulerStatus, 60000);
    return () => clearInterval(interval);
  }, []);

  const loadUserSettings = () => {
    // In a real app, this would load from user preferences
    const savedSettings = localStorage.getItem('emailReportSettings');
    if (savedSettings) {
      setSettings(JSON.parse(savedSettings));
    }
    
    // Get user info from auth context or props
    const userEmail = 'user@example.com'; // Replace with actual user email
    const userName = 'John Doe'; // Replace with actual user name
    
    setSettings(prev => ({
      ...prev,
      userEmail,
      userName
    }));
  };

  const updateSchedulerStatus = () => {
    const status = reportScheduler.getStatus();
    setSchedulerStatus(status);
  };

  const saveSettings = () => {
    localStorage.setItem('emailReportSettings', JSON.stringify(settings));
    toast({
      title: "Settings Saved",
      description: "Email report settings have been updated.",
    });
  };

  const toggleScheduler = async () => {
    setIsLoading(true);
    try {
      if (schedulerStatus.isRunning) {
        reportScheduler.stop();
        toast({
          title: "Scheduler Stopped",
          description: "Daily email reports have been disabled.",
        });
      } else {
        reportScheduler.start();
        toast({
          title: "Scheduler Started",
          description: "Daily email reports are now active.",
        });
      }
      updateSchedulerStatus();
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to toggle scheduler.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const sendTestReport = async () => {
    setIsLoading(true);
    try {
      // Check if EmailJS is initialized
      if (!emailJSService.isInitialized()) {
        toast({
          variant: "destructive",
          title: "Email Service Not Ready",
          description: "EmailJS is not properly initialized. Please check your configuration.",
        });
        return;
      }

      const success = await emailJSService.sendTestEmail(settings.userEmail, settings.userName);
      
      if (success) {
        toast({
          title: "Test Email Sent",
          description: "A test daily report has been sent to your email.",
        });
        setLastReportSent(new Date().toLocaleString());
      } else {
        toast({
          variant: "destructive",
          title: "Test Failed",
          description: "Failed to send test email. Please check your settings.",
        });
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to send test email.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const triggerManualReport = async () => {
    setIsLoading(true);
    try {
      // Check if EmailJS is initialized
      if (!emailJSService.isInitialized()) {
        toast({
          variant: "destructive",
          title: "Email Service Not Ready",
          description: "EmailJS is not properly initialized. Please check your configuration.",
        });
        return;
      }

      // Generate report data for current user
      const userId = 'current-user-id'; // This should come from auth context
      const reportData = await DailyReportService.generateDailyReport(userId);
      
      // Convert to EmailJS format
      const emailJSData = DailyReportService.convertToEmailJSFormat(
        reportData,
        settings.userEmail,
        settings.userName
      );

      // Send the report
      const success = await emailJSService.sendDailyReport(emailJSData);
      
      if (success) {
        toast({
          title: "Report Sent",
          description: "Daily report has been sent to your email.",
        });
        setLastReportSent(new Date().toLocaleString());
      } else {
        toast({
          variant: "destructive",
          title: "Send Failed",
          description: "Failed to send daily report. Please try again.",
        });
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to trigger report.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getNextReportTime = () => {
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(9, 0, 0, 0);
    return tomorrow.toLocaleString();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Email Reports</h1>
          <p className="text-muted-foreground">Manage daily business reports sent via email</p>
        </div>
        <Badge variant={schedulerStatus.isRunning ? "default" : "secondary"} className="flex items-center gap-2">
          {schedulerStatus.isRunning ? (
            <>
              <CheckCircle className="w-4 h-4" />
              Active
            </>
          ) : (
            <>
              <Pause className="w-4 h-4" />
              Inactive
            </>
          )}
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Scheduler Control */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-5 h-5" />
              Scheduler Control
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label className="text-base font-medium">Daily Reports</Label>
                <p className="text-sm text-muted-foreground">Automatically send reports at 9 AM</p>
              </div>
              <Button
                onClick={toggleScheduler}
                disabled={isLoading}
                variant={schedulerStatus.isRunning ? "destructive" : "default"}
                className="flex items-center gap-2"
              >
                {schedulerStatus.isRunning ? (
                  <>
                    <Pause className="w-4 h-4" />
                    Stop
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" />
                    Start
                  </>
                )}
              </Button>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium">Next Report</Label>
              <p className="text-sm text-muted-foreground">{getNextReportTime()}</p>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium">Last Report Sent</Label>
              <p className="text-sm text-muted-foreground">
                {lastReportSent || 'No reports sent yet'}
              </p>
            </div>

            <div className="flex gap-2">
              <Button
                onClick={sendTestReport}
                disabled={isLoading}
                variant="outline"
                className="flex items-center gap-2"
              >
                <TestTube className="w-4 h-4" />
                Send Test Email
              </Button>
              <Button
                onClick={triggerManualReport}
                disabled={isLoading}
                className="flex items-center gap-2"
              >
                <Send className="w-4 h-4" />
                Send Now
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Report Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="w-5 h-5" />
              Report Settings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="userEmail">Your Email</Label>
              <Input
                id="userEmail"
                type="email"
                value={settings.userEmail}
                onChange={(e) => setSettings(prev => ({ ...prev, userEmail: e.target.value }))}
                placeholder="your@email.com"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="userName">Your Name</Label>
              <Input
                id="userName"
                value={settings.userName}
                onChange={(e) => setSettings(prev => ({ ...prev, userName: e.target.value }))}
                placeholder="John Doe"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="emailTime">Report Time</Label>
              <Input
                id="emailTime"
                type="time"
                value={settings.emailTime}
                onChange={(e) => setSettings(prev => ({ ...prev, emailTime: e.target.value }))}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label className="text-sm font-medium">Weekend Double Reports</Label>
                <p className="text-xs text-muted-foreground">Send reports twice on weekends</p>
              </div>
              <Switch
                checked={settings.weekendDoubleReports}
                onCheckedChange={(checked) => setSettings(prev => ({ ...prev, weekendDoubleReports: checked }))}
              />
            </div>

            <Button onClick={saveSettings} className="w-full">
              Save Settings
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Report Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Info className="w-5 h-5" />
            Report Information
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <h4 className="font-medium">📊 Inventory Summary</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Total items count</li>
                <li>• Low stock alerts</li>
                <li>• Total inventory value</li>
                <li>• New items added</li>
              </ul>
            </div>
            
            <div className="space-y-2">
              <h4 className="font-medium">💰 Sales Summary</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Total revenue</li>
                <li>• Items sold</li>
                <li>• Total profit</li>
                <li>• Top selling product</li>
              </ul>
            </div>
            
            <div className="space-y-2">
              <h4 className="font-medium">💸 Expenses Summary</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Total expenses</li>
                <li>• Transaction count</li>
                <li>• Top category</li>
                <li>• Average expense</li>
              </ul>
            </div>
          </div>
          
          <div className="mt-4 p-4 bg-blue-50 rounded-lg">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5" />
              <div>
                <h4 className="font-medium text-blue-900">Weekend Reports</h4>
                <p className="text-sm text-blue-700">
                  On weekends (Saturday & Sunday), reports are sent twice: once at 9 AM and again at 11 AM 
                  to ensure you don't miss important business updates.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default EmailReportManager;
