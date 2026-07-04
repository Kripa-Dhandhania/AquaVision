import { Outlet } from "react-router";
import { ThemeProvider } from "next-themes";
import { Toaster } from "./ui/sonner";

export function RootLayout() {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
      <div className="min-h-screen font-sans antialiased" style={{ fontFamily: 'Inter, sans-serif' }}>
        <Outlet />
        <Toaster />
      </div>
    </ThemeProvider>
  );
}
