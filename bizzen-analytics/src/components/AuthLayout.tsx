import { ReactNode } from "react";
import { Building2 } from "lucide-react";

interface AuthLayoutProps {
  children: ReactNode;
  title: string;
  subtitle: string;
}

const AuthLayout = ({ children, title, subtitle }: AuthLayoutProps) => {
  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-background p-4">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-accent/5 to-primary-light/10 -z-10" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,hsl(var(--primary)/0.15),transparent)] -z-10" />
      
      <div className="w-full max-w-md animate-fade-in">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-primary rounded-2xl mb-4 shadow-elevated hover:shadow-glow transition-all duration-300">
            <Building2 className="w-8 h-8 text-primary-foreground" />
          </div>
          <h1 className="text-3xl font-bold bg-gradient-primary bg-clip-text text-transparent">
            SmartBiz
          </h1>
          <p className="text-muted-foreground mt-1">SME Business Intelligence</p>
        </div>
        
        <div className="bg-card/80 backdrop-blur-sm rounded-2xl shadow-elevated p-8 border border-border/50 hover:shadow-glow transition-all duration-300">
          <h2 className="text-2xl font-bold mb-2 bg-gradient-primary bg-clip-text text-transparent">{title}</h2>
          <p className="text-muted-foreground mb-6">{subtitle}</p>
          {children}
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
