import { AppSidebar } from "../components/app-sidebar";
import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Download, Printer, Share2, Droplets, CheckCircle2 } from "lucide-react";
import { ImageWithFallback } from "../components/figma/ImageWithFallback";

export function ReportPage() {
  return (
    <div className="flex min-h-screen">
      <AppSidebar />
      
      <main className="flex-1 ml-64 p-8">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl mb-2 tracking-tight" style={{ letterSpacing: '-0.02em', fontWeight: 600 }}>
              Analysis Report
            </h1>
            <p className="text-muted-foreground">
              Professional water quality report for official use
            </p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline">
              <Printer className="w-4 h-4 mr-2" />
              Print
            </Button>
            <Button variant="outline">
              <Share2 className="w-4 h-4 mr-2" />
              Share
            </Button>
            <Button className="bg-gradient-to-r from-[#0EA5E9] to-[#10B981] hover:from-[#0EA5E9]/90 hover:to-[#10B981]/90">
              <Download className="w-4 h-4 mr-2" />
              Download PDF
            </Button>
          </div>
        </div>

        {/* Report Preview */}
        <Card className="max-w-4xl mx-auto p-12 bg-white shadow-2xl">
          {/* Header */}
          <div className="border-b border-border pb-8 mb-8">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#0EA5E9] to-[#10B981] flex items-center justify-center">
                  <Droplets className="w-7 h-7 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl tracking-tight" style={{ letterSpacing: '-0.02em', fontWeight: 600 }}>
                    AquaVision
                  </h2>
                  <p className="text-sm text-muted-foreground">Water Quality Analysis Report</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm text-muted-foreground">Report ID</p>
                <p className="text-lg font-mono">#0001</p>
              </div>
            </div>
          </div>

          {/* Sample Information */}
          <div className="mb-8">
            <h3 className="text-lg mb-4 pb-2 border-b border-border" style={{ fontWeight: 600 }}>
              Sample Information
            </h3>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Analysis Date</p>
                <p className="font-medium">June 24, 2026</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Analysis Time</p>
                <p className="font-medium">2:45 PM EST</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Sample Location</p>
                <p className="font-medium">Sample A - Municipal Source</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Analyst</p>
                <p className="font-medium">AI Engine v2.1</p>
              </div>
            </div>
          </div>

          {/* Overall Score */}
          <div className="mb-8 p-6 bg-gradient-to-br from-[#10B981]/10 to-transparent rounded-xl border border-[#10B981]/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-2">Water Quality Score</p>
                <div className="flex items-baseline gap-2">
                  <span className="text-5xl text-[#10B981]" style={{ fontWeight: 700 }}>
                    92
                  </span>
                  <span className="text-muted-foreground">/ 100</span>
                </div>
                <Badge className="mt-3 bg-[#10B981]/20 text-[#10B981] border-0">
                  Excellent Quality
                </Badge>
              </div>
              <div className="w-24 h-24 rounded-full border-8 border-[#10B981] flex items-center justify-center">
                <CheckCircle2 className="w-12 h-12 text-[#10B981]" />
              </div>
            </div>
          </div>

          {/* Test Results */}
          <div className="mb-8">
            <h3 className="text-lg mb-4 pb-2 border-b border-border" style={{ fontWeight: 600 }}>
              Test Results
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 rounded-lg bg-muted/30">
                <div className="flex-1">
                  <p className="font-medium mb-1">Turbidity (NTU)</p>
                  <p className="text-sm text-muted-foreground">Measure of water clarity</p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-mono" style={{ fontWeight: 600 }}>0.8</p>
                  <Badge variant="secondary" className="bg-[#10B981]/10 text-[#10B981] border-0">
                    Clear
                  </Badge>
                </div>
              </div>

              <div className="flex items-center justify-between p-4 rounded-lg bg-muted/30">
                <div className="flex-1">
                  <p className="font-medium mb-1">Suspended Solids (mg/L)</p>
                  <p className="text-sm text-muted-foreground">Particulate matter concentration</p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-mono" style={{ fontWeight: 600 }}>2.1</p>
                  <Badge variant="secondary" className="bg-[#10B981]/10 text-[#10B981] border-0">
                    Low
                  </Badge>
                </div>
              </div>

              <div className="flex items-center justify-between p-4 rounded-lg bg-muted/30">
                <div className="flex-1">
                  <p className="font-medium mb-1">Colorimetric Variance (TCU)</p>
                  <p className="text-sm text-muted-foreground">True color units measurement</p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-mono" style={{ fontWeight: 600 }}>5</p>
                  <Badge variant="secondary" className="bg-[#0EA5E9]/10 text-[#0EA5E9] border-0">
                    Minimal
                  </Badge>
                </div>
              </div>
            </div>
          </div>

          {/* Sample Image */}
          <div className="mb-8">
            <h3 className="text-lg mb-4 pb-2 border-b border-border" style={{ fontWeight: 600 }}>
              Sample Image
            </h3>
            <div className="aspect-video rounded-xl overflow-hidden border border-border">
              <ImageWithFallback
                src="https://images.unsplash.com/photo-1548839140-29a749e1cf4d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjbGVhbiUyMHdhdGVyJTIwZ2xhc3MlMjB0cmFuc3BhcmVudHxlbnwxfHx8fDE3ODIyODQ5NDN8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
                alt="Water sample"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Recommendations */}
          <div className="mb-8">
            <h3 className="text-lg mb-4 pb-2 border-b border-border" style={{ fontWeight: 600 }}>
              Recommendations
            </h3>
            <ul className="space-y-2 text-sm">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-5 h-5 text-[#10B981] flex-shrink-0 mt-0.5" />
                <span>Water quality is excellent and meets all safety standards for potable water</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-5 h-5 text-[#10B981] flex-shrink-0 mt-0.5" />
                <span>No immediate treatment or filtration required</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-5 h-5 text-[#10B981] flex-shrink-0 mt-0.5" />
                <span>Continue regular monitoring with weekly testing recommended</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-5 h-5 text-[#10B981] flex-shrink-0 mt-0.5" />
                <span>Maintain current water source and distribution practices</span>
              </li>
            </ul>
          </div>

          {/* Methodology */}
          <div className="mb-8 p-6 bg-muted/30 rounded-lg">
            <h3 className="text-lg mb-3" style={{ fontWeight: 600 }}>
              Analysis Methodology
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              This analysis was performed using AquaVision's proprietary AI-powered computer vision system, 
              which employs advanced machine learning algorithms to detect and quantify water contaminants. 
              The system has been validated against laboratory methods and maintains an accuracy rate of 89% 
              across various water quality parameters. Results should be used as preliminary screening and 
              confirmed with certified laboratory testing for regulatory compliance.
            </p>
          </div>

          {/* Footer */}
          <div className="pt-8 border-t border-border text-center text-xs text-muted-foreground">
            <p className="mb-1">This report was generated by AquaVision AI Analysis System</p>
            <p className="mb-4">For questions or verification, contact support@aquavision.com</p>
            <p className="font-mono">Generated on June 24, 2026 at 2:45 PM EST | Report ID: #0001 | AI Signature: 7f8a9b2c</p>
          </div>
        </Card>
      </main>
    </div>
  );
}
