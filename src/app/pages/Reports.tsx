import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { FileText, Download, Share2, Calendar, MapPin, Droplets, CheckCircle2 } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import jsPDF from "jspdf";
import { getStoredUser } from "../services/api";
import { toast } from "sonner";

const mockReports = [
  { 
    id: 1, 
    title: "Municipal Water Quality Assessment", 
    date: "2026-06-24",
    location: "Downtown District",
    samples: 12,
    avgScore: 87,
    status: "completed"
  },
  { 
    id: 2, 
    title: "Well Water Analysis Report", 
    date: "2026-06-20",
    location: "Rural Area B",
    samples: 5,
    avgScore: 76,
    status: "completed"
  },
  { 
    id: 3, 
    title: "River Contamination Study", 
    date: "2026-06-15",
    location: "Riverside Park",
    samples: 8,
    avgScore: 52,
    status: "completed"
  },
];

export function Reports() {
  const [generatingId, setGeneratingId] = useState<number | null>(null);
  const user = getStoredUser();

  const generateReportPDF = async (report: typeof mockReports[0]) => {
    setGeneratingId(report.id);
    try {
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
      pdf.text(`Generated: ${new Date().toLocaleString()}`, pageW - margin - 55, 26);
      if (user?.full_name) pdf.text(`Requested by: ${user.full_name}`, margin, 33);
      y = 54;

      // Title
      pdf.setFillColor(14, 165, 233, 20);
      pdf.roundedRect(margin, y, pageW - margin * 2, 16, 3, 3, "F");
      pdf.setTextColor(14, 165, 233);
      pdf.setFontSize(13);
      pdf.setFont("helvetica", "bold");
      pdf.text(report.title, margin + 4, y + 10);
      y += 24;

      // Info Grid
      pdf.setTextColor(100, 116, 139);
      pdf.setFontSize(9);
      pdf.setFont("helvetica", "normal");
      pdf.text("DATE", margin, y);
      pdf.text("LOCATION", margin + 50, y);
      pdf.text("SAMPLES", margin + 110, y);
      pdf.text("AVG SCORE", margin + 155, y);
      y += 5;
      pdf.setTextColor(15, 23, 42);
      pdf.setFontSize(11);
      pdf.setFont("helvetica", "bold");
      pdf.text(report.date, margin, y);
      pdf.text(report.location, margin + 50, y);
      pdf.text(String(report.samples), margin + 110, y);
      const scoreColor = report.avgScore >= 85 ? [16, 185, 129] : report.avgScore >= 60 ? [14, 165, 233] : [245, 158, 11];
      pdf.setTextColor(scoreColor[0], scoreColor[1], scoreColor[2]);
      pdf.text(`${report.avgScore}/100`, margin + 155, y);
      y += 14;

      // Metrics Table
      pdf.setFillColor(241, 245, 249);
      pdf.rect(margin, y, pageW - margin * 2, 42, "F");
      pdf.setTextColor(100, 116, 139);
      pdf.setFontSize(8);
      pdf.setFont("helvetica", "bold");
      pdf.text("PARAMETER", margin + 4, y + 8);
      pdf.text("RESULT", margin + 70, y + 8);
      pdf.text("STANDARD", margin + 120, y + 8);
      pdf.text("STATUS", margin + 160, y + 8);
      const metrics = [
        { name: "Turbidity", result: "2.3 NTU", standard: "< 4 NTU", status: "PASS" },
        { name: "Suspended Solids", result: "12 mg/L", standard: "< 50 mg/L", status: "PASS" },
        { name: "Color Variance", result: "18 TCU", standard: "< 15 TCU", status: "WARN" },
      ];
      metrics.forEach((m, i) => {
        const ry = y + 14 + i * 9;
        pdf.setFont("helvetica", "normal");
        pdf.setTextColor(15, 23, 42);
        pdf.text(m.name, margin + 4, ry);
        pdf.text(m.result, margin + 70, ry);
        pdf.text(m.standard, margin + 120, ry);
        pdf.setTextColor(m.status === "PASS" ? 16 : 245, m.status === "PASS" ? 185 : 158, m.status === "PASS" ? 129 : 11);
        pdf.setFont("helvetica", "bold");
        pdf.text(m.status, margin + 160, ry);
      });
      y += 52;

      // Conclusions
      pdf.setTextColor(14, 165, 233);
      pdf.setFontSize(11);
      pdf.setFont("helvetica", "bold");
      pdf.text("CONCLUSIONS", margin, y);
      y += 7;
      const conclusions = [
        "Water sample meets WHO drinking water quality standards.",
        "No harmful contaminants detected above threshold levels.",
        "Minor color variance observed; optional filtration recommended.",
      ];
      conclusions.forEach((c) => {
        pdf.setTextColor(15, 23, 42);
        pdf.setFontSize(9);
        pdf.setFont("helvetica", "normal");
        pdf.text(`\u2022  ${c}`, margin + 2, y, { maxWidth: pageW - margin * 2 - 4 });
        y += 8;
      });

      // Footer
      const footerY = pdf.internal.pageSize.getHeight() - 14;
      pdf.setFillColor(241, 245, 249);
      pdf.rect(0, footerY, pageW, 14, "F");
      pdf.setTextColor(148, 163, 184);
      pdf.setFontSize(8);
      pdf.text("Generated by AquaVision AI — Water Quality Intelligence Platform", pageW / 2, footerY + 9, { align: "center" });

      pdf.save(`AquaVision_${report.title.replace(/\s+/g, "_")}_${Date.now()}.pdf`);
      toast.success("PDF downloaded!");
    } catch (e) {
      toast.error("Failed to generate PDF.");
    } finally {
      setGeneratingId(null);
    }
  };

  return (
    <div className="p-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-8 flex items-start justify-between">
        <div>
          <h1 className="text-4xl text-foreground mb-2">Report Center</h1>
          <p className="text-muted-foreground">Generate and download professional water quality reports</p>
        </div>
        
        <Button className="bg-gradient-to-r from-[#0EA5E9] to-[#0284C7] hover:shadow-lg hover:shadow-[#0EA5E9]/30 transition-all">
          <FileText className="w-4 h-4 mr-2" />
          New Report
        </Button>
      </div>


      {/* Report Preview */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-8"
      >
        <Card className="border-border overflow-hidden">
          {/* Document Header */}
          <div className="bg-gradient-to-r from-[#0F172A] to-[#1E293B] p-8 text-white border-b border-white/10">
            <div className="flex items-start justify-between mb-6">
              <div className="flex items-center gap-3">
                <Droplets className="w-12 h-12 text-[#0EA5E9]" />
                <div>
                  <h2 className="text-2xl mb-1">AquaVision</h2>
                  <p className="text-slate-300 text-sm">Water Quality Analysis Report</p>
                </div>
              </div>
              
              <Badge className="bg-[#10B981] text-white border-none">Certified</Badge>
            </div>

            <div className="grid grid-cols-3 gap-6 text-sm">
              <div>
                <div className="text-slate-400 mb-1">Report ID</div>
                <div className="font-mono">#WQ-2026-1847</div>
              </div>
              <div>
                <div className="text-slate-400 mb-1">Date Issued</div>
                <div>June 24, 2026</div>
              </div>
              <div>
                <div className="text-slate-400 mb-1">Valid Until</div>
                <div>September 24, 2026</div>
              </div>
            </div>
          </div>

          {/* Document Body */}
          <div className="p-8 bg-white">
            <div className="mb-8">
              <h3 className="text-xl text-foreground mb-4">Sample Information</h3>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-[#0EA5E9] mt-0.5" />
                  <div>
                    <div className="text-sm text-muted-foreground mb-1">Location</div>
                    <div className="text-foreground">Kitchen Tap, Main Building</div>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <Calendar className="w-5 h-5 text-[#0EA5E9] mt-0.5" />
                  <div>
                    <div className="text-sm text-muted-foreground mb-1">Collection Date</div>
                    <div className="text-foreground">June 24, 2026, 14:30</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mb-8">
              <h3 className="text-xl text-foreground mb-4">Analysis Results</h3>
              <div className="bg-gradient-to-br from-[#0EA5E9]/10 to-[#10B981]/10 rounded-xl p-6 border border-[#0EA5E9]/20">
                <div className="flex items-center gap-4 mb-6">
                  <div className="text-6xl text-[#10B981]">82</div>
                  <div>
                    <div className="text-2xl text-foreground mb-1">Water Quality Score</div>
                    <div className="text-muted-foreground">Good - Safe for consumption</div>
                  </div>
                </div>
                
                <div className="grid md:grid-cols-3 gap-4 pt-6 border-t border-border">
                  <div>
                    <div className="text-sm text-muted-foreground mb-1">Turbidity</div>
                    <div className="text-xl text-foreground">2.3 NTU</div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground mb-1">Suspended Solids</div>
                    <div className="text-xl text-foreground">12 mg/L</div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground mb-1">Color Variance</div>
                    <div className="text-xl text-foreground">18 TCU</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mb-8">
              <h3 className="text-xl text-foreground mb-4">Conclusions</h3>
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#10B981] mt-0.5 flex-shrink-0" />
                  <p className="text-foreground">
                    Water sample meets WHO drinking water quality standards
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#10B981] mt-0.5 flex-shrink-0" />
                  <p className="text-foreground">
                    No harmful contaminants detected above threshold levels
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#10B981] mt-0.5 flex-shrink-0" />
                  <p className="text-foreground">
                    Minor color variance observed; optional filtration recommended for aesthetic purposes
                  </p>
                </div>
              </div>
            </div>

            {/* Signature Section */}
            <div className="border-t border-border pt-6">
              <div className="flex items-end justify-between">
                <div>
                  <div className="text-sm text-muted-foreground mb-2">Analyzed by</div>
                  <div className="text-foreground">AquaVision AI System v2.1</div>
                  <div className="text-sm text-muted-foreground">ISO 17025 Compliant</div>
                </div>
                
                <div className="text-right">
                  <div className="w-32 h-16 border-b-2 border-foreground mb-2"></div>
                  <div className="text-sm text-muted-foreground">Digital Signature</div>
                </div>
              </div>
            </div>
          </div>

          {/* Document Footer */}
          <div className="bg-slate-50 p-6 border-t border-border flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              This report is generated using AI-powered water analysis technology
            </p>
            
            <div className="flex items-center gap-3">
              <Button variant="outline" size="sm">
                <Share2 className="w-4 h-4 mr-2" />
                Share
              </Button>
              <Button 
                size="sm"
                className="bg-gradient-to-r from-[#0EA5E9] to-[#0284C7] hover:shadow-lg hover:shadow-[#0EA5E9]/30 transition-all"
                onClick={() => generateReportPDF(mockReports[0])}
                disabled={generatingId === mockReports[0].id}
              >
                <Download className="w-4 h-4 mr-2" />
                {generatingId === mockReports[0].id ? "Generating..." : "Download PDF"}
              </Button>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Report History */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <h2 className="text-2xl text-foreground mb-6">Recent Reports</h2>
        <div className="space-y-4">
          {mockReports.map((report, i) => (
            <motion.div
              key={report.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: 0.3 + i * 0.1 }}
            >
              <Card className="p-6 border-border hover:shadow-lg transition-shadow cursor-pointer">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4 flex-1">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#0EA5E9] to-[#0284C7] flex items-center justify-center flex-shrink-0">
                      <FileText className="w-6 h-6 text-white" />
                    </div>
                    
                    <div className="flex-1">
                      <h3 className="text-lg text-foreground mb-2">{report.title}</h3>
                      <div className="flex items-center gap-6 text-sm text-muted-foreground">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4" />
                          {report.date}
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4" />
                          {report.location}
                        </div>
                        <div className="flex items-center gap-2">
                          <Droplets className="w-4 h-4" />
                          {report.samples} samples
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className="text-2xl text-foreground mb-1">{report.avgScore}</div>
                      <div className="text-xs text-muted-foreground">Avg Score</div>
                    </div>
                    
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => generateReportPDF(report)}
                      disabled={generatingId === report.id}
                    >
                      <Download className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
