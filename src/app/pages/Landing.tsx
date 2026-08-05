import { Link } from "react-router";
import { useId } from "react";
import {
  Droplets,
  Shield,
  Gauge,
  Waves,
  ArrowRight,
  CheckCircle2,
  ScanLine,
  Activity,
} from "lucide-react";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { motion } from "motion/react";

/**
 * Font setup — add to index.html <head> (or your global CSS):
 * <link rel="preconnect" href="https://fonts.googleapis.com">
 * <link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,440;9..144,560;9..144,680&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet">
 */
const display = { fontFamily: "'Fraunces', Georgia, serif" };
const mono = { fontFamily: "'JetBrains Mono', ui-monospace, monospace" };

const INK = "#0A1F2B";
const TEAL = "#1FAE9F";

/** Signature motif: tiled bathymetric contour lines — reads as "measuring water", not decoration. */
function ContourField({ className = "", tone = "dark", opacity = 1 }) {
  const id = useId();
  const stroke = tone === "dark" ? "#EAF4F4" : TEAL;
  return (
    <svg
      className={className}
      viewBox="0 0 400 400"
      preserveAspectRatio="none"
      aria-hidden="true"
      style={{ opacity }}
    >
      <defs>
        <pattern id={id} width="72" height="36" patternUnits="userSpaceOnUse">
          <path d="M0 18 Q 18 2 36 18 T 72 18" fill="none" stroke={stroke} strokeWidth="1" opacity="0.55" />
          <path d="M0 27 Q 18 11 36 27 T 72 27" fill="none" stroke={stroke} strokeWidth="1" opacity="0.3" />
          <path d="M0 9 Q 18 -7 36 9 T 72 9" fill="none" stroke={stroke} strokeWidth="1" opacity="0.18" />
        </pattern>
      </defs>
      <rect width="400" height="400" fill={`url(#${id})`} />
    </svg>
  );
}

export function Landing() {
  const readouts = [
    { label: "Turbidity", value: "2.1", unit: "NTU" },
    { label: "Est. TDS", value: "138", unit: "ppm" },
    { label: "Particle Density", value: "14", unit: "ppm" },
    { label: "Confidence", value: "94", unit: "%" },
  ];

  const features = [
    {
      icon: ScanLine,
      title: "One photo, full readout",
      description: "Point your camera at a sample. The model isolates turbidity, particulates, and colour variance in 1.5 seconds.",
    },
    {
      icon: Gauge,
      title: "72% lab correlation",
      description: "Validated against 100+ verified samples, not a marketing estimate.",
    },
    {
      icon: Activity,
      title: "Trend, not just a snapshot",
      description: "Every scan logs to a running history, so a well or tank's water tells you a story over weeks, not one moment.",
    },
  ];

  const stats = [
    { value: "100+", label: "Samples analysed" },
    { value: "72%", label: "Accuracy" },
    { value: "1.5s", label: "Average scan time" },
  ];

  return (
    <div className="min-h-screen bg-[#F5FAF9]" style={{ fontFamily: "'Inter', system-ui, sans-serif" }}>
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-[#0A1F2B]/10 bg-[#F5FAF9]/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="relative flex h-8 w-8 items-center justify-center rounded-[6px] bg-[#0A1F2B]">
              <Droplets className="w-4 h-4 text-[#1FAE9F]" strokeWidth={2.25} />
            </span>
            <span className="text-lg tracking-tight text-[#0A1F2B] font-semibold" style={display}>
              AquaVision
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-9">
            {["Features", "Science", "Pricing"].map((item) => (
              <a
                key={item}
                href={`#${item.toLowerCase()}`}
                className="text-[13px] font-medium tracking-wide uppercase text-[#4A6572] hover:text-[#0A1F2B] transition-colors relative group"
              >
                {item}
                <span className="absolute -bottom-1 left-0 h-px w-0 bg-[#1FAE9F] transition-all group-hover:w-full" />
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <Link to="/login">
              <Button variant="ghost" className="font-medium text-[#0A1F2B] hover:bg-[#0A1F2B]/5">
                Log in
              </Button>
            </Link>
            <Link to="/signup">
              <Button className="bg-[#0A1F2B] hover:bg-[#0F2B38] text-white font-medium rounded-[6px]">
                Get started
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-7xl mx-auto px-6 pt-16 pb-20 md:pt-24 md:pb-28">
        <div className="grid lg:grid-cols-[1.05fr_1fr] gap-14 items-center">
          {/* Left: thesis */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.18em] uppercase text-[#158377] mb-6">
              <span className="h-1.5 w-1.5 rounded-full bg-[#1FAE9F]" />
              Field-ready water diagnostics
            </div>

            <h1
              className="text-[2.75rem] leading-[1.05] md:text-6xl md:leading-[1.03] text-[#0A1F2B] mb-6 font-semibold tracking-tight"
              style={display}
            >
              Know what's in your water
              <br />
              before you drink it.
            </h1>

            <p className="text-lg text-[#4A6572] mb-9 max-w-lg leading-relaxed">
              AquaVision reads a single photo of a water sample and returns a
              lab-correlated quality score in seconds — built for field teams,
              not just lab benches.
            </p>

            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 mb-10">
              <Link to="/app/analysis">
                <Button
                  size="lg"
                  className="bg-[#0A1F2B] hover:bg-[#0F2B38] text-white px-7 h-12 rounded-[6px] font-medium group"
                >
                  Analyse a sample
                  <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-0.5 transition-transform" />
                </Button>
              </Link>
              <Link to="/app">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-[#0A1F2B]/20 text-[#0A1F2B] hover:bg-[#0A1F2B]/5 px-7 h-12 rounded-[6px] font-medium"
                >
                  View demo dashboard
                </Button>
              </Link>
            </div>

            <div className="flex items-center gap-2 text-sm text-[#4A6572]">
              <CheckCircle2 className="w-4 h-4 text-[#1FAE9F]" />
              Can be used by NGOs and municipal water teams
            </div>
          </motion.div>

          {/* Right: live instrument readout — the product itself, front and centre */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="relative"
          >
            <div className="relative rounded-xl overflow-hidden bg-[#0A1F2B] shadow-[0_30px_60px_-25px_rgba(10,31,43,0.45)]">
              <ContourField className="absolute inset-0 w-full h-full" tone="dark" opacity={0.5} />

              {/* scanning line */}
              <motion.div
                className="absolute inset-x-0 h-px bg-[#1FAE9F] shadow-[0_0_16px_2px_rgba(31,174,159,0.7)]"
                animate={{ top: ["6%", "94%", "6%"] }}
                transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
              />

              <div className="relative p-7 md:p-8">
                <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#1FAE9F] animate-pulse" />
                    <span className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#8FC5C0]" style={mono}>
                      Live analysis
                    </span>
                  </div>
                  <Waves className="w-4 h-4 text-[#8FC5C0]/50" />
                </div>

                <div className="aspect-[4/3] rounded-lg border border-white/10 bg-white/[0.03] flex items-center justify-center mb-7">
                  {/* <Droplets className="w-12 h-12 text-[#1FAE9F]/40" strokeWidth={1.2} /> */}
                  <img src="waterCV.jpg" alt="waterCV" />
                </div>

                <div className="grid grid-cols-2 gap-x-6 gap-y-5">
                  {readouts.map((r) => (
                    <div key={r.label}>
                      <div className="text-[10px] font-medium tracking-[0.12em] uppercase text-[#8FC5C0]/70 mb-1">
                        {r.label}
                      </div>
                      <div className="flex items-baseline gap-1" style={mono}>
                        <span className="text-2xl text-white font-medium">{r.value}</span>
                        <span className="text-xs text-[#8FC5C0]/60">{r.unit}</span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-7 pt-5 border-t border-white/10 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#1FAE9F]" />
                  <span className="text-sm text-white/90 font-medium" style={mono}>
                    CLEAN — 94% confidence
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats strip — instrument-panel styling, not a generic gradient block */}
      <section className="relative bg-[#0A1F2B] overflow-hidden">
        <ContourField className="absolute inset-0 w-full h-full" tone="dark" opacity={0.12} />
        <div className="relative max-w-7xl mx-auto px-6 py-10">
          <div className="grid grid-cols-2 md:grid-cols-3">
            {stats.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.08 }}
                className={`text-center py-4 ${i !== 0 ? "md:border-l md:border-white/10" : ""}`}
              >
                <div className="text-3xl md:text-4xl text-white font-medium mb-1" style={mono}>
                  {stat.value}
                </div>
                <div className="text-[11px] uppercase tracking-[0.14em] text-[#8FC5C0]/70">
                  {stat.label}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="max-w-7xl mx-auto px-6 py-24 md:py-28 scroll-mt-20">
        <div className="max-w-xl mb-16">
          <div className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#158377] mb-4">
            Why it works
          </div>
          <h2 className="text-4xl md:text-[2.75rem] leading-[1.1] text-[#0A1F2B] font-semibold tracking-tight" style={display}>
            Scientific rigour, without the lab.
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-px bg-[#0A1F2B]/10 rounded-xl overflow-hidden">
          {features.map((feature, i) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="bg-[#F5FAF9] p-9"
              >
                <div className="relative w-11 h-11 mb-7 flex items-center justify-center">
                  <div className="absolute inset-0 border border-[#0A1F2B]/15" />
                  <div className="absolute top-0 left-0 w-2.5 h-2.5 border-t border-l border-[#1FAE9F]" />
                  <div className="absolute bottom-0 right-0 w-2.5 h-2.5 border-b border-r border-[#1FAE9F]" />
                  <Icon className="w-5 h-5 text-[#0A1F2B]" strokeWidth={1.75} />
                </div>
                <h3 className="text-lg font-semibold text-[#0A1F2B] mb-2.5" style={display}>
                  {feature.title}
                </h3>
                <p className="text-[#4A6572] leading-relaxed text-[15px]">{feature.description}</p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Science */}
      <section id="science" className="relative bg-[#0A1F2B] text-white py-24 md:py-28 scroll-mt-20 overflow-hidden">
        <ContourField className="absolute inset-0 w-full h-full" tone="dark" opacity={0.08} />
        <div className="relative max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            <div>
              <div className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.18em] uppercase text-[#1FAE9F] mb-6">
                <Shield className="w-3.5 h-3.5" />
                The methodology
              </div>
              <h2 className="text-4xl leading-[1.1] font-semibold mb-6 tracking-tight" style={display}>
                Twenty visual features, one confidence score.
              </h2>
              <p className="text-[17px] text-[#B9D4D1] mb-5 leading-relaxed">
                Our models read turbidity, particle density, and colour variance
                directly from the image — the same visual cues a trained
                technician looks for, applied consistently at scale.
              </p>
              <p className="text-[17px] text-[#B9D4D1] mb-9 leading-relaxed">
                Trained on thousands of lab-verified samples, AquaVision reaches
                72% correlation with chemical bench testing for visible
                impurities.
              </p>
              <Link to="/app/analysis">
                <Button className="bg-[#1FAE9F] hover:bg-[#178f83] text-[#0A1F2B] font-medium rounded-[6px]">
                  See how it works <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>

            <Card className="p-7 bg-[#0F2B38] border-white/10 rounded-lg">
              <div className="flex justify-between items-center mb-6">
                <div className="text-[#8FC5C0]/70 text-xs" style={mono}>
                  analysis_log.txt
                </div>
                <div className="flex gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-white/15" />
                  <div className="w-2.5 h-2.5 rounded-full bg-white/15" />
                  <div className="w-2.5 h-2.5 rounded-full bg-[#1FAE9F]" />
                </div>
              </div>
              <div className="text-sm space-y-2.5 text-[#B9D4D1]" style={mono}>
                <div className="text-[#1FAE9F]">$ initializing image processor · ok</div>
                <div>$ extracting rgb histograms · done</div>
                <div>$ calculating glcm texture matrices · done</div>
                <div>$ particle density estimate → 14 ppm</div>
                <div>$ light scattering (turbidity) → 2.1 ntu</div>
                <div className="pt-4 text-white font-medium">
                  → PREDICTION: CLEAN <span className="text-[#1FAE9F]">(94% confidence)</span>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="max-w-7xl mx-auto px-6 py-24 md:py-28 scroll-mt-20">
        <div className="max-w-xl mb-16">
          <div className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#158377] mb-4">
            Pricing
          </div>
          <h2 className="text-4xl md:text-[2.75rem] leading-[1.1] text-[#0A1F2B] font-semibold tracking-tight" style={display}>
            Straightforward, either way.
          </h2>
        </div>

        <div className="grid md:grid-cols-2 gap-6 max-w-4xl">
          <Card className="p-10 border border-[#0A1F2B]/12 rounded-xl flex flex-col bg-white">
            <h3 className="text-xl font-semibold text-[#0A1F2B] mb-1.5" style={display}>Basic</h3>
            <p className="text-[#4A6572] text-sm mb-7">For personal, home use</p>
            <div className="mb-8" style={mono}>
              <span className="text-4xl font-medium text-[#0A1F2B]">₹0</span>
              <span className="text-sm text-[#4A6572]"> / mo</span>
            </div>
            <ul className="text-[#4A6572] space-y-3.5 mb-10 flex-1 text-[15px]">
              {["10 scans per month", "Basic quality score", "Community support"].map((t) => (
                <li key={t} className="flex items-center gap-3">
                  <CheckCircle2 className="w-4 h-4 text-[#1FAE9F] shrink-0" /> {t}
                </li>
              ))}
            </ul>
            <Link to="/signup">
              <Button variant="outline" className="w-full h-11 rounded-[6px] border-[#0A1F2B]/20 text-[#0A1F2B] hover:bg-[#0A1F2B]/5 font-medium">
                Start for free
              </Button>
            </Link>
          </Card>

          <Card className="p-10 rounded-xl flex flex-col bg-[#0A1F2B] text-white border border-[#0A1F2B] relative overflow-hidden">
            <ContourField className="absolute inset-0 w-full h-full" tone="dark" opacity={0.1} />
            <div className="relative">
              <div className="flex items-center justify-between mb-1.5">
                <h3 className="text-xl font-semibold" style={display}>Pro</h3>
                <Badge className="bg-[#1FAE9F]/15 text-[#1FAE9F] border-none font-semibold text-[10px] tracking-wide uppercase">
                  Most chosen
                </Badge>
              </div>
              <p className="text-[#B9D4D1] text-sm mb-7">For professionals & NGOs</p>
              <div className="mb-8" style={mono}>
                <span className="text-4xl font-medium">₹29</span>
                <span className="text-sm text-[#B9D4D1]"> / mo</span>
              </div>
              <ul className="text-[#DCEEEC] space-y-3.5 mb-10 text-[15px]">
                {["Unlimited scans", "Advanced lab recommendations", "PDF report generation", "Priority support"].map((t) => (
                  <li key={t} className="flex items-center gap-3">
                    <CheckCircle2 className="w-4 h-4 text-[#1FAE9F] shrink-0" /> {t}
                  </li>
                ))}
              </ul>
              <Link to="/signup">
                <Button className="w-full h-11 rounded-[6px] bg-[#1FAE9F] hover:bg-[#178f83] text-[#0A1F2B] font-semibold">
                  Upgrade to Pro
                </Button>
              </Link>
            </div>
          </Card>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-7xl mx-auto px-6 pb-24">
        <div className="relative rounded-2xl bg-[#0A1F2B] overflow-hidden px-10 py-16 md:py-20 text-center">
          <ContourField className="absolute inset-0 w-full h-full" tone="dark" opacity={0.16} />
          <div className="relative">
            <h2 className="text-4xl md:text-5xl text-white font-semibold mb-5 tracking-tight" style={display}>
              Ready to test your water?
            </h2>
            <p className="text-lg text-[#B9D4D1] mb-9 max-w-xl mx-auto">
              Join the field teams and households already using AquaVision to
              stay ahead of what's in their water.
            </p>
            <Link to="/signup">
              <Button
                size="lg"
                className="bg-[#1FAE9F] hover:bg-[#178f83] text-[#0A1F2B] px-8 h-12 rounded-[6px] font-semibold"
              >
                Start free trial
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#0A1F2B]/10">
        <div className="max-w-7xl mx-auto px-6 py-10">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <Droplets className="w-4 h-4 text-[#1FAE9F]" />
              <span className="text-[#4A6572] text-sm">© 2026 AquaVision. Climate-tech for good.</span>
            </div>
            <div className="flex items-center gap-8 text-sm text-[#4A6572]">
              <a href="#" className="hover:text-[#0A1F2B] transition-colors">Privacy policy</a>
              <a href="#" className="hover:text-[#0A1F2B] transition-colors">Terms of service</a>
              <a href="#" className="hover:text-[#0A1F2B] transition-colors">Contact us</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
