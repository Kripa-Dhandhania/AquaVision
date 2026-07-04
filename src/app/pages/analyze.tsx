import { AppSidebar } from "../components/app-sidebar";
import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Upload, Image as ImageIcon } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router";
import { toast } from "sonner";

export function AnalyzePage() {
  const navigate = useNavigate();
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith("image/")) {
      setSelectedFile(file);
      setPreview(URL.createObjectURL(file));
    } else {
      toast.error("Please upload an image file");
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleAnalyze = () => {
    if (!selectedFile) {
      toast.error("Please select a file first");
      return;
    }
    navigate("/scanning");
  };

  return (
    <div className="flex min-h-screen">
      <AppSidebar />
      
      <main className="flex-1 ml-64 p-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl mb-2 tracking-tight" style={{ letterSpacing: '-0.02em', fontWeight: 600 }}>
            Analyze Water Sample
          </h1>
          <p className="text-muted-foreground">
            Upload a photo of your water sample for AI-powered quality analysis
          </p>
        </div>

        <div className="max-w-3xl mx-auto">
          {/* Upload Zone */}
          <Card
            className={`p-12 border-2 border-dashed transition-all ${
              isDragging
                ? "border-[#0EA5E9] bg-[#0EA5E9]/5 scale-[1.02]"
                : "border-border hover:border-[#0EA5E9]/50"
            }`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            {preview ? (
              <div className="space-y-6">
                <div className="relative aspect-video rounded-xl overflow-hidden border border-border">
                  <img
                    src={preview}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex items-center gap-3">
                  <Button
                    onClick={handleAnalyze}
                    className="flex-1 bg-gradient-to-r from-[#0EA5E9] to-[#10B981] hover:from-[#0EA5E9]/90 hover:to-[#10B981]/90 shadow-lg shadow-[#0EA5E9]/25"
                  >
                    Start Analysis
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setSelectedFile(null);
                      setPreview(null);
                    }}
                  >
                    Clear
                  </Button>
                </div>
              </div>
            ) : (
              <div className="text-center">
                <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-[#0EA5E9]/10 flex items-center justify-center">
                  <Upload className="w-8 h-8 text-[#0EA5E9]" />
                </div>
                <h3 className="mb-2">Drop your water sample image here</h3>
                <p className="text-sm text-muted-foreground mb-6">
                  or click to browse from your device
                </p>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                  id="file-upload"
                />
                <label htmlFor="file-upload">
                  <Button
                    asChild
                    className="bg-gradient-to-r from-[#0EA5E9] to-[#0EA5E9]/90 hover:from-[#0EA5E9]/90 hover:to-[#0EA5E9]/80 cursor-pointer"
                  >
                    <span>
                      <ImageIcon className="w-4 h-4 mr-2" />
                      Choose File
                    </span>
                  </Button>
                </label>
              </div>
            )}
          </Card>

          {/* Guidelines */}
          <Card className="mt-6 p-6 bg-muted/50 border-0">
            <h4 className="mb-3">Best Practices for Accurate Analysis</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#0EA5E9] mt-2" />
                <span>Use a clear glass container against a white background</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#0EA5E9] mt-2" />
                <span>Ensure good lighting without harsh shadows</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#0EA5E9] mt-2" />
                <span>Fill the container at least 3/4 full</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#0EA5E9] mt-2" />
                <span>Capture the image from eye level for best results</span>
              </li>
            </ul>
          </Card>
        </div>
      </main>
    </div>
  );
}
