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
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-4xl text-foreground mb-2 font-semibold">Analysis History</h1>
        <p className="text-muted-foreground">View and manage all your water quality tests from the database</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
          <Card className="p-6 border-border">
            <div className="text-3xl mb-1 font-bold">{historyItems.length}</div>
            <div className="text-sm text-muted-foreground">Total Tests</div>
          </Card>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.1 }}>
          <Card className="p-6 border-border">
            <div className="text-3xl mb-1 font-bold text-[#10B981]">
              {historyItems.filter(d => d.classification.toLowerCase().includes('clean')).length}
            </div>
            <div className="text-sm text-muted-foreground">Clean Samples</div>
          </Card>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.2 }}>
          <Card className="p-6 border-border">
            <div className="text-3xl mb-1 font-bold text-[#F59E0B]">
              {historyItems.filter(d => d.classification.toLowerCase().includes('turbid')).length}
            </div>
            <div className="text-sm text-muted-foreground">Turbid Samples</div>
          </Card>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.3 }}>
          <Card className="p-6 border-border">
            <div className="text-3xl mb-1 font-bold">
              {historyItems.length > 0 
                ? (historyItems.reduce((sum, d) => sum + d.quality_score, 0) / historyItems.length).toFixed(1)
                : "N/A"
              }
            </div>
            <div className="text-sm text-muted-foreground">Average Score</div>
          </Card>
        </motion.div>
      </div>

      <Tabs defaultValue="list" className="w-full">
        <div className="flex justify-between items-center mb-4">
            <TabsList>
                <TabsTrigger value="list"><ListIcon className="w-4 h-4 mr-2"/> List View</TabsTrigger>
                <TabsTrigger value="map"><MapIcon className="w-4 h-4 mr-2"/> Map View</TabsTrigger>
            </TabsList>
        </div>

        <TabsContent value="list">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <Card className="border-border">
              <div className="p-6 border-b border-border">
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                  <div className="relative w-full md:max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      placeholder="Search by file name or classification..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 border-border"
                    />
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <select 
                      className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm"
                      value={sortBy} 
                      onChange={(e) => setSortBy(e.target.value as "date" | "score")}
                    >
                        <option value="date">Sort by Date</option>
                        <option value="score">Sort by Score</option>
                    </select>
                    <Button variant="outline" size="sm" onClick={handleExportCSV} disabled={historyItems.length === 0} className="h-10">
                      <Download className="w-4 h-4 mr-2" />
                      Export CSV
                    </Button>
                  </div>
                </div>
              </div>

              <div className="overflow-x-auto">
                {loading ? (
                  <div className="p-12 flex justify-center items-center">
                    <Loader2 className="w-8 h-8 text-[#0EA5E9] animate-spin" />
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Analysis ID</TableHead>
                        <TableHead>Sample Name</TableHead>
                        <TableHead>Analyzed Time</TableHead>
                        <TableHead>WQS Score</TableHead>
                        <TableHead>Classification</TableHead>
                        <TableHead>Turbidity</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredData.map((item, i) => {
                        const timeInfo = formatAnalysisDate(item.analysed_at);
                        return (
                          <motion.tr
                            key={item.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.3, delay: i * 0.05 }}
                            className="hover:bg-accent/50 transition-colors"
                          >
                            <TableCell className="font-mono text-sm font-semibold">#{item.id}</TableCell>
                            <TableCell className="font-medium">{item.image_name}</TableCell>
                            <TableCell>
                              <div className="flex flex-col">
                                <span className="text-xs font-semibold text-foreground flex items-center gap-1">
                                  <Clock className="w-3 h-3 text-[#0EA5E9]" />
                                  {timeInfo.relative}
                                </span>
                                <span className="text-[11px] text-muted-foreground">
                                  {timeInfo.full}
                                </span>
                              </div>
                            </TableCell>
                            <TableCell>
                              <span className={`text-lg font-bold ${getScoreColor(item.quality_score)}`}>
                                {item.quality_score}
                              </span>
                            </TableCell>
                            <TableCell>{getStatusBadge(item.classification)}</TableCell>
                            <TableCell className="font-mono text-sm">{item.turbidity} NTU</TableCell>
                            <TableCell className="text-right">
                              <div className="flex justify-end gap-2">
                                  <Link to={`/app/results/${item.id}`}>
                                    <Button variant="ghost" size="icon" className="group">
                                      <Eye className="w-4 h-4 group-hover:text-[#0EA5E9] transition-colors" />
                                    </Button>
                                  </Link>
                                  <Button variant="ghost" size="icon" className="group" onClick={() => handleDelete(item.id)}>
                                      <Trash2 className="w-4 h-4 text-muted-foreground group-hover:text-destructive transition-colors" />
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
                <div className="p-12 text-center text-muted-foreground">
                  No analysis history found. Upload a water sample to see real-time results here!
                </div>
              )}
            </Card>
          </motion.div>
        </TabsContent>

        <TabsContent value="map">
            <Card className="border-border p-2">
                <div className="h-[600px] w-full rounded-xl overflow-hidden relative">
                    {!loading ? (
                        mapItems.length > 0 ? (
                            <MapContainer center={defaultCenter} zoom={13} scrollWheelZoom={false} style={{ height: "100%", width: "100%" }}>
                                <TileLayer
                                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                />
                                {mapItems.map(item => (
                                    <Marker key={item.id} position={[item.latitude!, item.longitude!]}>
                                        <Popup>
                                            <div className="font-sans">
                                                <h3 className="font-semibold">{item.image_name}</h3>
                                                <p className="text-sm">Score: <strong className={getScoreColor(item.quality_score)}>{item.quality_score}</strong></p>
                                                <p className="text-sm">Class: {item.classification}</p>
                                                <div className="mt-2">
                                                    <Link to={`/app/results/${item.id}`} className="text-blue-500 hover:underline text-sm">View Details</Link>
                                                </div>
                                            </div>
                                        </Popup>
                                    </Marker>
                                ))}
                            </MapContainer>
                        ) : (
                            <div className="h-full flex items-center justify-center text-muted-foreground bg-accent/20">
                                No location data available for any past analyses. Ensure location is enabled when uploading new samples.
                            </div>
                        )
                    ) : (
                        <div className="h-full flex items-center justify-center">
                            <Loader2 className="w-8 h-8 text-[#0EA5E9] animate-spin" />
                        </div>
                    )}
                </div>
            </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
