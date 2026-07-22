import { Link, useLocation, useNavigate } from "react-router";
import { Droplets, LayoutDashboard, FlaskConical, History, FileText, Settings, LogOut, Moon, Sun } from "lucide-react";
import { cn } from "./ui/utils";
import { useState, useEffect } from "react";
import { getStoredUser, clearStoredUser } from "../services/api";
import { toast } from "sonner";

export function AppSidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const [darkMode, setDarkMode] = useState(false);
  const [user, setUser] = useState(getStoredUser());

  useEffect(() => {
    setUser(getStoredUser());
  }, [location.pathname]);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [darkMode]);

  const handleLogout = () => {
    clearStoredUser();
    toast.info("Logged out successfully");
    navigate("/login");
  };

  const navItems = [
    { icon: LayoutDashboard, label: "Dashboard", path: "/app" },
    { icon: FlaskConical, label: "Analysis", path: "/app/analysis" },
    { icon: History, label: "History", path: "/app/history" },
    { icon: FileText, label: "Reports", path: "/app/reports" },
    { icon: Settings, label: "Settings", path: "/app/settings" },
  ];

  return (
    <aside className="w-64 h-screen bg-[#0F172A] text-slate-200 flex flex-col border-r border-white/10 fixed left-0 top-0 z-40">
      {/* Logo */}
      <div className="p-6 border-b border-white/10">
        <Link to="/app" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#0EA5E9] to-[#10B981] flex items-center justify-center">
            <Droplets className="w-5 h-5 text-white" />
          </div>
          <span className="text-lg font-bold tracking-tight" style={{ letterSpacing: "-0.02em" }}>
            AquaVision
          </span>
        </Link>
      </div>

      {/* User Card */}
      <div className="px-4 pt-4">
        <div className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#0EA5E9] to-[#0284C7] flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
            {user?.full_name ? user.full_name.charAt(0).toUpperCase() : "U"}
          </div>
          <div className="overflow-hidden">
            <div className="text-sm font-medium text-slate-200 truncate">
              {user?.full_name || "Guest User"}
            </div>
            <div className="text-xs text-slate-400 truncate">
              {user?.email || "—"}
            </div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.path === "/app"
              ? location.pathname === "/app"
              : location.pathname.startsWith(item.path);
          return (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all",
                isActive
                  ? "bg-[#0EA5E9] text-white shadow-lg shadow-[#0EA5E9]/25"
                  : "text-slate-300 hover:bg-white/5 hover:text-white"
              )}
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-white/10 space-y-1">
        <button
          onClick={() => setDarkMode(!darkMode)}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-slate-300 hover:bg-white/5 hover:text-white transition-all text-sm"
        >
          {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          <span>{darkMode ? "Light Mode" : "Dark Mode"}</span>
        </button>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 transition-all text-sm"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
