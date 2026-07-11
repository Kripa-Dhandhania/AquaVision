import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { ArrowLeft, Download, Share2, TrendingUp, AlertTriangle, CheckCircle, ShieldAlert } from "lucide-react";
import { Link, useParams } from "react-router";
import { useState } from "react";
import { motion } from "motion/react";

interface TdsDetails {
  score: number;
  label: string;
  badgeBg: string;
  badgeText: string;
  color: string;
  tdsRange: string;
  interpretation: string;
  sliderPos: number; // position on TDS scale (0-1000 mg/L)
  exactTds: number;
  description: string;
  recommendations: { text: string; safe: boolean }[];
  imageUrl: string;
  overlayParticles: { top: string; left: string; size: string; delay: string }[];
}

const tdsData: Record<string, TdsDetails> = {
  clean: {
    score: 94,
    label: "Clean",
    badgeBg: "bg-emerald-500/10",
    badgeText: "text-emerald-500",
    color: "#10B981",
    tdsRange: "0–150 mg/L",
    interpretation: "Low dissolved solids; generally good quality water.",
    sliderPos: 80, // 80 mg/L
    exactTds: 80,
    description: "This sample indicates high-quality water with very low levels of dissolved solids, making it safe for drinking and general household use.",
    recommendations: [
      { text: "Safe for direct consumption.", safe: true },
      { text: "TDS levels are in the ideal range.", safe: true },
      { text: "No filtration or chemical treatment is required.", safe: true }
    ],
    imageUrl: "https://images.unsplash.com/photo-1548839140-29a749e1cf4d?q=80&w=1080&auto=format&fit=crop",
    overlayParticles: []
  },
  turbid: {
    score: 62,
    label: "Turbid",
    badgeBg: "bg-amber-500/10",
    badgeText: "text-amber-500",
    color: "#F59E0B",
    tdsRange: "151–500 mg/L",
    interpretation: "Moderate dissolved solids; further testing is recommended.",
    sliderPos: 320, // 320 mg/L
    exactTds: 320,
    description: "This sample contains a moderate concentration of dissolved solids and particulate matter. Further testing or standard filtration is advised.",
    recommendations: [
      { text: "Standard filtration or boiling is recommended before drinking.", safe: false },
      { text: "Moderate suspended particles detected; investigate the water source.", safe: false },
      { text: "Schedule a laboratory check if used for long-term drinking.", safe: false }
    ],
    imageUrl: "https://images.unsplash.com/photo-1534447677768-be436bb09401?q=80&w=1000&auto=format&fit=crop",
    overlayParticles: [
      { top: "25%", left: "30%", size: "w-4 h-4", delay: "0s" },
      { top: "45%", left: "60%", size: "w-5 h-5", delay: "0.2s" },
      { top: "70%", left: "40%", size: "w-3 h-3", delay: "0.4s" },
      { top: "35%", left: "75%", size: "w-6 h-6", delay: "0.1s" }
    ]
  },
  polluted: {
    score: 28,
    label: "Highly Polluted",
    badgeBg: "bg-rose-500/10",
    badgeText: "text-rose-500",
    color: "#F43F5E",
    tdsRange: ">500 mg/L",
    interpretation: "High dissolved solids; unsuitable for drinking without treatment.",
    sliderPos: 720, // 720 mg/L
    exactTds: 720,
    description: "This sample shows extremely high dissolved solids and contaminants. It is hazardous for direct consumption and requires deep purification.",
    recommendations: [
      { text: "DO NOT DRINK this water without advanced purification (RO/UV).", safe: false },
      { text: "Immediate biological and chemical lab testing is required.", safe: false },
      { text: "Clean or service any filtration systems currently in use.", safe: false }
    ],
    imageUrl: "https://images.unsplash.com/photo-1518063319789-7217e6706b04?q=80&w=1000&auto=format&fit=crop",
    overlayParticles: [
      { top: "15%", left: "20%", size: "w-6 h-6", delay: "0s" },
      { top: "30%", left: "45%", size: "w-5 h-5", delay: "0.1s" },
      { top: "55%", left: "25%", size: "w-8 h-8", delay: "0.3s" },
      { top: "75%", left: "55%", size: "w-6 h-6", delay: "0.5s" },
      { top: "40%", left: "70%", size: "w-7 h-7", delay: "0.2s" },
      { top: "60%", left: "80%", size: "w-4 h-4", delay: "0.4s" },
      { top: "20%", left: "85%", size: "w-5 h-5", delay: "0.6s" }
    ]
  }
};

export function TdsResults() {
  const { category } = useParams<{ category: string }>();
  const [sliderPosition, setSliderPosition] = useState(50);

  const catKey = (category || "clean").toLowerCase();
  let dataKey = "clean";
  if (catKey.includes("turbid")) {
    dataKey = "turbid";
  } else if (catKey.includes("pollut")) {
    dataKey = "polluted";
  }

  const info = tdsData[dataKey];

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <Link to="/app/analysis" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-2 transition-colors">
            <ArrowLeft className="w-4 h-4 mr-1" /> Back to Analysis
          </Link>
          <h1 className="text-3xl font-semibold tracking-tight text-foreground">
            TDS Estimation Report
          </h1>
          <p className="text-sm text-muted-foreground">
            Sample analyzed on July 11, 2026 at 9:30 AM
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="border-border hover:bg-accent hover:text-accent-foreground">
            <Download className="w-4 h-4 mr-2" /> Download PDF
          </Button>
          <Button variant="outline" className="border-border hover:bg-accent hover:text-accent-foreground">
            <Share2 className="w-4 h-4 mr-2" /> Share
          </Button>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Summary and TDS score */}
        <div className="space-y-6 lg:col-span-1">
          {/* Water Quality Score Card */}
          <Card className="border border-border bg-card text-card-foreground shadow-sm">
            <CardHeader className="text-center pb-2">
              <CardTitle className="text-lg font-medium text-muted-foreground">Purity Index</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col items-center">
              {/* Circular Gauge */}
              <div className="relative w-48 h-48 mb-6">
                <svg className="w-full h-full transform -rotate-90">
                  <circle
                    cx="96"
                    cy="96"
                    r="80"
                    stroke="currentColor"
                    strokeWidth="12"
                    fill="none"
                    className="text-muted/20"
                  />
                  <motion.circle
                    cx="96"
                    cy="96"
                    r="80"
                    stroke={info.color}
                    strokeWidth="12"
                    fill="none"
                    strokeLinecap="round"
                    strokeDasharray={`${2 * Math.PI * 80}`}
                    initial={{ strokeDashoffset: 2 * Math.PI * 80 }}
                    animate={{ strokeDashoffset: 2 * Math.PI * 80 * (1 - info.score / 100) }}
                    transition={{ duration: 1.5, ease: "easeOut" }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <motion.div
                    className="text-5xl font-bold"
                    style={{ color: info.color }}
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5, delay: 0.3 }}
                  >
                    {info.score}
                  </motion.div>
                  <div className="text-xs text-muted-foreground uppercase font-semibold tracking-wider">Score</div>
                </div>
              </div>

              <Badge className={`px-4 py-1 text-sm font-medium border-0 mb-4 ${info.badgeBg} ${info.badgeText}`}>
                {info.label}
              </Badge>

              <p className="text-center text-sm text-muted-foreground px-2 leading-relaxed">
                {info.description}
              </p>
            </CardContent>
          </Card>

          {/* TDS Category Card */}
          <Card className="border border-border bg-card text-card-foreground shadow-sm">
            <CardContent className="p-6 space-y-4">
              <div className="text-center space-y-1">
                <div className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">Estimated TDS Range</div>
                <div className="text-3xl font-bold tracking-tight" style={{ color: info.color }}>
                  {info.tdsRange}
                </div>
              </div>
              
              <div className="border-t border-border pt-4 space-y-2">
                <div className="flex gap-2.5 items-start">
                  {dataKey === "clean" && <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />}
                  {dataKey === "turbid" && <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />}
                  {dataKey === "polluted" && <ShieldAlert className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />}
                  <div>
                    <h4 className="text-sm font-semibold text-foreground">Interpretation</h4>
                    <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                      {info.interpretation}
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: TDS Details, Slider, and Recommendations */}
        <div className="space-y-6 lg:col-span-2">
          
          {/* TDS Meter & Range Map */}
          <Card className="border border-border bg-card text-card-foreground shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg font-medium text-foreground">TDS Spectrum Range</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Spectrum Meter Bar */}
              <div className="space-y-4">
                <div className="relative h-4 rounded-full bg-gradient-to-r from-emerald-500 via-amber-500 to-rose-500">
                  {/* Pointer Marker */}
                  <motion.div
                    className="absolute -top-1 w-6 h-6 bg-background border-4 rounded-full shadow-md flex items-center justify-center -translate-x-1/2 cursor-default"
                    style={{ borderColor: info.color }}
                    initial={{ left: "0%" }}
                    animate={{ left: `${Math.min(100, (info.exactTds / 1000) * 100)}%` }}
                    transition={{ duration: 1.2, ease: "easeOut" }}
                  >
                    <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: info.color }} />
                  </motion.div>
                </div>
                
                {/* Scale Indicators */}
                <div className="flex justify-between text-xs text-muted-foreground px-1">
                  <span>0 mg/L (Pure)</span>
                  <span>150 mg/L</span>
                  <span>500 mg/L</span>
                  <span>1000+ mg/L (High)</span>
                </div>
              </div>

              {/* Range Reference Table */}
              <div className="grid grid-cols-3 gap-2 text-center text-xs border-t border-border pt-4">
                <div className={`p-2.5 rounded-lg transition-colors ${dataKey === 'clean' ? 'bg-emerald-500/10 border border-emerald-500/20' : 'bg-muted/30'}`}>
                  <div className="font-semibold text-emerald-500">Clean</div>
                  <div className="text-muted-foreground mt-0.5">0–150 mg/L</div>
                </div>
                <div className={`p-2.5 rounded-lg transition-colors ${dataKey === 'turbid' ? 'bg-amber-500/10 border border-amber-500/20' : 'bg-muted/30'}`}>
                  <div className="font-semibold text-amber-500">Turbid</div>
                  <div className="text-muted-foreground mt-0.5">151–500 mg/L</div>
                </div>
                <div className={`p-2.5 rounded-lg transition-colors ${dataKey === 'polluted' ? 'bg-rose-500/10 border border-rose-500/20' : 'bg-muted/30'}`}>
                  <div className="font-semibold text-rose-500">Polluted</div>
                  <div className="text-muted-foreground mt-0.5">&gt;500 mg/L</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Visual Analysis Slider */}
          <Card className="border border-border bg-card text-card-foreground shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg font-medium text-foreground">Visual Particulate Overlay</CardTitle>
              <p className="text-xs text-muted-foreground">
                Drag the slider to preview the AI-detected suspended particles overlay
              </p>
            </CardHeader>
            <CardContent>
              <div className="relative aspect-video rounded-xl overflow-hidden border border-border bg-black select-none">
                <div className="absolute inset-0 flex">
                  {/* Original Image */}
                  <div className="relative overflow-hidden h-full" style={{ width: `${sliderPosition}%` }}>
                    <img
                      src={info.imageUrl}
                      alt="Original Sample"
                      className="h-full w-full object-cover max-w-none animate-none"
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                    <div className="absolute bottom-3 left-3 px-2 py-1 bg-black/60 backdrop-blur-sm rounded text-[10px] uppercase font-semibold text-white tracking-wider font-sans">
                      Original Water
                    </div>
                  </div>

                  {/* AI Detection Overlay */}
                  <div className="flex-1 relative overflow-hidden h-full">
                    <img
                      src={info.imageUrl}
                      alt="AI Analysis"
                      className="h-full w-full object-cover max-w-none brightness-90 contrast-110"
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                    
                    {/* Render floating overlay particles based on class */}
                    {info.overlayParticles.map((part, idx) => (
                      <motion.div
                        key={idx}
                        className={`absolute rounded-full border border-white/40 bg-white/20 shadow-sm ${part.size}`}
                        style={{ top: part.top, left: part.left }}
                        animate={{
                          scale: [1, 1.2, 1],
                          opacity: [0.3, 0.7, 0.3],
                        }}
                        transition={{
                          duration: 3,
                          repeat: Infinity,
                          ease: "easeInOut",
                          delay: parseFloat(part.delay),
                        }}
                      />
                    ))}

                    <div className="absolute bottom-3 right-3 px-2 py-1 bg-black/60 backdrop-blur-sm rounded text-[10px] uppercase font-semibold text-white tracking-wider font-sans">
                      AI Particle Map
                    </div>
                  </div>
                </div>

                {/* Slider bar */}
                <div
                  className="absolute inset-y-0 w-1 bg-white cursor-ew-resize z-10 shadow-lg"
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
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 bg-white text-muted-foreground rounded-full shadow-md flex items-center justify-center border border-border">
                    <div className="flex gap-0.5">
                      <div className="w-0.5 h-3 bg-muted-foreground/60 rounded" />
                      <div className="w-0.5 h-3 bg-muted-foreground/60 rounded" />
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Recommendations Card */}
          <Card className="border-l-4 border-l-[#10B981] bg-gradient-to-br from-emerald-500/5 to-transparent border border-border shadow-sm" style={{ borderLeftColor: info.color }}>
            <CardHeader className="pb-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${info.color}20` }}>
                  <TrendingUp className="w-4 h-4" style={{ color: info.color }} />
                </div>
                <CardTitle className="text-lg font-medium text-foreground">Action Recommendations</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {info.recommendations.map((rec, idx) => (
                <div key={idx} className="flex gap-2 text-sm text-muted-foreground leading-relaxed items-center">
                  <span className="text-base font-semibold" style={{ color: info.color }}>
                    {rec.safe ? "✓" : "•"}
                  </span>
                  <span>{rec.text}</span>
                </div>
              ))}
            </CardContent>
          </Card>
          
        </div>
      </div>
    </div>
  );
}
