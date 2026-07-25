import { Link } from "react-router";
import { Droplets, Zap, Shield, TrendingUp, ArrowRight, CheckCircle2 } from "lucide-react";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { motion } from "motion/react";

export function Landing() {
  const features = [
    { icon: Zap, title: "AI-Powered Analysis", description: "Computer vision detects contaminants in 1.5 seconds" },
    { icon: Shield, title: "89% Accuracy", description: "Scientific methodology validated by researchers" },
    { icon: TrendingUp, title: "Real-time Insights", description: "Get instant water quality scores and reports" },
  ];

  const stats = [
    { value: "10K+", label: "Samples Analyzed" },
    { value: "89%", label: "Accuracy Rate" },
    { value: "1.5s", label: "Avg. Scan Time" },
    { value: "50+", label: "Countries" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F8FAFC] via-white to-[#F1F5F9]">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="relative">
              <Droplets className="w-8 h-8 text-[#0EA5E9]" />
              <div className="absolute inset-0 bg-[#0EA5E9] blur-lg opacity-50 group-hover:opacity-75 transition-opacity"></div>
            </div>
            <span className="text-xl tracking-tight text-slate-900 font-bold">AquaVision</span>
          </Link>
          
          <nav className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-slate-600 hover:text-[#0EA5E9] transition-colors font-medium">Features</a>
            <a href="#science" className="text-slate-600 hover:text-[#0EA5E9] transition-colors font-medium">Science</a>
            <a href="#pricing" className="text-slate-600 hover:text-[#0EA5E9] transition-colors font-medium">Pricing</a>
          </nav>

          <div className="flex items-center gap-4">
            <Link to="/login">
              <Button variant="ghost" className="font-medium">Login</Button>
            </Link>
            <Link to="/signup">
              <Button className="bg-gradient-to-r from-[#0EA5E9] to-[#0284C7] hover:shadow-lg hover:shadow-[#0EA5E9]/30 transition-all font-medium">
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-6 py-20 md:py-32">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-4xl mx-auto"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#0EA5E9]/10 border border-[#0EA5E9]/20 text-[#0EA5E9] mb-6">
            <CheckCircle2 className="w-4 h-4" />
            <span className="text-sm font-medium">Trusted by 50+ NGOs and Municipalities</span>
          </div>

          <h1 className="text-5xl md:text-7xl tracking-tight text-slate-900 mb-6 font-bold">
            Understand Your Water
            <br />
            <span className="bg-gradient-to-r from-[#0EA5E9] to-[#0284C7] bg-clip-text text-transparent">
              Before You Drink It
            </span>
          </h1>

          <p className="text-xl text-slate-600 mb-10 max-w-2xl mx-auto leading-relaxed">
            AI-powered water quality analysis using advanced computer vision. 
            Get professional-grade insights in seconds from a single photo.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/app/analysis">
              <Button 
                size="lg" 
                className="bg-gradient-to-r from-[#0EA5E9] to-[#0284C7] hover:shadow-xl hover:shadow-[#0EA5E9]/30 transition-all px-8 group font-medium"
              >
                Analyze Sample
                <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
            <Link to="/app">
              <Button size="lg" variant="outline" className="border-slate-300 font-medium px-8 hover:bg-slate-50">
                View Demo Dashboard
              </Button>
            </Link>
          </div>
        </motion.div>

        {/* Hero Image - 3D Water Droplet Placeholder */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="mt-16 relative"
        >
          <div className="relative mx-auto max-w-4xl aspect-video rounded-2xl bg-gradient-to-br from-[#0EA5E9]/20 to-[#10B981]/20 border border-slate-200 overflow-hidden shadow-2xl shadow-blue-900/5">
            <div className="absolute inset-0 flex items-center justify-center flex-col">
              <Droplets className="w-24 h-24 text-[#0EA5E9] opacity-40 mb-4" />
              <div className="text-[#0EA5E9]/60 font-medium tracking-widest uppercase text-sm">Computer Vision Engine</div>
            </div>
            {/* Scanning laser line animation */}
            <motion.div
              className="absolute inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-[#0EA5E9] to-transparent shadow-[0_0_15px_rgba(14,165,233,0.5)]"
              animate={{ top: ['0%', '100%'] }}
              transition={{ duration: 2.5, repeat: Infinity, ease: "linear" }}
            />
          </div>
        </motion.div>
      </section>

      {/* Stats Section */}
      <section className="max-w-7xl mx-auto px-6 py-12 border-y border-slate-200 bg-slate-50/50">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="text-center"
            >
              <div className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-[#0EA5E9] to-[#0284C7] bg-clip-text text-transparent mb-2">
                {stat.value}
              </div>
              <div className="text-slate-600 font-medium uppercase tracking-wider text-xs">{stat.label}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="max-w-7xl mx-auto px-6 py-24 scroll-mt-20">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold tracking-tight text-slate-900 mb-4">
            Scientific Minimalism Meets AI
          </h2>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto">
            Advanced technology that makes water quality testing accessible to everyone, anywhere in the world.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {features.map((feature, i) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
              >
                <Card className="p-8 border-slate-200 hover:border-[#0EA5E9]/30 hover:shadow-xl hover:shadow-[#0EA5E9]/10 transition-all h-full bg-white/50 backdrop-blur-sm">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#0EA5E9] to-[#0284C7] flex items-center justify-center mb-6 shadow-lg shadow-blue-500/20">
                    <Icon className="w-7 h-7 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 mb-3">{feature.title}</h3>
                  <p className="text-slate-600 leading-relaxed">{feature.description}</p>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Science Section */}
      <section id="science" className="bg-slate-900 text-white py-24 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0EA5E9]/20 text-[#38bdf8] mb-6">
                <Shield className="w-4 h-4" />
                <span className="text-xs font-bold tracking-widest uppercase">The Methodology</span>
              </div>
              <h2 className="text-4xl tracking-tight font-bold mb-6">Backed by Advanced Computer Vision</h2>
              <p className="text-lg text-slate-300 mb-6 leading-relaxed">
                Our proprietary ML models analyze over 20 distinct visual features in a water sample—including turbidity, particle density, and color variance—to accurately estimate dissolved solids and contamination levels.
              </p>
              <p className="text-lg text-slate-300 mb-8 leading-relaxed">
                Trained on thousands of laboratory-verified samples, AquaVision achieves an 89% correlation with traditional chemical testing for visible impurities.
              </p>
              <Link to="/app/analysis">
                <Button className="bg-[#0EA5E9] hover:bg-[#0284C7] text-white">
                  See how it works <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-br from-[#0EA5E9]/30 to-[#10B981]/30 blur-3xl rounded-full"></div>
              <Card className="relative p-8 bg-slate-800/50 backdrop-blur-xl border-slate-700">
                <div className="space-y-4">
                  <div className="flex justify-between items-center mb-6">
                    <div className="text-slate-400 text-sm font-mono">Neural Network Output Logs</div>
                    <div className="flex gap-2">
                      <div className="w-3 h-3 rounded-full bg-red-500"></div>
                      <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                      <div className="w-3 h-3 rounded-full bg-green-500"></div>
                    </div>
                  </div>
                  <div className="font-mono text-sm space-y-2 text-slate-300">
                    <div className="text-[#38bdf8]">&gt; Initializing image processor... OK</div>
                    <div>&gt; Extracting RGB histograms... Done</div>
                    <div>&gt; Calculating GLCM texture matrices... Done</div>
                    <div>&gt; Particle density estimate: 14 ppm</div>
                    <div>&gt; Light scattering (Turbidity): 2.1 NTU</div>
                    <div className="pt-4 text-[#10B981] font-bold">&gt; FINAL PREDICTION: CLEAN (94% CONFIDENCE)</div>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="max-w-7xl mx-auto px-6 py-24 scroll-mt-20">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold tracking-tight text-slate-900 mb-4">Transparent Pricing</h2>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto">
            Choose the plan that fits your water testing needs. No hidden fees.
          </p>
        </div>
        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          <Card className="p-10 border-slate-200 text-center flex flex-col hover:shadow-lg transition-shadow bg-white">
            <h3 className="text-2xl font-bold mb-2">Basic</h3>
            <p className="text-slate-500 mb-6">For personal home use</p>
            <div className="text-5xl font-extrabold mb-8">$0<span className="text-lg text-slate-500 font-medium">/mo</span></div>
            <ul className="text-slate-600 space-y-4 mb-10 flex-1 text-left max-w-[200px] mx-auto">
              <li className="flex items-center gap-3"><CheckCircle2 className="w-5 h-5 text-green-500"/> 10 Scans per month</li>
              <li className="flex items-center gap-3"><CheckCircle2 className="w-5 h-5 text-green-500"/> Basic Quality Score</li>
              <li className="flex items-center gap-3"><CheckCircle2 className="w-5 h-5 text-green-500"/> Community Support</li>
            </ul>
            <Link to="/signup"><Button className="w-full text-lg h-12" variant="outline">Start for Free</Button></Link>
          </Card>
          <Card className="p-10 border-[#0EA5E9] shadow-2xl shadow-[#0EA5E9]/10 text-center relative overflow-hidden flex flex-col bg-white">
            <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-[#0EA5E9] to-[#0284C7]"></div>
            <div className="absolute top-4 right-4"><Badge className="bg-[#0EA5E9]/10 text-[#0EA5E9] border-none font-bold">POPULAR</Badge></div>
            <h3 className="text-2xl font-bold mb-2">Pro</h3>
            <p className="text-slate-500 mb-6">For professionals & NGOs</p>
            <div className="text-5xl font-extrabold mb-8">$29<span className="text-lg text-slate-500 font-medium">/mo</span></div>
            <ul className="text-slate-600 space-y-4 mb-10 flex-1 text-left max-w-[250px] mx-auto">
              <li className="flex items-center gap-3"><CheckCircle2 className="w-5 h-5 text-[#0EA5E9]"/> Unlimited Scans</li>
              <li className="flex items-center gap-3"><CheckCircle2 className="w-5 h-5 text-[#0EA5E9]"/> Advanced Lab Recommendations</li>
              <li className="flex items-center gap-3"><CheckCircle2 className="w-5 h-5 text-[#0EA5E9]"/> PDF Report Generation</li>
              <li className="flex items-center gap-3"><CheckCircle2 className="w-5 h-5 text-[#0EA5E9]"/> Priority Support</li>
            </ul>
            <Link to="/signup"><Button className="w-full text-lg h-12 bg-[#0EA5E9] hover:bg-[#0284C7] text-white">Upgrade to Pro</Button></Link>
          </Card>
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-7xl mx-auto px-6 py-20">
        <Card className="bg-gradient-to-br from-[#0F172A] to-[#1E293B] border-none p-12 md:p-16 text-center overflow-hidden relative shadow-2xl shadow-slate-900/20">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-[#0EA5E9]/20 via-transparent to-transparent"></div>
          <div className="relative z-10">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
              Ready to Analyze Your Water?
            </h2>
            <p className="text-xl text-slate-300 mb-8 max-w-2xl mx-auto">
              Join thousands of users ensuring water safety with AI-powered analysis.
            </p>
            <Link to="/signup">
              <Button 
                size="lg" 
                className="bg-gradient-to-r from-[#0EA5E9] to-[#0284C7] hover:shadow-xl hover:shadow-[#0EA5E9]/30 transition-all px-8 h-14 text-lg font-medium"
              >
                Start Free Trial
              </Button>
            </Link>
          </div>
        </Card>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Droplets className="w-6 h-6 text-[#0EA5E9]" />
              <span className="text-slate-600 font-medium">© 2026 AquaVision. Climate-Tech for Good.</span>
            </div>
            <div className="flex items-center gap-8 text-sm font-medium text-slate-500">
              <a href="#" className="hover:text-slate-900 transition-colors">Privacy Policy</a>
              <a href="#" className="hover:text-slate-900 transition-colors">Terms of Service</a>
              <a href="#" className="hover:text-slate-900 transition-colors">Contact Us</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
