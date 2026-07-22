import { useState, useEffect } from "react";
import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Input } from "../components/ui/input";
import { 
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../components/ui/table";
import { Search, Download, Eye, Filter, Loader2 } from "lucide-react";
import { motion } from "motion/react";
import { Link } from "react-router";
import { getAnalysisHistory, HistoryItem } from "../services/api";

export function History() {
  const [searchTerm, setSearchTerm] = useState("");
  const [historyItems, setHistoryItems] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadHistory() {
      try {
        setLoading(false);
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

  const filteredData = historyItems.filter(item =>
    (item.image_name || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
    (item.classification || "").toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusBadge = (classification: string) => {
    if (classification === 'Clean Water') {
      return <Badge className="bg-[#10B981] text-white border-none">Clean</Badge>;
    } else if (classification === 'Moderately Turbid') {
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

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl text-foreground mb-2">Analysis History</h1>
        <p className="text-muted-foreground">View and manage all your water quality tests from the backend database</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <Card className="p-6 border-border">
            <div className="text-3xl mb-1">{historyItems.length}</div>
            <div className="text-sm text-muted-foreground">Total Tests</div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
        >
          <Card className="p-6 border-border">
            <div className="text-3xl mb-1 text-[#10B981]">
              {historyItems.filter(d => d.classification === 'Clean Water').length}
            </div>
            <div className="text-sm text-muted-foreground">Clean Samples</div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
        >
          <Card className="p-6 border-border">
            <div className="text-3xl mb-1 text-[#F59E0B]">
              {historyItems.filter(d => d.classification === 'Moderately Turbid').length}
            </div>
            <div className="text-sm text-muted-foreground">Turbid Samples</div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
        >
          <Card className="p-6 border-border">
            <div className="text-3xl mb-1">
              {historyItems.length > 0 
                ? (historyItems.reduce((sum, d) => sum + d.quality_score, 0) / historyItems.length).toFixed(1)
                : "N/A"
              }
            </div>
            <div className="text-sm text-muted-foreground">Average Score</div>
          </Card>
        </motion.div>
      </div>

      {/* Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
      >
        <Card className="border-border">
          {/* Search & Filters */}
          <div className="p-6 border-b border-border">
            <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search by file name or classification..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 border-border"
                />
              </div>
              
              <div className="flex items-center gap-3">
                <Button variant="outline" size="sm">
                  <Filter className="w-4 h-4 mr-2" />
                  Filter
                </Button>
                <Button variant="outline" size="sm">
                  <Download className="w-4 h-4 mr-2" />
                  Export CSV
                </Button>
              </div>
            </div>
          </div>

          {/* Table */}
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
                    <TableHead>Date / Time</TableHead>
                    <TableHead>WQS Score</TableHead>
                    <TableHead>Classification</TableHead>
                    <TableHead>Turbidity</TableHead>
                    <TableHead>Particles</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredData.map((item, i) => (
                    <motion.tr
                      key={item.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3, delay: i * 0.05 }}
                      className="hover:bg-accent transition-colors"
                    >
                      <TableCell className="font-mono text-sm font-semibold">#{item.id}</TableCell>
                      <TableCell className="font-medium">{item.image_name}</TableCell>
                      <TableCell className="font-mono text-sm text-muted-foreground">
                        {item.analysed_at ? new Date(item.analysed_at).toLocaleString() : "Just now"}
                      </TableCell>
                      <TableCell>
                        <span className={`text-lg font-bold ${getScoreColor(item.quality_score)}`}>
                          {item.quality_score}
                        </span>
                      </TableCell>
                      <TableCell>{getStatusBadge(item.classification)}</TableCell>
                      <TableCell className="font-mono text-sm">{item.turbidity} NTU</TableCell>
                      <TableCell className="font-mono text-sm">{item.particles} count</TableCell>
                      <TableCell className="text-right">
                        <Link to={`/app/results/${item.id}`}>
                          <Button variant="ghost" size="sm" className="group">
                            <Eye className="w-4 h-4 mr-2 group-hover:text-[#0EA5E9] transition-colors" />
                            View
                          </Button>
                        </Link>
                      </TableCell>
                    </motion.tr>
                  ))}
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
    </div>
  );
}
