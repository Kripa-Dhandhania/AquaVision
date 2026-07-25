import { Link, useNavigate } from "react-router";
import { Droplets, Loader2 } from "lucide-react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Card } from "../components/ui/card";
import { motion } from "motion/react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { loginUser } from "../services/api";
import { toast } from "sonner";

export function Login() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: { email: "", password: "" }
  });

  const onSubmit = async (data: any) => {
    setLoading(true);
    try {
      const res = await loginUser(data.email, data.password);
      toast.success(`Welcome back, ${res.user.full_name}!`);
      navigate("/app");
    } catch (err: any) {
      toast.error(err.message || "Invalid email or password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F8FAFC] via-white to-[#F1F5F9] flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <Link to="/" className="flex items-center justify-center gap-3 mb-8 group">
          <div className="relative">
            <Droplets className="w-10 h-10 text-[#0EA5E9]" />
            <div className="absolute inset-0 bg-[#0EA5E9] blur-lg opacity-50 group-hover:opacity-75 transition-opacity"></div>
          </div>
          <span className="text-2xl tracking-tight text-slate-900 font-bold">AquaVision</span>
        </Link>

        <Card className="p-8 border-slate-200 shadow-xl">
          <div className="mb-8">
            <h1 className="text-3xl text-slate-900 mb-2 font-semibold">Welcome back</h1>
            <p className="text-slate-600">Sign in to your account to continue</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                className={`border-slate-300 focus:border-[#0EA5E9] focus:ring-[#0EA5E9] ${errors.email ? 'border-destructive' : ''}`}
                {...register("email", { required: "Email is required", pattern: { value: /^\S+@\S+$/i, message: "Invalid email" } })}
              />
              {errors.email && <p className="text-xs text-destructive">{errors.email.message as string}</p>}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                <a href="#" className="text-sm text-[#0EA5E9] hover:underline">
                  Forgot password?
                </a>
              </div>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                className={`border-slate-300 focus:border-[#0EA5E9] focus:ring-[#0EA5E9] ${errors.password ? 'border-destructive' : ''}`}
                {...register("password", { required: "Password is required" })}
              />
              {errors.password && <p className="text-xs text-destructive">{errors.password.message as string}</p>}
            </div>

            <Button 
              type="submit" 
              disabled={loading}
              className="w-full bg-gradient-to-r from-[#0EA5E9] to-[#0284C7] hover:shadow-lg hover:shadow-[#0EA5E9]/30 transition-all font-medium py-2.5"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Signing In...
                </span>
              ) : (
                "Sign In"
              )}
            </Button>
          </form>

          <div className="mt-6 text-center text-sm text-slate-600">
            Don't have an account?{" "}
            <Link to="/signup" className="text-[#0EA5E9] hover:underline font-medium">
              Sign up
            </Link>
          </div>
        </Card>

        <p className="text-center text-sm text-slate-500 mt-6">
          By signing in, you agree to our Terms of Service and Privacy Policy
        </p>
      </motion.div>
    </div>
  );
}
