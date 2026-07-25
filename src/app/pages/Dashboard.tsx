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

  // Process chart data dynamically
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
    // Reverse again for chronological order
    chartData.reverse();
  } else {
    chartData = mockChartData; // Fallback to mock
  }

  const recentAnalyses = history.slice(0, 3);
  const showMockRecent = totalAnalyses === 0;

  return (
    <div className="p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold tracking-tight text-foreground mb-2">Dashboard</h1>
          <p className="text-muted-foreground">Monitor your water quality insights and trends</p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
          <Card className="p-6 border-border hover:shadow-lg transition-all duration-300">
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#0EA5E9] to-[#0284C7] flex items-center justify-center shadow-lg shadow-[#0EA5E9]/20">
                <FlaskConical className="w-6 h-6 text-white" />
              </div>
            </div>
            <div className="text-3xl font-bold mb-1">{totalAnalyses > 0 ? totalAnalyses : '0'}</div>
            <div className="text-sm font-medium text-muted-foreground">Total Analyses</div>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.1 }}>
          <Card className="p-6 border-border hover:shadow-lg transition-all duration-300">
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#10B981] to-[#059669] flex items-center justify-center shadow-lg shadow-[#10B981]/20">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
            </div>
            <div className="text-3xl font-bold mb-1">{totalAnalyses > 0 ? avgScore : '--'}</div>
            <div className="text-sm font-medium text-muted-foreground">Avg. Purity Score</div>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.2 }}>
          <Card className="p-6 border-border hover:shadow-lg transition-all duration-300">
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#F59E0B] to-[#D97706] flex items-center justify-center shadow-lg shadow-[#F59E0B]/20">
                <AlertTriangle className="w-6 h-6 text-white" />
              </div>
            </div>
            <div className="text-3xl font-bold mb-1">{alertsFound}</div>
            <div className="text-sm font-medium text-muted-foreground">Alerts Found</div>
          </Card>
        </motion.div>

        {/* New WHO Widget */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.3 }}>
          <Card className="p-6 border-indigo-500/20 hover:border-indigo-500/40 hover:shadow-lg transition-all duration-300 bg-gradient-to-br from-indigo-50/50 to-blue-50/50 dark:from-indigo-950/20 dark:to-blue-900/10">
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-blue-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
                <ShieldCheck className="w-6 h-6 text-white" />
              </div>
              <Badge className="bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border-none font-semibold">WHO Std.</Badge>
            </div>
            <div className="text-xl font-bold mb-1 text-foreground">
              {Number(avgScore) >= 85 ? 'Compliant' : (totalAnalyses === 0 ? 'No Data' : 'Review Needed')}
            </div>
            <div className="text-xs font-medium text-muted-foreground leading-relaxed mt-2">
              Based on World Health Organization Guidelines for Drinking-Water
            </div>
          </Card>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.3 }} className="lg:col-span-2">
          <Card className="p-6 border-border h-full flex flex-col hover:shadow-md transition-shadow">
            <div className="mb-6">
              <h2 className="text-xl font-semibold text-foreground mb-1">Water Quality Trend</h2>
              <p className="text-sm text-muted-foreground">Local water quality scores over time</p>
            </div>
            
            <div className="flex-1 min-h-[350px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0EA5E9" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#0EA5E9" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.1)" vertical={false} />
                  <XAxis dataKey="date" stroke="#64748B" style={{ fontSize: '12px', fontWeight: 500 }} tickLine={false} axisLine={false} dy={10} />
                  <YAxis stroke="#64748B" style={{ fontSize: '12px', fontWeight: 500 }} tickLine={false} axisLine={false} domain={[0, 100]} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--background))',
                      borderColor: 'hsl(var(--border))',
                      borderRadius: '12px',
                      boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
                      color: 'hsl(var(--foreground))',
                      fontWeight: 600
                    }}
                  />
                  <Area type="monotone" dataKey="score" stroke="#0EA5E9" strokeWidth={3} fillOpacity={1} fill="url(#colorScore)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </motion.div>

        {/* Recent Analyses Sidebar */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.4 }} className="flex flex-col gap-6">
          <Card className="p-6 border-border flex-1 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-semibold text-foreground">Recent Tests</h2>
              </div>
              <Link to="/app/history">
                <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground hover:bg-accent/50 -mr-2">
                  View All <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
              </Link>
            </div>

            <div className="space-y-3">
              {showMockRecent ? (
                <div className="text-center py-10 text-muted-foreground text-sm border-2 border-dashed rounded-xl bg-accent/20">
                  <div className="flex justify-center mb-3 opacity-50">
                    <FlaskConical className="w-8 h-8" />
                  </div>
                  No analyses yet.<br/>Upload a sample to see history.
                </div>
              ) : (
                recentAnalyses.map((analysis, i) => {
                  const isClean = analysis.classification.includes("Clean");
                  const isPolluted = analysis.classification.includes("Polluted");
                  return (
                    <motion.div
                      key={analysis.id}
                      initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3, delay: 0.5 + i * 0.1 }}
                      className="flex items-center gap-4 p-3 rounded-xl border border-transparent hover:border-border hover:bg-accent/40 transition-all cursor-pointer group"
                    >
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 ${isClean ? 'bg-[#10B981]/10' : isPolluted ? 'bg-destructive/10' : 'bg-[#F59E0B]/10'}`}>
                        {isClean ? <CheckCircle2 className="w-6 h-6 text-[#10B981]" /> : <AlertTriangle className={`w-6 h-6 ${isPolluted ? 'text-destructive' : 'text-[#F59E0B]'}`} />}
                      </div>
                      
                      <div className="flex-1 overflow-hidden">
                        <div className="text-sm font-semibold text-foreground truncate">{analysis.image_name}</div>
                        <div className="text-xs font-medium text-muted-foreground mt-0.5">{format(new Date(analysis.analysed_at), 'MMM d, h:mm a')}</div>
                      </div>

                      <div className="text-right">
                        <div className="text-base font-bold text-foreground">{analysis.quality_score}</div>
                        <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Score</div>
                      </div>
                    </motion.div>
                  )
                })
              )}
            </div>
          </Card>
          
          <Card className="bg-[#0F172A] border-none p-6 text-center relative overflow-hidden shrink-0 shadow-xl shadow-blue-900/10">
            <div className="absolute inset-0 bg-gradient-to-br from-[#0EA5E9]/20 via-transparent to-[#10B981]/10"></div>
            <div className="absolute -top-24 -right-24 w-48 h-48 bg-[#0EA5E9]/20 rounded-full blur-3xl"></div>
            <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-[#10B981]/20 rounded-full blur-3xl"></div>
            <div className="relative z-10 py-2">
              <h3 className="text-xl font-semibold text-white mb-4">Analyze New Sample</h3>
              <Link to="/app/analysis">
                <Button size="lg" className="w-full bg-[#0EA5E9] hover:bg-[#0284C7] text-white shadow-lg shadow-[#0EA5E9]/25 transition-all hover:scale-[1.02]">
                  Start Analysis
                  <FlaskConical className="w-5 h-5 ml-2" />
                </Button>
              </Link>
            </div>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
