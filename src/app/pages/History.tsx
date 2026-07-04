import { useState } from "react";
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
import { Search, Download, Eye, Filter } from "lucide-react";
import { motion } from "motion/react";
import { Link } from "react-router";

const mockData = [
  { id: 1, date: "2026-06-24", time: "14:30", location: "Kitchen Tap", score: 91, status: "clean", turbidity: 1.2, solids: 8 },
  { id: 2, date: "2026-06-23", time: "10:15", location: "Well Water", score: 78, status: "turbid", turbidity: 3.8, solids: 15 },
  { id: 3, date: "2026-06-22", time: "16:45", location: "River Sample", score: 45, status: "unsafe", turbidity: 8.2, solids: 35 },
  { id: 4, date: "2026-06-20", time: "09:20", location: "Rainwater", score: 88, status: "clean", turbidity: 1.5, solids: 6 },
  { id: 5, date: "2026-06-19", time: "13:00", location: "Lake Water", score: 72, status: "turbid", turbidity: 4.1, solids: 18 },
  { id: 6, date: "2026-06-18", time: "11:30", location: "Bottled Water", score: 95, status: "clean", turbidity: 0.8, solids: 4 },
  { id: 7, date: "2026-06-17", time: "15:10", location: "Garden Hose", score: 82, status: "clean", turbidity: 2.1, solids: 11 },
  { id: 8, date: "2026-06-15", time: "08:45", location: "Municipal Supply", score: 89, status: "clean", turbidity: 1.7, solids: 9 },
];

export function History() {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredData = mockData.filter(item =>
    item.location.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'clean':
        return <Badge className="bg-[#10B981] text-white border-none">Clean</Badge>;
      case 'turbid':
        return <Badge className="bg-[#F59E0B] text-white border-none">Turbid</Badge>;
      case 'unsafe':
        return <Badge variant="destructive">Unsafe</Badge>;
      default:
        return null;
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
        <p className="text-muted-foreground">View and manage all your water quality tests</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <Card className="p-6 border-border">
            <div className="text-3xl mb-1">{mockData.length}</div>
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
              {mockData.filter(d => d.status === 'clean').length}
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
              {mockData.filter(d => d.status === 'turbid').length}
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
              {(mockData.reduce((sum, d) => sum + d.score, 0) / mockData.length).toFixed(1)}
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
                  placeholder="Search by location..."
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
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Time</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>WQS</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Turbidity</TableHead>
                  <TableHead>Solids</TableHead>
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
                    <TableCell className="font-mono text-sm">{item.date}</TableCell>
                    <TableCell className="font-mono text-sm text-muted-foreground">{item.time}</TableCell>
                    <TableCell>{item.location}</TableCell>
                    <TableCell>
                      <span className={`text-lg ${getScoreColor(item.score)}`}>
                        {item.score}
                      </span>
                    </TableCell>
                    <TableCell>{getStatusBadge(item.status)}</TableCell>
                    <TableCell className="font-mono text-sm">{item.turbidity} NTU</TableCell>
                    <TableCell className="font-mono text-sm">{item.solids} mg/L</TableCell>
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
          </div>

          {filteredData.length === 0 && (
            <div className="p-12 text-center text-muted-foreground">
              No results found for "{searchTerm}"
            </div>
          )}
        </Card>
      </motion.div>
    </div>
  );
}
