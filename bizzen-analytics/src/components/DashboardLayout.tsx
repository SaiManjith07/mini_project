import { ReactNode, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { onAuthStateChanged, signOut, User as FirebaseUser } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { LayoutDashboard, Package, ShoppingCart, Wallet, LogOut, Building2, Menu, User, TrendingUp, UserCircle } from "lucide-react";
import { NavLink } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

interface DashboardLayoutProps {
  children: ReactNode;
}

const navigation = [
  { title: "Overview", url: "/dashboard", icon: LayoutDashboard },
  { title: "Analytics", url: "/analytics", icon: TrendingUp },
  { title: "Inventory", url: "/inventory", icon: Package },
  { title: "Sales", url: "/sales", icon: ShoppingCart },
  { title: "Expenses", url: "/expenses", icon: Wallet },
  { title: "Profile", url: "/profile", icon: UserCircle },
];

const DashboardLayout = ({ children }: DashboardLayoutProps) => {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
      } else {
        navigate("/login");
      }
    });

    return () => unsubscribe();
  }, [navigate]);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      toast({
        title: "Logged out",
        description: "You've been successfully logged out.",
      });
      navigate("/login");
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Logout failed",
        description: "Something went wrong. Please try again.",
      });
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  return (
    <SidebarProvider defaultOpen={true}>
      <div className="min-h-screen flex w-full bg-background">
        <Sidebar className="border-r border-sidebar-border shadow-card bg-sidebar-background h-screen fixed left-0 top-0 z-50" collapsible="none">
          <SidebarContent className="h-full flex flex-col">
            <div className="p-4 lg:p-6 border-b border-sidebar-border bg-gradient-glass flex-shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 lg:w-10 lg:h-10 bg-gradient-primary rounded-xl flex items-center justify-center shadow-glow">
                  <Building2 className="w-4 h-4 lg:w-5 lg:h-5 text-primary-foreground" />
                </div>
                <div>
                  <h1 className="font-bold text-lg text-sidebar-foreground">SmartBiz</h1>
                  <p className="text-xs text-muted-foreground">Business Intelligence</p>
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-hidden">
              <SidebarGroup className="mt-4">
                <SidebarGroupLabel className="text-xs uppercase tracking-wider text-muted-foreground px-4 mb-2">
                  Navigation
                </SidebarGroupLabel>
                <SidebarGroupContent>
                  <SidebarMenu className="space-y-1 px-2">
                    {navigation.map((item) => (
                      <SidebarMenuItem key={item.title}>
                        <NavLink
                          to={item.url}
                          className={({ isActive }) =>
                            `flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-300 ${
                              isActive
                                ? "bg-gradient-primary text-primary-foreground shadow-glow font-medium"
                                : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                            }`
                          }
                        >
                          <item.icon className="w-5 h-5 flex-shrink-0" />
                          <span className="flex-1">{item.title}</span>
                        </NavLink>
                      </SidebarMenuItem>
                    ))}
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            </div>

            <div className="mt-auto p-4 border-t border-sidebar-border bg-gradient-glass flex-shrink-0">
              <div className="mb-3 px-2">
                <p className="text-xs text-muted-foreground mb-1">Logged in as</p>
                <p className="text-sm font-medium text-sidebar-foreground truncate">{user.email}</p>
              </div>
              <Button
                variant="outline"
                className="w-full justify-start border-sidebar-border hover:bg-sidebar-accent hover:border-primary transition-all duration-300"
                onClick={handleLogout}
              >
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </SidebarContent>
        </Sidebar>

        <div className="flex-1 flex flex-col ml-64">
          <header className="h-16 border-b border-border bg-card shadow-card flex items-center px-4 lg:px-6 gap-4 backdrop-blur-sm sticky top-0 z-40">
            <SidebarTrigger className="md:hidden" />
            <h2 className="text-lg lg:text-xl font-semibold text-foreground flex-1">Business Management Portal</h2>
          </header>

          <main className="flex-1 p-4 lg:p-6 overflow-auto bg-gradient-to-br from-background via-background to-muted/10">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default DashboardLayout;
