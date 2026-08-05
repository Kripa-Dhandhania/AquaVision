import { useState, useCallback } from "react";
import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Upload, X, FlaskConical } from "lucide-react";
import { motion } from "motion/react";
import { useNavigate } from "react-router";

import { analyzeWaterSample } from "../services/api";
import { toast } from "sonner";

export function Analysis() {
  const navigate = useNavigate();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [scanStage, setScanStage] = useState("");

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && droppedFile.type.startsWith('image/')) {
      setFile(droppedFile);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(droppedFile);
    }
  }, []);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(selectedFile);
    }
  };

  const removeFile = () => {
    setFile(null);
    setPreview(null);
  };

  const startAnalysis = async () => {
    if (!file) {
      toast.error("Please select an image file first");
      return;
    }

    setIsScanning(true);
    setScanProgress(15);
    setScanStage("Uploading sample to ML backend...");

    try {
      // Capture Location
      setScanStage("Capturing sample location...");
      let coords: { lat: number, lng: number } | undefined = undefined;
      if (navigator.geolocation) {
        try {
          coords = await new Promise((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(
              (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
              (err) => resolve(undefined),
              { timeout: 3000 }
            );
          });
        } catch (e) {
          // Ignore location errors
        }
      }

      setScanStage("Uploading sample to ML backend...");
      const progressPromise = simulateProgress(15, 85, 1200);
      const apiPromise = analyzeWaterSample(file, coords);

      setScanStage("Extracting computer vision metrics...");
      const [_, result] = await Promise.all([progressPromise, apiPromise]);

      setScanStage("Finalizing Water Quality Score...");
      setScanProgress(100);
      toast.success("Analysis completed successfully!");

      setTimeout(() => {
        navigate(`/app/results/${result.analysis_id}`);
      }, 400);

    } catch (err: any) {
      setIsScanning(false);
      toast.error(err.message || "Failed to process image with backend");
    }
  };

  const simulateProgress = (start: number, end: number, duration: number) => {
    return new Promise((resolve) => {
      const steps = 20;
      const increment = (end - start) / steps;
      const stepDuration = duration / steps;

      let current = start;
      const interval = setInterval(() => {
        current += increment;
        setScanProgress(Math.min(current, end));

        if (current >= end) {
          clearInterval(interval);
          resolve(true);
        }
      }, stepDuration);
    });
  };

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div className="border-b border-slate-200/60 dark:border-slate-800/80 pb-6">
        <div className="flex items-center gap-2 mb-1">
          <span className="bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20 font-semibold px-2.5 py-0.5 text-xs">
            Computer Vision ML
          </span>
          <span className="text-xs text-muted-foreground">• Real-time inference engine</span>
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-foreground font-heading">
          Water Purity <span className="gradient-text-ocean">Scanner</span>
        </h1>
        <p className="text-muted-foreground text-sm mt-1">Upload or capture a water sample photo to extract instant turbidity and contamination indicators</p>
      </div>

      {!isScanning ? (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
        >
          <Card className="glass-card p-8 rounded-3xl relative overflow-hidden">
            {!preview ? (
              <div
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                className={`
                  border-2 border-dashed rounded-2xl p-12 text-center transition-all duration-300 cursor-pointer relative overflow-hidden group
                  ${isDragging
                    ? 'border-sky-500 bg-sky-500/10 shadow-xl shadow-sky-500/20 scale-[1.01]'
                    : 'border-slate-300 dark:border-slate-700/70 hover:border-sky-500/60 hover:bg-sky-500/5'
                  }
                `}
              >
                <div className="flex flex-col items-center gap-4 relative z-10">
                  <div className={`
                    w-20 h-20 rounded-2xl flex items-center justify-center transition-all duration-300 shadow-md
                    ${isDragging
                      ? 'bg-gradient-to-br from-sky-500 to-emerald-400 scale-110 shadow-sky-500/40 text-white'
                      : 'bg-gradient-to-br from-sky-500/20 to-teal-500/20 text-sky-500 group-hover:scale-105'
                    }
                  `}>
                    <Upload className="w-9 h-9" />
                  </div>

                  <div>
                    <h3 className="text-xl font-bold text-foreground font-heading mb-1">
                      {isDragging ? "Drop sample image now" : "Upload Water Sample Image"}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      Drag and drop high-resolution photo, or browse from local device
                    </p>
                  </div>

                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileSelect}
                    className="hidden"
                    id="file-upload"
                  />
                  <label htmlFor="file-upload">
                    <Button
                      type="button"
                      className="shimmer-btn text-white font-semibold rounded-xl px-6 py-2.5 shadow-lg shadow-sky-500/20 cursor-pointer"
                      onClick={() => document.getElementById('file-upload')?.click()}
                    >
                      Browse Files
                    </Button>
                  </label>

                  <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
                    <span>JPG, PNG, HEIC</span>
                    <span>•</span>
                    <span>Max 10MB</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="relative rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 shadow-2xl flex items-center justify-center p-2">
                  <img
                    src={preview}
                    alt="Water sample preview"
                    className="w-full h-auto max-h-96 object-contain rounded-xl"
                  />
                  <button
                    onClick={removeFile}
                    className="absolute top-4 right-4 w-9 h-9 rounded-full bg-slate-900/80 hover:bg-rose-600 text-white flex items-center justify-center transition-colors shadow-lg border border-white/10"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-slate-100/80 dark:bg-slate-900/70 border border-slate-200/60 dark:border-slate-800/80">
                  <div>
                    <div className="text-sm font-bold text-foreground font-heading truncate">{file?.name}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">
                      Sample Size: {(file?.size! / 1024 / 1024).toFixed(2)} MB
                    </div>
                  </div>

                  <Button
                    onClick={startAnalysis}
                    className="shimmer-btn text-white font-semibold rounded-xl px-6 py-2.5 shadow-lg shadow-sky-500/20 flex items-center gap-2"
                  >
                    Run ML Analysis
                    <FlaskConical className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            )}
          </Card>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
        >
          <Card className="glass-card p-8 rounded-3xl">
            <div className="space-y-8">
              {/* Image with laser scanning overlay */}
              <div className="relative rounded-2xl overflow-hidden bg-slate-950 border border-sky-500/30 shadow-2xl">
                <img
                  src={preview!}
                  alt="Water sample under test"
                  className="w-full h-auto max-h-96 object-contain opacity-85"
                />

                {/* Laser scan line */}
                <motion.div
                  className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-sky-400 to-transparent shadow-lg shadow-sky-400"
                  animate={{ top: ['0%', '100%'] }}
                  transition={{
                    duration: 1.6,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                />

                <div className="absolute inset-0 bg-gradient-to-b from-sky-500/10 via-transparent to-emerald-500/10 pointer-events-none" />
              </div>

              {/* Progress Bar & Details */}
              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold text-foreground font-heading">{scanStage}</span>
                  <span className="font-mono font-bold text-sky-500">{Math.round(scanProgress)}%</span>
                </div>

                <div className="h-2.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden p-0.5 border border-slate-300/40 dark:border-slate-700/50">
                  <motion.div
                    className="h-full bg-gradient-to-r from-sky-500 via-cyan-400 to-emerald-400 rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${scanProgress}%` }}
                    transition={{ duration: 0.3 }}
                  />
                </div>
              </div>

              {/* Status Indicator */}
              <div className="flex items-center justify-center gap-3 p-4 rounded-xl bg-sky-500/10 border border-sky-500/20 text-xs font-semibold text-sky-600 dark:text-sky-400">
                <div className="w-2 h-2 rounded-full bg-sky-500 animate-ping" />
                <span>Executing Convolutional Neural Network Feature Extraction...</span>
              </div>
            </div>
          </Card>
        </motion.div>
      )}

      {/* Info Stats */}
      {!isScanning && (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.15 }}
          className="grid sm:grid-cols-3 gap-5"
        >
          <Card className="glass-card p-5 rounded-2xl">
            <div className="text-2xl font-extrabold text-foreground font-heading mb-1">1.5s</div>
            <div className="text-xs font-medium text-muted-foreground">Average Scan Time</div>
          </Card>

          <Card className="glass-card p-5 rounded-2xl">
            <div className="text-2xl font-extrabold text-foreground font-heading mb-1">72%</div>
            <div className="text-xs font-medium text-muted-foreground">Lab Validation Correlation</div>
          </Card>

          <Card className="glass-card p-5 rounded-2xl">
            <div className="text-2xl font-extrabold text-foreground font-heading mb-1">100+</div>
            <div className="text-xs font-medium text-muted-foreground">Verified Samples</div>
          </Card>
        </motion.div>
      )}
    </div>
  );
}

