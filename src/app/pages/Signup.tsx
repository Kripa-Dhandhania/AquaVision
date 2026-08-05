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
    <div className="min-h-screen bg-[#020617] text-slate-100 flex items-center justify-center p-6 relative overflow-hidden">
      {/* Background oceanic ambient glow blobs */}
      <div className="pointer-events-none absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-sky-500/15 rounded-full blur-3xl" />
      <div className="pointer-events-none absolute bottom-10 right-10 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl" />

      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md relative z-10"
      >
        <Link to="/" className="flex items-center justify-center gap-3.5 mb-8 group">
          <div className="relative flex items-center justify-center w-11 h-11 rounded-2xl bg-gradient-to-br from-sky-500 to-blue-600 shadow-xl shadow-sky-500/30 group-hover:scale-105 transition-transform duration-300">
            <Droplets className="w-6 h-6 text-white" strokeWidth={2.5} />
            <div className="absolute inset-0 bg-sky-400 blur-lg opacity-40 group-hover:opacity-75 transition-opacity" />
          </div>
          <span className="text-2xl font-bold tracking-tight text-white font-heading">
            Aqua<span className="text-sky-400">Vision</span>
          </span>
        </Link>

        <Card className="dark-glass-card p-8 rounded-3xl border border-slate-700/80 shadow-2xl bg-slate-900/90 backdrop-blur-xl">
          <div className="mb-6 text-center">
            <h1 className="text-2xl font-bold text-white font-heading mb-1 tracking-tight">Create Account</h1>
            <p className="text-xs text-slate-300">Get started with AI-driven water purity diagnostics</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="name" className="text-xs font-semibold text-slate-200">Full Name *</Label>
              <Input
                id="name"
                type="text"
                placeholder="Jane Doe"
                className={`rounded-xl bg-slate-950/80 border-slate-700 text-xs text-white placeholder:text-slate-500 focus:border-sky-400 focus:ring-1 focus:ring-sky-400 ${errors.name ? 'border-rose-500' : ''}`}
                {...register("name", { required: "Full name is required" })}
              />
              {errors.name && <p className="text-xs text-rose-400 mt-1">{errors.name.message as string}</p>}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-xs font-semibold text-slate-200">Email Address *</Label>
              <Input
                id="email"
                type="email"
                placeholder="analyst@aquavision.io"
                className={`rounded-xl bg-slate-950/80 border-slate-700 text-xs text-white placeholder:text-slate-500 focus:border-sky-400 focus:ring-1 focus:ring-sky-400 ${errors.email ? 'border-rose-500' : ''}`}
                {...register("email", { required: "Email is required", pattern: { value: /^\S+@\S+$/i, message: "Invalid email" } })}
              />
              {errors.email && <p className="text-xs text-rose-400 mt-1">{errors.email.message as string}</p>}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="phone" className="text-xs font-semibold text-slate-200">Phone Number (Optional)</Label>
              <Input
                id="phone"
                type="tel"
                placeholder="+1 (555) 000-0000"
                className="rounded-xl bg-slate-950/80 border-slate-700 text-xs text-white placeholder:text-slate-500 focus:border-sky-400 focus:ring-1 focus:ring-sky-400"
                {...register("phone")}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password" className="text-xs font-semibold text-slate-200">Password *</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                className={`rounded-xl bg-slate-950/80 border-slate-700 text-xs text-white placeholder:text-slate-500 focus:border-sky-400 focus:ring-1 focus:ring-sky-400 ${errors.password ? 'border-rose-500' : ''}`}
                {...register("password", { required: "Password is required", minLength: { value: 6, message: "Password must be at least 6 characters" } })}
              />
              {errors.password ? (
                <p className="text-xs text-rose-400 mt-1">{errors.password.message as string}</p>
              ) : (
                <p className="text-[11px] text-slate-400">Must be at least 6 characters</p>
              )}
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full shimmer-btn text-white font-bold rounded-xl text-xs py-3 shadow-lg shadow-sky-500/30 mt-2"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Creating Account...
                </span>
              ) : (
                "Create Analyst Account"
              )}
            </Button>
          </form>

          <div className="mt-6 text-center text-xs text-slate-300">
            Already have an account?{" "}
            <Link to="/login" className="text-sky-400 font-semibold hover:underline">
              Sign in
            </Link>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}

