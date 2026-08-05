import { useState, useEffect } from "react";
import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Input } from "../components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { 
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../components/ui/table";
import { Search, Download, Eye, Loader2, Clock, Trash2, MapIcon, ListIcon } from "lucide-react";
import { motion } from "motion/react";
import { Link } from "react-router";
import { getAnalysisHistory, deleteAnalysis, HistoryItem } from "../services/api";
import { toast } from "sonner";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Fix Leaflet marker icon issue in React
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

function formatAnalysisDate(dateStr?: string) {
  if (!dateStr) return { relative: "Just now", full: "Just now" };
  try {
    const cleanStr = dateStr.includes("T") ? dateStr : dateStr.replace(" ", "T");
    const date = new Date(cleanStr.endsWith("Z") ? cleanStr : `${cleanStr}Z`);
    const d = isNaN(date.getTime()) ? new Date(dateStr) : date;
    if (isNaN(d.getTime())) return { relative: dateStr, full: dateStr };

    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHours = Math.floor(diffMin / 60);
    const diffDays = Math.floor(diffHours / 24);

    let relative = "";
    if (diffSec < 30) relative = "Just now";
    else if (diffSec < 60) relative = `${diffSec}s ago`;
    else if (diffMin < 60) relative = `${diffMin} min${diffMin > 1 ? "s" : ""} ago`;
    else if (diffHours < 24) relative = `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;
    else relative = `${diffDays} day${diffDays > 1 ? "s" : ""} ago`;

    const full = d.toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });

    return { relative, full };
  } catch {
    return { relative: dateStr, full: dateStr };
  }
}

export function History() {
  const [searchTerm, setSearchTerm] = useState("");
  const [historyItems, setHistoryItems] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState<"date" | "score">("date");

  useEffect(() => {
    async function loadHistory() {
      try {
        setLoading(true);
        const data = await getAnalysisHistory();
        setHistoryItems(data);
      } catch (err) {
        console.error("Could not fetch history from backend:", err);
      } finally {
        setLoading(false);
      }
    }
    loadHistory();
  }, []);

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this analysis?")) return;
    try {
      await deleteAnalysis(id);
      setHistoryItems(prev => prev.filter(item => item.id !== id));
      toast.success("Analysis deleted successfully");
    } catch (err) {
      toast.error("Failed to delete analysis");
    }
  };

  let filteredData = historyItems.filter(item =>
    (item.image_name || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
    (item.classification || "").toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (sortBy === "score") {
    filteredData.sort((a, b) => b.quality_score - a.quality_score);
  } else {
    // default date sort
    filteredData.sort((a, b) => new Date(b.analysed_at).getTime() - new Date(a.analysed_at).getTime());
  }

  const getStatusBadge = (classification: string) => {
    if (classification === 'Clean Water' || classification === 'Clean') {
      return <Badge className="bg-[#10B981] text-white border-none">Clean</Badge>;
    } else if (classification === 'Moderately Turbid' || classification === 'Turbid') {
      return <Badge className="bg-[#F59E0B] text-white border-none">Turbid</Badge>;
    } else {
      return <Badge variant="destructive">Polluted</Badge>;
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-[#10B981]";
    if (score >= 60) return "text-[#F59E0B]";
    return "text-destructive";
  };

  const handleExportCSV = () => {
    if (historyItems.length === 0) return;
    const headers = ["Analysis ID", "Sample Name", "Date/Time", "Quality Score", "Classification", "Turbidity (NTU)", "Particle Count", "Latitude", "Longitude"];
    const rows = historyItems.map(item => [
      item.id,
      `"${item.image_name.replace(/"/g, '""')}"`,
      `"${item.analysed_at || ''}"`,
      item.quality_score,
      `"${item.classification}"`,
      item.turbidity,
      item.particles,
      item.latitude || "",
      item.longitude || ""
    ]);
    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `AquaVision_History_Export_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const mapItems = historyItems.filter(i => i.latitude !== undefined && i.latitude !== null && i.longitude !== undefined && i.longitude !== null);
  const defaultCenter: [number, number] = mapItems.length > 0 ? [mapItems[0].latitude!, mapItems[0].longitude!] : [0, 0];

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200/60 dark:border-slate-800/80 pb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge className="bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20 font-semibold px-2.5 py-0.5 text-xs">
              Database Logs
            </Badge>
            <span className="text-xs text-muted-foreground">• Historical records</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground font-heading">
            Scan History & <span className="gradient-text-ocean">Mapping</span>
          </h1>
          <p className="text-muted-foreground text-sm mt-1">Review, filter, export, and map all previously recorded water quality assessments</p>
        </div>

        <Button variant="outline" size="sm" onClick={handleExportCSV} disabled={historyItems.length === 0} className="rounded-xl border-slate-300 dark:border-slate-700 font-semibold text-xs py-2.5">
          <Download className="w-4 h-4 mr-2 text-sky-500" />
          Export CSV Log
        </Button>
      </div>

      {/* Overview Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
          <Card className="glass-card p-5 rounded-2xl">
            <div className="text-3xl font-extrabold text-foreground font-heading mb-1">{historyItems.length}</div>
            <div className="text-xs font-medium text-muted-foreground">Total Samples Logged</div>
          </Card>
        </motion.div>
        
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.08 }}>
          <Card className="glass-card p-5 rounded-2xl">
            <div className="text-3xl font-extrabold text-emerald-500 font-heading mb-1">
              {historyItems.filter(d => d.classification.toLowerCase().includes('clean')).length}
            </div>
            <div className="text-xs font-medium text-muted-foreground">Safe / Clean Samples</div>
          </Card>
        </motion.div>
        
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.16 }}>
          <Card className="glass-card p-5 rounded-2xl">
            <div className="text-3xl font-extrabold text-amber-500 font-heading mb-1">
              {historyItems.filter(d => d.classification.toLowerCase().includes('turbid')).length}
            </div>
            <div className="text-xs font-medium text-muted-foreground">Turbid / Watch Samples</div>
          </Card>
        </motion.div>
        
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.24 }}>
          <Card className="glass-card p-5 rounded-2xl">
            <div className="text-3xl font-extrabold text-sky-500 font-heading mb-1">
              {historyItems.length > 0 
                ? (historyItems.reduce((sum, d) => sum + d.quality_score, 0) / historyItems.length).toFixed(1)
                : "N/A"
              }
            </div>
            <div className="text-xs font-medium text-muted-foreground">Average Historical Score</div>
          </Card>
        </motion.div>
      </div>

      <Tabs defaultValue="list" className="w-full space-y-6">
        <div className="flex justify-between items-center">
          <TabsList className="bg-slate-200/60 dark:bg-slate-900/60 backdrop-blur-md p-1 rounded-xl border border-slate-300/40 dark:border-slate-800">
            <TabsTrigger value="list" className="rounded-lg text-xs font-semibold data-[state=active]:bg-sky-500 data-[state=active]:text-white transition-all">
              <ListIcon className="w-3.5 h-3.5 mr-1.5"/> List Grid
            </TabsTrigger>
            <TabsTrigger value="map" className="rounded-lg text-xs font-semibold data-[state=active]:bg-sky-500 data-[state=active]:text-white transition-all">
              <MapIcon className="w-3.5 h-3.5 mr-1.5"/> Geospatial Map
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="list">
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
            <Card className="glass-card rounded-3xl overflow-hidden border border-slate-200/80 dark:border-slate-800/80">
              <div className="p-6 border-b border-slate-200/60 dark:border-slate-800/80">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="relative w-full sm:max-w-md">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      placeholder="Search by file name or classification..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 rounded-xl bg-slate-100/60 dark:bg-slate-900/60 border-slate-300/60 dark:border-slate-800 text-xs"
                    />
                  </div>
                  
                  <div className="flex items-center gap-3 w-full sm:w-auto">
                    <select 
                      className="h-9 rounded-xl border border-slate-300/60 dark:border-slate-800 bg-slate-100/60 dark:bg-slate-900/60 px-3 text-xs font-semibold text-foreground focus:outline-none"
                      value={sortBy} 
                      onChange={(e) => setSortBy(e.target.value as "date" | "score")}
                    >
                      <option value="date">Sort by Date</option>
                      <option value="score">Sort by Score</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="overflow-x-auto">
                {loading ? (
                  <div className="p-12 flex justify-center items-center">
                    <Loader2 className="w-8 h-8 text-sky-500 animate-spin" />
                  </div>
                ) : (
                  <Table>
                    <TableHeader className="bg-slate-100/50 dark:bg-slate-900/50">
                      <TableRow className="border-slate-200/60 dark:border-slate-800/60">
                        <TableHead className="text-xs font-bold font-heading uppercase">Analysis ID</TableHead>
                        <TableHead className="text-xs font-bold font-heading uppercase">Sample Name</TableHead>
                        <TableHead className="text-xs font-bold font-heading uppercase">Analyzed Time</TableHead>
                        <TableHead className="text-xs font-bold font-heading uppercase">Score</TableHead>
                        <TableHead className="text-xs font-bold font-heading uppercase">Status</TableHead>
                        <TableHead className="text-xs font-bold font-heading uppercase">Turbidity</TableHead>
                        <TableHead className="text-xs font-bold font-heading uppercase text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredData.map((item, i) => {
                        const timeInfo = formatAnalysisDate(item.analysed_at);
                        return (
                          <motion.tr
                            key={item.id}
                            initial={{ opacity: 0, x: -15 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.25, delay: i * 0.03 }}
                            className="border-slate-200/40 dark:border-slate-800/40 hover:bg-sky-500/5 transition-colors"
                          >
                            <TableCell className="font-mono text-xs font-bold text-sky-500">#{item.id}</TableCell>
                            <TableCell className="font-semibold text-xs text-foreground">{item.image_name}</TableCell>
                            <TableCell>
                              <div className="flex flex-col">
                                <span className="text-xs font-bold text-foreground flex items-center gap-1">
                                  <Clock className="w-3 h-3 text-sky-500" />
                                  {timeInfo.relative}
                                </span>
                                <span className="text-[10px] text-muted-foreground">
                                  {timeInfo.full}
                                </span>
                              </div>
                            </TableCell>
                            <TableCell>
                              <span className={`text-base font-extrabold font-heading ${getScoreColor(item.quality_score)}`}>
                                {item.quality_score}
                              </span>
                            </TableCell>
                            <TableCell>{getStatusBadge(item.classification)}</TableCell>
                            <TableCell className="font-mono text-xs text-muted-foreground">{item.turbidity} NTU</TableCell>
                            <TableCell className="text-right">
                              <div className="flex justify-end gap-1.5">
                                <Link to={`/app/results/${item.id}`}>
                                  <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg hover:bg-sky-500/10 hover:text-sky-500">
                                    <Eye className="w-4 h-4" />
                                  </Button>
                                </Link>
                                <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg hover:bg-rose-500/10 hover:text-rose-500" onClick={() => handleDelete(item.id)}>
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </motion.tr>
                        );
                      })}
                    </TableBody>
                  </Table>
                )}
              </div>

              {!loading && filteredData.length === 0 && (
                <div className="p-12 text-center text-xs text-muted-foreground">
                  No analysis records match your search query.
                </div>
              )}
            </Card>
          </motion.div>
        </TabsContent>

        <TabsContent value="map">
          <Card className="glass-card rounded-3xl p-3 border border-slate-200/80 dark:border-slate-800/80">
            <div className="h-[550px] w-full rounded-2xl overflow-hidden relative border border-slate-300/50 dark:border-slate-800 shadow-inner">
              {!loading ? (
                mapItems.length > 0 ? (
                  <MapContainer center={defaultCenter} zoom={13} scrollWheelZoom={false} style={{ height: "100%", width: "100%" }}>
                    <TileLayer
                      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                    {mapItems.map(item => (
                      <Marker key={item.id} position={[item.latitude!, item.longitude!]}>
                        <Popup>
                          <div className="font-sans text-xs">
                            <h3 className="font-bold text-slate-900">{item.image_name}</h3>
                            <p className="mt-1">Score: <strong className={getScoreColor(item.quality_score)}>{item.quality_score}</strong></p>
                            <p>Status: {item.classification}</p>
                            <div className="mt-2">
                              <Link to={`/app/results/${item.id}`} className="text-sky-600 font-semibold hover:underline">View Report →</Link>
                            </div>
                          </div>
                        </Popup>
                      </Marker>
                    ))}
                  </MapContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-xs text-muted-foreground bg-slate-500/5">
                    No geolocation tags found in past analyses. Coordinates are automatically captured during mobile scans.
                  </div>
                )
              ) : (
                <div className="h-full flex items-center justify-center">
                  <Loader2 className="w-8 h-8 text-sky-500 animate-spin" />
                </div>
              )}
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

