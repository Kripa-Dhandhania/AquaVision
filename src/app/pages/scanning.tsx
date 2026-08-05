import { AppSidebar } from "../components/app-sidebar";
import { Progress } from "../components/ui/progress";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import { Droplets, Cpu, Waves } from "lucide-react";

export function ScanningPage() {
  const navigate = useNavigate();
  const [progress, setProgress] = useState(0);
  const [statusIndex, setStatusIndex] = useState(0);

  const stages = [
    { progress: 15, status: "Loading image into CV pipeline..." },
    { progress: 30, status: "Extracting RGB histograms..." },
    { progress: 50, status: "Detecting particle density..." },
    { progress: 68, status: "Measuring light scattering turbidity..." },
    { progress: 82, status: "Running GLCM texture matrices..." },
    { progress: 95, status: "Calculating Water Quality Score..." },
    { progress: 100, status: "Analysis complete!" },
  ];

  useEffect(() => {
    stages.forEach((stage, index) => {
      setTimeout(() => {
        setProgress(stage.progress);
        setStatusIndex(index);
        if (stage.progress === 100) {
          setTimeout(() => navigate("/results/1"), 700);
        }
      }, index * 420 + 300);
    });
  }, [navigate]);

  return (
    <div className="flex min-h-screen bg-[#020617]">
      <AppSidebar />

      <main className="flex-1 ml-64 flex items-center justify-center p-8 relative overflow-hidden">
        {/* Ambient background */}
        <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-sky-500/10 rounded-full blur-[140px]" />
        <div className="pointer-events-none absolute bottom-0 right-0 w-64 h-64 bg-emerald-500/8 rounded-full blur-[80px]" />

        <div className="relative z-10 w-full max-w-lg">
          {/* Main scanning card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="glass-card rounded-3xl border border-slate-800 p-8 text-center shadow-2xl"
          >
            {/* Scanner Animation */}
            <div className="relative w-52 h-52 mx-auto mb-8">
              {/* Outer pulsing ring */}
              <motion.div
                className="absolute inset-0 rounded-full border-2 border-sky-500/30"
                animate={{ scale: [1, 1.15, 1], opacity: [0.5, 0.1, 0.5] }}
                transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
              />
              {/* Middle ring */}
              <motion.div
                className="absolute inset-5 rounded-full border-2 border-sky-400/40"
                animate={{ scale: [1, 1.12, 1], opacity: [0.6, 0.2, 0.6] }}
                transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut", delay: 0.3 }}
              />
              {/* Inner circle */}
              <motion.div
                className="absolute inset-10 rounded-full bg-gradient-to-br from-sky-500 to-cyan-600 shadow-xl shadow-sky-500/40 flex items-center justify-center"
                animate={{ scale: [1, 1.06, 1] }}
                transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut", delay: 0.6 }}
              >
                <Droplets className="w-12 h-12 text-white" strokeWidth={1.5} />
              </motion.div>
              {/* Scanning laser line */}
              <motion.div
                className="absolute left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-sky-400 to-transparent shadow-lg shadow-sky-400/80"
                animate={{ top: ["15%", "85%", "15%"] }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              />
              {/* Corner bracket decorations */}
              <div className="absolute top-2 left-2 w-5 h-5 border-t-2 border-l-2 border-sky-400/60 rounded-tl-md" />
              <div className="absolute top-2 right-2 w-5 h-5 border-t-2 border-r-2 border-sky-400/60 rounded-tr-md" />
              <div className="absolute bottom-2 left-2 w-5 h-5 border-b-2 border-l-2 border-sky-400/60 rounded-bl-md" />
              <div className="absolute bottom-2 right-2 w-5 h-5 border-b-2 border-r-2 border-sky-400/60 rounded-br-md" />
            </div>

            {/* Status text */}
            <AnimatePresence mode="wait">
              <motion.div
                key={statusIndex}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.3 }}
                className="mb-6"
              >
                <div className="flex items-center justify-center gap-2 mb-2">
                  <Cpu className="w-4 h-4 text-sky-400 animate-pulse" />
                  <span className="text-xs font-mono font-bold text-sky-400 uppercase tracking-widest">
                    Processing
                  </span>
                </div>
                <h2 className="text-xl font-bold text-white font-heading">
                  {stages[statusIndex]?.status}
                </h2>
              </motion.div>
            </AnimatePresence>

            {/* Progress Bar */}
            <div className="space-y-2 mb-6">
              <div className="relative h-2 rounded-full bg-slate-800 overflow-hidden">
                <motion.div
                  className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-sky-500 to-cyan-400"
                  style={{ width: `${progress}%` }}
                  transition={{ duration: 0.4, ease: "easeOut" }}
                />
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-pulse" />
              </div>
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                <span>WQS Computation</span>
                <span className="text-sky-400 font-bold">{progress}%</span>
              </div>
            </div>

            {/* Stage pipeline display */}
            <div className="flex justify-center gap-1.5 mb-6">
              {stages.slice(0, -1).map((_, i) => (
                <div
                  key={i}
                  className={`h-1 flex-1 max-w-8 rounded-full transition-all duration-500 ${
                    i <= statusIndex ? "bg-sky-400" : "bg-slate-700"
                  }`}
                />
              ))}
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              Our neural engine extracts turbidity, particle density, and spectral color variance using 20+ visual computer vision features trained on verified lab samples.
            </p>
          </motion.div>

          {/* Bottom info strip */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4, duration: 0.4 }}
            className="flex items-center justify-center gap-2 mt-5 text-xs text-slate-500"
          >
            <Waves className="w-3.5 h-3.5 text-sky-500/60" />
            <span>AquaVision CV Engine v2.4 · Secured & Private</span>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
