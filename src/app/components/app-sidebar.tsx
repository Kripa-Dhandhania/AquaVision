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
    <aside className="w-64 h-screen bg-slate-900/95 dark:bg-slate-950/90 backdrop-blur-xl text-slate-200 flex flex-col border-r border-slate-800/80 fixed left-0 top-0 z-40 shadow-2xl">
      <div className="h-1 w-full bg-gradient-to-r from-sky-500 via-cyan-400 to-emerald-400" />
      
      {/* Logo */}
      <div className="p-6 border-b border-slate-800/60">
        <Link to="/app" className="flex items-center gap-3.5 group">
          <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-sky-500 to-blue-600 shadow-lg shadow-sky-500/30 group-hover:scale-105 transition-transform duration-300">
            <Droplets className="w-5 h-5 text-white" strokeWidth={2.5} />
            <div className="absolute inset-0 bg-sky-400 blur-md opacity-40 group-hover:opacity-75 transition-opacity" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white font-heading">
              Aqua<span className="text-sky-400">Vision</span>
            </h1>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-[11px] font-medium tracking-wide text-slate-400 uppercase">AI Water Engine</span>
            </div>
          </div>
        </Link>
      </div>

      {/* User Card */}
      <div className="p-3.5 mx-4 my-4 rounded-xl bg-slate-800/50 border border-slate-700/50 backdrop-blur-md flex items-center gap-3 shadow-inner">
        <div className="relative">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-sky-500 to-emerald-400 flex items-center justify-center text-white font-bold text-sm shadow-md">
            {user?.full_name ? user.full_name.charAt(0).toUpperCase() : "U"}
          </div>
          <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 border-2 border-slate-900" />
        </div>
        <div className="overflow-hidden flex-1">
          <div className="text-xs font-semibold text-slate-100 truncate">
            {user?.full_name || "Analyst User"}
          </div>
          <div className="text-[11px] text-slate-400 truncate">
            {user?.email || "analyst@aquavision.io"}
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-2 space-y-1.5 overflow-y-auto">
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
                "relative flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 group",
                isActive
                  ? "bg-gradient-to-r from-sky-500 to-cyan-600 text-white shadow-lg shadow-sky-500/25 font-semibold"
                  : "text-slate-300 hover:bg-slate-800/60 hover:text-white"
              )}
            >
              <Icon className={cn("w-4 h-4 transition-transform duration-200 group-hover:scale-110", isActive ? "text-white" : "text-slate-400 group-hover:text-sky-400")} />
              <span>{item.label}</span>
              {isActive && (
                <span className="ml-auto w-1.5 h-4 rounded-full bg-white opacity-90 shadow-sm" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-slate-800/80 space-y-1.5 bg-slate-950/40">
        <button
          onClick={() => setDarkMode(!darkMode)}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-slate-300 hover:bg-slate-800/60 hover:text-white transition-all text-xs font-medium"
        >
          {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-sky-400" />}
          <span>{darkMode ? "Switch to Light" : "Switch to Dark"}</span>
        </button>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 transition-all text-xs font-medium"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}

