import { useState, useEffect } from "react";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import DashboardLayout from "@/components/DashboardLayout";
import { User, Mail, Phone, Clock, Settings, MapPin, Calendar, Globe, Building2, FileText, Bell, Send, AlertTriangle } from "lucide-react";
import { DailyReportService } from "@/services/dailyReportService";
import { emailJSService } from "@/services/emailJSService";

interface UserProfile {
  userId: string;
  name: string;
  email: string;
  businessName: string;
  phoneNumber?: string;
  businessType?: string;
  industry?: string;
  businessSize?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  website?: string;
  foundedYear?: string;
  description?: string;
  dailyReportSettings: {
    enabled: boolean;
    email: string;
    time: string;
    includeSales: boolean;
    includeExpenses: boolean;
    includeInventory: boolean;
    includeLowStock: boolean;
    includeProfit: boolean;
  };
  createdAt: string;
}

const Profile = () => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    if (!auth.currentUser) return;

    try {
      const userDoc = await getDoc(doc(db, "users", auth.currentUser.uid));
      if (userDoc.exists()) {
        const userData = userDoc.data();
        setProfile({
          userId: auth.currentUser.uid,
          name: userData.name || "",
          email: userData.email || auth.currentUser.email || "",
          businessName: userData.businessName || "",
          phoneNumber: userData.phoneNumber || auth.currentUser.phoneNumber || "",
          businessType: userData.businessType || "",
          industry: userData.industry || "",
          businessSize: userData.businessSize || "",
          address: userData.address || "",
          city: userData.city || "",
          state: userData.state || "",
          country: userData.country || "",
          website: userData.website || "",
          foundedYear: userData.foundedYear || "",
          description: userData.description || "",
          dailyReportSettings: {
            enabled: userData.dailyReportSettings?.enabled || false,
            email: userData.dailyReportSettings?.email || userData.email || auth.currentUser.email || "",
            time: userData.dailyReportSettings?.time || "09:00",
            includeSales: userData.dailyReportSettings?.includeSales !== false,
            includeExpenses: userData.dailyReportSettings?.includeExpenses !== false,
            includeInventory: userData.dailyReportSettings?.includeInventory !== false,
            includeLowStock: userData.dailyReportSettings?.includeLowStock !== false,
            includeProfit: userData.dailyReportSettings?.includeProfit !== false,
          },
          createdAt: userData.createdAt || new Date().toISOString(),
        });
      }
    } catch (error) {
      console.error("Error fetching profile:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to load profile data",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!auth.currentUser || !profile) return;

    setSaving(true);
    try {
      await updateDoc(doc(db, "users", auth.currentUser.uid), {
        name: profile.name,
        businessName: profile.businessName,
        phoneNumber: profile.phoneNumber,
        businessType: profile.businessType,
        industry: profile.industry,
        businessSize: profile.businessSize,
        address: profile.address,
        city: profile.city,
        state: profile.state,
        country: profile.country,
        website: profile.website,
        foundedYear: profile.foundedYear,
        description: profile.description,
        dailyReportSettings: profile.dailyReportSettings,
        updatedAt: new Date().toISOString(),
      });

      toast({
        title: "Profile updated",
        description: "Your profile and settings have been saved successfully.",
      });
    } catch (error) {
      console.error("Error updating profile:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to update profile",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleTestReport = async () => {
    if (!auth.currentUser) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "User not authenticated",
      });
      return;
    }

    setTesting(true);
    try {
      // Optionally generate real report data (not required for sample)
      // const reportData = await DailyReportService.generateDailyReport(auth.currentUser.uid);

      // Send a professional sample report to the registered email using SmartBizz branding
      const toEmail = profile.email;
      const toName = profile.name || "Valued Customer";
      const shopName = profile.businessName || "Your Shop";

      const sent = await emailJSService.sendDailyReport(toEmail, toName, shopName);

      if (sent) {
        toast({
          title: "Sample Report Sent",
          description: `A sample daily report was emailed to ${toEmail}.`,
        });
      } else {
        toast({
          variant: "destructive",
          title: "Failed to Send",
          description: "Could not send the sample report. Please check your email settings and try again.",
        });
      }
    } catch (error) {
      console.error("Error sending sample report:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to send sample report. Please try again later.",
      });
    } finally {
      setTesting(false);
    }
  };

  const updateProfile = (field: keyof UserProfile, value: any) => {
    if (!profile) return;
    setProfile({ ...profile, [field]: value });
  };

  const updateReportSettings = async (field: keyof UserProfile['dailyReportSettings'], value: any) => {
    if (!profile) return;
    
    // Check email verification when enabling daily reports
    if (field === 'enabled' && value === true) {
      if (!auth.currentUser?.emailVerified) {
        toast({
          variant: "destructive",
          title: "Email Verification Required",
          description: "Please verify your email address before enabling daily reports. Check your inbox for a verification email.",
        });
        return;
      }
    }
    
    const updatedSettings = {
      ...profile.dailyReportSettings,
      [field]: value,
    };
    
    setProfile({
      ...profile,
      dailyReportSettings: updatedSettings,
    });
    
    // Auto-save daily report settings to database
    if (auth.currentUser) {
      try {
        await updateDoc(doc(db, "users", auth.currentUser.uid), {
          dailyReportSettings: updatedSettings,
          updatedAt: new Date().toISOString(),
        });
        
        toast({
          title: "Settings Updated",
          description: "Daily report settings have been saved successfully.",
        });
      } catch (error) {
        console.error("Error updating daily report settings:", error);
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to save daily report settings. Please try again.",
        });
      }
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="space-y-6">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading profile...</p>
            </div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (!profile) {
    return (
      <DashboardLayout>
        <div className="space-y-6">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <User className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">Profile not found</p>
            </div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Profile Settings</h1>
            <p className="text-sm text-muted-foreground">Manage your account and daily report preferences</p>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {/* Personal Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <User className="w-5 h-5 mr-2" />
                Personal Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  value={profile.name}
                  onChange={(e) => updateProfile('name', e.target.value)}
                  placeholder="Enter your full name"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="businessName">Business Name</Label>
                <Input
                  id="businessName"
                  value={profile.businessName}
                  onChange={(e) => updateProfile('businessName', e.target.value)}
                  placeholder="Enter your business name"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={profile.email}
                  disabled
                  className="bg-muted"
                />
                <p className="text-xs text-muted-foreground">
                  Email cannot be changed. Contact support if needed.
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="phoneNumber">Phone Number</Label>
                <Input
                  id="phoneNumber"
                  type="tel"
                  value={profile.phoneNumber}
                  onChange={(e) => updateProfile('phoneNumber', e.target.value)}
                  placeholder="+91 9876543210"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="businessType">Business Type</Label>
                <Select
                  value={profile.businessType}
                  onValueChange={(value) => updateProfile('businessType', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select business type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Individual">Individual</SelectItem>
                    <SelectItem value="Partnership">Partnership</SelectItem>
                    <SelectItem value="LLC">LLC</SelectItem>
                    <SelectItem value="Corporation">Corporation</SelectItem>
                    <SelectItem value="Sole Proprietorship">Sole Proprietorship</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="industry">Industry</Label>
                <Select
                  value={profile.industry}
                  onValueChange={(value) => updateProfile('industry', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select industry" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Retail">Retail</SelectItem>
                    <SelectItem value="Manufacturing">Manufacturing</SelectItem>
                    <SelectItem value="Technology">Technology</SelectItem>
                    <SelectItem value="Healthcare">Healthcare</SelectItem>
                    <SelectItem value="Finance">Finance</SelectItem>
                    <SelectItem value="Education">Education</SelectItem>
                    <SelectItem value="Food & Beverage">Food & Beverage</SelectItem>
                    <SelectItem value="Real Estate">Real Estate</SelectItem>
                    <SelectItem value="Consulting">Consulting</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="businessSize">Business Size</Label>
                <Select
                  value={profile.businessSize}
                  onValueChange={(value) => updateProfile('businessSize', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select business size" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Small (1-10 employees)">Small (1-10 employees)</SelectItem>
                    <SelectItem value="Medium (11-50 employees)">Medium (11-50 employees)</SelectItem>
                    <SelectItem value="Large (51-200 employees)">Large (51-200 employees)</SelectItem>
                    <SelectItem value="Enterprise (200+ employees)">Enterprise (200+ employees)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Business Details */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Building2 className="w-5 h-5 mr-2" />
                Business Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="website">Website</Label>
                <div className="relative">
                  <Input
                    id="website"
                    type="url"
                    value={profile.website}
                    onChange={(e) => updateProfile('website', e.target.value)}
                    placeholder="https://yourbusiness.com"
                  />
                  <Globe className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="foundedYear">Founded Year</Label>
                <div className="relative">
                  <Input
                    id="foundedYear"
                    type="number"
                    value={profile.foundedYear}
                    onChange={(e) => updateProfile('foundedYear', e.target.value)}
                    placeholder="2020"
                    min="1900"
                    max={new Date().getFullYear()}
                  />
                  <Calendar className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Business Description</Label>
                <Textarea
                  id="description"
                  value={profile.description}
                  onChange={(e) => updateProfile('description', e.target.value)}
                  placeholder="Brief description of your business..."
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          {/* Location Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <MapPin className="w-5 h-5 mr-2" />
                Location Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="address">Address</Label>
                <Input
                  id="address"
                  value={profile.address}
                  onChange={(e) => updateProfile('address', e.target.value)}
                  placeholder="123 Business Street"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="city">City</Label>
                  <Input
                    id="city"
                    value={profile.city}
                    onChange={(e) => updateProfile('city', e.target.value)}
                    placeholder="Mumbai"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="state">State</Label>
                  <Input
                    id="state"
                    value={profile.state}
                    onChange={(e) => updateProfile('state', e.target.value)}
                    placeholder="Maharashtra"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="country">Country</Label>
                <Select
                  value={profile.country}
                  onValueChange={(value) => updateProfile('country', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select country" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="India">India</SelectItem>
                    <SelectItem value="United States">United States</SelectItem>
                    <SelectItem value="United Kingdom">United Kingdom</SelectItem>
                    <SelectItem value="Canada">Canada</SelectItem>
                    <SelectItem value="Australia">Australia</SelectItem>
                    <SelectItem value="Germany">Germany</SelectItem>
                    <SelectItem value="France">France</SelectItem>
                    <SelectItem value="Japan">Japan</SelectItem>
                    <SelectItem value="China">China</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Daily Report Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Bell className="w-5 h-5 mr-2" />
                Daily Report Settings
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Enable Daily Reports</Label>
                  <p className="text-sm text-muted-foreground">
                    Receive daily business summaries via email
                  </p>
                  {!auth.currentUser?.emailVerified && (
                    <div className="space-y-2">
                      <p className="text-xs text-orange-600 flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" />
                        Email verification required
                      </p>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={async () => {
                          try {
                            await auth.currentUser?.sendEmailVerification();
                            toast({
                              title: "Verification Email Sent",
                              description: "Please check your inbox and click the verification link.",
                            });
                          } catch (error) {
                            toast({
                              variant: "destructive",
                              title: "Error",
                              description: "Failed to send verification email. Please try again.",
                            });
                          }
                        }}
                        className="text-xs h-6 px-2"
                      >
                        <Mail className="w-3 h-3 mr-1" />
                        Resend Verification
                      </Button>
                    </div>
                  )}
                </div>
                <Switch
                  checked={profile.dailyReportSettings.enabled}
                  onCheckedChange={(checked) => updateReportSettings('enabled', checked)}
                  disabled={!auth.currentUser?.emailVerified}
                />
              </div>

              {profile.dailyReportSettings.enabled && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="reportEmail">Report Email</Label>
                    <Input
                      id="reportEmail"
                      type="email"
                      value={profile.dailyReportSettings.email}
                      onChange={(e) => updateReportSettings('email', e.target.value)}
                      placeholder="reports@business.com"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="reportTime">Report Time</Label>
                    <Select
                      value={profile.dailyReportSettings.time}
                      onValueChange={(value) => updateReportSettings('time', value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select time" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="06:00">6:00 AM</SelectItem>
                        <SelectItem value="07:00">7:00 AM</SelectItem>
                        <SelectItem value="08:00">8:00 AM</SelectItem>
                        <SelectItem value="09:00">9:00 AM</SelectItem>
                        <SelectItem value="10:00">10:00 AM</SelectItem>
                        <SelectItem value="11:00">11:00 AM</SelectItem>
                        <SelectItem value="12:00">12:00 PM</SelectItem>
                        <SelectItem value="18:00">6:00 PM</SelectItem>
                        <SelectItem value="19:00">7:00 PM</SelectItem>
                        <SelectItem value="20:00">8:00 PM</SelectItem>
                        <SelectItem value="21:00">9:00 PM</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-3">
                    <Label>Report Content</Label>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label className="text-sm">Include Sales Data</Label>
                        <Switch
                          checked={profile.dailyReportSettings.includeSales}
                          onCheckedChange={(checked) => updateReportSettings('includeSales', checked)}
                        />
                      </div>
                      <div className="flex items-center justify-between">
                        <Label className="text-sm">Include Expenses Data</Label>
                        <Switch
                          checked={profile.dailyReportSettings.includeExpenses}
                          onCheckedChange={(checked) => updateReportSettings('includeExpenses', checked)}
                        />
                      </div>
                      <div className="flex items-center justify-between">
                        <Label className="text-sm">Include Inventory Data</Label>
                        <Switch
                          checked={profile.dailyReportSettings.includeInventory}
                          onCheckedChange={(checked) => updateReportSettings('includeInventory', checked)}
                        />
                      </div>
                      <div className="flex items-center justify-between">
                        <Label className="text-sm">Include Low Stock Alerts</Label>
                        <Switch
                          checked={profile.dailyReportSettings.includeLowStock}
                          onCheckedChange={(checked) => updateReportSettings('includeLowStock', checked)}
                        />
                      </div>
                      <div className="flex items-center justify-between">
                        <Label className="text-sm">Include Profit Analysis</Label>
                        <Switch
                          checked={profile.dailyReportSettings.includeProfit}
                          onCheckedChange={(checked) => updateReportSettings('includeProfit', checked)}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="pt-4">
                    <Button
                      onClick={handleTestReport}
                      variant="outline"
                      className="w-full"
                      disabled={testing}
                    >
                      <Send className="w-4 h-4 mr-2" />
                      {testing ? "Sending Test Report..." : "Send Test Report"}
                    </Button>
                    <p className="text-xs text-muted-foreground mt-2 text-center">
                      Send a test report to verify your settings
                    </p>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Save Button */}
        <div className="flex justify-end">
          <Button
            onClick={handleSave}
            disabled={saving}
            className="bg-gradient-primary hover:opacity-90 transition-opacity"
          >
            <Settings className="w-4 h-4 mr-2" />
            {saving ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Profile;
