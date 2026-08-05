import { AppSidebar } from "../components/app-sidebar";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Download, Share2, TrendingUp, CheckCircle2, Droplets, Activity, Zap } from "lucide-react";
import { Link } from "react-router";
import { ImageWithFallback } from "../components/figma/ImageWithFallback";
import { useState } from "react";
import { motion } from "motion/react";

export function ResultsPage() {
  const [sliderPosition, setSliderPosition] = useState(50);
  const score = 92;

  const getScoreColor = (s: number) => {
    if (s >= 90) return "#10B981";
    if (s >= 70) return "#0EA5E9";
    if (s >= 50) return "#F59E0B";
    return "#EF4444";
  };

  const getScoreLabel = (s: number) => {
    if (s >= 90) return "Excellent";
    if (s >= 70) return "Good";
    if (s >= 50) return "Fair";
    return "Poor";
  };

  const metrics = [
    { label: "Turbidity", value: "0.8", unit: "NTU", status: "Clear", statusColor: "emerald" },
    { label: "Suspended Solids", value: "2.1", unit: "mg/L", status: "Low", statusColor: "emerald" },
    { label: "Color Variance", value: "5", unit: "TCU", status: "Minimal", statusColor: "sky" },
  ];

  const circumference = 2 * Math.PI * 72;

  return (
    <div className="flex min-h-screen bg-[#020617]">
      <AppSidebar />

      <main className="flex-1 ml-64 min-h-screen relative overflow-hidden">
        {/* Ambient glows */}
        <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[500px] bg-sky-500/10 rounded-full blur-[120px]" />
        <div className="pointer-events-none absolute bottom-0 right-0 w-96 h-96 bg-emerald-500/8 rounded-full blur-[100px]" />

        <div className="relative z-10 p-8 max-w-6xl mx-auto">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="flex items-center justify-between mb-10"
          >
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-xs font-semibold tracking-widest uppercase text-emerald-400">Diagnosis Complete</span>
              </div>
              <h1 className="text-3xl font-extrabold text-white font-heading tracking-tight">Analysis Results</h1>
              <p className="text-slate-400 text-sm mt-1">Sample analyzed on June 24, 2026 · 2:45 PM</p>
            </div>
            <div className="flex gap-3">
              <Link to="/report/1">
                <Button variant="outline" className="rounded-xl border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800 text-xs font-semibold flex items-center gap-2">
                  <Download className="w-4 h-4" />
                  Download Report
                </Button>
              </Link>
              <Button variant="outline" className="rounded-xl border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800 text-xs font-semibold flex items-center gap-2">
                <Share2 className="w-4 h-4" />
                Share
              </Button>
            </div>
          </motion.div>

          <div className="grid lg:grid-cols-3 gap-6">
            {/* Score Card */}
            <motion.div
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="lg:col-span-1"
            >
              <div className="glass-card rounded-3xl border border-slate-800 p-7 flex flex-col items-center">
                <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-6">Water Quality Score</h2>

                {/* SVG Ring Meter */}
                <div className="relative w-44 h-44 mb-5">
                  <svg className="w-full h-full -rotate-90">
                    <circle cx="88" cy="88" r="72" stroke="rgba(255,255,255,0.06)" strokeWidth="10" fill="none" />
                    <motion.circle
                      cx="88" cy="88" r="72"
                      stroke={getScoreColor(score)}
                      strokeWidth="10"
                      fill="none"
                      strokeLinecap="round"
                      strokeDasharray={circumference}
                      initial={{ strokeDashoffset: circumference }}
                      animate={{ strokeDashoffset: circumference * (1 - score / 100) }}
                      transition={{ duration: 1.5, ease: "easeOut" }}
                      style={{ filter: `drop-shadow(0 0 12px ${getScoreColor(score)}80)` }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <motion.span
                      className="text-5xl font-extrabold font-heading"
                      style={{ color: getScoreColor(score) }}
                      initial={{ opacity: 0, scale: 0.5 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.4, delay: 0.6 }}
                    >
                      {score}
                    </motion.span>
                    <span className="text-xs text-slate-400 font-medium">out of 100</span>
                  </div>
                </div>

                <Badge
                  className="px-4 py-1 rounded-full font-bold text-sm mb-4"
                  style={{ backgroundColor: `${getScoreColor(score)}20`, color: getScoreColor(score), border: `1px solid ${getScoreColor(score)}40` }}
                >
                  {getScoreLabel(score)}
                </Badge>
                <p className="text-center text-xs text-slate-400 leading-relaxed">
                  Excellent water quality with minimal contaminants detected. Safe for consumption.
                </p>

                {/* Mini stats */}
                <div className="w-full mt-6 pt-5 border-t border-slate-800 space-y-3">
                  {[
                    { label: "WHO Compliance", val: "Passed", icon: CheckCircle2, color: "text-emerald-400" },
                    { label: "Particle Count", val: "Low", icon: Droplets, color: "text-sky-400" },
                    { label: "Risk Level", val: "Minimal", icon: Activity, color: "text-sky-400" },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <div key={item.label} className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2 text-slate-400">
                          <Icon className={`w-3.5 h-3.5 ${item.color}`} />
                          {item.label}
                        </div>
                        <span className={`font-semibold ${item.color}`}>{item.val}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </motion.div>

            {/* Right Column */}
            <div className="lg:col-span-2 space-y-5">
              {/* Metric Cards */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.15 }}
                className="grid grid-cols-3 gap-4"
              >
                {metrics.map((m) => (
                  <div key={m.label} className="glass-card rounded-2xl border border-slate-800 p-4">
                    <p className="text-[11px] text-slate-400 font-medium uppercase tracking-wider mb-2">{m.label}</p>
                    <div className="text-2xl font-extrabold text-white font-heading mb-1">
                      {m.value} <span className="text-xs font-normal text-slate-400">{m.unit}</span>
                    </div>
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                        m.statusColor === "emerald"
                          ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/25"
                          : "bg-sky-500/15 text-sky-400 border border-sky-500/25"
                      }`}
                    >
                      {m.status}
                    </span>
                  </div>
                ))}
              </motion.div>

              {/* Image Comparison Slider */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.2 }}
                className="glass-card rounded-3xl border border-slate-800 p-5"
              >
                <div className="mb-4">
                  <h3 className="text-sm font-bold text-white font-heading">Visual Analysis</h3>
                  <p className="text-xs text-slate-400">CV-detected particles and contamination overlay</p>
                </div>
                <div className="relative aspect-video rounded-2xl overflow-hidden border border-slate-700">
                  <div className="absolute inset-0 flex">
                    {/* Original */}
                    <div className="relative overflow-hidden" style={{ width: `${sliderPosition}%` }}>
                      <ImageWithFallback
                        src="https://images.unsplash.com/photo-1548839140-29a749e1cf4d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjbGVhbiUyMHdhdGVyJTIwZ2xhc3MlMjB0cmFuc3BhcmVudHxlbnwxfHx8fDE3ODIyODQ5NDN8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
                        alt="Original"
                        className="w-full h-full object-cover absolute inset-0"
                        style={{ width: `${100 / (sliderPosition / 100)}%` }}
                      />
                      <div className="absolute bottom-2 left-2 px-2 py-1 bg-slate-950/80 backdrop-blur-md rounded-lg text-[11px] font-mono text-slate-200 border border-white/10">
                        RAW
                      </div>
                    </div>
                    {/* AI Overlay */}
                    <div className="flex-1 relative overflow-hidden">
                      <ImageWithFallback
                        src="https://images.unsplash.com/photo-1548839140-29a749e1cf4d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjbGVhbiUyMHdhdGVyJTIwZ2xhc3MlMjB0cmFuc3BhcmVudHxlbnwxfHx8fDE3ODIyODQ5NDN8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
                        alt="AI Analysis"
                        className="w-full h-full object-cover brightness-80 contrast-110 saturate-90 hue-rotate-180"
                      />
                      <div className="absolute top-1/4 left-1/3 w-7 h-7 border-2 border-sky-400 rounded-full shadow-lg shadow-sky-400/50 animate-pulse" />
                      <div className="absolute top-1/2 right-1/4 w-5 h-5 border-2 border-emerald-400 rounded-full shadow-lg shadow-emerald-400/50 animate-pulse" style={{ animationDelay: "0.3s" }} />
                      <div className="absolute bottom-2 right-2 px-2 py-1 bg-slate-950/80 backdrop-blur-md rounded-lg text-[11px] font-mono text-sky-400 border border-sky-500/30">
                        CV OVERLAY
                      </div>
                    </div>
                  </div>
                  {/* Slider handle */}
                  <div
                    className="absolute inset-y-0 z-10 flex items-center justify-center cursor-ew-resize"
                    style={{ left: `${sliderPosition}%`, transform: "translateX(-50%)" }}
                    onMouseDown={(e) => {
                      const onMove = (ev: MouseEvent) => {
                        const rect = e.currentTarget.parentElement?.getBoundingClientRect();
                        if (rect) setSliderPosition(Math.max(5, Math.min(95, ((ev.clientX - rect.left) / rect.width) * 100)));
                      };
                      const onUp = () => { document.removeEventListener("mousemove", onMove); document.removeEventListener("mouseup", onUp); };
                      document.addEventListener("mousemove", onMove);
                      document.addEventListener("mouseup", onUp);
                    }}
                  >
                    <div className="w-0.5 h-full bg-white/80 shadow-lg" />
                    <div className="absolute w-8 h-8 bg-white rounded-full shadow-2xl flex items-center justify-center">
                      <div className="flex gap-0.5">
                        <div className="w-0.5 h-3.5 bg-slate-400 rounded" />
                        <div className="w-0.5 h-3.5 bg-slate-400 rounded" />
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Recommendations */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.25 }}
                className="glass-card rounded-3xl border border-emerald-500/20 bg-emerald-500/5 p-5"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-8 h-8 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
                    <TrendingUp className="w-4 h-4 text-emerald-400" />
                  </div>
                  <h3 className="text-sm font-bold text-white font-heading">AI Recommendations</h3>
                </div>
                <div className="space-y-2.5">
                  {[
                    "Water quality is excellent and safe for consumption",
                    "No immediate treatment required — continue regular monitoring",
                    "Schedule next scan in 30 days to track quality trend",
                  ].map((rec, i) => (
                    <div key={i} className="flex items-start gap-2.5 text-xs text-slate-300">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0 mt-0.5" />
                      <span>{rec}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
