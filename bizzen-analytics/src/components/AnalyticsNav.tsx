import { NavLink } from "react-router-dom";
import { BarChart3 } from "lucide-react";

export default function AnalyticsNav() {
  const base = "/analytics";
  const linkClass = ({ isActive }: { isActive: boolean }) => (
    `px-3 py-2 rounded-lg text-sm font-medium transition-colors ${isActive ? 'bg-primary text-primary-foreground' : 'bg-muted hover:bg-muted/80 text-foreground'}`
  );

  return (
    <div className="flex flex-wrap gap-2">
      <NavLink to={`${base}`} className={linkClass} end>Overall</NavLink>
      <NavLink to={`${base}/inventory`} className={linkClass}>Inventory</NavLink>
      <NavLink to={`${base}/sales`} className={linkClass}>Sales</NavLink>
      <NavLink to={`${base}/expenses`} className={linkClass}>Expenses</NavLink>
      <NavLink to="/reports" className={linkClass}>
        <BarChart3 className="w-4 h-4 mr-1 inline" />
        PowerBI Reports
      </NavLink>
    </div>
  );
}


