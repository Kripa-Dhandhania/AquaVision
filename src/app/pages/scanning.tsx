import { AppSidebar } from "../components/app-sidebar";
import { Card } from "../components/ui/card";
import { Progress } from "../components/ui/progress";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { motion } from "motion/react";

export function ScanningPage() {
  const navigate = useNavigate();
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("Initializing scan...");

  useEffect(() => {
    const stages = [
      { progress: 20, status: "Detecting particles...", delay: 300 },
      { progress: 45, status: "Measuring opacity...", delay: 600 },
      { progress: 70, status: "Analyzing turbidity...", delay: 900 },
      { progress: 90, status: "Calculating WQS...", delay: 1200 },
      { progress: 100, status: "Analysis complete!", delay: 1500 },
    ];

    stages.forEach((stage, index) => {
      setTimeout(() => {
        setProgress(stage.progress);
        setStatus(stage.status);
        
        if (stage.progress === 100) {
          setTimeout(() => {
            navigate("/results/1");
          }, 500);
        }
      }, stage.delay);
    });
  }, [navigate]);

  return (
    <div className="flex min-h-screen">
      <AppSidebar />
      
      <main className="flex-1 ml-64 p-8 flex items-center justify-center">
        <Card className="w-full max-w-2xl p-12">
          <div className="text-center space-y-8">
            {/* Animation */}
            <div className="relative h-64 flex items-center justify-center">
              <div className="relative w-48 h-48">
                {/* Outer Ring */}
                <motion.div
                  className="absolute inset-0 rounded-full border-4 border-[#0EA5E9]/20"
                  animate={{
                    scale: [1, 1.2, 1],
                    opacity: [0.5, 0.2, 0.5],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                />
                
                {/* Middle Ring */}
                <motion.div
                  className="absolute inset-4 rounded-full border-4 border-[#0EA5E9]/40"
                  animate={{
                    scale: [1, 1.15, 1],
                    opacity: [0.6, 0.3, 0.6],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: 0.2,
                  }}
                />
                
                {/* Inner Circle */}
                <motion.div
                  className="absolute inset-8 rounded-full bg-gradient-to-br from-[#0EA5E9] to-[#10B981] flex items-center justify-center"
                  animate={{
                    scale: [1, 1.05, 1],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: 0.4,
                  }}
                >
                  <svg
                    className="w-16 h-16 text-white"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"
                    />
                  </svg>
                </motion.div>

                {/* Scanning Line */}
                <motion.div
                  className="absolute left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-white to-transparent"
                  animate={{
                    top: ["0%", "100%"],
                  }}
                  transition={{
                    duration: 1.5,
                    repeat: Infinity,
                    ease: "linear",
                  }}
                />
              </div>
            </div>

            {/* Status */}
            <div className="space-y-4">
              <motion.h2
                className="text-2xl tracking-tight"
                style={{ letterSpacing: '-0.02em', fontWeight: 600 }}
                key={status}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                {status}
              </motion.h2>
              
              <Progress value={progress} className="h-2" />
              
              <p className="text-sm text-muted-foreground">
                {progress}% Complete
              </p>
            </div>

            {/* Info */}
            <p className="text-xs text-muted-foreground max-w-md mx-auto">
              Our AI engine is analyzing your water sample using advanced computer vision techniques
              to detect contaminants, measure turbidity, and calculate the Water Quality Score.
            </p>
          </div>
        </Card>
      </main>
    </div>
  );
}
