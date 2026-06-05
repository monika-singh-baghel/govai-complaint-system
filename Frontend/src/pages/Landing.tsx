import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Brain, Shield, BarChart3, Map, Users, Zap, ArrowRight, CheckCircle2,
  GitBranch, Clock, AlertTriangle, FileText, Lightbulb, Github, Twitter,
  Mail, ChevronRight, Star, LogIn, UserPlus, MessageCircle,
} from "lucide-react";
import { ThemeToggle } from "@/components/shared/ThemeToggle";

import type { Variants } from "framer-motion";

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55 } },
};

const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1 } },
};

const FEATURES_LIST = [
  { role: "Citizen", icon: Users, color: "bg-info/10 text-info border-info/30", features: ["Submit complaints with photo proof", "AI-assisted routing", "Track status & give feedback", "Chatbot assistant"] },
  { role: "Authority", icon: Shield, color: "bg-primary/10 text-primary border-primary/30", features: ["View assigned complaints", "Update status & resolve", "View citizen feedback", "Department-based routing"] },
  { role: "Admin", icon: BarChart3, color: "bg-accent/10 text-accent border-accent/30", features: ["Approve authority accounts", "Performance analytics", "AI insights & heatmap", "Chatbot analytics"] },
];

const Landing: React.FC = () => {
  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden">
      {/* Navbar */}
      <nav className="fixed top-0 inset-x-0 z-50 border-b border-border/40 bg-background/80 backdrop-blur-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg gradient-primary flex items-center justify-center">
              <Shield className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-heading font-bold text-lg text-foreground">GovAI</span>
          </div>
          <div className="hidden md:flex items-center gap-6 text-sm font-medium text-muted-foreground">
            <a href="#problem" className="hover:text-foreground transition-colors">Problem</a>
            <a href="#features" className="hover:text-foreground transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-foreground transition-colors">How it Works</a>
            <a href="#roles" className="hover:text-foreground transition-colors">Roles</a>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link to="/login" className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-border bg-card/60 text-foreground text-sm font-medium hover:bg-card transition-colors">
              <LogIn className="w-4 h-4" /> Sign In
            </Link>
            <Link to="/signup" className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors">
              <UserPlus className="w-4 h-4" /> Sign Up
            </Link>
          </div>
        </div>
      </nav>

      {/* ─── HERO ─── */}
      <section className="relative pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="absolute top-20 left-1/4 w-96 h-96 rounded-full bg-primary/10 blur-3xl pointer-events-none" />
        <div className="absolute top-40 right-1/4 w-80 h-80 rounded-full bg-accent/10 blur-3xl pointer-events-none" />
        <div className="max-w-5xl mx-auto text-center relative z-10">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5 }}>
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-primary/30 bg-primary/10 text-primary text-xs font-semibold mb-6">
              <Star className="w-3 h-3 fill-current" /> AI-Powered Governance Platform
            </span>
          </motion.div>
          <motion.h1 initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl sm:text-5xl md:text-6xl font-heading font-bold text-foreground leading-tight mb-6">
            Resolve Civic Complaints
            <span className="block bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">at the Speed of AI</span>
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }}
            className="text-lg text-muted-foreground max-w-2xl mx-auto mb-10">
            GovAI automatically classifies, routes, and escalates citizen complaints using NLP & predictive analytics —
            turning bureaucratic bottlenecks into fast, transparent resolutions.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/signup" className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl bg-primary text-primary-foreground font-semibold text-sm hover:bg-primary/90 transition-all shadow-lg shadow-primary/25 hover:shadow-primary/40">
              Get Started Free <ArrowRight className="w-4 h-4" />
            </Link>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.45 }}
            className="grid grid-cols-3 gap-6 mt-16 max-w-lg mx-auto">
            {[{ val: "94%", label: "AI Accuracy" }, { val: "3×", label: "Faster Resolution" }, { val: "99.9%", label: "Uptime SLA" }].map((s) => (
              <div key={s.label} className="text-center">
                <p className="text-2xl font-heading font-bold text-primary">{s.val}</p>
                <p className="text-xs text-muted-foreground mt-1">{s.label}</p>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ─── PROBLEM ─── */}
      <section id="problem" className="py-20 px-4 sm:px-6 lg:px-8 bg-muted/30">
        <div className="max-w-6xl mx-auto">
          <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true }} className="text-center mb-14">
            <h2 className="text-3xl font-heading font-bold text-foreground mb-4">The Broken Status Quo</h2>
            <p className="text-muted-foreground max-w-xl mx-auto">Traditional complaint systems fail citizens and authorities alike.</p>
          </motion.div>
          <motion.div variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true }} className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              { icon: Clock, title: "Slow Manual Triage", desc: "Complaints sit unread for days before a human even assigns them to the right department." },
              { icon: AlertTriangle, title: "Zero Transparency", desc: "Citizens submit complaints and hear nothing. No status updates, no accountability." },
              { icon: GitBranch, title: "Wrong Department Routing", desc: "Manual routing errors cause complaints to bounce between departments indefinitely." },
              { icon: FileText, title: "No Pattern Recognition", desc: "Repeated issues in the same area are treated as isolated events instead of systemic problems." },
              { icon: Users, title: "Uneven Workload", desc: "Some teams drown in tickets while others are idle — no intelligent load balancing." },
              { icon: BarChart3, title: "No Predictive Insights", desc: "Authorities react to crises instead of preventing them through data-driven forecasting." },
            ].map((p) => (
              <motion.div key={p.title} variants={fadeUp} className="p-5 rounded-xl border border-border/60 bg-card/60 glass-card">
                <div className="w-10 h-10 rounded-lg bg-destructive/10 flex items-center justify-center mb-4">
                  <p.icon className="w-5 h-5 text-destructive" />
                </div>
                <h3 className="font-heading font-semibold text-foreground mb-2">{p.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{p.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ─── SOLUTION ─── */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true }} className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-accent/30 bg-accent/10 text-accent text-xs font-semibold mb-4">
                <Zap className="w-3 h-3" /> The GovAI Solution
              </span>
              <h2 className="text-3xl font-heading font-bold text-foreground mb-5 leading-tight">AI-Driven Resolution from Submission to Closure</h2>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                GovAI uses NLP, sentiment analysis, and predictive models to automatically classify every complaint,
                score its urgency, detect duplicates, and route it to the right authority — all within seconds.
              </p>
              <ul className="space-y-3">
                {["Auto-classification with 94%+ accuracy", "Real-time urgency scoring & SLA enforcement", "Smart routing eliminates mis-assignment", "Explainable AI outputs citizens can understand", "Predictive heatmaps for proactive governance"].map((item) => (
                  <li key={item} className="flex items-center gap-3 text-sm text-foreground">
                    <CheckCircle2 className="w-4 h-4 text-success shrink-0" /> {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="relative">
              <div className="rounded-2xl border border-border/60 bg-card glass-card p-6 space-y-4">
                {[
                  { step: "01", label: "Complaint Submitted", color: "bg-info/10 text-info" },
                  { step: "02", label: "AI Classification & Scoring", color: "bg-primary/10 text-primary" },
                  { step: "03", label: "Smart Routing to Authority", color: "bg-accent/10 text-accent" },
                  { step: "04", label: "Status Updates & SLA Tracking", color: "bg-warning/10 text-warning" },
                  { step: "05", label: "Resolved & Closed", color: "bg-success/10 text-success" },
                ].map((s, i) => (
                  <motion.div key={s.step} initial={{ opacity: 0, x: 20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} className="flex items-center gap-4">
                    <span className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold font-heading ${s.color}`}>{s.step}</span>
                    <span className="text-sm font-medium text-foreground">{s.label}</span>
                    {i < 4 && <ChevronRight className="w-4 h-4 text-muted-foreground ml-auto" />}
                  </motion.div>
                ))}
              </div>
              <div className="absolute -inset-4 rounded-3xl bg-primary/5 -z-10 blur-xl" />
            </div>
          </motion.div>
        </div>
      </section>

      {/* ─── HOW IT WORKS ─── */}
      <section id="how-it-works" className="py-20 px-4 sm:px-6 lg:px-8 bg-muted/30">
        <div className="max-w-6xl mx-auto">
          <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true }} className="text-center mb-14">
            <h2 className="text-3xl font-heading font-bold text-foreground mb-4">How It Works</h2>
            <p className="text-muted-foreground max-w-xl mx-auto">A seamless three-party workflow powered by AI at every step.</p>
          </motion.div>
          <motion.div variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true }} className="grid md:grid-cols-4 gap-6">
            {[
              { n: "1", icon: FileText, title: "Citizen Submits", desc: "Fills a simple form with description, photo, and location." },
              { n: "2", icon: Brain, title: "AI Processes", desc: "NLP classifies, scores urgency, detects duplicates, and routes instantly." },
              { n: "3", icon: Shield, title: "Authority Acts", desc: "Assigned officer receives alert, updates status, resolves issue." },
              { n: "4", icon: BarChart3, title: "Admin Governs", desc: "Admin monitors analytics, SLA compliance, and predictive hotspots." },
            ].map((step, i) => (
              <motion.div key={step.n} variants={fadeUp} className="relative text-center">
                {i < 3 && <div className="hidden md:block absolute top-8 left-3/4 w-1/2 h-px border-t-2 border-dashed border-border" />}
                <div className="w-16 h-16 rounded-2xl gradient-primary flex items-center justify-center mx-auto mb-4 shadow-lg shadow-primary/20">
                  <step.icon className="w-7 h-7 text-primary-foreground" />
                </div>
                <span className="absolute top-0 right-1/4 w-5 h-5 rounded-full bg-accent text-accent-foreground text-[10px] font-bold flex items-center justify-center">{step.n}</span>
                <h3 className="font-heading font-semibold text-foreground mb-2">{step.title}</h3>
                <p className="text-sm text-muted-foreground">{step.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ─── FOOTER ─── */}
      <footer className="border-t border-border bg-card/40 px-4 sm:px-6 lg:px-8 py-12">
        <div className="max-w-6xl mx-auto">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-10">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
                  <Shield className="w-4 h-4 text-primary-foreground" />
                </div>
                <span className="font-heading font-bold text-foreground">GovAI</span>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">AI-driven complaint resolution for modern municipalities.</p>
              <div className="flex items-center gap-3 mt-4">
                <a href="#" className="p-2 rounded-lg hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"><Github className="w-4 h-4" /></a>
                <a href="#" className="p-2 rounded-lg hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"><Twitter className="w-4 h-4" /></a>
                <a href="#" className="p-2 rounded-lg hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"><Mail className="w-4 h-4" /></a>
              </div>
            </div>
            {[
              { title: "Product", links: ["Features", "How it Works", "Tech Stack", "Roadmap"] },
              { title: "Portals", links: ["Citizen Dashboard", "Authority Panel", "Admin Console", "AI Insights"] },
              { title: "Resources", links: ["Documentation", "API Reference", "GitHub Repo", "Support"] },
            ].map((col) => (
              <div key={col.title}>
                <h4 className="font-heading font-semibold text-foreground mb-4 text-sm">{col.title}</h4>
                <ul className="space-y-2.5">
                  {col.links.map((l) => (
                    <li key={l}><a href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">{l}</a></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="border-t border-border pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-xs text-muted-foreground">© 2024 GovAI · AI-Driven Complaint Resolution System. All rights reserved.</p>
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <a href="#" className="hover:text-foreground transition-colors">Privacy Policy</a>
              <a href="#" className="hover:text-foreground transition-colors">Terms of Service</a>
              <a href="#" className="hover:text-foreground transition-colors">Cookie Policy</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
