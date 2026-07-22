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
      pdf.text("AI RECOMMENDATIONS", margin + 3, y + 5);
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
      pdf.text("Generated by AquaVision AI — Certified Water Quality Analysis Platform", pageW / 2, footerY + 9, { align: "center" });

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
    <div className="p-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-8 flex items-start justify-between">
        <div>
          <h1 className="text-4xl text-foreground mb-2 font-semibold">Report Center</h1>
          <p className="text-muted-foreground">View and download real analysis reports from your backend database</p>
        </div>
        
        <Link to="/app/analysis">
          <Button className="bg-gradient-to-r from-[#0EA5E9] to-[#0284C7] hover:shadow-lg hover:shadow-[#0EA5E9]/30 transition-all">
            <FlaskConical className="w-4 h-4 mr-2" />
            New Analysis
          </Button>
        </Link>
      </div>

      {loading ? (
        <div className="p-16 flex flex-col items-center justify-center">
          <Loader2 className="w-10 h-10 text-[#0EA5E9] animate-spin mb-3" />
          <p className="text-muted-foreground">Loading analysis reports...</p>
        </div>
      ) : historyItems.length === 0 ? (
        <Card className="p-12 text-center border-border">
          <AlertCircle className="w-12 h-12 text-[#0EA5E9] mx-auto mb-4" />
          <h3 className="text-xl font-semibold mb-2">No Reports Found</h3>
          <p className="text-muted-foreground mb-6 max-w-md mx-auto">
            You haven't performed any water quality analyses yet. Upload a sample to generate your first certified report!
          </p>
          <Link to="/app/analysis">
            <Button className="bg-gradient-to-r from-[#0EA5E9] to-[#0284C7]">
              Start First Analysis
            </Button>
          </Link>
        </Card>
      ) : (
        <>
          {/* Report Preview */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-8"
          >
            <Card className="border-border overflow-hidden shadow-sm">
              {/* Document Header */}
              <div className="bg-gradient-to-r from-[#0F172A] to-[#1E293B] p-8 text-white border-b border-white/10">
                <div className="flex items-start justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <Droplets className="w-10 h-10 text-[#0EA5E9]" />
                    <div>
                      <h2 className="text-2xl font-bold tracking-tight mb-1">AquaVision Report</h2>
                      <p className="text-slate-300 text-sm">Certified Water Quality Analysis</p>
                    </div>
                  </div>
                  
                  <Badge className="bg-[#10B981] text-white border-none px-3 py-1 text-xs">
                    Database Record #{selectedItem?.id}
                  </Badge>
                </div>

                <div className="grid grid-cols-3 gap-6 text-sm">
                  <div>
                    <div className="text-slate-400 mb-1">Report ID</div>
                    <div className="font-mono">#AQV-{selectedItem?.id || "101"}</div>
                  </div>
                  <div>
                    <div className="text-slate-400 mb-1">Date Analyzed</div>
                    <div>{formatDateString(selectedItem?.analysed_at)}</div>
                  </div>
                  <div>
                    <div className="text-slate-400 mb-1">AI Classification</div>
                    <div className="font-semibold text-[#0EA5E9]">{selectedItem?.classification}</div>
                  </div>
                </div>
              </div>

              {/* Document Body */}
              {detailLoading ? (
                <div className="p-12 flex justify-center items-center">
                  <Loader2 className="w-8 h-8 text-[#0EA5E9] animate-spin" />
                </div>
              ) : reportDetail ? (
                <div className="p-8 bg-white text-slate-800 space-y-8">
                  {/* Sample Information */}
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900 mb-4 border-b pb-2">Sample Information</h3>
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="flex items-start gap-3">
                        <MapPin className="w-5 h-5 text-[#0EA5E9] mt-0.5" />
                        <div>
                          <div className="text-sm text-slate-500 mb-0.5">Sample Name</div>
                          <div className="font-medium text-slate-900">{reportDetail.image_name || "Water Sample"}</div>
                        </div>
                      </div>
                      
                      <div className="flex items-start gap-3">
                        <Calendar className="w-5 h-5 text-[#0EA5E9] mt-0.5" />
                        <div>
                          <div className="text-sm text-slate-500 mb-0.5">Timestamp</div>
                          <div className="font-medium text-slate-900">{formatDateString(reportDetail.analysed_at)}</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Analysis Score Card */}
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900 mb-4 border-b pb-2">Analysis Summary</h3>
                    <div className="bg-gradient-to-br from-[#0EA5E9]/10 to-[#10B981]/10 rounded-xl p-6 border border-[#0EA5E9]/20">
                      <div className="flex items-center gap-6 mb-6">
                        <div className="text-6xl font-bold text-[#10B981]">
                          {reportDetail.prediction.score}
                        </div>
                        <div>
                          <div className="text-2xl font-bold text-slate-900 mb-1">
                            Water Quality Score (WQS)
                          </div>
                          <div className="text-slate-600 font-medium">
                            {reportDetail.prediction.classification} · {reportDetail.prediction.confidence}% AI Confidence
                          </div>
                        </div>
                      </div>
                      
                      <div className="grid md:grid-cols-4 gap-4 pt-6 border-t border-slate-200 text-sm">
                        <div>
                          <div className="text-xs text-slate-500 mb-1">Turbidity</div>
                          <div className="text-lg font-bold text-slate-900">{reportDetail.features.turbidity} NTU</div>
                        </div>
                        <div>
                          <div className="text-xs text-slate-500 mb-1">Particles</div>
                          <div className="text-lg font-bold text-slate-900">{reportDetail.features.particle_count} count</div>
                        </div>
                        <div>
                          <div className="text-xs text-slate-500 mb-1">Suspended Solids</div>
                          <div className="text-lg font-bold text-slate-900">{reportDetail.features.suspended_solids} mg/L</div>
                        </div>
                        <div>
                          <div className="text-xs text-slate-500 mb-1">Estimated TDS</div>
                          <div className="text-lg font-bold text-slate-900">{reportDetail.prediction.tds_min}-{reportDetail.prediction.tds_max} mg/L</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Recommendations */}
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900 mb-4 border-b pb-2">AI Diagnostic Conclusions</h3>
                    <div className="space-y-3">
                      {reportDetail.prediction.recommendations.map((rec, idx) => (
                        <div key={idx} className="flex items-start gap-3">
                          <CheckCircle2 className="w-5 h-5 text-[#10B981] mt-0.5 flex-shrink-0" />
                          <p className="text-slate-700 text-sm">{rec}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Signature Section */}
                  <div className="border-t border-slate-200 pt-6">
                    <div className="flex items-end justify-between">
                      <div>
                        <div className="text-xs text-slate-400 mb-1">Analyzed System</div>
                        <div className="font-semibold text-slate-800 text-sm">AquaVision Machine Learning Engine v2.0</div>
                        <div className="text-xs text-slate-400">OpenCV & Scikit-Learn Pipeline</div>
                      </div>
                      
                      <div className="text-right">
                        <div className="w-32 h-10 border-b-2 border-slate-400 mb-1 font-mono text-xs text-slate-400 flex items-end justify-center">
                          VERIFIED_DB
                        </div>
                        <div className="text-xs text-slate-400">Digital Record Verification</div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : null}

              {/* Document Footer */}
              <div className="bg-slate-50 p-6 border-t border-border flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                  Generated directly from recorded database analysis metrics
                </p>
                
                <div className="flex items-center gap-3">
                  <Button 
                    size="sm"
                    className="bg-gradient-to-r from-[#0EA5E9] to-[#0284C7] hover:shadow-lg hover:shadow-[#0EA5E9]/30 transition-all"
                    onClick={() => generateReportPDF(selectedItem.id)}
                    disabled={generatingId === selectedItem.id}
                  >
                    <Download className="w-4 h-4 mr-2" />
                    {generatingId === selectedItem.id ? "Generating PDF..." : "Download Certified PDF"}
                  </Button>
                </div>
              </div>
            </Card>
          </motion.div>

          {/* Recent Reports List */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <h2 className="text-2xl text-foreground mb-6 font-semibold">Saved Analysis Reports</h2>
            <div className="space-y-4">
              {historyItems.map((item, i) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: i * 0.05 }}
                >
                  <Card 
                    onClick={() => setSelectedReportId(item.id)}
                    className={`p-6 border-border hover:shadow-lg transition-all cursor-pointer ${
                      selectedReportId === item.id ? "ring-2 ring-[#0EA5E9] bg-accent/40" : ""
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4 flex-1">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#0EA5E9] to-[#0284C7] flex items-center justify-center flex-shrink-0">
                          <FileText className="w-6 h-6 text-white" />
                        </div>
                        
                        <div className="flex-1">
                          <h3 className="text-lg font-semibold text-foreground mb-1">
                            {item.image_name} <span className="text-sm font-mono text-muted-foreground">#{item.id}</span>
                          </h3>
                          <div className="flex items-center gap-6 text-sm text-muted-foreground">
                            <div className="flex items-center gap-2">
                              <Calendar className="w-4 h-4 text-[#0EA5E9]" />
                              {formatDateString(item.analysed_at)}
                            </div>
                            <div className="flex items-center gap-2">
                              <Droplets className="w-4 h-4 text-[#10B981]" />
                              {item.turbidity} NTU
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <div className="text-2xl font-bold text-foreground mb-0.5">{item.quality_score}</div>
                          <div className="text-xs text-muted-foreground">WQS Score</div>
                        </div>
                        
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            generateReportPDF(item.id);
                          }}
                          disabled={generatingId === item.id}
                        >
                          {generatingId === item.id ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Download className="w-4 h-4" />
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
