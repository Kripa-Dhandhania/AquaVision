import { Link, useNavigate } from "react-router";
import { Droplets, Loader2 } from "lucide-react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Card } from "../components/ui/card";
import { motion } from "motion/react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { signupUser } from "../services/api";
import { toast } from "sonner";

export function Signup() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: { name: "", email: "", password: "", phone: "" }
  });

  const onSubmit = async (data: any) => {
    setLoading(true);
    try {
      const res = await signupUser(data.name, data.email, data.password, data.phone);
      toast.success(`Account created successfully! Welcome, ${res.user.full_name}.`);
      navigate("/app");
    } catch (err: any) {
      toast.error(err.message || "Failed to create account.");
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
            <h1 className="text-3xl text-slate-900 mb-2 font-semibold">Create your account</h1>
            <p className="text-slate-600">Start analyzing water quality with AI</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name *</Label>
              <Input
                id="name"
                type="text"
                placeholder="John Doe"
                className={`border-slate-300 focus:border-[#0EA5E9] focus:ring-[#0EA5E9] ${errors.name ? 'border-destructive' : ''}`}
                {...register("name", { required: "Full name is required" })}
              />
              {errors.name && <p className="text-xs text-destructive">{errors.name.message as string}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email Address *</Label>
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
              <Label htmlFor="phone">Phone Number (Optional)</Label>
              <Input
                id="phone"
                type="tel"
                placeholder="+1 (555) 000-0000"
                className="border-slate-300 focus:border-[#0EA5E9] focus:ring-[#0EA5E9]"
                {...register("phone")}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password *</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                className={`border-slate-300 focus:border-[#0EA5E9] focus:ring-[#0EA5E9] ${errors.password ? 'border-destructive' : ''}`}
                {...register("password", { required: "Password is required", minLength: { value: 6, message: "Password must be at least 6 characters" } })}
              />
              {errors.password ? (
                 <p className="text-xs text-destructive">{errors.password.message as string}</p>
              ) : (
                 <p className="text-xs text-slate-500">Must be at least 6 characters</p>
              )}
            </div>

            <Button 
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-[#0EA5E9] to-[#0284C7] hover:shadow-lg hover:shadow-[#0EA5E9]/30 transition-all font-medium py-2.5"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Creating Account...
                </span>
              ) : (
                "Create Account"
              )}
            </Button>
          </form>

          <div className="mt-6 text-center text-sm text-slate-600">
            Already have an account?{" "}
            <Link to="/login" className="text-[#0EA5E9] hover:underline font-medium">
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
