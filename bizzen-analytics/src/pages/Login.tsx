import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signInWithEmailAndPassword, signInWithPopup, GoogleAuthProvider, sendPasswordResetEmail } from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import UserService from "@/services/userService";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Mail, Eye, EyeOff, ArrowRight, Menu, X, BarChart3, Package, TrendingUp, XCircle } from "lucide-react";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotLoading, setForgotLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const googleProvider = new GoogleAuthProvider();
  
  // Add additional scopes if needed
  googleProvider.addScope('email');
  googleProvider.addScope('profile');

  const handleGoogleSignIn = async () => {
    setLoading(true);
    try {
      console.log('🔐 Attempting Google Sign-in...');
      console.log('🔧 Auth Domain:', auth.app.options.authDomain);
      console.log('🔧 Project ID:', auth.app.options.projectId);
      
      const result = await signInWithPopup(auth, googleProvider);
      console.log('✅ Google Sign-in successful:', result.user.email);
      
      // Ensure user document exists
      await UserService.ensureUserDocument(result.user);
      
      toast({
        title: "Welcome back!",
        description: "You've successfully signed in with Google.",
      });
      navigate("/dashboard");
    } catch (error: any) {
      console.error('❌ Google Sign-in error:', error);
      console.error('❌ Error code:', error.code);
      console.error('❌ Error message:', error.message);
      
      let errorMessage = "Google sign-in failed. Please try again.";
      
      if (error.code === "auth/popup-closed-by-user") {
        errorMessage = "Sign-in popup was closed. Please try again.";
      } else if (error.code === "auth/popup-blocked") {
        errorMessage = "Popup was blocked. Please allow popups and try again.";
      } else if (error.code === "auth/cancelled-popup-request") {
        errorMessage = "Sign-in was cancelled. Please try again.";
      } else if (error.code === "auth/unauthorized-domain") {
        errorMessage = "This domain is not authorized for Google Sign-in. Please contact support.";
      } else if (error.code === "auth/operation-not-allowed") {
        errorMessage = "Google Sign-in is not enabled. Please contact support.";
      } else if (error.code === "auth/configuration-not-found") {
        errorMessage = "Firebase configuration error. Please refresh the page and try again.";
      }
      
      toast({
        variant: "destructive",
        title: "Google sign-in failed",
        description: errorMessage,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await signInWithEmailAndPassword(auth, email, password);
      toast({
        title: "Welcome back!",
        description: "You've successfully signed in.",
      });
      navigate("/dashboard");
    } catch (error: any) {
      let errorMessage = "Login failed. Please check your credentials.";
      
      if (error.code === "auth/user-not-found") {
        errorMessage = "No account found with this email address.";
      } else if (error.code === "auth/wrong-password") {
        errorMessage = "Incorrect password. Please try again.";
      } else if (error.code === "auth/invalid-email") {
        errorMessage = "Invalid email address.";
      } else if (error.code === "auth/user-disabled") {
        errorMessage = "This account has been disabled.";
      } else if (error.code === "auth/too-many-requests") {
        errorMessage = "Too many failed attempts. Please try again later.";
      }
      
      toast({
        variant: "destructive",
        title: "Login failed",
        description: errorMessage,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setForgotLoading(true);

    try {
      await sendPasswordResetEmail(auth, forgotEmail);
      toast({
        title: "Password reset email sent!",
        description: "Please check your email for instructions to reset your password.",
      });
      setShowForgotPassword(false);
      setForgotEmail("");
    } catch (error: any) {
      let errorMessage = "Failed to send password reset email. Please try again.";
      
      if (error.code === "auth/user-not-found") {
        errorMessage = "No account found with this email address.";
      } else if (error.code === "auth/invalid-email") {
        errorMessage = "Invalid email address.";
      } else if (error.code === "auth/too-many-requests") {
        errorMessage = "Too many requests. Please try again later.";
      }
      
      toast({
        variant: "destructive",
        title: "Password reset failed",
        description: errorMessage,
      });
    } finally {
      setForgotLoading(false);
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
              Grow Your Business Smartly
            </h2>
            <p className="text-xl text-slate-600 mb-8">
              Join thousands of businesses using Bizzen Analytics to track sales, manage inventory, and boost profits
            </p>
            
            {/* Key Features */}
            <div className="space-y-4 mb-12">
              <div className="flex items-center gap-3 text-left">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center flex-shrink-0 shadow-sm">
                  <BarChart3 className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-800">Advanced Analytics</h3>
                  <p className="text-sm text-slate-500">Real-time insights and business intelligence</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3 text-left">
                <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-green-600 rounded-lg flex items-center justify-center flex-shrink-0 shadow-sm">
                  <Package className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-800">Inventory Management</h3>
                  <p className="text-sm text-slate-500">Track stock levels and automate reordering</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3 text-left">
                <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg flex items-center justify-center flex-shrink-0 shadow-sm">
                  <TrendingUp className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-800">Sales Tracking</h3>
                  <p className="text-sm text-slate-500">Monitor revenue and profit trends</p>
                </div>
              </div>
            </div>
            
            {/* Community Button */}
            <div className="text-center">
              <Link to="/">
                <Button className="w-full bg-primary hover:bg-primary-dark text-primary-foreground px-8 py-3 text-lg rounded-xl shadow-lg hover:shadow-xl transition-all duration-200">
                  Explore our community
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
            </div>
            
            {/* Sign Up Link */}
            <div className="text-center mt-4">
              <p className="text-sm text-slate-600">
                Don't have an account?{" "}
                <Link to="/register" className="font-semibold text-primary hover:text-primary-dark transition-colors">
                  Sign Up
                </Link>
              </p>
            </div>
          </div>

        </div>

        {/* Right Side - Login Form */}
        <div className="flex-1 flex items-start justify-start pl-8 pr-4 sm:pl-12 sm:pr-6 lg:pl-16 lg:pr-12 bg-gradient-to-l from-white to-gray-50 backdrop-blur-sm transition-all duration-300 pt-24">
          <div className="w-full max-w-md">
            {/* Title */}
            <div className="text-center mb-10">
              <p className="text-slate-600 font-medium text-lg">
                Sign in to your Bizzen Analytics account
              </p>
            </div>

        {/* Login Form with Border and Shadow */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-200 p-8">
          <form onSubmit={handleLogin} className="space-y-5">
            {/* Email Field */}
            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm font-semibold text-slate-700">Email Address</Label>
              <div className="relative">
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter your email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="h-12 pl-4 pr-12 rounded-xl border-border focus:border-primary focus:ring-primary bg-muted/50 focus:bg-background transition-all duration-200"
                />
                <Mail className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-2">
              <Label htmlFor="password" className="text-sm font-semibold text-slate-700">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="h-12 pl-4 pr-12 rounded-xl border-border focus:border-primary focus:ring-primary bg-muted/50 focus:bg-background transition-all duration-200"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* Remember Me & Forgot Password */}
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="remember"
                  className="w-4 h-4 text-primary border-border rounded focus:ring-primary"
                />
                <Label htmlFor="remember" className="text-sm text-slate-600 font-medium">
                  Remember me
                </Label>
              </div>
              <button
                type="button"
                onClick={() => setShowForgotPassword(true)}
                className="text-sm text-primary hover:text-primary-dark font-medium transition-colors"
              >
                Forgot Password?
              </button>
            </div>

            {/* Sign In Button */}
            <Button 
              type="submit" 
              className="w-full h-10 bg-primary hover:bg-primary-dark text-primary-foreground font-semibold rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl mt-4"
              disabled={loading}
            >
              {loading ? "Signing in..." : "SIGN IN"}
            </Button>
          </form>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-white px-4 text-slate-500 font-medium">Or sign in with</span>
            </div>
          </div>

          {/* Google Sign-in Button */}
          <div className="flex justify-center">
            <Button 
              onClick={handleGoogleSignIn}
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

      {/* Forgot Password Modal */}
      {showForgotPassword && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-slate-900">Reset Password</h2>
              <button
                onClick={() => {
                  setShowForgotPassword(false);
                  setForgotEmail("");
                }}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <XCircle className="w-6 h-6" />
              </button>
            </div>
            
            <p className="text-slate-600 mb-6">
              Enter your email address and we'll send you a link to reset your password.
            </p>
            
            <form onSubmit={handleForgotPassword} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="forgotEmail" className="text-sm font-semibold text-slate-700">
                  Email Address
                </Label>
                <div className="relative">
                  <Input
                    id="forgotEmail"
                    type="email"
                    placeholder="Enter your email address"
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    required
                    className="h-12 pl-4 pr-12 rounded-xl border-border focus:border-primary focus:ring-primary bg-muted/50 focus:bg-background transition-all duration-200"
                  />
                  <Mail className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                </div>
              </div>
              
              <div className="flex gap-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setShowForgotPassword(false);
                    setForgotEmail("");
                  }}
                  className="flex-1 h-12 rounded-xl"
                  disabled={forgotLoading}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="flex-1 h-12 bg-primary hover:bg-primary-dark text-primary-foreground font-medium rounded-xl transition-all duration-200"
                  disabled={forgotLoading}
                >
                  {forgotLoading ? "Sending..." : "Send Reset Link"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Login;