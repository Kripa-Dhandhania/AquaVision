import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Download, Share2, TrendingUp, Loader2, AlertTriangle, FlaskConical } from "lucide-react";
import { Link, useParams } from "react-router";
import { useState, useEffect, useRef } from "react";
import { motion } from "motion/react";
import { getAnalysisResult, AnalysisResponse } from "../services/api";
import { toast } from "sonner";
import jsPDF from "jspdf";
import { useDownloadLimit } from "../hooks/useDownloadLimit";

export function ResultsPage() {
  const { id } = useParams<{ id: string }>();
  const [sliderPosition, setSliderPosition] = useState(50);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<AnalysisResponse | null>(null);
  const [generatingPdf, setGeneratingPdf] = useState(false);
  const reportRef = useRef<HTMLDivElement>(null);
  const { isPro, canDownload, downloadsUsed, downloadsLeft, dailyLimit, recordDownload } = useDownloadLimit();

  useEffect(() => {
    async function loadResults() {
      try {
        setLoading(true);
        setError(null);
        const result = await getAnalysisResult(id || "1");
        setData(result);
      } catch (err: any) {
        setError(err.message || "Could not load analysis details");
      } finally {
        setLoading(false);
      }
    }
    loadResults();
  }, [id]);

  const score = data?.prediction?.score ?? 0;

  const getScoreColor = (s: number) => {
    if (s >= 85) return "#10B981";
    if (s >= 60) return "#0EA5E9";
    if (s >= 40) return "#F59E0B";
    return "#EF4444";
  };

  const getScoreLabel = (s: number) => {
    if (s >= 85) return "Excellent";
    if (s >= 60) return "Good";
    if (s >= 40) return "Fair";
    return "Poor";
  };

  const handleDownloadPdf = async () => {
    if (!data) return;
    if (!canDownload) {
      toast.error(`Daily download limit reached (${dailyLimit}/${dailyLimit}). Upgrade to Pro for unlimited downloads!`, {
        description: "Go to Settings → Subscription to upgrade.",
        duration: 5000,
      });
      return;
    }
    const allowed = recordDownload();
    if (!allowed) {
      toast.error("Daily download limit reached. Upgrade to Pro for unlimited downloads!");
      return;
    }
    setGeneratingPdf(true);
    try {
      const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
      const pageW = pdf.internal.pageSize.getWidth();
      const margin = 18;
      let y = 20;

      // ── Header ──
      pdf.setFillColor(15, 23, 42);
      pdf.rect(0, 0, pageW, 38, "F");
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(22);
      pdf.setFont("helvetica", "bold");
      pdf.text("AquaVision", margin, 18);
      pdf.setFontSize(10);
      pdf.setFont("helvetica", "normal");
      pdf.text("Water Quality Analysis Report", margin, 26);
      pdf.text(`Report ID: #${data.analysis_id}`, margin, 33);
      const dateStr = data.analysed_at
        ? new Date(data.analysed_at.replace(" ", "T")).toLocaleString()
        : new Date().toLocaleString();
      pdf.text(`Generated: ${dateStr}`, pageW - margin - 60, 26);
      y = 50;

      // ── Score Banner ──
      const scoreColorHex = getScoreColor(score);
      const rgb = hexToRgb(scoreColorHex);
      pdf.setFillColor(rgb.r, rgb.g, rgb.b);
      pdf.roundedRect(margin, y, pageW - margin * 2, 28, 4, 4, "F");
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(26);
      pdf.setFont("helvetica", "bold");
      pdf.text(`${score}/100`, pageW / 2, y + 12, { align: "center" });
      pdf.setFontSize(11);
      pdf.setFont("helvetica", "normal");
      pdf.text(
        `${data.prediction.classification}  —  ${getScoreLabel(score)}  —  Confidence: ${data.prediction.confidence}%`,
        pageW / 2,
        y + 22,
        { align: "center" }
      );
      y += 38;

      // ── Section: CV & ML Model Metrics ──
      sectionHeader(pdf, "ML Model & Computer Vision Metrics", y, margin, pageW);
      y += 8;
      const metrics = [
        ["Predicted pH", `${data.prediction.ph ?? 7.2} (${data.prediction.ph_status ?? 'Normal'})`],
        ["Predicted TDS", `${data.prediction.tds ?? 240} mg/L`],
        ["Temperature", `${data.prediction.temperature ?? 24.5} °C`],
        ["Turbidity", `${data.features.turbidity} NTU`],
        ["Particle Count", `${data.features.particle_count}`],
        ["Suspended Solids", `${data.features.suspended_solids} mg/L`],
      ];
      metrics.forEach(([label, value], i) => {
        const col = i % 2 === 0 ? margin : pageW / 2 + 2;
        const row = y + Math.floor(i / 2) * 10;
        pdf.setFillColor(241, 245, 249);
        pdf.roundedRect(col, row, pageW / 2 - margin - 2, 8, 2, 2, "F");
        pdf.setTextColor(100, 116, 139);
        pdf.setFontSize(8);
        pdf.setFont("helvetica", "normal");
        pdf.text(label, col + 3, row + 5.5);
        pdf.setTextColor(15, 23, 42);
        pdf.setFontSize(9);
        pdf.setFont("helvetica", "bold");
        pdf.text(value, col + pageW / 2 - margin - 5, row + 5.5, { align: "right" });
      });
      y += Math.ceil(metrics.length / 2) * 10 + 6;


      // ── Section: TDS Estimation ──
      sectionHeader(pdf, "TDS Estimation", y, margin, pageW);
      y += 8;
      pdf.setFillColor(241, 245, 249);
      pdf.roundedRect(margin, y, pageW - margin * 2, 20, 3, 3, "F");
      pdf.setTextColor(15, 23, 42);
      pdf.setFontSize(9);
      pdf.setFont("helvetica", "bold");
      pdf.text(`${data.prediction.tds_min} – ${data.prediction.tds_max} mg/L`, margin + 4, y + 7);
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(8);
      pdf.setTextColor(100, 116, 139);
      pdf.text(data.prediction.tds_category, margin + 4, y + 13);
      pdf.text(data.prediction.tds_remarks, margin + 4, y + 18, { maxWidth: pageW - margin * 2 - 8 });
      y += 28;

      // ── Section: Recommendations ──
      sectionHeader(pdf, "AI Recommendations", y, margin, pageW);
      y += 8;
      data.prediction.recommendations.forEach((rec, i) => {
        const clean = rec.replace(/[^\x20-\x7E]/g, "").trim();
        pdf.setFontSize(9);
        pdf.setFont("helvetica", "normal");
        pdf.setTextColor(15, 23, 42);
        pdf.text(`${i + 1}. ${clean}`, margin + 2, y, { maxWidth: pageW - margin * 2 - 4 });
        y += 8;
      });
      y += 4;

      // ── Section: Lab Tests ──
      if (data.prediction.lab_tests && data.prediction.lab_tests.length > 0) {
        sectionHeader(pdf, "Recommended Lab Tests", y, margin, pageW);
        y += 8;
        data.prediction.lab_tests.forEach((test) => {
          pdf.setFillColor(239, 246, 255);
          pdf.roundedRect(margin, y, pageW - margin * 2, 16, 2, 2, "F");
          pdf.setTextColor(14, 165, 233);
          pdf.setFontSize(9);
          pdf.setFont("helvetica", "bold");
          pdf.text(test.test_name, margin + 3, y + 6);
          pdf.setTextColor(100, 116, 139);
          pdf.setFont("helvetica", "normal");
          pdf.setFontSize(8);
          pdf.text(test.purpose, margin + 3, y + 12, { maxWidth: pageW - margin * 2 - 30 });
          const pCol = test.priority === "High" ? [239, 68, 68] : test.priority === "Medium" ? [245, 158, 11] : [16, 185, 129];
          pdf.setTextColor(pCol[0], pCol[1], pCol[2]);
          pdf.setFont("helvetica", "bold");
          pdf.text(test.priority, pageW - margin - 2, y + 6, { align: "right" });
          y += 20;
        });
      }

      // ── Footer ──
      pdf.setFillColor(241, 245, 249);
      const footerY = pdf.internal.pageSize.getHeight() - 14;
      pdf.rect(0, footerY, pageW, 14, "F");
      pdf.setTextColor(148, 163, 184);
      pdf.setFontSize(8);
      pdf.setFont("helvetica", "normal");
      pdf.text("Generated by AquaVision — Water Quality Intelligence Platform", pageW / 2, footerY + 9, { align: "center" });

      pdf.save(`AquaVision_Report_${data.analysis_id}_${Date.now()}.pdf`);
      toast.success("PDF report downloaded!");
    } catch (e) {
      console.error(e);
      toast.error("Failed to generate PDF.");
    } finally {
      setGeneratingPdf(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh]">
        <Loader2 className="w-12 h-12 text-[#0EA5E9] animate-spin mb-4" />
        <h2 className="text-xl font-medium">Fetching analysis results...</h2>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh]">
        <AlertTriangle className="w-12 h-12 text-destructive mb-4" />
        <h2 className="text-xl font-medium mb-2">Error Loading Analysis</h2>
        <p className="text-muted-foreground mb-6">{error || "No data available"}</p>
        <Link to="/app/analysis">
          <Button>Upload New Sample</Button>
        </Link>
      </div>
    );
  }

  const { features, prediction, image_url, analysed_at, analysis_id } = data;

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8" ref={reportRef}>
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200/60 dark:border-slate-800/80 pb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge className="bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20 font-semibold px-2.5 py-0.5 text-xs">
              Report Summary
            </Badge>
            <span className="text-xs text-muted-foreground">• ID: #{analysis_id}</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground font-heading">
            Water Purity <span className="gradient-text-ocean">Diagnosis</span>
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Scanned on {analysed_at ? new Date(analysed_at.replace(" ", "T")).toLocaleString() : new Date().toLocaleString()}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Download counter badge for free users */}
          {!isPro && (
            <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border ${
              downloadsLeft === 0
                ? "bg-red-500/10 border-red-500/30 text-red-500"
                : downloadsLeft <= 2
                ? "bg-amber-500/10 border-amber-500/30 text-amber-500"
                : "bg-sky-500/10 border-sky-500/20 text-sky-500"
            }`}>
              <Download className="w-3 h-3" />
              {downloadsLeft === 0 ? "Limit reached" : `${downloadsUsed}/${dailyLimit} today`}
            </div>
          )}
          <Button
            variant="outline"
            onClick={handleDownloadPdf}
            disabled={generatingPdf || (!isPro && !canDownload)}
            className="rounded-xl border-slate-300 dark:border-slate-700 font-semibold text-xs py-2.5"
          >
            {generatingPdf ? (
              <><Loader2 className="w-4 h-4 mr-2 animate-spin text-sky-500" />Generating Report...</>
            ) : (!isPro && !canDownload) ? (
              <><Download className="w-4 h-4 mr-2 text-red-400" />Limit Reached</>
            ) : (
              <><Download className="w-4 h-4 mr-2 text-sky-500" />Export PDF</>
            )}
          </Button>
          <Link to="/app/analysis">
            <Button className="shimmer-btn text-white font-semibold rounded-xl text-xs py-2.5 flex items-center gap-2 shadow-lg shadow-sky-500/20">
              <FlaskConical className="w-4 h-4" />
              New Scan
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Score Card */}
        <Card className="glass-card p-6 rounded-3xl lg:col-span-1 flex flex-col items-center text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />
          
          <h2 className="text-sm font-bold text-foreground font-heading tracking-wide uppercase mb-6">
            Overall Purity Index
          </h2>

          <div className="relative w-52 h-52 mb-6">
            <svg className="w-full h-full transform -rotate-90">
              <circle cx="104" cy="104" r="88" stroke="currentColor" strokeWidth="14" fill="none" className="text-slate-200/50 dark:text-slate-800/80" />
              <motion.circle
                cx="104" cy="104" r="88"
                stroke={getScoreColor(score)}
                strokeWidth="14" fill="none" strokeLinecap="round"
                strokeDasharray={`${2 * Math.PI * 88}`}
                initial={{ strokeDashoffset: 2 * Math.PI * 88 }}
                animate={{ strokeDashoffset: 2 * Math.PI * 88 * (1 - score / 100) }}
                transition={{ duration: 1.5, ease: "easeOut" }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <motion.div
                className="text-6xl font-extrabold font-heading tracking-tight"
                style={{ color: getScoreColor(score) }}
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: 0.4 }}
              >
                {score}
              </motion.div>
              <div className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mt-1">/ 100</div>
            </div>
          </div>

          <Badge className="mb-4 px-4 py-1.5 rounded-full text-xs font-bold shadow-sm" style={{ backgroundColor: `${getScoreColor(score)}18`, color: getScoreColor(score), border: `1px solid ${getScoreColor(score)}30` }}>
            {prediction.classification} • {prediction.purity_category || getScoreLabel(score)}
          </Badge>

          <p className="text-xs text-muted-foreground font-medium mb-6">
            Model Confidence Rating: <strong className="text-foreground">{prediction.confidence}%</strong>
          </p>

          <div className="w-full p-4 rounded-2xl bg-slate-100/70 dark:bg-slate-900/60 border border-slate-200/50 dark:border-slate-800/80 text-xs space-y-2 text-left">
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground font-medium">Predicted pH:</span>
              <span className="font-bold text-foreground font-mono">{prediction.ph ?? 7.2} ({prediction.ph_status ?? 'Normal pH'})</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground font-medium">Predicted TDS:</span>
              <span className="font-bold text-foreground font-mono">{prediction.tds ?? 240} mg/L</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground font-medium">Temperature:</span>
              <span className="font-bold text-foreground font-mono">{prediction.temperature ?? 24.5} °C</span>
            </div>
          </div>
        </Card>

        {/* Details Grid */}
        <div className="lg:col-span-2 space-y-6">
          {/* Parameter Metrics */}
          <div className="grid sm:grid-cols-3 gap-4">
            {[
              { label: "Predicted pH", value: `${prediction.ph ?? 7.2}`, badge: prediction.ph_status ?? "Normal pH", color: (prediction.ph ?? 7.2) >= 6.5 && (prediction.ph ?? 7.2) <= 8.5 ? "#10B981" : "#F59E0B" },
              { label: "Predicted TDS", value: `${prediction.tds ?? 240} mg/L`, badge: prediction.tds_status ?? "Low TDS", color: "#0EA5E9" },
              { label: "Temperature", value: `${prediction.temperature ?? 24.5} °C`, badge: "Ambient", color: "#6366F1" },
              { label: "Turbidity", value: `${features.turbidity} NTU`, badge: features.turbidity < 1.0 ? "Optimum" : features.turbidity < 5.0 ? "Moderate" : "Elevated", color: features.turbidity < 1.0 ? "#10B981" : "#F59E0B" },
              { label: "Suspended Solids", value: `${features.suspended_solids} mg/L`, badge: `${features.particle_count} particles`, color: "#0EA5E9" },
              { label: "Color Variance", value: `${features.color_variance} TCU`, badge: features.color_variance <= 5 ? "Minimal" : "Noticeable", color: "#10B981" },
            ].map((m) => (
              <Card key={m.label} className="glass-card p-5 rounded-2xl">
                <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">{m.label}</div>
                <div className="text-2xl font-extrabold text-foreground font-heading mb-2">{m.value}</div>
                <Badge variant="secondary" className="text-[11px] font-semibold" style={{ backgroundColor: `${m.color}15`, color: m.color, border: 0 }}>
                  {m.badge}
                </Badge>
              </Card>
            ))}
          </div>


          {/* Visual Analysis Slider */}
          <Card className="glass-card p-6 rounded-3xl">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-foreground font-heading">Computer Vision Visual Overlay</h3>
                <p className="text-xs text-muted-foreground">Drag boundary slider to inspect neural network detection masks</p>
              </div>
              <Badge variant="outline" className="text-xs text-sky-500 border-sky-500/30">
                Interactive Split
              </Badge>
            </div>

            <div className="relative aspect-video rounded-2xl overflow-hidden border border-slate-300 dark:border-slate-800 select-none shadow-inner">
              <div className="absolute inset-0 flex">
                <div className="relative overflow-hidden" style={{ width: `${sliderPosition}%` }}>
                  <img src={image_url} alt="Original" className="w-full h-full object-cover absolute inset-0" style={{ width: `${100 / (sliderPosition / 100)}%` }} />
                  <div className="absolute bottom-3 left-3 px-2.5 py-1 bg-slate-950/80 backdrop-blur-md rounded-lg text-[11px] font-semibold text-white border border-white/10">
                    Raw Photograph
                  </div>
                </div>
                <div className="flex-1 relative overflow-hidden bg-slate-950">
                  <img src={image_url} alt="AI Analysis" className="w-full h-full object-cover brightness-90 contrast-120" />
                  <div className="absolute top-1/4 left-1/3 w-9 h-9 border-2 border-sky-400 rounded-full animate-ping opacity-75" />
                  <div className="absolute top-1/2 right-1/4 w-7 h-7 border-2 border-emerald-400 rounded-full animate-ping opacity-75" style={{ animationDelay: "0.4s" }} />
                  <div className="absolute bottom-3 right-3 px-2.5 py-1 bg-slate-950/80 backdrop-blur-md rounded-lg text-[11px] font-semibold text-sky-400 border border-sky-500/30">
                    CV Feature Mask
                  </div>
                </div>
              </div>
              
              <div
                className="absolute inset-y-0 w-1 bg-sky-400 shadow-xl cursor-ew-resize z-10"
                style={{ left: `${sliderPosition}%` }}
                onMouseDown={(e) => {
                  const onMove = (ev: MouseEvent) => {
                    const rect = e.currentTarget.parentElement?.getBoundingClientRect();
                    if (rect) setSliderPosition(Math.max(0, Math.min(100, ((ev.clientX - rect.left) / rect.width) * 100)));
                  };
                  const onUp = () => { document.removeEventListener("mousemove", onMove); document.removeEventListener("mouseup", onUp); };
                  document.addEventListener("mousemove", onMove);
                  document.addEventListener("mouseup", onUp);
                }}
              >
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 bg-white dark:bg-slate-900 border-2 border-sky-500 rounded-full shadow-xl flex items-center justify-center">
                  <div className="flex gap-0.5">
                    <div className="w-0.5 h-3 bg-sky-500 rounded" />
                    <div className="w-0.5 h-3 bg-sky-500 rounded" />
                  </div>
                </div>
              </div>
            </div>
          </Card>

          {/* AI Recommendations */}
          <Card className="glass-card p-6 rounded-3xl border-emerald-500/30 bg-gradient-to-br from-emerald-500/5 via-transparent to-teal-500/5">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-500 flex items-center justify-center shadow-sm">
                <TrendingUp className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-foreground font-heading">AI Health & Filtration Recommendations</h3>
                <p className="text-xs text-muted-foreground">Actionable treatment protocol based on classification score</p>
              </div>
            </div>
            
            <div className="space-y-2.5 pl-2">
              {prediction.recommendations.map((rec, idx) => (
                <div key={idx} className="flex items-start gap-2.5 text-xs text-foreground font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                  <span>{rec}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}


// ── PDF Helpers ──
function hexToRgb(hex: string) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return { r, g, b };
}

function sectionHeader(pdf: jsPDF, title: string, y: number, margin: number, pageW: number) {
  pdf.setFillColor(14, 165, 233, 15);
  pdf.rect(margin, y, pageW - margin * 2, 7, "F");
  pdf.setTextColor(14, 165, 233);
  pdf.setFontSize(10);
  pdf.setFont("helvetica", "bold");
  pdf.text(title.toUpperCase(), margin + 3, y + 5);
}
