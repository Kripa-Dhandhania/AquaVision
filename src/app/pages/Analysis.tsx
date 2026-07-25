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
    setScanStage("Uploading sample to AI backend...");
    
    try {
      // Capture Location
      setScanStage("Capturing sample location...");
      let coords: {lat: number, lng: number} | undefined = undefined;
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

      setScanStage("Uploading sample to AI backend...");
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
    <div className="p-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl text-foreground mb-2">Water Analysis</h1>
        <p className="text-muted-foreground">Upload a water sample photo for AI-powered analysis</p>
      </div>

      {!isScanning ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Card className="p-8 border-border">
            {!preview ? (
              <div
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                className={`
                  border-2 border-dashed rounded-xl p-12 text-center transition-all cursor-pointer
                  ${isDragging 
                    ? 'border-[#0EA5E9] bg-[#0EA5E9]/5 shadow-lg shadow-[#0EA5E9]/20' 
                    : 'border-border hover:border-[#0EA5E9]/50 hover:bg-accent'
                  }
                `}
              >
                <div className="flex flex-col items-center gap-4">
                  <div className={`
                    w-20 h-20 rounded-2xl flex items-center justify-center transition-all
                    ${isDragging 
                      ? 'bg-gradient-to-br from-[#0EA5E9] to-[#0284C7] scale-110' 
                      : 'bg-gradient-to-br from-[#0EA5E9]/20 to-[#0284C7]/20'
                    }
                  `}>
                    <Upload className={`w-10 h-10 ${isDragging ? 'text-white' : 'text-[#0EA5E9]'}`} />
                  </div>
                  
                  <div>
                    <h3 className="text-xl text-foreground mb-2">
                      {isDragging ? "Drop your sample here" : "Upload water sample"}
                    </h3>
                    <p className="text-muted-foreground mb-4">
                      Drag and drop your image, or click to browse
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
                      className="bg-gradient-to-r from-[#0EA5E9] to-[#0284C7] hover:shadow-lg hover:shadow-[#0EA5E9]/30 transition-all cursor-pointer"
                      onClick={() => document.getElementById('file-upload')?.click()}
                    >
                      Select File
                    </Button>
                  </label>

                  <p className="text-sm text-muted-foreground mt-2">
                    Supports: JPG, PNG, HEIC (Max 10MB)
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="relative rounded-xl overflow-hidden bg-black">
                  <img 
                    src={preview} 
                    alt="Water sample" 
                    className="w-full h-auto max-h-96 object-contain"
                  />
                  <button
                    onClick={removeFile}
                    className="absolute top-4 right-4 w-10 h-10 rounded-full bg-black/50 hover:bg-black/70 text-white flex items-center justify-center transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="flex items-center justify-between p-4 rounded-lg bg-accent">
                  <div>
                    <div className="text-foreground mb-1">{file?.name}</div>
                    <div className="text-sm text-muted-foreground">
                      {(file?.size! / 1024 / 1024).toFixed(2)} MB
                    </div>
                  </div>
                  
                  <Button
                    onClick={startAnalysis}
                    className="bg-gradient-to-r from-[#0EA5E9] to-[#0284C7] hover:shadow-lg hover:shadow-[#0EA5E9]/30 transition-all"
                  >
                    Start Analysis
                    <FlaskConical className="w-5 h-5 ml-2" />
                  </Button>
                </div>
              </div>
            )}
          </Card>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          <Card className="p-8 border-border">
            <div className="space-y-8">
              {/* Image with scanning animation */}
              <div className="relative rounded-xl overflow-hidden bg-black">
                <img 
                  src={preview!} 
                  alt="Water sample" 
                  className="w-full h-auto max-h-96 object-contain opacity-90"
                />
                
                {/* Scanning laser line */}
                <motion.div
                  className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-[#0EA5E9] to-transparent shadow-lg shadow-[#0EA5E9]"
                  animate={{ top: ['0%', '100%'] }}
                  transition={{ 
                    duration: 1.5, 
                    repeat: Infinity, 
                    ease: "linear" 
                  }}
                />
                
                {/* Scanning overlay */}
                <div className="absolute inset-0 bg-gradient-to-b from-[#0EA5E9]/10 to-transparent pointer-events-none" />
              </div>

              {/* Progress */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="text-lg text-foreground">{scanStage}</div>
                  <div className="text-lg text-[#0EA5E9]">{Math.round(scanProgress)}%</div>
                </div>
                
                <div className="h-2 bg-accent rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-gradient-to-r from-[#0EA5E9] to-[#0284C7]"
                    initial={{ width: 0 }}
                    animate={{ width: `${scanProgress}%` }}
                    transition={{ duration: 0.3 }}
                  />
                </div>
              </div>

              {/* Status */}
              <div className="flex items-center justify-center gap-3 p-4 rounded-lg bg-[#0EA5E9]/10 border border-[#0EA5E9]/20">
                <div className="w-2 h-2 rounded-full bg-[#0EA5E9] animate-pulse" />
                <span className="text-[#0EA5E9]">AI processing in progress...</span>
              </div>
            </div>
          </Card>
        </motion.div>
      )}

      {/* Info Cards */}
      {!isScanning && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="grid md:grid-cols-3 gap-6 mt-8"
        >
          <Card className="p-6 border-border">
            <div className="text-3xl mb-2">1.5s</div>
            <div className="text-sm text-muted-foreground">Average scan time</div>
          </Card>
          
          <Card className="p-6 border-border">
            <div className="text-3xl mb-2">89%</div>
            <div className="text-sm text-muted-foreground">AI accuracy rate</div>
          </Card>
          
          <Card className="p-6 border-border">
            <div className="text-3xl mb-2">10K+</div>
            <div className="text-sm text-muted-foreground">Samples analyzed</div>
          </Card>
        </motion.div>
      )}
    </div>
  );
}
