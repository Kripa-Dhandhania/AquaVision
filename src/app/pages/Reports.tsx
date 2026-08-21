import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { FileText, Download, Share2, Calendar, MapPin, Droplets, CheckCircle2, Loader2, AlertCircle, FlaskConical } from "lucide-react";
import { motion } from "motion/react";
import { useState, useEffect } from "react";
import jsPDF from "jspdf";
import { getStoredUser, getAnalysisHistory, getAnalysisResult, HistoryItem, AnalysisResponse } from "../services/api";
import { toast } from "sonner";
import { Link } from "react-router";
import { useDownloadLimit } from "../hooks/useDownloadLimit";

function formatDateString(dateStr?: string) {
  if (!dateStr) return new Date().toLocaleDateString();
  try {
    const cleanStr = dateStr.includes("T") ? dateStr : dateStr.replace(" ", "T");
    const date = new Date(cleanStr.endsWith("Z") ? cleanStr : `${cleanStr}Z`);
    const d = isNaN(date.getTime()) ? new Date(dateStr) : date;
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" });
  } catch {
    return dateStr;
  }
}

export function Reports() {
  const [historyItems, setHistoryItems] = useState<HistoryItem[]>([]);
  const [selectedReportId, setSelectedReportId] = useState<number | null>(null);
  const [reportDetail, setReportDetail] = useState<AnalysisResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);
  const [generatingId, setGeneratingId] = useState<number | null>(null);

  const user = getStoredUser();
  const { isPro, canDownload, downloadsUsed, downloadsLeft, dailyLimit, recordDownload } = useDownloadLimit();

  // Load real history from backend API
  useEffect(() => {
    async function loadReportsData() {
      try {
        setLoading(true);
        const data = await getAnalysisHistory();
        setHistoryItems(data);
        if (data.length > 0) {
          setSelectedReportId(data[0].id);
        }
      } catch (err) {
        console.error("Could not fetch reports history:", err);
      } finally {
        setLoading(false);
      }
    }
    loadReportsData();
  }, []);

  // Load details whenever selected report changes
  useEffect(() => {
    if (!selectedReportId) return;
    async function loadDetail() {
      try {
        setDetailLoading(true);
        const detail = await getAnalysisResult(selectedReportId!);
        setReportDetail(detail);
      } catch (err) {
        console.error("Failed to load report detail:", err);
      } finally {
        setDetailLoading(false);
      }
    }
    loadDetail();
  }, [selectedReportId]);

  const generateReportPDF = async (reportId: number) => {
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
    setGeneratingId(reportId);
    try {
      const data = await getAnalysisResult(reportId);
      const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
      const pageW = pdf.internal.pageSize.getWidth();
      const margin = 18;
      let y = 20;

      // Header
      pdf.setFillColor(15, 23, 42);
      pdf.rect(0, 0, pageW, 42, "F");
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(22);
      pdf.setFont("helvetica", "bold");
      pdf.text("AquaVision", margin, 18);
      pdf.setFontSize(11);
      pdf.setFont("helvetica", "normal");
      pdf.text("Water Quality Analysis Report", margin, 26);
      pdf.text(`Report ID: #${data.analysis_id}`, margin, 33);
      pdf.text(`Generated: ${formatDateString(data.analysed_at)}`, pageW - margin - 60, 26);
      if (user?.full_name) pdf.text(`User: ${user.full_name}`, pageW - margin - 60, 33);
      y = 54;

      // Score Banner
      const score = data.prediction?.score ?? 0;
      const scoreColor = score >= 80 ? [16, 185, 129] : score >= 60 ? [14, 165, 233] : [239, 68, 68];
      pdf.setFillColor(scoreColor[0], scoreColor[1], scoreColor[2]);
      pdf.roundedRect(margin, y, pageW - margin * 2, 24, 4, 4, "F");
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(20);
      pdf.setFont("helvetica", "bold");
      pdf.text(`WQS Score: ${score}/100`, pageW / 2, y + 11, { align: "center" });
      pdf.setFontSize(10);
      pdf.setFont("helvetica", "normal");
      pdf.text(`${data.prediction.classification} — Confidence: ${data.prediction.confidence}%`, pageW / 2, y + 19, { align: "center" });
      y += 32;

      // Sample Info Table
      pdf.setFillColor(241, 245, 249);
      pdf.roundedRect(margin, y, pageW - margin * 2, 14, 2, 2, "F");
      pdf.setTextColor(100, 116, 139);
      pdf.setFontSize(8);
      pdf.setFont("helvetica", "bold");
      pdf.text("SAMPLE FILE", margin + 4, y + 5);
      pdf.text("ANALYZED AT", margin + 70, y + 5);
      pdf.text("TDS RANGE", margin + 130, y + 5);

      pdf.setTextColor(15, 23, 42);
      pdf.setFontSize(9);
      pdf.setFont("helvetica", "normal");
      pdf.text(data.image_name || "Water Sample", margin + 4, y + 10);
      pdf.text(formatDateString(data.analysed_at), margin + 70, y + 10);
      pdf.text(`${data.prediction.tds_min}-${data.prediction.tds_max} mg/L`, margin + 130, y + 10);
      y += 20;

      // CV Metrics Table
      pdf.setFillColor(14, 165, 233, 15);
      pdf.rect(margin, y, pageW - margin * 2, 7, "F");
      pdf.setTextColor(14, 165, 233);
      pdf.setFontSize(10);
      pdf.setFont("helvetica", "bold");
      pdf.text("COMPUTER VISION METRICS", margin + 3, y + 5);
      y += 10;

      const metrics = [
        ["Turbidity Score", `${data.features.turbidity} NTU`, "< 4.0 NTU (WHO standard)"],
        ["Particle Count", `${data.features.particle_count} particles`, "< 10 particles"],
        ["Total Suspended Solids", `${data.features.suspended_solids} mg/L`, "< 50 mg/L"],
        ["Color Variance", `${data.features.color_variance} TCU`, "< 15 TCU"],
        ["Image Brightness", `${data.features.brightness}%`, "50% - 90%"]
      ];

      metrics.forEach(([name, val, std], i) => {
        const ry = y + i * 8;
        pdf.setFillColor(i % 2 === 0 ? 250 : 241, i % 2 === 0 ? 250 : 245, i % 2 === 0 ? 250 : 249);
        pdf.rect(margin, ry - 3, pageW - margin * 2, 7, "F");
        pdf.setTextColor(15, 23, 42);
        pdf.setFontSize(9);
        pdf.setFont("helvetica", "normal");
        pdf.text(name, margin + 4, ry + 2);
        pdf.setFont("helvetica", "bold");
        pdf.text(val, margin + 75, ry + 2);
        pdf.setFont("helvetica", "normal");
        pdf.setTextColor(100, 116, 139);
        pdf.text(std, margin + 135, ry + 2);
      });
      y += metrics.length * 8 + 6;

      // Recommendations
      pdf.setFillColor(14, 165, 233, 15);
      pdf.rect(margin, y, pageW - margin * 2, 7, "F");
      pdf.setTextColor(14, 165, 233);
      pdf.setFontSize(10);
      pdf.setFont("helvetica", "bold");
      pdf.text("ML RECOMMENDATIONS", margin + 3, y + 5);
      y += 10;

      data.prediction.recommendations.forEach((rec) => {
        pdf.setTextColor(15, 23, 42);
        pdf.setFontSize(9);
        pdf.setFont("helvetica", "normal");
        pdf.text(`\u2022  ${rec}`, margin + 2, y, { maxWidth: pageW - margin * 2 - 4 });
        y += 7;
      });
      y += 4;

      // Footer
      const footerY = pdf.internal.pageSize.getHeight() - 14;
      pdf.setFillColor(241, 245, 249);
      pdf.rect(0, footerY, pageW, 14, "F");
      pdf.setTextColor(148, 163, 184);
      pdf.setFontSize(8);
      pdf.text("Generated by AquaVision ML — Certified Water Quality Analysis Platform", pageW / 2, footerY + 9, { align: "center" });

      pdf.save(`AquaVision_Report_${data.analysis_id}_${Date.now()}.pdf`);
      toast.success("Certified PDF report downloaded!");
    } catch (e) {
      console.error(e);
      toast.error("Failed to generate PDF.");
    } finally {
      setGeneratingId(null);
    }
  };

  const selectedItem = historyItems.find(item => item.id === selectedReportId) || historyItems[0];

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200/60 dark:border-slate-800/80 pb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge className="bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20 font-semibold px-2.5 py-0.5 text-xs">
              PDF Export Center
            </Badge>
            <span className="text-xs text-muted-foreground">• Official compliance reports</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground font-heading">
            Certified Analysis <span className="gradient-text-ocean">Reports</span>
          </h1>
          <p className="text-muted-foreground text-sm mt-1">Review official diagnostic summaries and generate printable water quality certificates</p>
        </div>

        <Link to="/app/analysis">
          <Button className="shimmer-btn text-white font-semibold rounded-xl text-xs py-2.5 flex items-center gap-2 shadow-lg shadow-sky-500/20">
            <FlaskConical className="w-4 h-4" />
            New Water Scan
          </Button>
        </Link>
        {/* Download limit badge for free users */}
        {!isPro && (
          <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border ${
            downloadsLeft === 0
              ? "bg-red-500/10 border-red-500/30 text-red-500"
              : downloadsLeft <= 2
              ? "bg-amber-500/10 border-amber-500/30 text-amber-500"
              : "bg-sky-500/10 border-sky-500/20 text-sky-500"
          }`}>
            <Download className="w-3 h-3" />
            {downloadsLeft === 0 ? "Limit reached" : `${downloadsUsed}/${dailyLimit} downloads today`}
          </div>
        )}
      </div>

      {loading ? (
        <div className="p-16 flex flex-col items-center justify-center">
          <Loader2 className="w-10 h-10 text-sky-500 animate-spin mb-3" />
          <p className="text-xs font-semibold text-muted-foreground">Loading analysis reports...</p>
        </div>
      ) : historyItems.length === 0 ? (
        <Card className="glass-card p-12 text-center rounded-3xl">
          <AlertCircle className="w-12 h-12 text-sky-500 mx-auto mb-4" />
          <h3 className="text-xl font-bold font-heading mb-2">No Saved Reports Found</h3>
          <p className="text-xs text-muted-foreground mb-6 max-w-md mx-auto">
            You haven't performed any water quality analyses yet. Scan a sample to generate your first certified compliance document.
          </p>
          <Link to="/app/analysis">
            <Button className="shimmer-btn text-white font-semibold rounded-xl text-xs px-6 py-2.5">
              Start First Analysis
            </Button>
          </Link>
        </Card>
      ) : (
        <>
          {/* Report Preview */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
          >
            <Card className="glass-card rounded-3xl overflow-hidden border border-slate-200/80 dark:border-slate-800/80 shadow-xl">
              {/* Document Header */}
              <div className="bg-gradient-to-r from-slate-900 via-slate-950 to-sky-950 p-8 text-white border-b border-white/10 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />
                <div className="flex items-start justify-between mb-6 relative z-10">
                  <div className="flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center shadow-lg shadow-sky-500/30">
                      <Droplets className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold tracking-tight mb-0.5 font-heading">AquaVision Executive Report</h2>
                      <p className="text-slate-300 text-xs font-medium">Certified AI Water Quality Diagnostics</p>
                    </div>
                  </div>

                  <Badge className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-3 py-1 text-xs font-bold">
                    DB ID: #{selectedItem?.id}
                  </Badge>
                </div>

                <div className="grid grid-cols-3 gap-6 text-xs relative z-10">
                  <div>
                    <div className="text-slate-400 mb-0.5 font-medium">Document ID</div>
                    <div className="font-mono font-bold text-sky-400">#AQV-{selectedItem?.id || "101"}</div>
                  </div>
                  <div>
                    <div className="text-slate-400 mb-0.5 font-medium">Date Analyzed</div>
                    <div className="font-semibold text-slate-200">{formatDateString(selectedItem?.analysed_at)}</div>
                  </div>
                  <div>
                    <div className="text-slate-400 mb-0.5 font-medium">ML Classification</div>
                    <div className="font-bold text-sky-400">{selectedItem?.classification}</div>
                  </div>
                </div>
              </div>

              {/* Document Body */}
              {detailLoading ? (
                <div className="p-12 flex justify-center items-center">
                  <Loader2 className="w-8 h-8 text-sky-500 animate-spin" />
                </div>
              ) : reportDetail ? (
                <div className="p-8 space-y-8">
                  {/* Sample Information */}
                  <div>
                    <h3 className="text-sm font-bold text-foreground uppercase tracking-wider font-heading mb-4 border-b border-slate-200/60 dark:border-slate-800/80 pb-2">Sample Metadata</h3>
                    <div className="grid sm:grid-cols-2 gap-6">
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-lg bg-sky-500/10 text-sky-500 flex items-center justify-center shrink-0">
                          <MapPin className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="text-xs text-muted-foreground mb-0.5 font-medium">Sample Identifier</div>
                          <div className="font-bold text-xs text-foreground">{reportDetail.image_name || "Water Sample"}</div>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-lg bg-sky-500/10 text-sky-500 flex items-center justify-center shrink-0">
                          <Calendar className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="text-xs text-muted-foreground mb-0.5 font-medium">Timestamp</div>
                          <div className="font-bold text-xs text-foreground">{formatDateString(reportDetail.analysed_at)}</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Analysis Score Card */}
                  <div>
                    <h3 className="text-sm font-bold text-foreground uppercase tracking-wider font-heading mb-4 border-b border-slate-200/60 dark:border-slate-800/80 pb-2">Diagnostic Summary</h3>
                    <div className="bg-gradient-to-br from-sky-500/10 via-cyan-500/5 to-emerald-500/10 rounded-2xl p-6 border border-sky-500/20">
                      <div className="flex items-center gap-6 mb-6">
                        <div className="text-6xl font-extrabold text-emerald-500 font-heading">
                          {reportDetail.prediction.score}
                        </div>
                        <div>
                          <div className="text-xl font-bold text-foreground font-heading mb-0.5">
                            Water Quality Index Score (WQS)
                          </div>
                          <div className="text-xs text-muted-foreground font-medium">
                            {reportDetail.prediction.classification} • {reportDetail.prediction.confidence}% ML Model Confidence
                          </div>
                        </div>
                      </div>

                      <div className="grid sm:grid-cols-4 gap-4 pt-6 border-t border-slate-200/60 dark:border-slate-800/80 text-xs">
                        <div>
                          <div className="text-[11px] text-muted-foreground mb-1">Turbidity</div>
                          <div className="text-base font-extrabold text-foreground font-heading">{reportDetail.features.turbidity} NTU</div>
                        </div>
                        <div>
                          <div className="text-[11px] text-muted-foreground mb-1">Particles</div>
                          <div className="text-base font-extrabold text-foreground font-heading">{reportDetail.features.particle_count} count</div>
                        </div>
                        <div>
                          <div className="text-[11px] text-muted-foreground mb-1">Suspended Solids</div>
                          <div className="text-base font-extrabold text-foreground font-heading">{reportDetail.features.suspended_solids} mg/L</div>
                        </div>
                        <div>
                          <div className="text-[11px] text-muted-foreground mb-1">Estimated TDS</div>
                          <div className="text-base font-extrabold text-foreground font-heading">{reportDetail.prediction.tds_min}-{reportDetail.prediction.tds_max} mg/L</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Recommendations */}
                  <div>
                    <h3 className="text-sm font-bold text-foreground uppercase tracking-wider font-heading mb-4 border-b border-slate-200/60 dark:border-slate-800/80 pb-2">AI Diagnostic Protocol</h3>
                    <div className="space-y-2.5">
                      {reportDetail.prediction.recommendations.map((rec, idx) => (
                        <div key={idx} className="flex items-start gap-3 text-xs text-foreground font-medium">
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
                          <span>{rec}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : null}

              {/* Document Footer */}
              <div className="bg-slate-100/60 dark:bg-slate-900/60 p-6 border-t border-slate-200/60 dark:border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4">
                <p className="text-xs text-muted-foreground font-medium">
                  Verified database record ID: #{selectedItem?.id}
                </p>

                <Button
                  size="sm"
                  className="shimmer-btn text-white font-semibold rounded-xl text-xs py-2.5 px-5 flex items-center gap-2 shadow-lg shadow-sky-500/20"
                  onClick={() => generateReportPDF(selectedItem.id)}
                  disabled={generatingId === selectedItem.id || (!isPro && !canDownload)}
                >
                  <Download className="w-4 h-4" />
                  {generatingId === selectedItem.id
                    ? "Generating PDF..."
                    : (!isPro && !canDownload)
                    ? "Limit Reached"
                    : "Export Certified PDF"}
                </Button>
              </div>
            </Card>
          </motion.div>

          {/* Saved Reports List */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.15 }}
            className="space-y-4"
          >
            <h2 className="text-xl font-bold text-foreground font-heading">Available Saved Reports</h2>
            <div className="space-y-3">
              {historyItems.map((item, i) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: -15 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.25, delay: i * 0.04 }}
                >
                  <Card
                    onClick={() => setSelectedReportId(item.id)}
                    className={`glass-card p-5 rounded-2xl hover:border-sky-500/50 transition-all cursor-pointer ${selectedReportId === item.id ? "border-sky-500 bg-sky-500/10 shadow-lg shadow-sky-500/10" : ""}`}
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-4 flex-1">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center shrink-0 text-white shadow-md">
                          <FileText className="w-5 h-5" />
                        </div>

                        <div className="flex-1 overflow-hidden">
                          <h3 className="text-sm font-bold text-foreground font-heading truncate">
                            {item.image_name} <span className="text-xs font-mono text-sky-500">#{item.id}</span>
                          </h3>
                          <div className="flex items-center gap-4 text-xs text-muted-foreground mt-0.5">
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3.5 h-3.5 text-sky-500" />
                              {formatDateString(item.analysed_at)}
                            </span>
                            <span className="flex items-center gap-1 font-mono">
                              <Droplets className="w-3.5 h-3.5 text-emerald-500" />
                              {item.turbidity} NTU
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <div className="text-base font-extrabold text-foreground font-heading">{item.quality_score}</div>
                          <div className="text-[10px] font-bold text-muted-foreground uppercase">Score</div>
                        </div>

                        <Button
                          variant="outline"
                          size="sm"
                          className="h-8 rounded-lg text-xs"
                          onClick={(e) => {
                            e.stopPropagation();
                            generateReportPDF(item.id);
                          }}
                          disabled={generatingId === item.id || (!isPro && !canDownload)}
                          title={(!isPro && !canDownload) ? "Daily download limit reached" : "Download PDF"}
                        >
                          {generatingId === item.id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Download className="w-3.5 h-3.5" />
                          )}
                        </Button>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </>
      )}
    </div>
  );
}

