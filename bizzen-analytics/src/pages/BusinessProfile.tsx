import { useState, useEffect } from "react";
import { doc, getDoc, setDoc, updateDoc } from "firebase/firestore";
import { db, auth } from "@/lib/firebase";
import { onAuthStateChanged } from "firebase/auth";
import UserService from "@/services/userService";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { 
  Building2, 
  Calendar, 
  Users, 
  Package, 
  MapPin, 
  Phone, 
  Mail, 
  User, 
  Shield, 
  Clock, 
  Edit3, 
  Save, 
  X, 
  Globe,
  CreditCard,
  FileText,
  Target,
  TrendingUp,
  Settings,
  Briefcase,
  Store,
  DollarSign,
  BarChart3,
  Bell,
  Send
} from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import { useToast } from "@/hooks/use-toast";
import { NotificationService } from "@/lib/notifications";
import { DailyReportService } from "@/services/dailyReportService";

interface UserProfile {
  // Basic Information
  name: string;
  email: string;
  businessName: string;
  startDate: string;
  businessType: string;
  productCategory: string;
  description: string;
  
  // Contact Information
  address: string;
  phone: string;
  businessEmail: string;
  website: string;
  
  // Business Details
  targetCustomers: string;
  numberOfEmployees: string;
  annualRevenue: string;
  businessSize: string;
  industry: string;
  
  // Financial Information
  currency: string;
  taxId: string;
  businessLicense: string;
  
  // Additional Information
  socialMedia: {
    facebook?: string;
    twitter?: string;
    linkedin?: string;
    instagram?: string;
  };
  
  // System Information
  userId: string;
  createdAt: string;
  updatedAt: string;
  lastLogin: string;
  accountStatus: string;
  
  // Daily Report Settings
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
}

const BusinessProfile = () => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingSection, setEditingSection] = useState<string | null>(null);
  
  console.log("BusinessProfile component rendering...");
  
  const [profile, setProfile] = useState<UserProfile>({
    name: "",
    email: "",
    businessName: "",
    startDate: "",
    businessType: "",
    productCategory: "",
    description: "",
    address: "",
    phone: "",
    businessEmail: "",
    website: "",
    targetCustomers: "",
    numberOfEmployees: "",
    annualRevenue: "",
    businessSize: "",
    industry: "",
    currency: "INR",
    taxId: "",
    businessLicense: "",
    socialMedia: {},
    userId: "",
    createdAt: "",
    updatedAt: "",
    lastLogin: "",
    accountStatus: "Active",
    dailyReportSettings: {
      enabled: false,
      email: "",
      time: "09:00",
      includeSales: true,
      includeExpenses: true,
      includeInventory: true,
      includeLowStock: true,
      includeProfit: true,
    }
  });

  useEffect(() => {
    console.log("useEffect running, auth.currentUser:", auth.currentUser);
    
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      console.log("Auth state changed, user:", user);
      if (user) {
        fetchProfile();
      } else {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const fetchProfile = async () => {
    if (!auth.currentUser) {
      console.log("No authenticated user found");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      console.log("Fetching profile for user:", auth.currentUser.uid);
      
      // Fetch user document from users collection
      const userDoc = await getDoc(doc(db, "users", auth.currentUser.uid));
      let userData = userDoc.data();
      
      // If user document doesn't exist, create it using UserService
      if (!userDoc.exists()) {
        console.log("User document doesn't exist, creating it...");
        await UserService.ensureUserDocument(auth.currentUser);
        userData = await UserService.getUserDocument(auth.currentUser.uid);
      }
      
      // Fetch business profile
      const profileDoc = await getDoc(doc(db, "businessProfiles", auth.currentUser.uid));
      const profileData = profileDoc.data();
      
      // Merge data from registration and profile
      const mergedProfile: UserProfile = {
        name: userData?.name || auth.currentUser.displayName || "",
        email: auth.currentUser.email || "",
        businessName: userData?.businessName || profileData?.businessName || "",
        startDate: profileData?.startDate || "",
        businessType: profileData?.businessType || "",
        productCategory: profileData?.productCategory || "",
        description: profileData?.description || "",
        address: profileData?.address || "",
        phone: profileData?.phone || "",
        businessEmail: profileData?.email || "",
        website: profileData?.website || "",
        targetCustomers: profileData?.targetCustomers || "",
        numberOfEmployees: profileData?.numberOfEmployees || "",
        annualRevenue: profileData?.annualRevenue || "",
        businessSize: profileData?.businessSize || "",
        industry: profileData?.industry || "",
        currency: profileData?.currency || "INR",
        taxId: profileData?.taxId || "",
        businessLicense: profileData?.businessLicense || "",
        socialMedia: profileData?.socialMedia || {},
        userId: auth.currentUser.uid,
        createdAt: userData?.createdAt || new Date().toISOString(),
        updatedAt: profileData?.updatedAt || new Date().toISOString(),
        lastLogin: auth.currentUser.metadata?.lastSignInTime || "",
        accountStatus: "Active",
        dailyReportSettings: {
          enabled: profileData?.dailyReportSettings?.enabled || false,
          email: profileData?.dailyReportSettings?.email || userData?.email || auth.currentUser.email || "",
          time: profileData?.dailyReportSettings?.time || "09:00",
          includeSales: profileData?.dailyReportSettings?.includeSales !== false,
          includeExpenses: profileData?.dailyReportSettings?.includeExpenses !== false,
          includeInventory: profileData?.dailyReportSettings?.includeInventory !== false,
          includeLowStock: profileData?.dailyReportSettings?.includeLowStock !== false,
          includeProfit: profileData?.dailyReportSettings?.includeProfit !== false,
        }
      };
      
      setProfile(mergedProfile);
    } catch (error) {
      console.error("Error fetching profile:", error);
      console.error("Error details:", error);
      NotificationService.error("Failed to load profile", "Please try refreshing the page.");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (section?: string) => {
    if (!auth.currentUser) return;

    setSaving(true);
    try {
      const updateData = {
        ...profile,
        updatedAt: new Date().toISOString(),
      };

      // Update both user document and business profile
      await Promise.all([
        UserService.updateUserDocument(auth.currentUser.uid, {
          name: profile.name,
          businessName: profile.businessName,
        }),
        setDoc(doc(db, "businessProfiles", auth.currentUser.uid), updateData, { merge: true })
      ]);

      NotificationService.dataUpdated("Profile");
      setEditingSection(null);
    } catch (error) {
      console.error("Error saving profile:", error);
      NotificationService.error("Failed to save profile", "Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleFieldChange = (field: keyof UserProfile, value: any) => {
    setProfile(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSocialMediaChange = (platform: string, value: string) => {
    setProfile(prev => ({
      ...prev,
      socialMedia: {
        ...prev.socialMedia,
        [platform]: value
      }
    }));
  };

  const handleDailyReportSettingsChange = (field: keyof UserProfile['dailyReportSettings'], value: any) => {
    setProfile(prev => ({
      ...prev,
      dailyReportSettings: {
        ...prev.dailyReportSettings,
        [field]: value,
      },
    }));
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

    // Validate required profile data
    const userEmail = profile.dailyReportSettings?.email || profile.email;
    const userName = profile.name;
    const businessName = profile.businessName;

    if (!userEmail) {
      toast({
        variant: "destructive",
        title: "Configuration Error",
        description: "Please set your email address in the daily report settings first.",
      });
      return;
    }

    if (!userName) {
      toast({
        variant: "destructive",
        title: "Configuration Error",
        description: "Please complete your profile information first.",
      });
      return;
    }

    try {
      // Show loading state
      toast({
        title: "Sending Test Report",
        description: "Generating and sending your daily report...",
      });

      console.log('🔍 Starting daily report generation for user:', auth.currentUser.uid);

      // Generate the daily report data with error handling
      let reportData;
      try {
        reportData = await DailyReportService.generateDailyReport(auth.currentUser.uid);
        console.log('✅ Report data generated successfully:', reportData);
      } catch (reportError) {
        console.error('❌ Error generating report data:', reportError);
        throw new Error(`Failed to generate report data: ${reportError instanceof Error ? reportError.message : 'Unknown error'}`);
      }
      
      // Convert to EmailJS format with validation
      let emailJSData;
      try {
        emailJSData = DailyReportService.convertToEmailJSFormat(
          reportData,
          userEmail,
          userName
        );
        console.log('✅ EmailJS data conversion successful:', emailJSData);
      } catch (conversionError) {
        console.error('❌ Error converting to EmailJS format:', conversionError);
        throw new Error(`Failed to convert report data: ${conversionError instanceof Error ? conversionError.message : 'Unknown error'}`);
      }

      // Import EmailJS service dynamically to avoid circular imports
      let emailJSService;
      try {
        const emailJSModule = await import('@/services/emailJSService');
        emailJSService = emailJSModule.emailJSService;
        
        // Check if EmailJS is initialized
        if (!emailJSService.isInitialized()) {
          throw new Error('EmailJS service is not properly initialized. Please check your configuration.');
        }
      } catch (importError) {
        console.error('❌ Error importing EmailJS service:', importError);
        throw new Error(`Failed to load email service: ${importError instanceof Error ? importError.message : 'Unknown error'}`);
      }
      
      // Send the actual email with comprehensive error handling
      const success = await emailJSService.sendDailyReport(
        userEmail,
        userName,
        businessName || 'Your Business',
        emailJSData
      );

      if (success) {
        toast({
          title: "✅ Test Report Sent Successfully",
          description: `Daily report has been sent to ${userEmail}. Check your inbox!`,
        });
        console.log('✅ Daily report sent successfully to:', userEmail);
      } else {
        throw new Error('Email service returned false - check EmailJS configuration and service status');
      }

    } catch (error) {
      console.error("❌ Error sending test report:", error);
      
      // Provide specific error messages based on error type
      let errorMessage = "Unable to send test report. Please try again later.";
      
      if (error instanceof Error) {
        if (error.message.includes('EmailJS')) {
          errorMessage = "EmailJS configuration error. Please check your EmailJS setup.";
        } else if (error.message.includes('generate report')) {
          errorMessage = "Failed to generate report data. Please check your business data.";
        } else if (error.message.includes('convert report')) {
          errorMessage = "Failed to process report data. Please contact support.";
        } else if (error.message.includes('load email service')) {
          errorMessage = "Email service unavailable. Please refresh and try again.";
        } else {
          errorMessage = `Error: ${error.message}`;
        }
      }

      toast({
        variant: "destructive",
        title: "❌ Failed to Send Report",
        description: errorMessage,
      });
    }
  };

  const startEditing = (section: string) => {
    setEditingSection(section);
  };

  const cancelEditing = () => {
    setEditingSection(null);
    fetchProfile(); // Reset to original data
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-full">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading profile...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (!auth.currentUser) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-full">
          <div className="text-center">
            <p className="text-muted-foreground">Please log in to view your profile.</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Business Profile</h1>
            <p className="text-muted-foreground mt-1">Manage your business information and account details</p>
          </div>
          <div className="flex gap-2">
            <Badge variant="outline" className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-green-600" />
              Account Verified
            </Badge>
            <Badge variant="secondary">
              {profile.accountStatus}
            </Badge>
          </div>
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview" className="flex items-center gap-2">
              <User className="w-4 h-4" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="business" className="flex items-center gap-2">
              <Building2 className="w-4 h-4" />
              Business Info
            </TabsTrigger>
            <TabsTrigger value="contact" className="flex items-center gap-2">
              <Phone className="w-4 h-4" />
              Contact
            </TabsTrigger>
            <TabsTrigger value="reports" className="flex items-center gap-2">
              <Bell className="w-4 h-4" />
              Daily Reports
            </TabsTrigger>
            <TabsTrigger value="settings" className="flex items-center gap-2">
              <Settings className="w-4 h-4" />
              Settings
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            {/* Account Summary */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="w-5 h-5 text-primary" />
                  Account Summary
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-muted-foreground">Full Name</Label>
                    <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
                      <User className="w-4 h-4 text-muted-foreground" />
                      <span className="font-medium">{profile.name || 'Not provided'}</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-muted-foreground">Email Address</Label>
                    <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
                      <Mail className="w-4 h-4 text-muted-foreground" />
                      <span className="font-medium">{profile.email}</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-muted-foreground">User ID</Label>
                    <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
                      <Shield className="w-4 h-4 text-muted-foreground" />
                      <span className="font-mono text-sm">{profile.userId}</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-muted-foreground">Account Created</Label>
                    <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
                      <Calendar className="w-4 h-4 text-muted-foreground" />
                      <span className="font-medium">
                        {profile.createdAt ? new Date(profile.createdAt).toLocaleDateString() : 'Not available'}
                      </span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-muted-foreground">Last Login</Label>
                    <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
                      <Clock className="w-4 h-4 text-muted-foreground" />
                      <span className="font-medium">
                        {profile.lastLogin ? new Date(profile.lastLogin).toLocaleString() : 'Not available'}
                      </span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-muted-foreground">Account Status</Label>
                    <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
                      <Shield className="w-4 h-4 text-green-600" />
                      <span className="font-medium text-green-600">Verified</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Business Overview */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-primary" />
                  Business Overview
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-muted-foreground">Business Name</Label>
                    <div className="p-3 bg-muted rounded-lg">
                      <span className="font-medium">{profile.businessName || 'Not provided'}</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-muted-foreground">Business Type</Label>
                    <div className="p-3 bg-muted rounded-lg">
                      <span className="font-medium">{profile.businessType || 'Not specified'}</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-muted-foreground">Industry</Label>
                    <div className="p-3 bg-muted rounded-lg">
                      <span className="font-medium">{profile.industry || 'Not specified'}</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-muted-foreground">Business Size</Label>
                    <div className="p-3 bg-muted rounded-lg">
                      <span className="font-medium">{profile.businessSize || 'Not specified'}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Business Information Tab */}
          <TabsContent value="business" className="space-y-6">
            {/* Basic Business Information */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Briefcase className="w-5 h-5 text-primary" />
                    Basic Business Information
                  </CardTitle>
                  {editingSection !== 'basic' && (
                    <Button variant="outline" size="sm" onClick={() => startEditing('basic')}>
                      <Edit3 className="w-4 h-4 mr-2" />
                      Edit
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="businessName">Business Name *</Label>
                    <Input
                      id="businessName"
                      value={profile.businessName}
                      onChange={(e) => handleFieldChange('businessName', e.target.value)}
                      disabled={editingSection !== 'basic'}
                      placeholder="Enter your business name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="startDate">Business Start Date *</Label>
                    <Input
                      id="startDate"
                      type="date"
                      value={profile.startDate}
                      onChange={(e) => handleFieldChange('startDate', e.target.value)}
                      disabled={editingSection !== 'basic'}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="businessType">Business Type *</Label>
                    <Select 
                      value={profile.businessType} 
                      onValueChange={(value) => handleFieldChange('businessType', value)}
                      disabled={editingSection !== 'basic'}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select business type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="retail">Retail</SelectItem>
                        <SelectItem value="wholesale">Wholesale</SelectItem>
                        <SelectItem value="manufacturing">Manufacturing</SelectItem>
                        <SelectItem value="services">Services</SelectItem>
                        <SelectItem value="ecommerce">E-commerce</SelectItem>
                        <SelectItem value="restaurant">Restaurant</SelectItem>
                        <SelectItem value="consulting">Consulting</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="industry">Industry *</Label>
                    <Select 
                      value={profile.industry} 
                      onValueChange={(value) => handleFieldChange('industry', value)}
                      disabled={editingSection !== 'basic'}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select industry" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="technology">Technology</SelectItem>
                        <SelectItem value="healthcare">Healthcare</SelectItem>
                        <SelectItem value="finance">Finance</SelectItem>
                        <SelectItem value="education">Education</SelectItem>
                        <SelectItem value="retail">Retail</SelectItem>
                        <SelectItem value="manufacturing">Manufacturing</SelectItem>
                        <SelectItem value="food">Food & Beverage</SelectItem>
                        <SelectItem value="real-estate">Real Estate</SelectItem>
                        <SelectItem value="entertainment">Entertainment</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="productCategory">Product/Service Category *</Label>
                    <Input
                      id="productCategory"
                      value={profile.productCategory}
                      onChange={(e) => handleFieldChange('productCategory', e.target.value)}
                      disabled={editingSection !== 'basic'}
                      placeholder="e.g., Electronics, Clothing, Consulting"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="businessSize">Business Size</Label>
                    <Select 
                      value={profile.businessSize} 
                      onValueChange={(value) => handleFieldChange('businessSize', value)}
                      disabled={editingSection !== 'basic'}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select business size" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="solo">Solo Entrepreneur</SelectItem>
                        <SelectItem value="small">Small (1-10 employees)</SelectItem>
                        <SelectItem value="medium">Medium (11-50 employees)</SelectItem>
                        <SelectItem value="large">Large (51-200 employees)</SelectItem>
                        <SelectItem value="enterprise">Enterprise (200+ employees)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Business Description</Label>
                  <Textarea
                    id="description"
                    value={profile.description}
                    onChange={(e) => handleFieldChange('description', e.target.value)}
                    disabled={editingSection !== 'basic'}
                    placeholder="Describe what your business does, your mission, and what makes you unique..."
                    rows={4}
                  />
                </div>
                {editingSection === 'basic' && (
                  <div className="flex gap-2">
                    <Button onClick={() => handleSave('basic')} disabled={saving}>
                      <Save className="w-4 h-4 mr-2" />
                      {saving ? 'Saving...' : 'Save Changes'}
                    </Button>
                    <Button variant="outline" onClick={cancelEditing}>
                      <X className="w-4 h-4 mr-2" />
                      Cancel
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Financial Information */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <DollarSign className="w-5 h-5 text-primary" />
                    Financial Information
                  </CardTitle>
                  {editingSection !== 'financial' && (
                    <Button variant="outline" size="sm" onClick={() => startEditing('financial')}>
                      <Edit3 className="w-4 h-4 mr-2" />
                      Edit
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="numberOfEmployees">Number of Employees</Label>
                    <Input
                      id="numberOfEmployees"
                      type="number"
                      value={profile.numberOfEmployees}
                      onChange={(e) => handleFieldChange('numberOfEmployees', e.target.value)}
                      disabled={editingSection !== 'financial'}
                      placeholder="0"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="annualRevenue">Estimated Annual Revenue</Label>
                    <Input
                      id="annualRevenue"
                      value={profile.annualRevenue}
                      onChange={(e) => handleFieldChange('annualRevenue', e.target.value)}
                      disabled={editingSection !== 'financial'}
                      placeholder="₹10,00,000"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="currency">Primary Currency</Label>
                    <Select 
                      value={profile.currency} 
                      onValueChange={(value) => handleFieldChange('currency', value)}
                      disabled={editingSection !== 'financial'}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select currency" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="INR">INR (₹)</SelectItem>
                        <SelectItem value="USD">USD ($)</SelectItem>
                        <SelectItem value="EUR">EUR (€)</SelectItem>
                        <SelectItem value="GBP">GBP (£)</SelectItem>
                        <SelectItem value="CAD">CAD (C$)</SelectItem>
                        <SelectItem value="AUD">AUD (A$)</SelectItem>
                        <SelectItem value="JPY">JPY (¥)</SelectItem>
                        <SelectItem value="INR">INR (₹)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="taxId">Tax ID / EIN</Label>
                    <Input
                      id="taxId"
                      value={profile.taxId}
                      onChange={(e) => handleFieldChange('taxId', e.target.value)}
                      disabled={editingSection !== 'financial'}
                      placeholder="XX-XXXXXXX"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="businessLicense">Business License Number</Label>
                    <Input
                      id="businessLicense"
                      value={profile.businessLicense}
                      onChange={(e) => handleFieldChange('businessLicense', e.target.value)}
                      disabled={editingSection !== 'financial'}
                      placeholder="License number"
                    />
                  </div>
                </div>
                {editingSection === 'financial' && (
                  <div className="flex gap-2">
                    <Button onClick={() => handleSave('financial')} disabled={saving}>
                      <Save className="w-4 h-4 mr-2" />
                      {saving ? 'Saving...' : 'Save Changes'}
                    </Button>
                    <Button variant="outline" onClick={cancelEditing}>
                      <X className="w-4 h-4 mr-2" />
                      Cancel
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Target Market */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Target className="w-5 h-5 text-primary" />
                    Target Market & Customers
                  </CardTitle>
                  {editingSection !== 'market' && (
                    <Button variant="outline" size="sm" onClick={() => startEditing('market')}>
                      <Edit3 className="w-4 h-4 mr-2" />
                      Edit
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="targetCustomers">Target Customers</Label>
                  <Textarea
                    id="targetCustomers"
                    value={profile.targetCustomers}
                    onChange={(e) => handleFieldChange('targetCustomers', e.target.value)}
                    disabled={editingSection !== 'market'}
                    placeholder="Describe your target customer demographic (age, location, interests, etc.)"
                    rows={4}
                  />
                </div>
                {editingSection === 'market' && (
                  <div className="flex gap-2">
                    <Button onClick={() => handleSave('market')} disabled={saving}>
                      <Save className="w-4 h-4 mr-2" />
                      {saving ? 'Saving...' : 'Save Changes'}
                    </Button>
                    <Button variant="outline" onClick={cancelEditing}>
                      <X className="w-4 h-4 mr-2" />
                      Cancel
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Contact Information Tab */}
          <TabsContent value="contact" className="space-y-6">
            {/* Contact Details */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Phone className="w-5 h-5 text-primary" />
                    Contact Information
                  </CardTitle>
                  {editingSection !== 'contact' && (
                    <Button variant="outline" size="sm" onClick={() => startEditing('contact')}>
                      <Edit3 className="w-4 h-4 mr-2" />
                      Edit
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="businessEmail">Business Email</Label>
                    <Input
                      id="businessEmail"
                      type="email"
                      value={profile.businessEmail}
                      onChange={(e) => handleFieldChange('businessEmail', e.target.value)}
                      disabled={editingSection !== 'contact'}
                      placeholder="business@example.com"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input
                      id="phone"
                      value={profile.phone}
                      onChange={(e) => handleFieldChange('phone', e.target.value)}
                      disabled={editingSection !== 'contact'}
                      placeholder="+1 (555) 000-0000"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="website">Website</Label>
                    <Input
                      id="website"
                      value={profile.website}
                      onChange={(e) => handleFieldChange('website', e.target.value)}
                      disabled={editingSection !== 'contact'}
                      placeholder="https://www.example.com"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="address">Business Address</Label>
                  <Textarea
                    id="address"
                    value={profile.address}
                    onChange={(e) => handleFieldChange('address', e.target.value)}
                    disabled={editingSection !== 'contact'}
                    placeholder="Enter complete business address"
                    rows={3}
                  />
                </div>
                {editingSection === 'contact' && (
                  <div className="flex gap-2">
                    <Button onClick={() => handleSave('contact')} disabled={saving}>
                      <Save className="w-4 h-4 mr-2" />
                      {saving ? 'Saving...' : 'Save Changes'}
                    </Button>
                    <Button variant="outline" onClick={cancelEditing}>
                      <X className="w-4 h-4 mr-2" />
                      Cancel
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Social Media */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Globe className="w-5 h-5 text-primary" />
                    Social Media & Online Presence
                  </CardTitle>
                  {editingSection !== 'social' && (
                    <Button variant="outline" size="sm" onClick={() => startEditing('social')}>
                      <Edit3 className="w-4 h-4 mr-2" />
                      Edit
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="facebook">Facebook</Label>
                    <Input
                      id="facebook"
                      value={profile.socialMedia.facebook || ''}
                      onChange={(e) => handleSocialMediaChange('facebook', e.target.value)}
                      disabled={editingSection !== 'social'}
                      placeholder="https://facebook.com/yourbusiness"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="twitter">Twitter</Label>
                    <Input
                      id="twitter"
                      value={profile.socialMedia.twitter || ''}
                      onChange={(e) => handleSocialMediaChange('twitter', e.target.value)}
                      disabled={editingSection !== 'social'}
                      placeholder="https://twitter.com/yourbusiness"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="linkedin">LinkedIn</Label>
                    <Input
                      id="linkedin"
                      value={profile.socialMedia.linkedin || ''}
                      onChange={(e) => handleSocialMediaChange('linkedin', e.target.value)}
                      disabled={editingSection !== 'social'}
                      placeholder="https://linkedin.com/company/yourbusiness"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="instagram">Instagram</Label>
                    <Input
                      id="instagram"
                      value={profile.socialMedia.instagram || ''}
                      onChange={(e) => handleSocialMediaChange('instagram', e.target.value)}
                      disabled={editingSection !== 'social'}
                      placeholder="https://instagram.com/yourbusiness"
                    />
                  </div>
                </div>
                {editingSection === 'social' && (
                  <div className="flex gap-2">
                    <Button onClick={() => handleSave('social')} disabled={saving}>
                      <Save className="w-4 h-4 mr-2" />
                      {saving ? 'Saving...' : 'Save Changes'}
                    </Button>
                    <Button variant="outline" onClick={cancelEditing}>
                      <X className="w-4 h-4 mr-2" />
                      Cancel
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Daily Reports Tab */}
          <TabsContent value="reports" className="space-y-6">
            {/* Daily Report Settings */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Bell className="w-5 h-5 text-primary" />
                    Daily Report Settings
                  </CardTitle>
                  {editingSection !== 'reports' && (
                    <Button variant="outline" size="sm" onClick={() => startEditing('reports')}>
                      <Edit3 className="w-4 h-4 mr-2" />
                      Edit
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Enable Daily Reports</Label>
                    <p className="text-sm text-muted-foreground">
                      Receive daily business summaries via email
                    </p>
                  </div>
                  <Switch
                    checked={profile.dailyReportSettings.enabled}
                    onCheckedChange={(checked) => handleDailyReportSettingsChange('enabled', checked)}
                    disabled={editingSection !== 'reports'}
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
                        onChange={(e) => handleDailyReportSettingsChange('email', e.target.value)}
                        disabled={editingSection !== 'reports'}
                        placeholder="reports@business.com"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="reportTime">Report Time</Label>
                      <Select
                        value={profile.dailyReportSettings.time}
                        onValueChange={(value) => handleDailyReportSettingsChange('time', value)}
                        disabled={editingSection !== 'reports'}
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
                            onCheckedChange={(checked) => handleDailyReportSettingsChange('includeSales', checked)}
                            disabled={editingSection !== 'reports'}
                          />
                        </div>
                        <div className="flex items-center justify-between">
                          <Label className="text-sm">Include Expenses Data</Label>
                          <Switch
                            checked={profile.dailyReportSettings.includeExpenses}
                            onCheckedChange={(checked) => handleDailyReportSettingsChange('includeExpenses', checked)}
                            disabled={editingSection !== 'reports'}
                          />
                        </div>
                        <div className="flex items-center justify-between">
                          <Label className="text-sm">Include Inventory Data</Label>
                          <Switch
                            checked={profile.dailyReportSettings.includeInventory}
                            onCheckedChange={(checked) => handleDailyReportSettingsChange('includeInventory', checked)}
                            disabled={editingSection !== 'reports'}
                          />
                        </div>
                        <div className="flex items-center justify-between">
                          <Label className="text-sm">Include Low Stock Alerts</Label>
                          <Switch
                            checked={profile.dailyReportSettings.includeLowStock}
                            onCheckedChange={(checked) => handleDailyReportSettingsChange('includeLowStock', checked)}
                            disabled={editingSection !== 'reports'}
                          />
                        </div>
                        <div className="flex items-center justify-between">
                          <Label className="text-sm">Include Profit Analysis</Label>
                          <Switch
                            checked={profile.dailyReportSettings.includeProfit}
                            onCheckedChange={(checked) => handleDailyReportSettingsChange('includeProfit', checked)}
                            disabled={editingSection !== 'reports'}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="pt-4">
                      <Button
                        onClick={handleTestReport}
                        variant="outline"
                        className="w-full"
                      >
                        <Send className="w-4 h-4 mr-2" />
                        Send Test Report
                      </Button>
                      <p className="text-xs text-muted-foreground mt-2 text-center">
                        Send a test report to verify your settings
                      </p>
                    </div>
                  </>
                )}

                {editingSection === 'reports' && (
                  <div className="flex gap-2">
                    <Button onClick={() => handleSave('reports')} disabled={saving}>
                      <Save className="w-4 h-4 mr-2" />
                      {saving ? 'Saving...' : 'Save Changes'}
                    </Button>
                    <Button variant="outline" onClick={cancelEditing}>
                      <X className="w-4 h-4 mr-2" />
                      Cancel
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Report Preview */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-primary" />
                  Report Preview
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    Your daily reports will include the following sections:
                  </p>
                  <div className="grid gap-2 md:grid-cols-2">
                    {profile.dailyReportSettings.includeSales && (
                      <div className="flex items-center gap-2 p-2 bg-green-50 dark:bg-green-900/20 rounded">
                        <TrendingUp className="w-4 h-4 text-green-600" />
                        <span className="text-sm">Sales Summary</span>
                      </div>
                    )}
                    {profile.dailyReportSettings.includeExpenses && (
                      <div className="flex items-center gap-2 p-2 bg-red-50 dark:bg-red-900/20 rounded">
                        <CreditCard className="w-4 h-4 text-red-600" />
                        <span className="text-sm">Expenses Summary</span>
                      </div>
                    )}
                    {profile.dailyReportSettings.includeInventory && (
                      <div className="flex items-center gap-2 p-2 bg-blue-50 dark:bg-blue-900/20 rounded">
                        <Package className="w-4 h-4 text-blue-600" />
                        <span className="text-sm">Inventory Summary</span>
                      </div>
                    )}
                    {profile.dailyReportSettings.includeLowStock && (
                      <div className="flex items-center gap-2 p-2 bg-orange-50 dark:bg-orange-900/20 rounded">
                        <Bell className="w-4 h-4 text-orange-600" />
                        <span className="text-sm">Low Stock Alerts</span>
                      </div>
                    )}
                    {profile.dailyReportSettings.includeProfit && (
                      <div className="flex items-center gap-2 p-2 bg-purple-50 dark:bg-purple-900/20 rounded">
                        <DollarSign className="w-4 h-4 text-purple-600" />
                        <span className="text-sm">Profit Analysis</span>
                      </div>
                    )}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Reports are sent daily at {profile.dailyReportSettings.time} to {profile.dailyReportSettings.email || 'your email'}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings" className="space-y-6">
            {/* Account Settings */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="w-5 h-5 text-primary" />
                  Account Settings
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Account Actions</Label>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm">
                      Change Password
                    </Button>
                    <Button variant="outline" size="sm">
                      Export Data
                    </Button>
                    <Button variant="outline" size="sm">
                      Download Reports
                    </Button>
                  </div>
                </div>
                <Separator />
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Data Management</Label>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm">
                      Backup Data
                    </Button>
                    <Button variant="outline" size="sm">
                      Restore Data
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* System Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-primary" />
                  System Information
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-muted-foreground">Application Version</Label>
                    <div className="p-3 bg-muted rounded-lg">
                      <span className="font-medium">v1.0.0</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-muted-foreground">Last Profile Update</Label>
                    <div className="p-3 bg-muted rounded-lg">
                      <span className="font-medium">
                        {profile.updatedAt ? new Date(profile.updatedAt).toLocaleString() : 'Never'}
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
};

export default BusinessProfile;