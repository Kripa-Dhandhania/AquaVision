import { Link } from "react-router";
import { Droplets, Zap, Shield, TrendingUp, ArrowRight, CheckCircle2 } from "lucide-react";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import { motion } from "motion/react";

export function Landing() {
  const features = [
    { icon: Zap, title: "AI-Powered Analysis", description: "Computer vision detects contaminants in 1.5 seconds" },
    { icon: Shield, title: "89% Accuracy", description: "Scientific methodology validated by researchers" },
    { icon: TrendingUp, title: "Real-time Insights", description: "Get instant water quality scores and reports" },
  ];

  const stats = [
    { value: "10K+", label: "Samples Analyzed" },
    { value: "89%", label: "Accuracy Rate" },
    { value: "1.5s", label: "Avg. Scan Time" },
    { value: "50+", label: "Countries" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F8FAFC] via-white to-[#F1F5F9]">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="relative">
              <Droplets className="w-8 h-8 text-[#0EA5E9]" />
              <div className="absolute inset-0 bg-[#0EA5E9] blur-lg opacity-50 group-hover:opacity-75 transition-opacity"></div>
            </div>
            <span className="text-xl tracking-tight text-slate-900">AquaVision</span>
          </Link>
          
          <nav className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-slate-600 hover:text-slate-900 transition-colors">Features</a>
            <a href="#pricing" className="text-slate-600 hover:text-slate-900 transition-colors">Pricing</a>
            <a href="#science" className="text-slate-600 hover:text-slate-900 transition-colors">Science</a>
          </nav>

          <div className="flex items-center gap-4">
            <Link to="/login">
              <Button variant="ghost">Login</Button>
            </Link>
            <Link to="/signup">
              <Button className="bg-gradient-to-r from-[#0EA5E9] to-[#0284C7] hover:shadow-lg hover:shadow-[#0EA5E9]/30 transition-all">
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-6 py-20 md:py-32">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-4xl mx-auto"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#0EA5E9]/10 border border-[#0EA5E9]/20 text-[#0EA5E9] mb-6">
            <CheckCircle2 className="w-4 h-4" />
            <span className="text-sm">Trusted by 50+ NGOs and Municipalities</span>
          </div>

          <h1 className="text-5xl md:text-7xl tracking-tight text-slate-900 mb-6">
            Understand Your Water
            <br />
            <span className="bg-gradient-to-r from-[#0EA5E9] to-[#0284C7] bg-clip-text text-transparent">
              Before You Drink It
            </span>
          </h1>

          <p className="text-xl text-slate-600 mb-10 max-w-2xl mx-auto">
            AI-powered water quality analysis using advanced computer vision. 
            Get professional-grade insights in seconds.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/app/analysis">
              <Button 
                size="lg" 
                className="bg-gradient-to-r from-[#0EA5E9] to-[#0284C7] hover:shadow-xl hover:shadow-[#0EA5E9]/30 transition-all px-8 group"
              >
                Analyze Sample
                <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
            <Button size="lg" variant="outline" className="border-slate-300">
              View Demo
            </Button>
          </div>
        </motion.div>

        {/* Hero Image - 3D Water Droplet Placeholder */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="mt-16 relative"
        >
          <div className="relative mx-auto max-w-4xl aspect-video rounded-2xl bg-gradient-to-br from-[#0EA5E9]/20 to-[#10B981]/20 border border-slate-200 overflow-hidden">
            <div className="absolute inset-0 flex items-center justify-center">
              <Droplets className="w-32 h-32 text-[#0EA5E9] opacity-30" />
            </div>
            {/* Scanning laser line animation */}
            <motion.div
              className="absolute inset-x-0 h-0.5 bg-gradient-to-r from-transparent via-[#0EA5E9] to-transparent"
              animate={{ top: ['0%', '100%'] }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            />
          </div>
        </motion.div>
      </section>

      {/* Stats Section */}
      <section className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="text-center"
            >
              <div className="text-4xl md:text-5xl bg-gradient-to-r from-[#0EA5E9] to-[#0284C7] bg-clip-text text-transparent mb-2">
                {stat.value}
              </div>
              <div className="text-slate-600">{stat.label}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="max-w-7xl mx-auto px-6 py-20">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl tracking-tight text-slate-900 mb-4">
            Scientific Minimalism Meets AI
          </h2>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto">
            Advanced technology that makes water quality testing accessible to everyone
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {features.map((feature, i) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
              >
                <Card className="p-8 border-slate-200 hover:border-[#0EA5E9]/30 hover:shadow-lg hover:shadow-[#0EA5E9]/10 transition-all">
                  <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-[#0EA5E9] to-[#0284C7] flex items-center justify-center mb-6">
                    <Icon className="w-7 h-7 text-white" />
                  </div>
                  <h3 className="text-xl text-slate-900 mb-3">{feature.title}</h3>
                  <p className="text-slate-600">{feature.description}</p>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-7xl mx-auto px-6 py-20">
        <Card className="bg-gradient-to-br from-[#0F172A] to-[#1E293B] border-none p-12 md:p-16 text-center overflow-hidden relative">
          <div className="absolute inset-0 bg-gradient-to-br from-[#0EA5E9]/10 to-transparent"></div>
          <div className="relative z-10">
            <h2 className="text-4xl md:text-5xl text-white mb-6">
              Ready to Analyze Your Water?
            </h2>
            <p className="text-xl text-slate-300 mb-8 max-w-2xl mx-auto">
              Join thousands of users ensuring water safety with AI-powered analysis
            </p>
            <Link to="/signup">
              <Button 
                size="lg" 
                className="bg-gradient-to-r from-[#0EA5E9] to-[#0284C7] hover:shadow-xl hover:shadow-[#0EA5E9]/30 transition-all px-8"
              >
                Start Free Trial
              </Button>
            </Link>
          </div>
        </Card>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Droplets className="w-6 h-6 text-[#0EA5E9]" />
              <span className="text-slate-600">© 2026 AquaVision. Climate-Tech for Good.</span>
            </div>
            <div className="flex items-center gap-6 text-sm text-slate-600">
              <a href="#" className="hover:text-slate-900 transition-colors">Privacy</a>
              <a href="#" className="hover:text-slate-900 transition-colors">Terms</a>
              <a href="#" className="hover:text-slate-900 transition-colors">Contact</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
