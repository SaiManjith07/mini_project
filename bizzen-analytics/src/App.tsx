import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Index from "./pages/Index";
import Login from "./pages/Login";
import Register from "./pages/Register";
import About from "./pages/About";
import Dashboard from "./pages/Dashboard";
import Analytics from "./pages/Analytics";
import OverallAnalytics from "./pages/analytics/Overall";
import SalesAnalytics from "./pages/analytics/Sales";
import ExpensesAnalytics from "./pages/analytics/Expenses";
import InventoryAnalytics from "./pages/analytics/Inventory";
import Inventory from "./pages/Inventory";
import Sales from "./pages/Sales";
import Expenses from "./pages/Expenses";
import Reports from "./pages/Reports";
import BusinessProfile from "./pages/BusinessProfile";
import Guide from "./pages/Guide";
import NotFound from "./pages/NotFound";
import SmartBizDashboard from "./components/SmartBizDashboard";
import FirebaseTest from "./components/FirebaseTest";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/about" element={<About />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/analytics/sales" element={<SalesAnalytics />} />
          <Route path="/analytics/expenses" element={<ExpensesAnalytics />} />
          <Route path="/analytics/inventory" element={<InventoryAnalytics />} />
          <Route path="/inventory" element={<Inventory />} />
          <Route path="/sales" element={<Sales />} />
          <Route path="/expenses" element={<Expenses />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/profile" element={<BusinessProfile />} />
          <Route path="/guide" element={<Guide />} />
          <Route path="/smartbiz-test" element={<SmartBizDashboard />} />
          <Route path="/firebase-test" element={<FirebaseTest />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
