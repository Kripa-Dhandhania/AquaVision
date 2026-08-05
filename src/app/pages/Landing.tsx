import { Link } from "react-router";
import { useId } from "react";
import {
  Droplets,
  Shield,
  Gauge,
  Waves,
  ArrowRight,
  CheckCircle2,
  ScanLine,
  Activity,
  Sparkles,
  Zap,
  Lock,
  Globe,
  Database
} from "lucide-react";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { motion } from "motion/react";

export function Landing() {
  const readouts = [
    { label: "Turbidity", value: "2.1", unit: "NTU" },
    { label: "Est. TDS", value: "138", unit: "ppm" },
    { label: "Particle Density", value: "14", unit: "ppm" },
    { label: "Model Confidence", value: "94", unit: "%" },
  ];

  const features = [
    {
      icon: ScanLine,
      title: "One Photo, Instant Analysis",
      description: "Capture a water sample with any camera. Our neural network isolates turbidity, particulates, and color variance in under 1.5s.",
    },
    {
      icon: Gauge,
      title: "72% Lab Correlation",
      description: "Rigorously benchmarked against 100+ verified chemical bench laboratory samples for true scientific reliability.",
    },
    {
      icon: Activity,
      title: "Real-time Purity Trends",
      description: "Every scan automatically logs to a running history grid, revealing contamination patterns and trend degradation over time.",
    },
  ];

  const stats = [
    { value: "100+", label: "Validated Samples" },
    { value: "72%", label: "Lab Accuracy" },
    { value: "1.5s", label: "Average Inference" },
  ];

  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 selection:bg-sky-500 selection:text-white relative overflow-hidden font-sans">
      {/* Dynamic Ambient Background Glow Blobs */}
      <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-sky-500/15 rounded-full blur-[140px]" />
      <div className="pointer-events-none absolute top-96 right-0 w-[500px] h-[500px] bg-teal-500/10 rounded-full blur-[140px]" />
      <div className="pointer-events-none absolute bottom-40 left-0 w-[600px] h-[600px] bg-indigo-500/10 rounded-full blur-[140px]" />

      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3.5 group">
            <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-sky-500 to-blue-600 shadow-lg shadow-sky-500/30 group-hover:scale-105 transition-transform duration-300">
              <Droplets className="w-5 h-5 text-white" strokeWidth={2.5} />
              <div className="absolute inset-0 bg-sky-400 blur-md opacity-40 group-hover:opacity-75 transition-opacity" />
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight text-white font-heading">
                Aqua<span className="text-sky-400">Vision</span>
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-8">
            {["Features", "Science", "Pricing"].map((item) => (
              <a
                key={item}
                href={`#${item.toLowerCase()}`}
                className="text-xs font-semibold tracking-wider uppercase text-slate-400 hover:text-sky-400 transition-colors"
              >
                {item}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <Link to="/login">
              <Button variant="ghost" className="text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800/60 rounded-xl px-4 py-2">
                Log in
              </Button>
            </Link>
            <Link to="/app">
              <Button className="shimmer-btn text-white font-semibold rounded-xl text-xs px-5 py-2.5 shadow-lg shadow-sky-500/25">
                Launch Platform
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-6 pt-16 pb-24 md:pt-24 md:pb-32 relative z-10">
        <div className="grid lg:grid-cols-12 gap-12 items-center">
          {/* Left Column */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-7"
          >
            <Badge className="bg-sky-500/10 text-sky-400 border border-sky-500/20 px-3.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider mb-6 inline-flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-sky-400" />
              Next-Gen AI Water Intelligence Platform
            </Badge>

            <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-white font-heading leading-[1.08] mb-6">
              Instant Water Purity <br />
              <span className="gradient-text-ocean">Diagnostics via AI</span>
            </h1>

            <p className="text-base sm:text-lg text-slate-300 mb-8 max-w-xl leading-relaxed">
              Capture a single photo of any water sample to extract turbidity metrics, particle density, and WHO compliance scoring in seconds — empowering field teams, municipalities, and households.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 mb-10">
              <Link to="/app/analysis">
                <Button size="lg" className="shimmer-btn text-white font-semibold rounded-xl px-7 py-3 text-sm flex items-center justify-center gap-2 shadow-xl shadow-sky-500/25">
                  Scan Sample Now
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <Link to="/app">
                <Button size="lg" variant="outline" className="rounded-xl border-slate-700 bg-slate-900/60 text-slate-200 hover:bg-slate-800 hover:text-white font-semibold px-7 py-3 text-sm backdrop-blur-md">
                  Explore Live Demo
                </Button>
              </Link>
            </div>

            <div className="flex items-center gap-6 text-xs text-slate-400">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Zero Hardware Required</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>WHO Compliant</span>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Live Mock Instrument Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="lg:col-span-5"
          >
            <div className="dark-glass-card p-6 rounded-3xl border border-sky-500/40 bg-slate-900/95 relative overflow-hidden shadow-2xl">
              <div className="absolute top-0 right-0 w-32 h-32 bg-sky-500/20 rounded-full blur-3xl pointer-events-none" />

              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
                  <span className="text-xs font-mono font-bold text-sky-400 uppercase tracking-widest">
                    CV Ingestion Scanner
                  </span>
                </div>
                <Badge variant="outline" className="text-[10px] text-sky-400 border-sky-500/40 bg-sky-500/10 font-mono font-bold">
                  v2.4 ACTIVE
                </Badge>
              </div>

              {/* Sample Photo Container with Scanning Line */}
              <div className="relative rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 aspect-video mb-5 flex items-center justify-center">
                <img
                  src="/waterCV.jpg"
                  alt="Water Sample"
                  className="w-full h-full object-cover opacity-85"
                />

                {/* Laser scan animation */}
                <motion.div
                  className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-sky-400 to-transparent shadow-lg shadow-sky-400"
                  animate={{ top: ['0%', '100%'] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                />

                <div className="absolute bottom-2 left-2 px-3 py-1 rounded-lg bg-slate-950/90 backdrop-blur-md text-[11px] font-mono font-semibold text-sky-300 border border-slate-700 shadow-md">
                  Target: Sample_104.jpg
                </div>
              </div>

              {/* Live Readouts — High Contrast Dark Boxes */}
              <div className="grid grid-cols-2 gap-3 mb-4">
                {readouts.map((r) => (
                  <div key={r.label} className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 shadow-inner">
                    <div className="text-[10px] font-mono font-bold text-sky-400 uppercase tracking-wider mb-1">
                      {r.label}
                    </div>
                    <div className="text-xl font-extrabold font-mono text-white flex items-baseline gap-1">
                      {r.value} <span className="text-xs font-normal text-slate-300">{r.unit}</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-3.5 rounded-2xl bg-emerald-950/80 border border-emerald-500/40 flex items-center justify-between shadow-md">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs font-bold text-emerald-300 font-heading tracking-wide">STATUS: DRINKABLE / SAFE</span>
                </div>
                <span className="text-xs font-mono text-emerald-400 font-extrabold">WQS 94</span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats Counter Strip */}
      <section className="border-y border-slate-800/80 bg-slate-950/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-center">
            {stats.map((stat) => (
              <div key={stat.label} className="p-2">
                <div className="text-3xl sm:text-4xl font-extrabold text-white font-heading tracking-tight mb-1">
                  {stat.value}
                </div>
                <div className="text-xs font-semibold uppercase tracking-widest text-slate-300">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="max-w-7xl mx-auto px-6 py-24 relative z-10 scroll-mt-20">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <Badge className="bg-sky-500/10 text-sky-400 border border-sky-500/30 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider mb-3">
            Core Engine Features
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white font-heading tracking-tight">
            Laboratory Precision Without Heavy Bench Hardware
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {features.map((feature, i) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.1 }}
              >
                <Card className="dark-glass-card p-8 rounded-3xl bg-slate-900/90 border border-slate-800 hover:border-sky-500/50 transition-all duration-300 h-full flex flex-col group">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center text-white mb-6 shadow-lg shadow-sky-500/20 group-hover:scale-110 transition-transform">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-white font-heading mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed flex-1">
                    {feature.description}
                  </p>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="max-w-7xl mx-auto px-6 py-24 relative z-10 scroll-mt-20">
        <div className="text-center max-w-xl mx-auto mb-16">
          <Badge className="bg-sky-500/10 text-sky-400 border border-sky-500/30 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider mb-3">
            Transparent Plans
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white font-heading tracking-tight">
            Flexible Licensing for Households & Enterprises
          </h2>
        </div>

        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {/* Starter Plan */}
          <Card className="dark-glass-card p-8 rounded-3xl bg-slate-900/90 border border-slate-800 flex flex-col">
            <h3 className="text-xl font-bold text-white font-heading mb-1">Starter Analyst</h3>
            <p className="text-xs text-slate-300 mb-6">For personal water testing</p>
            <div className="mb-6">
              <span className="text-4xl font-extrabold text-white font-heading">₹0</span>
              <span className="text-xs text-slate-300"> / month</span>
            </div>
            <ul className="space-y-3 mb-8 flex-1 text-xs text-slate-200">
              {["10 Water Scans / Mo", "Basic Turbidity Score", "Standard PDF Export"].map((item) => (
                <li key={item} className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <Link to="/signup">
              <Button variant="outline" className="w-full rounded-xl border-slate-700 bg-slate-950 text-slate-100 hover:bg-slate-800 text-xs font-semibold py-2.5">
                Get Started Free
              </Button>
            </Link>
          </Card>

          {/* Pro Plan */}
          <Card className="dark-glass-card p-8 rounded-3xl border-2 border-sky-500 bg-slate-900/95 flex flex-col relative shadow-2xl">
            <div className="absolute top-0 right-0 w-32 h-32 bg-sky-500/20 rounded-full blur-3xl pointer-events-none" />
            <div className="flex items-center justify-between mb-1">
              <h3 className="text-xl font-bold text-white font-heading">Pro Enterprise</h3>
              <Badge className="bg-sky-500 text-white font-bold text-[10px] uppercase">Popular</Badge>
            </div>
            <p className="text-xs text-slate-300 mb-6">For municipal teams & NGOs</p>
            <div className="mb-6">
              <span className="text-4xl font-extrabold text-white font-heading">₹29</span>
              <span className="text-xs text-slate-300"> / month</span>
            </div>
            <ul className="space-y-3 mb-8 flex-1 text-xs text-slate-200">
              {["Unlimited ML Scans", "Full Chemical & TDS Estimates", "Geospatial Location Mapping", "Priority Support & CSV Export"].map((item) => (
                <li key={item} className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <Link to="/signup">
              <Button className="w-full shimmer-btn text-white font-semibold rounded-xl text-xs py-2.5 shadow-lg shadow-sky-500/30">
                Upgrade to Pro
              </Button>
            </Link>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 bg-slate-950/80 py-8">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <Droplets className="w-4 h-4 text-sky-400" />
            <span>© 2026 AquaVision. Intelligent Water Analytics Platform.</span>
          </div>
          <div className="flex items-center gap-6">
            <a href="#" className="hover:text-white transition-colors">Privacy</a>
            <a href="#" className="hover:text-white transition-colors">Terms</a>
            <a href="#" className="hover:text-white transition-colors">Documentation</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

