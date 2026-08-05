import { AppSidebar } from "../components/app-sidebar";
import { Button } from "../components/ui/button";
import { Upload, Image as ImageIcon, CheckCircle2, Lightbulb, Crosshair, Droplets, Eye } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { motion } from "motion/react";

export function AnalyzePage() {
  const navigate = useNavigate();
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith("image/")) {
      setSelectedFile(file);
      setPreview(URL.createObjectURL(file));
    } else {
      toast.error("Please upload an image file");
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleAnalyze = () => {
    if (!selectedFile) {
      toast.error("Please select a file first");
      return;
    }
    navigate("/scanning");
  };

  const guidelines = [
    { icon: Eye, text: "Use a clear glass container against a neutral background" },
    { icon: Lightbulb, text: "Ensure good, even lighting with no harsh shadows" },
    { icon: Droplets, text: "Fill the container at least 3/4 full for accurate depth reading" },
    { icon: Crosshair, text: "Capture at eye level — centered and in sharp focus" },
  ];

  return (
    <div className="flex min-h-screen bg-[#020617]">
      <AppSidebar />

      <main className="flex-1 ml-64 min-h-screen relative overflow-hidden">
        {/* Ambient Glow */}
        <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[500px] bg-sky-500/10 rounded-full blur-[120px]" />
        <div className="pointer-events-none absolute bottom-0 right-0 w-[400px] h-[400px] bg-emerald-500/8 rounded-full blur-[120px]" />

        <div className="relative z-10 p-8 max-w-5xl mx-auto">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="mb-10"
          >
            <div className="flex items-center gap-2 mb-3">
              <span className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-pulse" />
              <span className="text-xs font-semibold tracking-widest uppercase text-sky-400">CV Analysis Engine</span>
            </div>
            <h1 className="text-3xl font-extrabold text-white font-heading tracking-tight mb-2">
              Upload Water Sample
            </h1>
            <p className="text-slate-400 text-sm">
              Submit a high-resolution image for AI-powered purity diagnostics and WHO compliance scoring.
            </p>
          </motion.div>

          <div className="grid lg:grid-cols-3 gap-6">
            {/* Upload Zone — 2 cols */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="lg:col-span-2"
            >
              <div
                className={`relative rounded-3xl border-2 border-dashed transition-all duration-300 overflow-hidden ${
                  isDragging
                    ? "border-sky-400 bg-sky-500/10 scale-[1.01]"
                    : "border-slate-700 hover:border-sky-500/60 bg-slate-900/60"
                }`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
              >
                {/* Inner ambient glow */}
                {isDragging && (
                  <div className="absolute inset-0 bg-sky-500/5 pointer-events-none" />
                )}

                {preview ? (
                  <div className="p-6 space-y-5">
                    {/* Preview Image */}
                    <div className="relative rounded-2xl overflow-hidden border border-slate-700 aspect-video">
                      <img src={preview} alt="Preview" className="w-full h-full object-cover" />
                      {/* Overlay scanning simulation */}
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 to-transparent" />
                      <div className="absolute bottom-3 left-3 px-2.5 py-1 rounded-lg bg-slate-950/80 backdrop-blur-md text-[11px] font-mono text-sky-400 border border-white/10">
                        {selectedFile?.name}
                      </div>
                      <div className="absolute top-3 right-3 px-2 py-1 rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-[11px] font-mono text-emerald-400">
                        Ready for analysis
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <Button
                        onClick={handleAnalyze}
                        className="flex-1 shimmer-btn text-white font-bold rounded-xl py-2.5 text-sm shadow-xl shadow-sky-500/25"
                      >
                        Run AI Analysis
                      </Button>
                      <Button
                        variant="outline"
                        className="rounded-xl border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800 text-sm px-5"
                        onClick={() => { setSelectedFile(null); setPreview(null); }}
                      >
                        Clear
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center text-center py-20 px-6">
                    {/* Upload Icon */}
                    <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-sky-500/20 to-blue-600/20 border border-sky-500/30 flex items-center justify-center mb-6 shadow-xl">
                      <Upload className="w-9 h-9 text-sky-400" />
                    </div>
                    <h3 className="text-lg font-bold text-white font-heading mb-2">
                      Drag & Drop Water Sample Image
                    </h3>
                    <p className="text-xs text-slate-400 mb-8 max-w-xs">
                      Or browse your device for a JPG, PNG, or WEBP image of your water sample
                    </p>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileSelect}
                      className="hidden"
                      id="file-upload"
                    />
                    <label htmlFor="file-upload">
                      <span className="shimmer-btn inline-flex items-center gap-2 text-white font-semibold rounded-xl text-xs px-6 py-2.5 shadow-lg shadow-sky-500/25 cursor-pointer">
                        <ImageIcon className="w-4 h-4" />
                        Browse Files
                      </span>
                    </label>
                    <p className="text-[11px] text-slate-500 mt-4">
                      Supports JPG, PNG, WEBP · Max 20MB
                    </p>
                  </div>
                )}
              </div>
            </motion.div>

            {/* Guidelines Sidebar — 1 col */}
            <motion.div
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.2 }}
              className="space-y-4"
            >
              {/* Guidelines Card */}
              <div className="glass-card rounded-3xl p-5 border border-slate-800">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-7 h-7 rounded-lg bg-sky-500/15 border border-sky-500/30 flex items-center justify-center">
                    <CheckCircle2 className="w-3.5 h-3.5 text-sky-400" />
                  </div>
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider font-heading">Capture Guidelines</h4>
                </div>
                <ul className="space-y-3.5">
                  {guidelines.map((item, i) => {
                    const Icon = item.icon;
                    return (
                      <li key={i} className="flex items-start gap-3">
                        <div className="w-7 h-7 rounded-lg bg-slate-800 flex items-center justify-center flex-shrink-0 mt-0.5">
                          <Icon className="w-3.5 h-3.5 text-slate-400" />
                        </div>
                        <span className="text-xs text-slate-300 leading-relaxed">{item.text}</span>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Supported Formats */}
              <div className="glass-card rounded-3xl p-5 border border-slate-800">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider font-heading mb-3">What We Detect</h4>
                <div className="grid grid-cols-2 gap-2">
                  {["Turbidity", "Particle Density", "TDS Estimate", "Color Variance", "Opacity", "WQS Score"].map((tag) => (
                    <div key={tag} className="px-2.5 py-1.5 rounded-lg bg-slate-800/60 border border-slate-700/60 text-[11px] text-sky-400 font-medium text-center">
                      {tag}
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </main>
    </div>
  );
}
