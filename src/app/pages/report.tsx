import { AppSidebar } from "../components/app-sidebar";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Download, Printer, Share2, Droplets, CheckCircle2, Shield } from "lucide-react";
import { ImageWithFallback } from "../components/figma/ImageWithFallback";
import { motion } from "motion/react";

export function ReportPage() {
  const testResults = [
    { label: "Turbidity (NTU)", desc: "Measure of water clarity", value: "0.8", status: "Clear", color: "emerald" },
    { label: "Suspended Solids (mg/L)", desc: "Particulate matter concentration", value: "2.1", status: "Low", color: "emerald" },
    { label: "Colorimetric Variance (TCU)", desc: "True color units measurement", value: "5", status: "Minimal", color: "sky" },
    { label: "Particle Density (ppm)", desc: "AI-estimated total particles", value: "14", status: "Low", color: "emerald" },
  ];

  return (
    <div className="flex min-h-screen bg-[#020617]">
      <AppSidebar />

      <main className="flex-1 ml-64 min-h-screen relative overflow-hidden">
        {/* Ambient glows */}
        <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[400px] bg-sky-500/10 rounded-full blur-[120px]" />
        <div className="pointer-events-none absolute bottom-0 right-0 w-80 h-80 bg-emerald-500/8 rounded-full blur-[100px]" />

        <div className="relative z-10 p-8 max-w-5xl mx-auto">
          {/* Page Header */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="flex items-center justify-between mb-10"
          >
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Shield className="w-4 h-4 text-sky-400" />
                <span className="text-xs font-semibold tracking-widest uppercase text-sky-400">Official Report</span>
              </div>
              <h1 className="text-3xl font-extrabold text-white font-heading tracking-tight">Analysis Report</h1>
              <p className="text-slate-400 text-sm mt-1">Professional water quality document for official and regulatory use</p>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" className="rounded-xl border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800 text-xs font-semibold flex items-center gap-2">
                <Printer className="w-4 h-4" /> Print
              </Button>
              <Button variant="outline" className="rounded-xl border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800 text-xs font-semibold flex items-center gap-2">
                <Share2 className="w-4 h-4" /> Share
              </Button>
              <Button className="shimmer-btn text-white font-semibold rounded-xl text-xs flex items-center gap-2 px-5 shadow-lg shadow-sky-500/25">
                <Download className="w-4 h-4" /> Download PDF
              </Button>
            </div>
          </motion.div>

          {/* Report Document */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="glass-card rounded-3xl border border-slate-800 overflow-hidden"
          >
            {/* Report Header Banner */}
            <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-sky-950 px-10 py-8 border-b border-slate-800 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />
              <div className="relative flex items-start justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center shadow-xl shadow-sky-500/30">
                    <Droplets className="w-8 h-8 text-white" strokeWidth={2} />
                  </div>
                  <div>
                    <h2 className="text-2xl font-extrabold text-white font-heading tracking-tight">
                      Aqua<span className="text-sky-400">Vision</span>
                    </h2>
                    <p className="text-xs text-slate-400 font-medium tracking-wide">Water Quality Analysis Report · ML Engine v2.4</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-500 font-mono">REPORT ID</p>
                  <p className="text-xl font-bold font-mono text-white">#AV-0001</p>
                  <Badge className="mt-1 bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold">
                    CERTIFIED
                  </Badge>
                </div>
              </div>
            </div>

            <div className="p-10 space-y-8">
              {/* Sample Metadata */}
              <div>
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                  <span className="h-px flex-1 bg-slate-800" />
                  Sample Information
                  <span className="h-px flex-1 bg-slate-800" />
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[
                    { label: "Analysis Date", value: "June 24, 2026" },
                    { label: "Analysis Time", value: "2:45 PM EST" },
                    { label: "Sample Location", value: "Municipal Source A" },
                    { label: "Analyst", value: "ML Engine v2.4" },
                  ].map((item) => (
                    <div key={item.label} className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800">
                      <p className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider mb-1">{item.label}</p>
                      <p className="text-sm font-semibold text-slate-100">{item.value}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Overall Score */}
              <div className="p-6 rounded-2xl bg-emerald-500/8 border border-emerald-500/20 flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-1">Water Quality Score</p>
                  <div className="flex items-baseline gap-2">
                    <span className="text-6xl font-extrabold text-emerald-400 font-heading leading-none">92</span>
                    <span className="text-slate-400 text-sm">/ 100</span>
                  </div>
                  <Badge className="mt-3 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-bold text-xs">
                    Excellent Quality
                  </Badge>
                </div>
                <div className="w-24 h-24 rounded-full border-4 border-emerald-500/50 bg-emerald-500/10 flex items-center justify-center shadow-xl shadow-emerald-500/20">
                  <CheckCircle2 className="w-12 h-12 text-emerald-400" />
                </div>
              </div>

              {/* Test Results */}
              <div>
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                  <span className="h-px flex-1 bg-slate-800" />
                  Test Results
                  <span className="h-px flex-1 bg-slate-800" />
                </h3>
                <div className="space-y-3">
                  {testResults.map((r) => (
                    <div key={r.label} className="flex items-center justify-between p-4 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 transition-colors">
                      <div>
                        <p className="text-sm font-semibold text-slate-100">{r.label}</p>
                        <p className="text-xs text-slate-500 mt-0.5">{r.desc}</p>
                      </div>
                      <div className="text-right flex items-center gap-4">
                        <span className="text-xl font-bold font-mono text-white">{r.value}</span>
                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${
                          r.color === "emerald"
                            ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/25"
                            : "bg-sky-500/15 text-sky-400 border-sky-500/25"
                        }`}>
                          {r.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Sample Image */}
              <div>
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                  <span className="h-px flex-1 bg-slate-800" />
                  Sample Image
                  <span className="h-px flex-1 bg-slate-800" />
                </h3>
                <div className="aspect-video rounded-2xl overflow-hidden border border-slate-800">
                  <ImageWithFallback
                    src="https://images.unsplash.com/photo-1548839140-29a749e1cf4d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjbGVhbiUyMHdhdGVyJTIwZ2xhc3MlMjB0cmFuc3BhcmVudHxlbnwxfHx8fDE3ODIyODQ5NDN8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
                    alt="Water sample"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              {/* Recommendations */}
              <div>
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                  <span className="h-px flex-1 bg-slate-800" />
                  Recommendations
                  <span className="h-px flex-1 bg-slate-800" />
                </h3>
                <div className="space-y-2.5">
                  {[
                    "Water quality is excellent and meets all safety standards for potable water",
                    "No immediate treatment or filtration required",
                    "Continue regular monitoring — weekly testing recommended",
                    "Maintain current source and distribution practices",
                  ].map((rec, i) => (
                    <div key={i} className="flex items-start gap-3 text-sm text-slate-300">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                      <span>{rec}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Methodology */}
              <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800">
                <h3 className="text-sm font-bold text-white font-heading mb-2">Analysis Methodology</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  This report was generated by AquaVision's proprietary ML-powered computer vision system using advanced machine learning algorithms to detect and quantify water contaminants. Validated against laboratory methods — 72% accuracy across water quality parameters. Results serve as preliminary screening; confirm with certified lab testing for regulatory compliance.
                </p>
              </div>

              {/* Footer */}
              <div className="pt-6 border-t border-slate-800 text-center text-xs text-slate-500 font-mono space-y-1">
                <p>Generated by AquaVision ML Analysis System · support@aquavision.io</p>
                <p>June 24, 2026 · 2:45 PM EST · Report ID: #AV-0001 · Signature: 7f8a9b2c</p>
              </div>
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
