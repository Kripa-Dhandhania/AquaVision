import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { FlaskConical, TrendingUp, AlertTriangle, CheckCircle2, ArrowRight } from "lucide-react";
import { motion } from "motion/react";
import { Link } from "react-router";

const chartData = [
  { date: "May 25", score: 78 },
  { date: "May 26", score: 82 },
  { date: "May 27", score: 75 },
  { date: "May 28", score: 88 },
  { date: "May 29", score: 85 },
  { date: "May 30", score: 91 },
  { date: "May 31", score: 89 },
  { date: "Jun 1", score: 92 },
  { date: "Jun 2", score: 87 },
  { date: "Jun 3", score: 94 },
  { date: "Jun 4", score: 90 },
  { date: "Jun 5", score: 88 },
  { date: "Jun 6", score: 93 },
  { date: "Jun 7", score: 91 },
];

const recentAnalyses = [
  { id: 1, location: "Kitchen Tap", score: 91, status: "clean", date: "2 hours ago" },
  { id: 2, location: "Well Water", score: 78, status: "turbid", date: "1 day ago" },
  { id: 3, location: "River Sample", score: 45, status: "unsafe", date: "2 days ago" },
];

export function Dashboard() {
  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl text-foreground mb-2">Dashboard</h1>
        <p className="text-muted-foreground">Monitor your water quality insights and trends</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <Card className="p-6 border-border hover:shadow-lg transition-shadow">
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#0EA5E9] to-[#0284C7] flex items-center justify-center">
                <FlaskConical className="w-6 h-6 text-white" />
              </div>
              <Badge variant="secondary" className="bg-[#0EA5E9]/10 text-[#0EA5E9] border-[#0EA5E9]/20">
                +12%
              </Badge>
            </div>
            <div className="text-3xl mb-1">147</div>
            <div className="text-sm text-muted-foreground">Total Analyses</div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
        >
          <Card className="p-6 border-border hover:shadow-lg transition-shadow">
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#10B981] to-[#059669] flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <Badge variant="secondary" className="bg-[#10B981]/10 text-[#10B981] border-[#10B981]/20">
                Excellent
              </Badge>
            </div>
            <div className="text-3xl mb-1">87.3</div>
            <div className="text-sm text-muted-foreground">Avg. Purity Score</div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
        >
          <Card className="p-6 border-border hover:shadow-lg transition-shadow">
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#F59E0B] to-[#D97706] flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-white" />
              </div>
              <Badge variant="secondary" className="bg-[#F59E0B]/10 text-[#F59E0B] border-[#F59E0B]/20">
                -8%
              </Badge>
            </div>
            <div className="text-3xl mb-1">23</div>
            <div className="text-sm text-muted-foreground">Alerts Found</div>
          </Card>
        </motion.div>
      </div>

      {/* Chart */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
      >
        <Card className="p-6 mb-8 border-border">
          <div className="mb-6">
            <h2 className="text-xl text-foreground mb-1">Water Quality Trend</h2>
            <p className="text-sm text-muted-foreground">Last 14 days local water quality scores</p>
          </div>
          
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0EA5E9" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#0EA5E9" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.1)" />
              <XAxis 
                dataKey="date" 
                stroke="#64748B"
                style={{ fontSize: '12px' }}
              />
              <YAxis 
                stroke="#64748B"
                style={{ fontSize: '12px' }}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'white',
                  border: '1px solid #E2E8F0',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                }}
              />
              <Area 
                type="monotone" 
                dataKey="score" 
                stroke="#0EA5E9" 
                strokeWidth={2}
                fillOpacity={1} 
                fill="url(#colorScore)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </Card>
      </motion.div>

      {/* Recent Analyses */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
      >
        <Card className="p-6 border-border">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl text-foreground mb-1">Recent Analyses</h2>
              <p className="text-sm text-muted-foreground">Your latest water quality tests</p>
            </div>
            <Link to="/app/history">
              <Button variant="outline" size="sm" className="group">
                View All
                <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
          </div>

          <div className="space-y-4">
            {recentAnalyses.map((analysis, i) => (
              <motion.div
                key={analysis.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: 0.5 + i * 0.1 }}
                className="flex items-center justify-between p-4 rounded-lg border border-border hover:bg-accent transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-4">
                  {analysis.status === 'clean' && (
                    <div className="w-10 h-10 rounded-lg bg-[#10B981]/10 flex items-center justify-center">
                      <CheckCircle2 className="w-5 h-5 text-[#10B981]" />
                    </div>
                  )}
                  {analysis.status === 'turbid' && (
                    <div className="w-10 h-10 rounded-lg bg-[#F59E0B]/10 flex items-center justify-center">
                      <AlertTriangle className="w-5 h-5 text-[#F59E0B]" />
                    </div>
                  )}
                  {analysis.status === 'unsafe' && (
                    <div className="w-10 h-10 rounded-lg bg-destructive/10 flex items-center justify-center">
                      <AlertTriangle className="w-5 h-5 text-destructive" />
                    </div>
                  )}
                  
                  <div>
                    <div className="text-foreground mb-1">{analysis.location}</div>
                    <div className="text-sm text-muted-foreground">{analysis.date}</div>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className="text-2xl text-foreground">{analysis.score}</div>
                    <div className="text-xs text-muted-foreground">WQS</div>
                  </div>
                  
                  {analysis.status === 'clean' && (
                    <Badge className="bg-[#10B981] text-white border-none">Clean</Badge>
                  )}
                  {analysis.status === 'turbid' && (
                    <Badge className="bg-[#F59E0B] text-white border-none">Turbid</Badge>
                  )}
                  {analysis.status === 'unsafe' && (
                    <Badge variant="destructive">Unsafe</Badge>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </Card>
      </motion.div>

      {/* Quick Action */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.7 }}
        className="mt-8"
      >
        <Card className="bg-gradient-to-br from-[#0F172A] to-[#1E293B] border-none p-8 text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-[#0EA5E9]/10 to-transparent"></div>
          <div className="relative z-10">
            <h3 className="text-2xl text-white mb-4">Ready to analyze a new sample?</h3>
            <Link to="/app/analysis">
              <Button 
                size="lg"
                className="bg-gradient-to-r from-[#0EA5E9] to-[#0284C7] hover:shadow-xl hover:shadow-[#0EA5E9]/30 transition-all"
              >
                Start Analysis
                <FlaskConical className="w-5 h-5 ml-2" />
              </Button>
            </Link>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}
