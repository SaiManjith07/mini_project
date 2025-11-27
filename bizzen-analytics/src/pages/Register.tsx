import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createUserWithEmailAndPassword, signInWithPopup, GoogleAuthProvider } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { UserPlus, Eye, EyeOff, ArrowRight, Mail, User, Building2, Phone, Shield, BarChart3, Workflow, Smartphone } from "lucide-react";
import UserService from "@/services/userService";

const Register = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    businessName: "",
    password: "",
    confirmPassword: "",
    phone: "",
    businessType: "",
    industry: "",
    businessSize: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const googleProvider = new GoogleAuthProvider();
  
  // Add additional scopes if needed
  googleProvider.addScope('email');
  googleProvider.addScope('profile');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData({ ...formData, [name]: value });
  };

  const handleGoogleSignUp = async () => {
    setLoading(true);
    try {
      console.log('🔐 Attempting Google Sign-up...');
      console.log('🔧 Auth Domain:', auth.app.options.authDomain);
      console.log('🔧 Project ID:', auth.app.options.projectId);
      
      const result = await signInWithPopup(auth, googleProvider);
      console.log('✅ Google Sign-up successful:', result.user.email);
      
      // Ensure user document exists
      await UserService.ensureUserDocument(result.user);
      
      toast({
        title: "Welcome to Bizzen Analytics!",
        description: "Your account has been created successfully.",
      });
      navigate("/dashboard");
    } catch (error: any) {
      console.error('❌ Google Sign-up error:', error);
      console.error('❌ Error code:', error.code);
      console.error('❌ Error message:', error.message);
      
      let errorMessage = "Google sign-up failed. Please try again.";
      
      if (error.code === "auth/popup-closed-by-user") {
        errorMessage = "Sign-up popup was closed. Please try again.";
      } else if (error.code === "auth/popup-blocked") {
        errorMessage = "Popup was blocked. Please allow popups and try again.";
      } else if (error.code === "auth/cancelled-popup-request") {
        errorMessage = "Sign-up was cancelled. Please try again.";
      } else if (error.code === "auth/unauthorized-domain") {
        errorMessage = "This domain is not authorized for Google Sign-in. Please contact support.";
      } else if (error.code === "auth/operation-not-allowed") {
        errorMessage = "Google Sign-in is not enabled. Please contact support.";
      } else if (error.code === "auth/configuration-not-found") {
        errorMessage = "Firebase configuration error. Please refresh the page and try again.";
      }
      
      toast({
        variant: "destructive",
        title: "Google sign-up failed",
        description: errorMessage,
      });
    } finally {
      setLoading(false);
    }
  };



  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (formData.password !== formData.confirmPassword) {
      toast({
        variant: "destructive",
        title: "Passwords don't match",
        description: "Please make sure your passwords match.",
      });
      return;
    }

    setLoading(true);

    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        formData.email,
        formData.password
      );

      await setDoc(doc(db, "users", userCredential.user.uid), {
        userId: userCredential.user.uid,
        name: formData.name,
        email: formData.email,
        businessName: formData.businessName,
        phone: formData.phone,
        businessType: formData.businessType,
        industry: formData.industry,
        businessSize: formData.businessSize,
        createdAt: new Date().toISOString(),
        provider: "email",
      });

      // Create business profile
      await setDoc(doc(db, "businessProfiles", userCredential.user.uid), {
        businessName: formData.businessName,
        businessType: formData.businessType,
        industry: formData.industry,
        businessSize: formData.businessSize,
        phone: formData.phone,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });

      toast({
        title: "Account created!",
        description: "Welcome to SmartBiz. Let's grow your business.",
      });
      navigate("/dashboard");
    } catch (error: any) {
      let errorMessage = "Something went wrong. Please try again.";
      
      if (error.code === "auth/configuration-not-found") {
        errorMessage = "Authentication not configured. Please enable Email/Password sign-in in Firebase Console under Authentication > Sign-in method.";
      } else if (error.code === "auth/email-already-in-use") {
        errorMessage = "This email is already registered.";
      } else if (error.code === "auth/weak-password") {
        errorMessage = "Password should be at least 6 characters.";
      } else if (error.code === "auth/invalid-email") {
        errorMessage = "Invalid email address.";
      } else if (error.code === "auth/project-not-found") {
        errorMessage = "Firebase project not found. Please check your project configuration.";
      } else if (error.code === "auth/api-key-not-valid") {
        errorMessage = "Invalid Firebase API key. Please check your project configuration.";
      } else if (error.message.includes("demo-api-key")) {
        errorMessage = "Using demo configuration. Please set up your Firebase project properly.";
      }
      
      toast({
        variant: "destructive",
        title: "Registration failed",
        description: errorMessage,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <div className="flex min-h-screen">
        {/* Left Side - Promotional Content (Hidden on mobile, shown on desktop) */}
        <div className="hidden lg:flex lg:flex-1 flex-col justify-center items-center p-8 lg:p-16 bg-gradient-to-br from-gray-50 to-white relative overflow-hidden transition-all duration-300">
          {/* Background Pattern */}
          <div className="absolute inset-0 bg-gradient-to-br from-gray-100/20 via-transparent to-gray-200/20"></div>
          <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-gray-200/30 to-transparent rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-80 h-80 bg-gradient-to-tr from-gray-300/30 to-transparent rounded-full blur-3xl"></div>
          
          {/* Promotional Content */}
          <div className="max-w-lg text-center relative z-10">
            <h2 className="text-4xl lg:text-5xl font-bold bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent mb-6">
              Transform Your Business Into a Data-Driven Success Story
            </h2>
            <p className="text-xl text-slate-600 mb-8">
              Join over 50,000+ successful businesses worldwide who have revolutionized their operations with Bizzen Analytics. From small startups to enterprise corporations, discover how intelligent data insights can maximize your profits, streamline workflows, and accelerate growth like never before.
            </p>
            
            {/* Key Features */}
            <div className="space-y-4 mb-12">
              <div className="flex items-center gap-3 text-left">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center flex-shrink-0 shadow-sm">
                  <BarChart3 className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-800">Real-time Analytics & Business Intelligence</h3>
                  <p className="text-sm text-slate-500">Monitor sales performance, track customer behavior, and analyze market trends with live dashboards that update instantly. Make data-driven decisions with AI-powered insights and predictive analytics that help you stay ahead of the competition.</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3 text-left">
                <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-green-600 rounded-lg flex items-center justify-center flex-shrink-0 shadow-sm">
                  <Workflow className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-800">Intelligent Automation & Workflow Optimization</h3>
                  <p className="text-sm text-slate-500">Eliminate manual tasks and human errors with smart automation. Automatically reorder inventory when stock runs low, send personalized customer follow-ups, generate financial reports, and streamline your entire business process to save 20+ hours per week.</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3 text-left">
                <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg flex items-center justify-center flex-shrink-0 shadow-sm">
                  <Smartphone className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-800">Universal Access & Mobile-First Design</h3>
                  <p className="text-sm text-slate-500">Run your business from anywhere in the world with our responsive mobile app and cloud-based platform. Access real-time data, approve transactions, monitor team performance, and make critical business decisions whether you're in the office, traveling, or working remotely.</p>
                </div>
              </div>
            </div>
            
            {/* Success Statistics */}
            <div className="bg-gradient-to-r from-slate-50 to-gray-50 rounded-2xl p-6 mb-8">
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-2xl font-bold text-slate-900 mb-1">50K+</div>
                  <div className="text-xs text-slate-600">Active Businesses</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-slate-900 mb-1">₹2.5B+</div>
                  <div className="text-xs text-slate-600">Revenue Tracked</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-slate-900 mb-1">99.9%</div>
                  <div className="text-xs text-slate-600">Uptime Guarantee</div>
                </div>
              </div>
            </div>
            
            {/* CTA Buttons */}
            <div className="space-y-4">
              <Link to="/">
                <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 text-lg rounded-xl shadow-lg hover:shadow-xl transition-all duration-200">
                  Explore Success Stories & Features
                </Button>
              </Link>
            </div>
            
            {/* Sign In Link */}
            <div className="text-center mt-4">
              <p className="text-sm text-slate-600">
                Already have an account?{" "}
                <Link to="/login" className="font-semibold text-primary hover:text-primary-dark transition-colors">
                  Sign In
                </Link>
              </p>
            </div>
          </div>

        </div>

        {/* Right Side - Registration Form */}
        <div className="flex-1 flex items-start justify-start pl-8 pr-4 sm:pl-12 sm:pr-6 lg:pl-16 lg:pr-12 bg-gradient-to-l from-white to-gray-50 backdrop-blur-sm transition-all duration-300 pt-24">
          <div className="w-full max-w-lg">
            {/* Title */}
            <div className="text-center mb-10">
              <p className="text-slate-600 font-medium text-lg">
                Start managing your business smarter with Bizzen Analytics
              </p>
            </div>

        {/* Registration Form with Border and Shadow */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-200 p-8">
          <form onSubmit={handleRegister} className="space-y-6">
            {/* Personal Information Section */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                <User className="w-5 h-5 text-primary" />
                Personal Information
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Full Name Field */}
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-sm font-semibold text-slate-700">Full Name *</Label>
                  <div className="relative">
                    <Input
                      id="name"
                      name="name"
                      placeholder="John Doe"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      className="h-11 pl-4 pr-12 rounded-xl border-border focus:border-primary focus:ring-primary bg-muted/50 focus:bg-background transition-all duration-200"
                    />
                    <User className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  </div>
                </div>

                {/* Phone Field */}
                <div className="space-y-2">
                  <Label htmlFor="phone" className="text-sm font-semibold text-slate-700">Phone Number</Label>
                  <div className="relative">
                    <Input
                      id="phone"
                      name="phone"
                      type="tel"
                      placeholder="+91 98765 43210"
                      value={formData.phone}
                      onChange={handleChange}
                      className="h-11 pl-4 pr-12 rounded-xl border-border focus:border-primary focus:ring-primary bg-muted/50 focus:bg-background transition-all duration-200"
                    />
                    <Phone className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  </div>
                </div>
              </div>

              {/* Email Field */}
              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-semibold text-slate-700">Email Address *</Label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      placeholder="you@business.com"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      className="h-11 pl-4 pr-12 rounded-xl border-border focus:border-primary focus:ring-primary bg-muted/50 focus:bg-background transition-all duration-200"
                    />
                    <Mail className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  </div>
                </div>
              </div>
            </div>

            {/* Business Information Section */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                <Building2 className="w-5 h-5 text-primary" />
                Business Information
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Business Name Field */}
                <div className="space-y-2">
                  <Label htmlFor="businessName" className="text-sm font-semibold text-slate-700">Business Name *</Label>
                  <div className="relative">
                    <Input
                      id="businessName"
                      name="businessName"
                      placeholder="Your Business Ltd"
                      value={formData.businessName}
                      onChange={handleChange}
                      required
                      className="h-11 pl-4 pr-12 rounded-xl border-border focus:border-primary focus:ring-primary bg-muted/50 focus:bg-background transition-all duration-200"
                    />
                    <Building2 className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  </div>
                </div>

                {/* Business Type Field */}
                <div className="space-y-2">
                  <Label htmlFor="businessType" className="text-sm font-semibold text-slate-700">Business Type</Label>
                  <Select value={formData.businessType} onValueChange={(value) => handleSelectChange("businessType", value)}>
                    <SelectTrigger className="h-11 rounded-xl border-border focus:border-primary focus:ring-primary bg-muted/50 focus:bg-background">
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
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Industry Field */}
                <div className="space-y-2">
                  <Label htmlFor="industry" className="text-sm font-semibold text-slate-700">Industry</Label>
                  <Select value={formData.industry} onValueChange={(value) => handleSelectChange("industry", value)}>
                    <SelectTrigger className="h-11 rounded-xl border-border focus:border-primary focus:ring-primary bg-muted/50 focus:bg-background">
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

                {/* Business Size Field */}
                <div className="space-y-2">
                  <Label htmlFor="businessSize" className="text-sm font-semibold text-slate-700">Business Size</Label>
                  <Select value={formData.businessSize} onValueChange={(value) => handleSelectChange("businessSize", value)}>
                    <SelectTrigger className="h-11 rounded-xl border-border focus:border-primary focus:ring-primary bg-muted/50 focus:bg-background">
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
              </div>

             </div>

            {/* Security Section */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                <Shield className="w-5 h-5 text-primary" />
                Security
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Password Field */}
                <div className="space-y-2">
                  <Label htmlFor="password" className="text-sm font-semibold text-slate-700">Password *</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••"
                      value={formData.password}
                      onChange={handleChange}
                      required
                      className="h-11 pl-4 pr-12 rounded-xl border-border focus:border-primary focus:ring-primary bg-muted/50 focus:bg-background transition-all duration-200"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Confirm Password Field */}
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword" className="text-sm font-semibold text-slate-700">Confirm Password *</Label>
                  <div className="relative">
                    <Input
                      id="confirmPassword"
                      name="confirmPassword"
                      type={showConfirmPassword ? "text" : "password"}
                      placeholder="••••••••"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      required
                      className="h-11 pl-4 pr-12 rounded-xl border-border focus:border-primary focus:ring-primary bg-muted/50 focus:bg-background transition-all duration-200"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>
            </div>


            {/* Create Account Button */}
            <Button 
              type="submit" 
              className="w-full h-10 bg-primary hover:bg-primary-dark text-primary-foreground font-semibold rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl mt-6"
              disabled={loading}
            >
              <UserPlus className="w-4 h-4 mr-2" />
              {loading ? "Creating Account..." : "CREATE ACCOUNT"}
            </Button>
          </form>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-white px-4 text-slate-500 font-medium">Or sign up with</span>
            </div>
          </div>

          {/* Google Sign-in Button */}
          <div className="flex justify-center">
            <Button 
              onClick={handleGoogleSignUp}
              variant="outline" 
              className="h-10 px-8 border-border hover:bg-muted rounded-xl transition-all duration-200 font-medium"
              disabled={loading}
            >
              <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Continue with Google
            </Button>
          </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
