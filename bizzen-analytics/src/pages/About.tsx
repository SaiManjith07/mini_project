import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, BarChart3, Users, Shield, Zap } from "lucide-react";

const About = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-accent/5 to-primary-light/5">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-border/50 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <div className="flex items-center">
              <div className="w-8 h-8 bg-gradient-to-br from-primary to-primary-dark rounded-lg flex items-center justify-center mr-3">
                <span className="text-white text-sm font-bold">B</span>
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-primary to-primary-dark bg-clip-text text-transparent">
                Bizzen Analytics
              </span>
            </div>

            {/* Navigation */}
            <div className="flex items-center space-x-8">
              <Link to="/" className="text-muted-foreground hover:text-primary transition-colors">Home</Link>
              <Link to="/about" className="text-primary font-medium">About</Link>
              <Link to="/login" className="text-muted-foreground hover:text-primary transition-colors">Sign in</Link>
              <Link to="/register">
                <Button className="bg-primary hover:bg-primary-dark text-primary-foreground px-6">
                  Register
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold bg-gradient-to-r from-primary to-primary-dark bg-clip-text text-transparent mb-6">
            About Bizzen Analytics
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Empowering small and medium businesses with intelligent insights and beautiful analytics to drive growth and success.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-20">
          <div className="text-center p-6 bg-white rounded-2xl shadow-lg border border-border/50">
            <div className="w-16 h-16 bg-gradient-to-br from-primary to-primary-dark rounded-2xl flex items-center justify-center mx-auto mb-4">
              <BarChart3 className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Advanced Analytics</h3>
            <p className="text-muted-foreground">Comprehensive business intelligence with interactive charts and real-time insights.</p>
          </div>

          <div className="text-center p-6 bg-white rounded-2xl shadow-lg border border-border/50">
            <div className="w-16 h-16 bg-gradient-to-br from-primary to-primary-dark rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Users className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-xl font-semibold mb-2">SME Focused</h3>
            <p className="text-muted-foreground">Designed specifically for small and medium enterprises to scale efficiently.</p>
          </div>

          <div className="text-center p-6 bg-white rounded-2xl shadow-lg border border-border/50">
            <div className="w-16 h-16 bg-gradient-to-br from-primary to-primary-dark rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Shield className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Secure & Reliable</h3>
            <p className="text-muted-foreground">Enterprise-grade security with Firebase authentication and data protection.</p>
          </div>

          <div className="text-center p-6 bg-white rounded-2xl shadow-lg border border-border/50">
            <div className="w-16 h-16 bg-gradient-to-br from-primary to-primary-dark rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Zap className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Fast & Modern</h3>
            <p className="text-muted-foreground">Built with React, TypeScript, and modern web technologies for optimal performance.</p>
          </div>
        </div>

        {/* Mission Section */}
        <div className="bg-white rounded-2xl shadow-xl border border-border/50 p-12 mb-20">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl font-bold mb-6">Our Mission</h2>
            <p className="text-lg text-muted-foreground mb-8">
              We believe that every business, regardless of size, deserves access to powerful analytics tools that can drive informed decision-making. 
              Bizzen Analytics bridges the gap between complex enterprise solutions and the needs of growing businesses.
            </p>
            <div className="grid md:grid-cols-3 gap-8">
              <div>
                <h3 className="text-xl font-semibold mb-3">📊 Sales Tracking</h3>
                <p className="text-muted-foreground">Monitor transactions, revenue, and customer data with automatic inventory updates.</p>
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-3">💰 Expense Management</h3>
                <p className="text-muted-foreground">Categorize and track business expenses with Indian number formatting.</p>
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-3">📦 Inventory Control</h3>
                <p className="text-muted-foreground">Track products, stock levels, suppliers, and low stock alerts.</p>
              </div>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="text-center">
          <h2 className="text-3xl font-bold mb-6">Ready to Transform Your Business?</h2>
          <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
            Join thousands of businesses already using Bizzen Analytics to make data-driven decisions and accelerate growth.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register">
              <Button className="bg-primary hover:bg-primary-dark text-primary-foreground px-8 py-3 text-lg rounded-xl shadow-lg hover:shadow-xl transition-all duration-200">
                Get Started Free
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </Link>
            <Link to="/login">
              <Button variant="outline" className="px-8 py-3 text-lg rounded-xl">
                Sign In
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;
