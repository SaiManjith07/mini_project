import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Building2, TrendingUp, Package, DollarSign, BarChart3, Shield, Star, CheckCircle2, Menu, X, ArrowRight, Zap, Users, Globe } from "lucide-react";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { onAuthStateChanged } from "firebase/auth";
import { auth, db } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore";
import { Link } from "react-router-dom";

const Index = () => {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [erpName, setErpName] = useState<string>("");
  const [userName, setUserName] = useState<string>("");

  // Remove automatic redirect - let users choose to login/register
  // useEffect(() => {
  //   const unsubscribe = onAuthStateChanged(auth, (user) => {
  //     if (user) {
  //       navigate("/dashboard");
  //     }
  //   });

  //   return () => unsubscribe();
  // }, [navigate]);

  // Load ERP name and user name when signed in
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setErpName("");
        setUserName("");
        return;
      }
      try {
        setUserName(user.displayName || user.email?.split("@")[0] || "");
        const profileRef = doc(db, "businessProfiles", user.uid);
        const snap = await getDoc(profileRef);
        const business = snap.exists() ? (snap.data() as any) : null;
        setErpName(business?.businessName || "SmartBiz");
      } catch (e) {
        setErpName("SmartBiz");
      }
    });
    return () => unsub();
  }, []);

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="border-b border-border/50 bg-background/95 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 sm:px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <Building2 className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="text-lg font-semibold">{erpName || "SmartBiz"}</span>
            </div>
            
            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-8">
              <a href="#features" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors duration-200">Features</a>
              <a href="#testimonials" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors duration-200">Testimonials</a>
            </div>

            <div className="hidden md:flex items-center gap-4">
              <Button variant="ghost" onClick={() => navigate("/login")} className="text-sm font-medium px-4 py-2">
                Sign In
              </Button>
              <Button onClick={() => navigate("/register")} className="text-sm font-medium px-6 py-2">
                Get Started
              </Button>
            </div>

            {/* Mobile Menu Button */}
            <button 
              className="md:hidden p-2"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

          {/* Mobile Menu */}
          {mobileMenuOpen && (
            <div className="md:hidden py-4 space-y-3 border-t border-border/50 mt-3">
              <a href="#features" className="block text-sm text-muted-foreground hover:text-foreground transition-colors duration-150">Features</a>
              <a href="#testimonials" className="block text-sm text-muted-foreground hover:text-foreground transition-colors duration-150">Testimonials</a>
              <div className="pt-3 space-y-2">
                <Button variant="outline" className="w-full" onClick={() => navigate("/login")}>Sign In</Button>
                <Button className="w-full" onClick={() => navigate("/register")}>Get Started</Button>
              </div>
            </div>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-hero"></div>
        <div className="absolute inset-0 bg-grid-pattern opacity-[0.02]"></div>
        
        <div className="container mx-auto px-4 sm:px-6 py-24 md:py-32 lg:py-40 relative">
          <div className="max-w-6xl mx-auto">
            <div className="grid lg:grid-cols-2 gap-16 items-center">
              {/* Left Content */}
              <motion.div
                className="space-y-8 animate-fade-in"
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
              >
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 backdrop-blur-sm">
                  <Shield className="w-4 h-4 text-primary" />
                  <span className="text-sm font-medium text-primary">{erpName || "Modern ERP for SMEs & Enterprises"}</span>
                </div>
                
                <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold leading-[1.1] tracking-tight">
                  <span className="block text-foreground mb-3">Run Your Entire</span>
                  <span className="block bg-gradient-primary bg-clip-text text-transparent">Business on SmartBiz</span>
                </h1>
                
                <p className="text-lg sm:text-xl md:text-2xl text-muted-foreground leading-relaxed max-w-2xl">
                  Inventory, sales, expenses, and analytics in one unified workspace. Automate workflows, track performance, and make faster, data‑driven decisions.
                </p>

                {userName && (
                  <p className="text-sm text-muted-foreground">Welcome back, <span className="font-medium text-foreground">{userName}</span>.</p>
                )}
                
                <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 pt-8">
                  <Button 
                    size="lg" 
                    onClick={() => navigate("/register")}
                    className="h-10 sm:h-12 px-6 sm:px-8 text-base font-semibold shadow-elevated hover:shadow-glow transition-all duration-300"
                  >
                    Get Started Today
                    <ArrowRight className="ml-2 w-4 h-4" />
                  </Button>
                  <Button 
                    size="lg" 
                    variant="outline"
                    onClick={() => navigate("/login")}
                    className="h-10 sm:h-12 px-6 sm:px-8 text-base font-semibold border-2 hover:bg-muted/50"
                  >
                    Sign In
                  </Button>
                </div>
                
                <div className="flex flex-wrap items-center gap-8 pt-8">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-success" />
                    <span className="text-sm text-muted-foreground">SOC2-ready security</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-success" />
                    <span className="text-sm text-muted-foreground">24/7 priority support</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-success" />
                    <span className="text-sm text-muted-foreground">99.9% uptime guarantee</span>
                  </div>
                </div>
              </motion.div>
              
              {/* Right Visual - Clean Dashboard Preview */}
              <motion.div 
                className="relative animate-scale-in"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.9, ease: "easeOut", delay: 0.2 }}
              >
                <div className="relative p-8 backdrop-blur-sm bg-card/60 border border-white/10 shadow-elevated rounded-2xl">
                  <div className="space-y-6">
                    {/* Header */}
                    <div className="flex items-center justify-between p-4 rounded-lg bg-gradient-to-r from-primary/10 to-accent/10 border border-white/10">
                      <div>
                        <p className="text-sm text-muted-foreground">Monthly Performance</p>
                        <p className="text-3xl font-bold text-foreground">+24% Growth</p>
                      </div>
                      <div className="w-14 h-14 rounded-full bg-primary/20 flex items-center justify-center">
                        <TrendingUp className="w-7 h-7 text-primary" />
                      </div>
                    </div>
                    
                    {/* Stats Grid */}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-5 rounded-lg bg-muted/50 border border-white/10">
                        <Package className="w-8 h-8 text-primary mb-3" />
                        <p className="text-sm text-muted-foreground">Products</p>
                        <p className="text-2xl font-bold">1,248</p>
                      </div>
                      <div className="p-5 rounded-lg bg-muted/50 border border-white/10">
                        <BarChart3 className="w-8 h-8 text-success mb-3" />
                        <p className="text-sm text-muted-foreground">Analytics</p>
                        <p className="text-2xl font-bold">Live</p>
                      </div>
                    </div>
                    
                    {/* Progress Bar */}
                    <div className="p-5 rounded-lg bg-muted/50 border border-white/10">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-sm text-muted-foreground">Inventory Health</span>
                        <span className="text-sm font-medium text-success">Excellent</span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-3">
                        <div className="bg-gradient-primary h-3 rounded-full" style={{ width: '87%' }}></div>
                      </div>
                    </div>

                    {/* Quick Actions */}
                    <div className="grid grid-cols-3 gap-3">
                      <div className="p-3 rounded-lg bg-primary/10 border border-primary/20 text-center">
                        <Zap className="w-5 h-5 text-primary mx-auto mb-1" />
                        <p className="text-xs text-muted-foreground">Fast Setup</p>
                      </div>
                      <div className="p-3 rounded-lg bg-primary/10 border border-primary/20 text-center">
                        <Users className="w-5 h-5 text-primary mx-auto mb-1" />
                        <p className="text-xs text-muted-foreground">Team Access</p>
                      </div>
                      <div className="p-3 rounded-lg bg-primary/10 border border-primary/20 text-center">
                        <Globe className="w-5 h-5 text-primary mx-auto mb-1" />
                        <p className="text-xs text-muted-foreground">Cloud Sync</p>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
            
            {/* Stats Strip */}
            <div className="mt-16 md:mt-20 lg:mt-24">
              <div className="grid sm:grid-cols-3 gap-6 md:gap-8 lg:gap-10">
                <div className="rounded-xl border border-white/10 bg-card/60 p-6 text-center">
                  <p className="text-4xl font-bold">98.9%</p>
                  <p className="text-sm text-muted-foreground mt-2">Uptime last 12 months</p>
                </div>
                <div className="rounded-xl border border-white/10 bg-card/60 p-6 text-center">
                  <p className="text-4xl font-bold">12m+</p>
                  <p className="text-sm text-muted-foreground mt-2">Transactions processed</p>
                </div>
                <div className="rounded-xl border border-white/10 bg-card/60 p-6 text-center">
                  <p className="text-4xl font-bold">30%</p>
                  <p className="text-sm text-muted-foreground mt-2">Avg. faster closing</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 md:py-32 bg-muted/30">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="text-center mb-16 md:mb-20 animate-fade-in max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-8">
              <BarChart3 className="w-4 h-4 text-primary" />
              <span className="text-sm font-semibold text-primary">Complete Business Suite</span>
            </div>
            <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-8 text-foreground">
              Enterprise-Grade Business Solutions
            </h2>
            <p className="text-xl md:text-2xl text-muted-foreground leading-relaxed">
              Comprehensive tools designed for professional organizations. Streamlined implementation with enterprise-level support.
            </p>
          </div>

          <div className="max-w-7xl mx-auto">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10">
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
              >
              <Card className="group p-10 bg-card/40 backdrop-blur border border-white/10 hover:border-primary/40 transition-all duration-300 hover:translate-y-[-4px] hover:shadow-glow h-full">
                <div className="w-20 h-20 rounded-2xl bg-gradient-primary shadow-card flex items-center justify-center mb-8 group-hover:scale-110 transition-transform duration-300">
                  <Package className="w-10 h-10 text-white" />
                </div>
                <h3 className="font-bold text-2xl mb-4 text-foreground">Smart Inventory</h3>
                <p className="text-muted-foreground leading-relaxed mb-6 text-lg">
                  Track stock levels in real-time, get low-stock alerts, and manage suppliers efficiently.
                </p>
                <ul className="space-y-3 text-base">
                  <li className="flex items-center gap-3 text-muted-foreground">
                    <CheckCircle2 className="w-5 h-5 text-primary" />
                    Automated reorder points
                  </li>
                  <li className="flex items-center gap-3 text-muted-foreground">
                    <CheckCircle2 className="w-5 h-5 text-primary" />
                    Bulk import/export
                  </li>
                  <li className="flex items-center gap-3 text-muted-foreground">
                    <CheckCircle2 className="w-5 h-5 text-primary" />
                    Real-time tracking
                  </li>
                </ul>
              </Card>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.55, ease: "easeOut", delay: 0.05 }}
              >
              <Card className="group p-10 bg-card/40 backdrop-blur border border-white/10 hover:border-primary/40 transition-all duration-300 hover:translate-y-[-4px] hover:shadow-glow h-full">
                <div className="w-20 h-20 rounded-2xl bg-gradient-primary shadow-card flex items-center justify-center mb-8 group-hover:scale-110 transition-transform duration-300">
                  <TrendingUp className="w-10 h-10 text-white" />
                </div>
                <h3 className="font-bold text-2xl mb-4 text-foreground">Sales Analytics</h3>
                <p className="text-muted-foreground leading-relaxed mb-6 text-lg">
                  Understand your revenue streams with powerful analytics and reporting.
                </p>
                <ul className="space-y-3 text-base">
                  <li className="flex items-center gap-3 text-muted-foreground">
                    <CheckCircle2 className="w-5 h-5 text-primary" />
                    Real-time dashboards
                  </li>
                  <li className="flex items-center gap-3 text-muted-foreground">
                    <CheckCircle2 className="w-5 h-5 text-primary" />
                    Profit margin tracking
                  </li>
                  <li className="flex items-center gap-3 text-muted-foreground">
                    <CheckCircle2 className="w-5 h-5 text-primary" />
                    Trend analysis
                  </li>
                </ul>
              </Card>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.6, ease: "easeOut", delay: 0.1 }}
              >
              <Card className="group p-10 bg-card/40 backdrop-blur border border-white/10 hover:border-primary/40 transition-all duration-300 hover:translate-y-[-4px] hover:shadow-glow h-full">
                <div className="w-20 h-20 rounded-2xl bg-gradient-primary shadow-card flex items-center justify-center mb-8 group-hover:scale-110 transition-transform duration-300">
                  <DollarSign className="w-10 h-10 text-white" />
                </div>
                <h3 className="font-bold text-2xl mb-4 text-foreground">Expense Management</h3>
                <p className="text-muted-foreground leading-relaxed mb-6 text-lg">
                  Track every dollar spent and optimize your business expenses.
                </p>
                <ul className="space-y-3 text-base">
                  <li className="flex items-center gap-3 text-muted-foreground">
                    <CheckCircle2 className="w-5 h-5 text-primary" />
                    Category-based tracking
                  </li>
                  <li className="flex items-center gap-3 text-muted-foreground">
                    <CheckCircle2 className="w-5 h-5 text-primary" />
                    Budget alerts
                  </li>
                  <li className="flex items-center gap-3 text-muted-foreground">
                    <CheckCircle2 className="w-5 h-5 text-primary" />
                    Payment mode tracking
                  </li>
                </ul>
              </Card>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
              >
              <Card className="group p-10 bg-card/40 backdrop-blur border border-white/10 hover:border-primary/40 transition-all duration-300 hover:translate-y-[-4px] hover:shadow-glow h-full">
                <div className="w-20 h-20 rounded-2xl bg-gradient-primary shadow-card flex items-center justify-center mb-8 group-hover:scale-110 transition-transform duration-300">
                  <BarChart3 className="w-10 h-10 text-white" />
                </div>
                <h3 className="font-bold text-2xl mb-4 text-foreground">Detailed Reports</h3>
                <p className="text-muted-foreground leading-relaxed mb-6 text-lg">
                  Generate comprehensive reports for better decision making.
                </p>
                <ul className="space-y-3 text-base">
                  <li className="flex items-center gap-3 text-muted-foreground">
                    <CheckCircle2 className="w-5 h-5 text-primary" />
                    Custom date ranges
                  </li>
                  <li className="flex items-center gap-3 text-muted-foreground">
                    <CheckCircle2 className="w-5 h-5 text-primary" />
                    Export to Excel
                  </li>
                  <li className="flex items-center gap-3 text-muted-foreground">
                    <CheckCircle2 className="w-5 h-5 text-primary" />
                    Automated scheduling
                  </li>
                </ul>
              </Card>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.55, ease: "easeOut", delay: 0.05 }}
              >
              <Card className="group p-10 bg-card/40 backdrop-blur border border-white/10 hover:border-primary/40 transition-all duration-300 hover:translate-y-[-4px] hover:shadow-glow h-full">
                <div className="w-20 h-20 rounded-2xl bg-gradient-primary shadow-card flex items-center justify-center mb-8 group-hover:scale-110 transition-transform duration-300">
                  <Shield className="w-10 h-10 text-white" />
                </div>
                <h3 className="font-bold text-2xl mb-4 text-foreground">Secure & Reliable</h3>
                <p className="text-muted-foreground leading-relaxed mb-6 text-lg">
                  Enterprise-grade security with automatic backups and encryption.
                </p>
                <ul className="space-y-3 text-base">
                  <li className="flex items-center gap-3 text-muted-foreground">
                    <CheckCircle2 className="w-5 h-5 text-primary" />
                    SSL encryption
                  </li>
                  <li className="flex items-center gap-3 text-muted-foreground">
                    <CheckCircle2 className="w-5 h-5 text-primary" />
                    Daily backups
                  </li>
                  <li className="flex items-center gap-3 text-muted-foreground">
                    <CheckCircle2 className="w-5 h-5 text-primary" />
                    SOC2 compliance
                  </li>
                </ul>
              </Card>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.6, ease: "easeOut", delay: 0.1 }}
              >
              <Card className="group p-10 bg-card/40 backdrop-blur border border-white/10 hover:border-primary/40 transition-all duration-300 hover:translate-y-[-4px] hover:shadow-glow h-full">
                <div className="w-20 h-20 rounded-2xl bg-gradient-primary shadow-card flex items-center justify-center mb-8 group-hover:scale-110 transition-transform duration-300">
                  <Building2 className="w-10 h-10 text-white" />
                </div>
                <h3 className="font-bold text-2xl mb-4 text-foreground">Multi-User Access</h3>
                <p className="text-muted-foreground leading-relaxed mb-6 text-lg">
                  Collaborate with your team with role-based permissions.
                </p>
                <ul className="space-y-3 text-base">
                  <li className="flex items-center gap-3 text-muted-foreground">
                    <CheckCircle2 className="w-5 h-5 text-primary" />
                    Role management
                  </li>
                  <li className="flex items-center gap-3 text-muted-foreground">
                    <CheckCircle2 className="w-5 h-5 text-primary" />
                    Activity logs
                  </li>
                  <li className="flex items-center gap-3 text-muted-foreground">
                    <CheckCircle2 className="w-5 h-5 text-primary" />
                    Team collaboration
                  </li>
                </ul>
              </Card>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="py-24 md:py-32">
        <div className="container mx-auto px-6 max-w-4xl">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-6 text-foreground">About SmartBiz</h2>
            <p className="text-xl text-muted-foreground leading-relaxed">
              We're on a mission to democratize business intelligence for small and medium enterprises.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h3 className="text-2xl font-semibold mb-4 text-foreground">Our Mission</h3>
              <p className="text-lg text-muted-foreground leading-relaxed mb-6">
                To provide enterprise-grade business management tools that are accessible, intuitive, and powerful enough to transform how businesses operate.
              </p>
              
              <h3 className="text-2xl font-semibold mb-4 text-foreground">Why SmartBiz?</h3>
              <ul className="space-y-3 text-lg text-muted-foreground">
                <li className="flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-primary flex-shrink-0" />
                  Built for modern businesses
                </li>
                <li className="flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-primary flex-shrink-0" />
                  Enterprise security standards
                </li>
                <li className="flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-primary flex-shrink-0" />
                  Scalable and reliable
                </li>
              </ul>
            </div>
            
            <div className="bg-gradient-to-br from-primary/10 to-accent/10 rounded-2xl p-8 border border-primary/20">
              <div className="text-center">
                <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center mx-auto mb-6">
                  <Building2 className="w-8 h-8 text-white" />
                </div>
                <h4 className="text-xl font-semibold mb-4 text-foreground">Join 50K+ Businesses</h4>
                <p className="text-muted-foreground leading-relaxed">
                  Trusted by companies worldwide to streamline operations, reduce costs, and drive growth through intelligent automation and real-time insights.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section id="testimonials" className="container mx-auto px-4 sm:px-6 py-24 md:py-32 border-t border-border/50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-6">What Our Customers Say</h2>
            <p className="text-xl text-muted-foreground leading-relaxed">Join thousands of satisfied businesses</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8 md:gap-10">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.4 }} transition={{ duration: 0.5 }}>
            <Card className="p-8 h-full">
              <div className="flex gap-1 mb-6">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-5 h-5 fill-primary text-primary" />
                ))}
              </div>
              <p className="text-lg mb-6 leading-relaxed">
                "SmartBiz revolutionized our inventory management. 80% reduction in stock-outs and major efficiency gains."
              </p>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <span className="text-base font-medium">JD</span>
                </div>
                <div>
                  <p className="text-base font-medium">John Davis</p>
                  <p className="text-sm text-muted-foreground">Operations Director</p>
                </div>
              </div>
            </Card>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.4 }} transition={{ duration: 0.55, delay: 0.05 }}>
            <Card className="p-8 h-full">
              <div className="flex gap-1 mb-6">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-5 h-5 fill-primary text-primary" />
                ))}
              </div>
              <p className="text-lg mb-6 leading-relaxed">
                "The analytics platform provides excellent business intelligence. Decision-making is now seamless and data-driven."
              </p>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <span className="text-base font-medium">SM</span>
                </div>
                <div>
                  <p className="text-base font-medium">Sarah Martinez</p>
                  <p className="text-sm text-muted-foreground">Business Intelligence Manager</p>
                </div>
              </div>
            </Card>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.4 }} transition={{ duration: 0.6, delay: 0.1 }}>
            <Card className="p-8 h-full">
              <div className="flex gap-1 mb-6">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-5 h-5 fill-primary text-primary" />
                ))}
              </div>
              <p className="text-lg mb-6 leading-relaxed">
                "Intuitive platform that delivers exceptional value. Our expense management optimization resulted in substantial cost savings."
              </p>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <span className="text-base font-medium">RP</span>
                </div>
                <div>
                  <p className="text-base font-medium">Robert Park</p>
                  <p className="text-sm text-muted-foreground">Supply Chain Director</p>
                </div>
              </div>
            </Card>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/50 py-16 md:py-20 mt-20">
        <div className="container mx-auto px-6">
          <div className="max-w-6xl mx-auto grid md:grid-cols-4 gap-10">
            <div>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                  <Building2 className="w-6 h-6 text-primary-foreground" />
                </div>
                <span className="text-xl font-semibold">SmartBiz</span>
              </div>
              <p className="text-base text-muted-foreground leading-relaxed">
                Enterprise-grade business intelligence and management solutions
              </p>
            </div>

            <div>
              <h4 className="font-semibold mb-6 text-lg">Product</h4>
              <ul className="space-y-3 text-base text-muted-foreground">
                <li><a href="#features" className="hover:text-foreground transition-colors duration-150">Features</a></li>
                <li><a href="#testimonials" className="hover:text-foreground transition-colors duration-150">Testimonials</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-6 text-lg">Company</h4>
              <ul className="space-y-3 text-base text-muted-foreground">
                <li><a href="#" className="hover:text-foreground transition-colors duration-150">Contact</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors duration-150">Support</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-6 text-lg">Connect</h4>
              <div className="flex gap-4">
                <a href="#" className="w-10 h-10 rounded-md bg-muted hover:bg-primary hover:text-primary-foreground flex items-center justify-center transition-all duration-150">
                  <span className="text-sm font-medium">TW</span>
                </a>
                <a href="#" className="w-10 h-10 rounded-md bg-muted hover:bg-primary hover:text-primary-foreground flex items-center justify-center transition-all duration-150">
                  <span className="text-sm font-medium">LI</span>
                </a>
                <a href="#" className="w-10 h-10 rounded-md bg-muted hover:bg-primary hover:text-primary-foreground flex items-center justify-center transition-all duration-150">
                  <span className="text-sm font-medium">FB</span>
                </a>
              </div>
            </div>
          </div>

          <div className="border-t border-border/50 mt-12 pt-8 text-center">
            <p className="text-base text-muted-foreground">
              © 2025 SmartBiz. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
