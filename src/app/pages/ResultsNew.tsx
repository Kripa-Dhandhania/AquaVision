import { AppSidebar } from "../components/app-sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Download, Share2, TrendingUp } from "lucide-react";
import { Link } from "react-router";
import { ImageWithFallback } from "../components/figma/ImageWithFallback";
import { useState } from "react";
import { motion } from "motion/react";

export function ResultsPage() {
  const [sliderPosition, setSliderPosition] = useState(50);
  const score = 92;

  const getScoreColor = (score: number) => {
    if (score >= 90) return "#10B981";
    if (score >= 70) return "#0EA5E9";
    if (score >= 50) return "#F59E0B";
    return "#EF4444";
  };

  const getScoreLabel = (score: number) => {
    if (score >= 90) return "Excellent";
    if (score >= 70) return "Good";
    if (score >= 50) return "Fair";
    return "Poor";
  };

  return (
    <div className="flex min-h-screen">
      <AppSidebar />
      
      <main className="flex-1 ml-64 p-8">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl mb-2 tracking-tight" style={{ letterSpacing: '-0.02em', fontWeight: 600 }}>
              Analysis Results
            </h1>
            <p className="text-muted-foreground">
              Sample analyzed on June 24, 2026 at 2:45 PM
            </p>
          </div>
          <div className="flex gap-3">
            <Link to="/report/1">
              <Button variant="outline">
                <Download className="w-4 h-4 mr-2" />
                Download Report
              </Button>
            </Link>
            <Button variant="outline">
              <Share2 className="w-4 h-4 mr-2" />
              Share
            </Button>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Score Card */}
          <Card className="lg:col-span-1">
            <CardHeader>
              <CardTitle className="text-center">Water Quality Score</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col items-center">
                {/* Circular Gauge */}
                <div className="relative w-48 h-48 mb-6">
                  <svg className="w-full h-full transform -rotate-90">
                    {/* Background Circle */}
                    <circle
                      cx="96"
                      cy="96"
                      r="80"
                      stroke="currentColor"
                      strokeWidth="12"
                      fill="none"
                      className="text-muted/20"
                    />
                    {/* Progress Circle */}
                    <motion.circle
                      cx="96"
                      cy="96"
                      r="80"
                      stroke={getScoreColor(score)}
                      strokeWidth="12"
                      fill="none"
                      strokeLinecap="round"
                      strokeDasharray={`${2 * Math.PI * 80}`}
                      initial={{ strokeDashoffset: 2 * Math.PI * 80 }}
                      animate={{ strokeDashoffset: 2 * Math.PI * 80 * (1 - score / 100) }}
                      transition={{ duration: 1.5, ease: "easeOut" }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <motion.div
                      className="text-5xl mb-1"
                      style={{ fontWeight: 700, color: getScoreColor(score) }}
                      initial={{ opacity: 0, scale: 0.5 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.5, delay: 0.5 }}
                    >
                      {score}
                    </motion.div>
                    <div className="text-sm text-muted-foreground">out of 100</div>
                  </div>
                </div>

                <Badge
                  className="mb-4 px-4 py-1"
                  style={{ backgroundColor: `${getScoreColor(score)}20`, color: getScoreColor(score), border: 0 }}
                >
                  {getScoreLabel(score)}
                </Badge>

                <p className="text-center text-sm text-muted-foreground">
                  This water sample shows excellent quality with minimal contaminants detected.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Details Grid */}
          <div className="lg:col-span-2 space-y-6">
            {/* Contaminant Details */}
            <div className="grid md:grid-cols-3 gap-4">
              <Card className="border border-border">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Turbidity (NTU)
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl mb-1" style={{ fontWeight: 600 }}>
                    0.8
                  </div>
                  <Badge variant="secondary" className="bg-[#10B981]/10 text-[#10B981] border-0">
                    Clear
                  </Badge>
                </CardContent>
              </Card>

              <Card className="border border-border">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Suspended Solids
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl mb-1" style={{ fontWeight: 600 }}>
                    2.1 mg/L
                  </div>
                  <Badge variant="secondary" className="bg-[#10B981]/10 text-[#10B981] border-0">
                    Low
                  </Badge>
                </CardContent>
              </Card>

              <Card className="border border-border">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Color Variance
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl mb-1" style={{ fontWeight: 600 }}>
                    5 TCU
                  </div>
                  <Badge variant="secondary" className="bg-[#0EA5E9]/10 text-[#0EA5E9] border-0">
                    Minimal
                  </Badge>
                </CardContent>
              </Card>
            </div>

            {/* Image Comparison */}
            <Card>
              <CardHeader>
                <CardTitle>Visual Analysis</CardTitle>
                <p className="text-sm text-muted-foreground mt-1">
                  AI-detected particles and contaminants overlay
                </p>
              </CardHeader>
              <CardContent>
                <div className="relative aspect-video rounded-xl overflow-hidden border border-border">
                  <div className="absolute inset-0 flex">
                    {/* Original */}
                    <div
                      className="relative overflow-hidden"
                      style={{ width: `${sliderPosition}%` }}
                    >
                      <ImageWithFallback
                        src="https://images.unsplash.com/photo-1548839140-29a749e1cf4d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjbGVhbiUyMHdhdGVyJTIwZ2xhc3MlMjB0cmFuc3BhcmVudHxlbnwxfHx8fDE3ODIyODQ5NDN8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
                        alt="Original"
                        className="w-full h-full object-cover absolute inset-0"
                        style={{ width: `${100 / (sliderPosition / 100)}%` }}
                      />
                      <div className="absolute bottom-2 left-2 px-2 py-1 bg-black/60 backdrop-blur-sm rounded text-xs text-white">
                        Original
                      </div>
                    </div>
                    
                    {/* AI Overlay */}
                    <div className="flex-1 relative overflow-hidden">
                      <ImageWithFallback
                        src="https://images.unsplash.com/photo-1548839140-29a749e1cf4d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjbGVhbiUyMHdhdGVyJTIwZ2xhc3MlMjB0cmFuc3BhcmVudHxlbnwxfHx8fDE3ODIyODQ5NDN8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
                        alt="AI Analysis"
                        className="w-full h-full object-cover brightness-90 contrast-110"
                      />
                      {/* Mock overlay indicators */}
                      <div className="absolute top-1/4 left-1/3 w-8 h-8 border-2 border-[#0EA5E9] rounded-full animate-pulse" />
                      <div className="absolute top-1/2 right-1/4 w-6 h-6 border-2 border-[#10B981] rounded-full animate-pulse" style={{ animationDelay: '0.3s' }} />
                      <div className="absolute bottom-2 right-2 px-2 py-1 bg-black/60 backdrop-blur-sm rounded text-xs text-white">
                        AI Analysis
                      </div>
                    </div>
                  </div>

                  {/* Slider */}
                  <div
                    className="absolute inset-y-0 w-1 bg-white shadow-lg cursor-ew-resize z-10"
                    style={{ left: `${sliderPosition}%` }}
                    onMouseDown={(e) => {
                      const onMouseMove = (moveEvent: MouseEvent) => {
                        const rect = e.currentTarget.parentElement?.getBoundingClientRect();
                        if (rect) {
                          const newPosition = ((moveEvent.clientX - rect.left) / rect.width) * 100;
                          setSliderPosition(Math.max(0, Math.min(100, newPosition)));
                        }
                      };
                      const onMouseUp = () => {
                        document.removeEventListener("mousemove", onMouseMove);
                        document.removeEventListener("mouseup", onMouseUp);
                      };
                      document.addEventListener("mousemove", onMouseMove);
                      document.addEventListener("mouseup", onMouseUp);
                    }}
                  >
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 bg-white rounded-full shadow-lg flex items-center justify-center">
                      <div className="flex gap-0.5">
                        <div className="w-0.5 h-4 bg-muted-foreground rounded" />
                        <div className="w-0.5 h-4 bg-muted-foreground rounded" />
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Recommendations */}
            <Card className="bg-gradient-to-br from-[#10B981]/10 to-transparent border-[#10B981]/20">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-[#10B981]/20 flex items-center justify-center">
                    <TrendingUp className="w-4 h-4 text-[#10B981]" />
                  </div>
                  <CardTitle>Recommendations</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                <p className="text-sm">✓ Water quality is excellent and safe for consumption</p>
                <p className="text-sm">✓ No immediate treatment required</p>
                <p className="text-sm">✓ Continue monitoring with regular testing</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
