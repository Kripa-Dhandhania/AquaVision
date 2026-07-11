import { Link, useLocation } from "react-router";
import { Droplets, LayoutDashboard, Upload, History, FileText, Settings, LogOut, Moon, Sun } from "lucide-react";
import { cn } from "./ui/utils";
import { useTheme } from "next-themes";
import { Button } from "./ui/button";

export function AppSidebar() {
  const location = useLocation();
  const { theme, setTheme } = useTheme();

  const navItems = [
    { icon: LayoutDashboard, label: "Dashboard", path: "/dashboard" },
    { icon: Upload, label: "Analyze", path: "/analyze" },
    { icon: History, label: "History", path: "/history" },
    { icon: FileText, label: "Reports", path: "/report/1" },
    { icon: Settings, label: "Settings", path: "/settings" },
  ];

  return (
    <aside className="w-64 h-screen bg-[#0F172A] text-slate-200 flex flex-col border-r border-white/10 fixed left-0 top-0">
      {/* Logo */}
      <div className="p-6 border-b border-white/10">
        <Link to="/dashboard" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#0EA5E9] to-[#10B981] flex items-center justify-center">
            <Droplets className="w-5 h-5 text-white" />
          </div>
          <span className="text-lg tracking-tight" style={{ letterSpacing: '-0.02em' }}>
            AquaVision
          </span>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path || location.pathname.startsWith(item.path + "/");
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
      <div className="p-4 border-t border-white/10 space-y-2">
        <Button
          variant="ghost"
          className="w-full justify-start text-slate-300 hover:bg-white/5 hover:text-white"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
        >
          {theme === "dark" ? <Sun className="w-5 h-5 mr-3" /> : <Moon className="w-5 h-5 mr-3" />}
          <span>{theme === "dark" ? "Light" : "Dark"} Mode</span>
        </Button>
        <Link to="/">
          <Button
            variant="ghost"
            className="w-full justify-start text-slate-300 hover:bg-white/5 hover:text-white"
          >
            <LogOut className="w-5 h-5 mr-3" />
            <span>Log Out</span>
          </Button>
        </Link>
      </div>
    </aside>
  );
}
