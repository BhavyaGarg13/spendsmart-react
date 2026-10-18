// components/Sidebar.jsx
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard, Receipt, Wallet, Users, ArrowLeftRight,
  BarChart3, Sparkles, User, Info,
} from "lucide-react";
import "./layout.css";

const links = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/expenses", label: "Expenses", icon: Receipt },
  { to: "/budget", label: "Budget", icon: Wallet },
  { to: "/groups", label: "Groups", icon: Users },
  { to: "/settlement", label: "Settlement", icon: ArrowLeftRight },
  { to: "/analytics", label: "Analytics", icon: BarChart3 },
  { to: "/ai-insights", label: "AI Insights", icon: Sparkles },
  { to: "/profile", label: "Profile", icon: User },
  { to: "/about", label: "About", icon: Info },
];

export default function Sidebar({ open, onNavigate }) {
  return (
    <aside className={`sidebar ${open ? "open" : ""}`}>
      <div className="brand">Spend<span>Smart</span></div>
      <nav>
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} onClick={onNavigate}
                   className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
            <Icon size={18} /> {label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}