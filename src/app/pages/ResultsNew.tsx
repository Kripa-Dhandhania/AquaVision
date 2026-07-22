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

export function ResultsPage() {
  const { id } = useParams<{ id: string }>();
  const [sliderPosition, setSliderPosition] = useState(50);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<AnalysisResponse | null>(null);
  const [generatingPdf, setGeneratingPdf] = useState(false);
  const reportRef = useRef<HTMLDivElement>(null);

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
        ? new Date(data.analysed_at).toLocaleString()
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

      // ── Section: CV Metrics ──
      sectionHeader(pdf, "Computer Vision Metrics", y, margin, pageW);
      y += 8;
      const metrics = [
        ["Turbidity", `${data.features.turbidity} NTU`],
        ["Particle Count", `${data.features.particle_count}`],
        ["Suspended Solids", `${data.features.suspended_solids} mg/L`],
        ["Color Variance", `${data.features.color_variance} TCU`],
        ["Brightness", `${data.features.brightness}%`],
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
      pdf.text("Generated by AquaVision AI — Water Quality Intelligence Platform", pageW / 2, footerY + 9, { align: "center" });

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
    <div className="p-8" ref={reportRef}>
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl mb-2 tracking-tight font-semibold" style={{ letterSpacing: "-0.02em" }}>
              Analysis Results #{analysis_id}
            </h1>
            <p className="text-muted-foreground">
              Analyzed on {analysed_at ? new Date(analysed_at).toLocaleString() : new Date().toLocaleString()}
            </p>
          </div>
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={handleDownloadPdf}
              disabled={generatingPdf}
            >
              {generatingPdf ? (
                <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Generating...</>
              ) : (
                <><Download className="w-4 h-4 mr-2" />Download PDF</>
              )}
            </Button>
            <Link to="/app/analysis">
              <Button className="bg-gradient-to-r from-[#0EA5E9] to-[#0284C7]">
                <FlaskConical className="w-4 h-4 mr-2" />New Analysis
              </Button>
            </Link>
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
                <div className="relative w-48 h-48 mb-6">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle cx="96" cy="96" r="80" stroke="currentColor" strokeWidth="12" fill="none" className="text-muted/20" />
                    <motion.circle
                      cx="96" cy="96" r="80"
                      stroke={getScoreColor(score)}
                      strokeWidth="12" fill="none" strokeLinecap="round"
                      strokeDasharray={`${2 * Math.PI * 80}`}
                      initial={{ strokeDashoffset: 2 * Math.PI * 80 }}
                      animate={{ strokeDashoffset: 2 * Math.PI * 80 * (1 - score / 100) }}
                      transition={{ duration: 1.5, ease: "easeOut" }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <motion.div
                      className="text-5xl mb-1 font-bold"
                      style={{ color: getScoreColor(score) }}
                      initial={{ opacity: 0, scale: 0.5 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.5, delay: 0.5 }}
                    >
                      {score}
                    </motion.div>
                    <div className="text-sm text-muted-foreground">out of 100</div>
                  </div>
                </div>

                <Badge className="mb-4 px-4 py-1 text-sm font-semibold" style={{ backgroundColor: `${getScoreColor(score)}20`, color: getScoreColor(score), border: 0 }}>
                  {prediction.classification} · {getScoreLabel(score)}
                </Badge>
                <p className="text-center text-sm text-muted-foreground">
                  AI Confidence: <strong className="text-foreground">{prediction.confidence}%</strong>
                </p>
                <div className="w-full mt-4 p-3 rounded-lg bg-accent text-xs space-y-1">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Estimated TDS:</span>
                    <span className="font-semibold">{prediction.tds_min}–{prediction.tds_max} mg/L</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Category:</span>
                    <span className="font-semibold">{prediction.tds_category}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Details Grid */}
          <div className="lg:col-span-2 space-y-6">
            {/* Metrics */}
            <div className="grid md:grid-cols-3 gap-4">
              {[
                { label: "Turbidity (NTU)", value: features.turbidity, badge: features.turbidity < 1.0 ? "Clear" : features.turbidity < 5.0 ? "Slight" : "High", color: "#10B981" },
                { label: "Suspended Solids", value: `${features.suspended_solids} mg/L`, badge: `${features.particle_count} particles`, color: "#10B981" },
                { label: "Color Variance", value: `${features.color_variance} TCU`, badge: features.color_variance <= 5 ? "Minimal" : "Moderate", color: "#0EA5E9" },
              ].map((m) => (
                <Card key={m.label} className="border border-border">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium text-muted-foreground">{m.label}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl mb-1 font-semibold">{m.value}</div>
                    <Badge variant="secondary" style={{ backgroundColor: `${m.color}15`, color: m.color, border: 0 }}>{m.badge}</Badge>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Image Comparison */}
            <Card>
              <CardHeader>
                <CardTitle>Visual Analysis</CardTitle>
                <p className="text-sm text-muted-foreground mt-1">Drag the slider to compare original vs. CV overlay</p>
              </CardHeader>
              <CardContent>
                <div className="relative aspect-video rounded-xl overflow-hidden border border-border select-none">
                  <div className="absolute inset-0 flex">
                    <div className="relative overflow-hidden" style={{ width: `${sliderPosition}%` }}>
                      <img src={image_url} alt="Original" className="w-full h-full object-cover absolute inset-0" style={{ width: `${100 / (sliderPosition / 100)}%` }} />
                      <div className="absolute bottom-2 left-2 px-2 py-1 bg-black/60 backdrop-blur-sm rounded text-xs text-white">Uploaded Sample</div>
                    </div>
                    <div className="flex-1 relative overflow-hidden">
                      <img src={image_url} alt="AI Analysis" className="w-full h-full object-cover brightness-90 contrast-110" />
                      <div className="absolute top-1/4 left-1/3 w-8 h-8 border-2 border-[#0EA5E9] rounded-full animate-pulse" />
                      <div className="absolute top-1/2 right-1/4 w-6 h-6 border-2 border-[#10B981] rounded-full animate-pulse" style={{ animationDelay: "0.3s" }} />
                      <div className="absolute bottom-2 right-2 px-2 py-1 bg-black/60 backdrop-blur-sm rounded text-xs text-white">CV Overlay</div>
                    </div>
                  </div>
                  <div
                    className="absolute inset-y-0 w-1 bg-white shadow-lg cursor-ew-resize z-10"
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
                  <CardTitle>AI Recommendations</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                {prediction.recommendations.map((rec, idx) => (
                  <p key={idx} className="text-sm">{rec}</p>
                ))}
              </CardContent>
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
