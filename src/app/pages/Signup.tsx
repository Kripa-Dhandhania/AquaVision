import { Link, useNavigate } from "react-router";
import { Droplets } from "lucide-react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Card } from "../components/ui/card";
import { motion } from "motion/react";
import { useState } from "react";

export function Signup() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Mock signup - navigate to dashboard
    navigate("/app");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F8FAFC] via-white to-[#F1F5F9] flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        {/* Logo */}
        <Link to="/" className="flex items-center justify-center gap-3 mb-8 group">
          <div className="relative">
            <Droplets className="w-10 h-10 text-[#0EA5E9]" />
            <div className="absolute inset-0 bg-[#0EA5E9] blur-lg opacity-50 group-hover:opacity-75 transition-opacity"></div>
          </div>
          <span className="text-2xl tracking-tight text-slate-900">AquaVision</span>
        </Link>

        <Card className="p-8 border-slate-200 shadow-xl">
          <div className="mb-8">
            <h1 className="text-3xl text-slate-900 mb-2">Create your account</h1>
            <p className="text-slate-600">Start analyzing water quality with AI</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                type="text"
                placeholder="John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="border-slate-300 focus:border-[#0EA5E9] focus:ring-[#0EA5E9]"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="border-slate-300 focus:border-[#0EA5E9] focus:ring-[#0EA5E9]"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="border-slate-300 focus:border-[#0EA5E9] focus:ring-[#0EA5E9]"
                required
              />
              <p className="text-xs text-slate-500">Must be at least 8 characters</p>
            </div>

            <Button 
              type="submit" 
              className="w-full bg-gradient-to-r from-[#0EA5E9] to-[#0284C7] hover:shadow-lg hover:shadow-[#0EA5E9]/30 transition-all"
            >
              Create Account
            </Button>
          </form>

          <div className="mt-6 text-center text-sm text-slate-600">
            Already have an account?{" "}
            <Link to="/login" className="text-[#0EA5E9] hover:underline">
              Sign in
            </Link>
          </div>
        </Card>

        <p className="text-center text-sm text-slate-500 mt-6">
          By creating an account, you agree to our Terms of Service and Privacy Policy
        </p>
      </motion.div>
    </div>
  );
}
