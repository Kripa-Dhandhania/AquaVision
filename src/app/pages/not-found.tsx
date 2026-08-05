import { Link } from "react-router";
import { Button } from "../components/ui/button";
import { Home, Droplets, Waves } from "lucide-react";
import { motion } from "motion/react";

export function NotFoundPage() {
  return (
    <div className="min-h-screen bg-[#020617] flex items-center justify-center px-6 relative overflow-hidden">
      {/* Ambient glows */}
      <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-sky-500/10 rounded-full blur-[140px]" />
      <div className="pointer-events-none absolute bottom-0 right-0 w-80 h-80 bg-emerald-500/8 rounded-full blur-[100px]" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center relative z-10"
      >
        <div className="flex items-center justify-center mb-6">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center shadow-2xl shadow-sky-500/30">
            <Droplets className="w-8 h-8 text-white" strokeWidth={2} />
          </div>
        </div>

        <h1 className="text-9xl font-extrabold font-heading gradient-text-ocean mb-4">
          404
        </h1>
        <h2 className="text-2xl font-bold text-white font-heading mb-3">
          Page Not Found
        </h2>
        <p className="text-slate-400 text-sm mb-8 max-w-sm mx-auto leading-relaxed">
          The page you're looking for doesn't exist or may have been removed from the AquaVision platform.
        </p>

        <Link to="/">
          <Button className="shimmer-btn text-white font-semibold rounded-xl px-6 py-2.5 text-sm flex items-center gap-2 shadow-xl shadow-sky-500/25">
            <Home className="w-4 h-4" />
            Return to Dashboard
          </Button>
        </Link>

        <div className="flex items-center justify-center gap-2 mt-8 text-xs text-slate-500">
          <Waves className="w-3.5 h-3.5 text-sky-500/60" />
          <span>AquaVision · Water Intelligence Platform</span>
        </div>
      </motion.div>
    </div>
  );
}
