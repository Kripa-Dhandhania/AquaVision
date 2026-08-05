import { useState, useEffect } from "react";
import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { FlaskConical, TrendingUp, AlertTriangle, CheckCircle2, ArrowRight, ShieldCheck } from "lucide-react";
import { motion } from "motion/react";
import { Link } from "react-router";
import { getAnalysisHistory, HistoryItem } from "../services/api";
import { format } from "date-fns";

const mockChartData = [
  { date: "May 25", score: 78 },
  { date: "May 26", score: 82 },
  { date: "May 27", score: 75 },
  { date: "May 28", score: 88 },
  { date: "May 29", score: 85 },
  { date: "May 30", score: 91 },
  { date: "May 31", score: 89 }
];

export function Dashboard() {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const data = await getAnalysisHistory();
        const sorted = data.sort((a, b) => new Date(b.analysed_at).getTime() - new Date(a.analysed_at).getTime());
        setHistory(sorted);
      } catch (error) {
        console.error("Failed to fetch history:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  const totalAnalyses = history.length;
  const avgScore = totalAnalyses > 0 
    ? (history.reduce((acc, curr) => acc + curr.quality_score, 0) / totalAnalyses).toFixed(1) 
    : "0.0";
  const alertsFound = history.filter(h => h.classification.includes("Polluted") || h.quality_score < 60).length;

  let chartData = [];
  if (totalAnalyses > 0) {
    const grouped = history.reduce((acc, curr) => {
      const dateStr = format(new Date(curr.analysed_at), 'MMM d');
      if (!acc[dateStr]) acc[dateStr] = { sum: 0, count: 0 };
      acc[dateStr].sum += curr.quality_score;
      acc[dateStr].count += 1;
      return acc;
    }, {} as Record<string, { sum: number; count: number }>);

    chartData = Object.keys(grouped).reverse().slice(0, 14).map(date => ({
      date,
      score: Math.round(grouped[date].sum / grouped[date].count)
    }));
    chartData.reverse();
  } else {
    chartData = mockChartData;
  }

  const recentAnalyses = history.slice(0, 3);
  const showMockRecent = totalAnalyses === 0;

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200/60 dark:border-slate-800/80 pb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge className="bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20 font-semibold px-2.5 py-0.5 text-xs">
              Live Monitoring
            </Badge>
            <span className="text-xs text-muted-foreground">• Updated just now</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground font-heading">
            Water Intelligence <span className="gradient-text-ocean">Dashboard</span>
          </h1>
          <p className="text-muted-foreground text-sm mt-1">Real-time analytical metrics, compliance alerts, and sensory trends</p>
        </div>

        <Link to="/app/analysis">
          <Button size="lg" className="shimmer-btn text-white font-semibold shadow-lg shadow-sky-500/20 rounded-xl px-5 py-2.5 flex items-center gap-2">
            <FlaskConical className="w-4 h-4" />
            New Water Scan
          </Button>
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
          <Card className="glass-card p-5 rounded-2xl hover:scale-[1.02] transition-transform duration-300 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-sky-500/10 rounded-full blur-2xl group-hover:bg-sky-500/20 transition-all" />
            <div className="flex items-center justify-between mb-3">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center shadow-md shadow-sky-500/20 text-white">
                <FlaskConical className="w-5 h-5" />
              </div>
              <Badge className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-none text-[11px]">
                Total Scans
              </Badge>
            </div>
            <div className="text-3xl font-extrabold text-foreground font-heading tracking-tight">
              {totalAnalyses > 0 ? totalAnalyses : '0'}
            </div>
            <div className="text-xs font-medium text-muted-foreground mt-1">Processed samples</div>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.08 }}>
          <Card className="glass-card p-5 rounded-2xl hover:scale-[1.02] transition-transform duration-300 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/10 rounded-full blur-2xl group-hover:bg-emerald-500/20 transition-all" />
            <div className="flex items-center justify-between mb-3">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-md shadow-emerald-500/20 text-white">
                <TrendingUp className="w-5 h-5" />
              </div>
              <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-none text-[11px] font-semibold">
                Purity
              </Badge>
            </div>
            <div className="text-3xl font-extrabold text-foreground font-heading tracking-tight">
              {totalAnalyses > 0 ? avgScore : '--'}
            </div>
            <div className="text-xs font-medium text-muted-foreground mt-1">Average quality score</div>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.16 }}>
          <Card className="glass-card p-5 rounded-2xl hover:scale-[1.02] transition-transform duration-300 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/10 rounded-full blur-2xl group-hover:bg-amber-500/20 transition-all" />
            <div className="flex items-center justify-between mb-3">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-md shadow-amber-500/20 text-white">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <Badge className="bg-amber-500/10 text-amber-600 dark:text-amber-400 border-none text-[11px] font-semibold">
                Anomalies
              </Badge>
            </div>
            <div className="text-3xl font-extrabold text-foreground font-heading tracking-tight">
              {alertsFound}
            </div>
            <div className="text-xs font-medium text-muted-foreground mt-1">Flagged water samples</div>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.24 }}>
          <Card className="glass-card p-5 rounded-2xl hover:scale-[1.02] transition-transform duration-300 relative overflow-hidden group border-indigo-500/20">
            <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/10 rounded-full blur-2xl group-hover:bg-indigo-500/20 transition-all" />
            <div className="flex items-center justify-between mb-3">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-md shadow-indigo-500/20 text-white">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <Badge className="bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-none text-[11px] font-semibold">
                WHO Standard
              </Badge>
            </div>
            <div className="text-xl font-extrabold text-foreground font-heading tracking-tight">
              {Number(avgScore) >= 85 ? 'Compliant' : (totalAnalyses === 0 ? 'No Data' : 'Review Needed')}
            </div>
            <div className="text-xs font-medium text-muted-foreground mt-1">Global drinking safety</div>
          </Card>
        </motion.div>
      </div>

      {/* Main Charts & Activity Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Trend Chart */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.2 }} className="lg:col-span-2">
          <Card className="glass-card p-6 rounded-2xl h-full flex flex-col">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-lg font-bold text-foreground font-heading">Water Quality Index Trend</h2>
                <p className="text-xs text-muted-foreground">Historical purity progression across recent measurements</p>
              </div>
              <Badge variant="outline" className="text-xs text-sky-500 border-sky-500/30">
                14-Day View
              </Badge>
            </div>
            
            <div className="flex-1 min-h-[320px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0EA5E9" stopOpacity={0.45}/>
                      <stop offset="95%" stopColor="#0EA5E9" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="4 4" stroke="rgba(148, 163, 184, 0.15)" vertical={false} />
                  <XAxis dataKey="date" stroke="#94A3B8" style={{ fontSize: '11px', fontWeight: 500 }} tickLine={false} axisLine={false} dy={8} />
                  <YAxis stroke="#94A3B8" style={{ fontSize: '11px', fontWeight: 500 }} tickLine={false} axisLine={false} domain={[0, 100]} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'rgba(15, 23, 42, 0.9)',
                      borderColor: 'rgba(255, 255, 255, 0.1)',
                      borderRadius: '12px',
                      boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.5)',
                      color: '#F8FAFC',
                      fontSize: '12px',
                      fontWeight: 600
                    }}
                  />
                  <Area type="monotone" dataKey="score" stroke="#0EA5E9" strokeWidth={3} fillOpacity={1} fill="url(#colorScore)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </motion.div>

        {/* Recent Activity */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.3 }} className="flex flex-col gap-6">
          <Card className="glass-card p-6 rounded-2xl flex-1">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-foreground font-heading">Recent Scans</h2>
              <Link to="/app/history">
                <Button variant="ghost" size="sm" className="text-xs text-sky-500 hover:text-sky-400 hover:bg-sky-500/10 px-2 py-1 h-auto rounded-lg">
                  View All <ArrowRight className="w-3.5 h-3.5 ml-1" />
                </Button>
              </Link>
            </div>

            <div className="space-y-3">
              {showMockRecent ? (
                <div className="text-center py-10 text-muted-foreground text-xs border border-dashed border-slate-300 dark:border-slate-800 rounded-xl bg-slate-500/5">
                  <FlaskConical className="w-8 h-8 mx-auto mb-2 text-sky-500/50" />
                  No analyses recorded yet.<br/>Perform your first scan to populate real-time history.
                </div>
              ) : (
                recentAnalyses.map((analysis, i) => {
                  const isClean = analysis.classification.includes("Clean");
                  const isPolluted = analysis.classification.includes("Polluted");
                  return (
                    <motion.div
                      key={analysis.id}
                      initial={{ opacity: 0, x: -15 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.25, delay: 0.1 * i }}
                      className="flex items-center gap-3.5 p-3 rounded-xl border border-slate-200/50 dark:border-slate-800/60 bg-white/40 dark:bg-slate-900/40 hover:border-sky-500/40 transition-all cursor-pointer group shadow-sm"
                    >
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 ${isClean ? 'bg-emerald-500/10 text-emerald-500' : isPolluted ? 'bg-rose-500/10 text-rose-500' : 'bg-amber-500/10 text-amber-500'}`}>
                        {isClean ? <CheckCircle2 className="w-5 h-5" /> : <AlertTriangle className="w-5 h-5" />}
                      </div>
                      
                      <div className="flex-1 overflow-hidden">
                        <div className="text-xs font-bold text-foreground truncate">{analysis.image_name}</div>
                        <div className="text-[11px] text-muted-foreground mt-0.5">{format(new Date(analysis.analysed_at), 'MMM d, h:mm a')}</div>
                      </div>

                      <div className="text-right">
                        <div className="text-sm font-extrabold text-foreground font-heading">{analysis.quality_score}</div>
                        <div className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider">Score</div>
                      </div>
                    </motion.div>
                  )
                })
              )}
            </div>
          </Card>
          
          <Card className="bg-gradient-to-br from-slate-900 via-slate-950 to-sky-950 border border-sky-500/20 p-6 rounded-2xl text-center relative overflow-hidden shadow-xl text-white">
            <div className="absolute top-0 right-0 w-32 h-32 bg-sky-500/20 rounded-full blur-2xl pointer-events-none" />
            <div className="relative z-10 py-1">
              <h3 className="text-lg font-bold text-white mb-2 font-heading">AI Water Quality Scanner</h3>
              <p className="text-xs text-slate-300 mb-4 max-w-xs mx-auto">Upload sample photographs for instant turbidity & chemical purity scoring.</p>
              <Link to="/app/analysis">
                <Button size="sm" className="w-full shimmer-btn text-white font-semibold rounded-xl py-2.5 flex items-center justify-center gap-2">
                  Start Live Analysis
                  <FlaskConical className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}

