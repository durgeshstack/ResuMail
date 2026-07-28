import { useNavigate, useSearchParams } from "react-router-dom";
import {
  Sparkles,
  Layers,
  Send,
  Zap,
  Upload,
  Bot,
  CalendarClock,
  ArrowRight,
  Star,
  CheckCircle,
  Users,
  TrendingUp,
  Mail,
  BarChart3,
  Shield,
} from "lucide-react";
import { Button } from "../ui/button";
import { useEffect, useRef, useState } from "react";

// ── Animated counter hook ──────────────────────────────────────────────────
function useCountUp(target: number, duration = 2000, start = false) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!start) return;
    let startTime: number | null = null;
    const step = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      setCount(Math.floor(progress * target));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [target, duration, start]);
  return count;
}

// ── Intersection observer hook ─────────────────────────────────────────────
function useInView(threshold = 0.2) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setInView(true); },
      { threshold }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [threshold]);
  return { ref, inView };
}

// ── Fake AI typing email mockup ────────────────────────────────────────────
const EMAIL_LINES = [
  "Subject: Senior Frontend Engineer — Excited to Contribute",
  "",
  "Hi Sarah,",
  "",
  "I came across the Senior Frontend Engineer role at Stripe and I'm genuinely excited — your focus on developer experience aligns perfectly with my 5 years building React/TypeScript products at scale.",
  "",
  "At my last role I reduced bundle size by 40% and shipped a real-time collaboration feature used by 50k+ users. I'd love to bring that same energy to your team.",
  "",
  "Would you be open to a 20-minute chat this week?",
  "",
  "Best,",
  "Alex Chen",
];

function AIEmailMockup() {
  const [visibleLines, setVisibleLines] = useState(0);
  useEffect(() => {
    let i = 0;
    const interval = setInterval(() => {
      setVisibleLines((v) => {
        if (v < EMAIL_LINES.length) return v + 1;
        clearInterval(interval);
        return v;
      });
      i++;
    }, 200);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="rounded-xl border border-slate-200/60 dark:border-slate-700/60 bg-white dark:bg-slate-900 shadow-2xl shadow-indigo-500/10 overflow-hidden">
      {/* Window chrome */}
      <div className="flex items-center gap-1.5 px-4 py-3 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
        <span className="w-3 h-3 rounded-full bg-red-400" />
        <span className="w-3 h-3 rounded-full bg-amber-400" />
        <span className="w-3 h-3 rounded-full bg-emerald-400" />
        <div className="ml-3 flex items-center gap-1.5">
          <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400 text-[10px] font-bold animate-pulse">
            <Bot className="h-2.5 w-2.5" />
            AI Generating…
          </div>
        </div>
      </div>
      {/* Email content */}
      <div className="p-5 font-mono text-[11px] leading-relaxed text-slate-700 dark:text-slate-300 min-h-[260px]">
        {EMAIL_LINES.slice(0, visibleLines).map((line, i) => (
          <p key={i} className={`${i === 0 ? "font-bold text-indigo-600 dark:text-indigo-400" : ""} ${line === "" ? "h-3" : ""}`}>
            {line}
          </p>
        ))}
        {visibleLines < EMAIL_LINES.length && (
          <span className="inline-block w-1.5 h-3.5 bg-indigo-500 animate-pulse ml-0.5 align-middle" />
        )}
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════
const LandingPage = () => {
  const [_, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { ref: statsRef, inView: statsInView } = useInView();

  const interviews = useCountUp(3, 1800, statsInView);
  const emails = useCountUp(10000, 2000, statsInView);
  const users = useCountUp(2400, 1600, statsInView);

  const handleCTA = () => setSearchParams({ auth: "signup" });

  return (
    <div className="bg-slate-50 dark:bg-slate-950">

      {/* ── HERO ── */}
      <section className="relative overflow-hidden pt-16 pb-24 md:pt-24 md:pb-32">
        {/* Background glow */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[700px] rounded-full bg-gradient-to-b from-indigo-600/20 via-purple-600/10 to-transparent blur-3xl" />
          <div className="absolute top-20 right-0 w-72 h-72 rounded-full bg-purple-600/10 blur-3xl" />
          <div className="absolute top-40 left-0 w-60 h-60 rounded-full bg-indigo-600/10 blur-3xl" />
        </div>

        <div className="container relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            {/* Left — copy */}
            <div className="space-y-8">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-indigo-200 dark:border-indigo-800/60 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 text-xs font-semibold shadow-sm">
                <Sparkles className="h-3.5 w-3.5" />
                AI-Powered Job Outreach — Now in Beta
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight text-slate-900 dark:text-white">
                Stop Writing Emails.{" "}
                <span className="bg-gradient-to-r from-indigo-500 via-purple-500 to-violet-500 bg-clip-text text-transparent">
                  Start Landing Interviews.
                </span>
              </h1>

              <p className="text-lg text-slate-600 dark:text-slate-400 leading-relaxed max-w-lg">
                Upload your resume once. ResuMail AI writes hyper-personalized outreach emails for every role, then bulk-sends them to recruiters — automatically.
              </p>

              <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
                {[
                  "AI emails tailored to each role and company",
                  "Manage multiple profiles (Frontend, Backend, Full Stack)",
                  "Bulk send to 10+ recruiters in seconds",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2.5">
                    <CheckCircle className="h-4 w-4 text-emerald-500 shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <Button
                  size="lg"
                  onClick={handleCTA}
                  className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white shadow-xl shadow-indigo-600/30 font-bold text-base px-8 transition-all duration-300 hover:scale-105 hover:shadow-indigo-600/40"
                >
                  Start Automating Free
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  onClick={() => document.getElementById("how-it-works")?.scrollIntoView({ behavior: "smooth" })}
                  className="font-semibold text-base"
                >
                  See How It Works
                </Button>
              </div>
              <p className="text-xs text-slate-400 dark:text-slate-600">No credit card required · Free forever plan available</p>
            </div>

            {/* Right — mockup */}
            <div className="relative">
              <div className="absolute -inset-4 rounded-3xl bg-gradient-to-r from-indigo-500/20 to-purple-500/20 blur-2xl" />
              <div className="relative">
                <AIEmailMockup />
                {/* Floating profile card */}
                <div className="absolute -bottom-4 -left-6 bg-white dark:bg-slate-800 rounded-xl shadow-xl shadow-black/10 p-3 border border-slate-200/60 dark:border-slate-700/60 flex items-center gap-3 text-xs animate-bounce" style={{ animationDuration: "3s" }}>
                  <div className="h-9 w-9 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-sm font-bold">FE</div>
                  <div>
                    <div className="font-bold text-slate-900 dark:text-white">Frontend Profile</div>
                    <div className="text-slate-400">React · TypeScript · 5 YOE</div>
                  </div>
                </div>
                {/* Floating sent badge */}
                <div className="absolute -top-4 -right-4 bg-white dark:bg-slate-800 rounded-xl shadow-xl shadow-black/10 p-3 border border-slate-200/60 dark:border-slate-700/60 flex items-center gap-2 text-xs">
                  <div className="h-7 w-7 rounded-lg bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center">
                    <Send className="h-3.5 w-3.5 text-emerald-600" />
                  </div>
                  <div>
                    <div className="font-bold text-emerald-600">12 Sent</div>
                    <div className="text-slate-400">just now</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── SOCIAL PROOF STATS BAR ── */}
      <div className="border-y border-slate-200/80 dark:border-slate-800 bg-white/60 dark:bg-slate-900/60 backdrop-blur-sm py-8" ref={statsRef}>
        <div className="container mx-auto max-w-5xl px-4">
          <div className="grid grid-cols-3 gap-8 text-center">
            {[
              { value: `${interviews}×`, label: "More interviews on avg.", icon: TrendingUp },
              { value: `${emails.toLocaleString()}+`, label: "Emails automated", icon: Mail },
              { value: `${users.toLocaleString()}+`, label: "Active job seekers", icon: Users },
            ].map(({ value, label, icon: Icon }) => (
              <div key={label} className="space-y-1">
                <div className="flex items-center justify-center gap-1.5 text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
                  <Icon className="h-6 w-6 text-indigo-500" />
                  {value}
                </div>
                <p className="text-sm text-slate-500 dark:text-slate-400">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── HOW IT WORKS ── */}
      <section id="how-it-works" className="py-24 md:py-32">
        <div className="container mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16 space-y-4">
            <span className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">Dead Simple</span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              3 Steps to Your{" "}
              <span className="bg-gradient-to-r from-indigo-500 to-purple-500 bg-clip-text text-transparent">Next Interview</span>
            </h2>
            <p className="text-slate-500 dark:text-slate-400 max-w-xl mx-auto text-lg">
              Set it up once. Let AI do the heavy lifting while you focus on crushing interviews.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 relative">
            {/* Connector line */}
            <div className="hidden md:block absolute top-12 left-1/3 right-1/3 h-px bg-gradient-to-r from-indigo-300 to-purple-300 dark:from-indigo-800 dark:to-purple-800" />

            {[
              {
                step: "01",
                icon: Upload,
                color: "from-indigo-500 to-blue-500",
                glow: "shadow-indigo-500/30",
                title: "Upload Your Profiles",
                description:
                  "Create multiple resume profiles — one for Backend, one for Frontend, one for Full Stack. ResuMail keeps each pitch perfectly tailored and ready to fire.",
                tags: ["PDF & DOCX", "Multiple Roles", "Instant Switch"],
              },
              {
                step: "02",
                icon: Bot,
                color: "from-purple-500 to-violet-500",
                glow: "shadow-purple-500/30",
                title: "AI Writes Your Email",
                description:
                  "Our Gemini-powered AI reads your resume and writes a compelling, hyper-personalized outreach email. No blank-page syndrome. No copy-paste fatigue.",
                tags: ["Gemini AI", "Role-Specific", "Editable"],
              },
              {
                step: "03",
                icon: CalendarClock,
                color: "from-violet-500 to-pink-500",
                glow: "shadow-violet-500/30",
                title: "Schedule & Bulk Send",
                description:
                  "Paste in 10 recruiter emails, hit send. Apply to 10 companies in the time it used to take to apply to one. Your job hunt runs on autopilot.",
                tags: ["Bulk Send", "Queue System", "Track Status"],
              },
            ].map(({ step, icon: Icon, color, glow, title, description, tags }) => (
              <div key={step} className="relative group flex flex-col gap-5">
                <div className={`h-24 w-24 rounded-2xl bg-gradient-to-br ${color} flex flex-col items-center justify-center text-white shadow-2xl ${glow} group-hover:scale-110 transition-transform duration-300`}>
                  <Icon className="h-8 w-8 mb-0.5" />
                  <span className="text-[10px] font-black opacity-70 tracking-widest">STEP {step}</span>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">{title}</h3>
                  <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">{description}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {tags.map((tag) => (
                    <span key={tag} className="px-2.5 py-1 text-[11px] font-semibold rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CORE FEATURES ── */}
      <section id="features" className="py-24 md:py-32 bg-gradient-to-b from-white to-slate-50/50 dark:from-slate-900/50 dark:to-slate-950">
        <div className="container mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16 space-y-4">
            <span className="text-xs font-bold uppercase tracking-widest text-purple-600 dark:text-purple-400">Core Features</span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Everything You Need to{" "}
              <span className="bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent">Get Hired Faster</span>
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: Layers,
                color: "text-blue-500",
                bg: "bg-blue-50 dark:bg-blue-950/40",
                title: "Multi-Profile Management",
                description:
                  "Maintain separate resumes for Backend, Frontend, Full Stack, or any role. Switch your pitch profile instantly per campaign — no more one-size-fits-all applications.",
              },
              {
                icon: Sparkles,
                color: "text-purple-500",
                bg: "bg-purple-50 dark:bg-purple-950/40",
                title: "Smart AI Templates",
                description:
                  "Gemini AI parses your resume and generates emails that highlight the most relevant experience for each role. Never start from a blank page again.",
              },
              {
                icon: Send,
                color: "text-indigo-500",
                bg: "bg-indigo-50 dark:bg-indigo-950/40",
                title: "Bulk Sending & Queue",
                description:
                  "Load up a list of recruiter emails and hit send. Our queue system processes each one and shows you live status — sent, pending, or failed — in real time.",
              },
              {
                icon: BarChart3,
                color: "text-emerald-500",
                bg: "bg-emerald-50 dark:bg-emerald-950/40",
                title: "Campaign Tracking",
                description:
                  "Know exactly which campaigns landed and which need follow-up. Every email is tracked so you never lose visibility into your job search pipeline.",
              },
              {
                icon: Zap,
                color: "text-amber-500",
                bg: "bg-amber-50 dark:bg-amber-950/40",
                title: "Instant Regeneration",
                description:
                  "Not happy with the AI draft? Hit regenerate. Each email is freshly composed from your resume data so every version is unique and authentic.",
              },
              {
                icon: Shield,
                color: "text-rose-500",
                bg: "bg-rose-50 dark:bg-rose-950/40",
                title: "Secure SMTP Delivery",
                description:
                  "Connect your own Gmail App Password for direct SMTP delivery. Your credentials are stored encrypted. Emails arrive from your real address, not a bulk domain.",
              },
            ].map(({ icon: Icon, color, bg, title, description }) => (
              <div
                key={title}
                className="group rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 hover:border-indigo-300 dark:hover:border-indigo-700 hover:shadow-xl hover:shadow-indigo-500/10 transition-all duration-300 hover:-translate-y-1"
              >
                <div className={`h-11 w-11 rounded-xl ${bg} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
                  <Icon className={`h-5 w-5 ${color}`} />
                </div>
                <h3 className="font-bold text-slate-900 dark:text-white mb-2">{title}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TECH STACK ARCHITECTURE ── */}
      <section className="py-16 border-y border-slate-200/80 dark:border-slate-800">
        <div className="container mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-gradient-to-b from-white to-slate-50/50 dark:from-slate-900 dark:to-slate-950/50 p-8 md:p-12 shadow-md">
            <div className="grid gap-8 lg:grid-cols-3 items-center">
              <div className="lg:col-span-1">
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">Built To Last</span>
                <h2 className="text-2xl font-bold tracking-tight mt-2 md:text-3xl text-slate-900 dark:text-white">Cutting-Edge Architecture</h2>
                <p className="mt-4 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  Engineered with production toolchains for async AI processing, SMTP dispatch, and real-time state management.
                </p>
              </div>
              <div className="lg:col-span-2 grid gap-4 grid-cols-1 sm:grid-cols-2">
                {[
                  { icon: Zap, color: "text-amber-500", title: "Frontend Engine", desc: "React, TypeScript, Vite, Tailwind CSS v4, Shadcn UI" },
                  { icon: Layers, color: "text-blue-500", title: "Robust Backend", desc: "Node.js, Express, TypeScript, MongoDB + Mongoose" },
                  { icon: Sparkles, color: "text-indigo-500", title: "AI Integration", desc: "Google Gemini AI (@google/genai) for email generation" },
                  { icon: Send, color: "text-emerald-500", title: "Dispatch Layer", desc: "Nodemailer SMTP with localized error boundaries" },
                ].map(({ icon: Icon, color, title, desc }) => (
                  <div key={title} className="p-4 border border-slate-200/60 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-950">
                    <h4 className={`font-bold text-sm text-slate-900 dark:text-white mb-2 flex items-center gap-1.5`}>
                      <Icon className={`h-4 w-4 ${color}`} /> {title}
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section id="testimonials" className="py-24 md:py-32">
        <div className="container mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16 space-y-4">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">Social Proof</span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Developers{" "}
              <span className="bg-gradient-to-r from-emerald-500 to-teal-500 bg-clip-text text-transparent">Love ResuMail</span>
            </h2>
            <p className="text-slate-500 dark:text-slate-400 max-w-xl mx-auto">
              Join thousands of engineers who stopped grinding cover letters and started getting callbacks.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                name: "Alex R.",
                role: "Senior Frontend Engineer",
                company: "ex-Shopify",
                avatar: "AR",
                gradient: "from-indigo-500 to-purple-600",
                stars: 5,
                quote:
                  "I went from 2 interviews a month to 7 in the first two weeks. ResuMail wrote better cold emails than I ever could. The AI actually reads my resume and highlights the right stuff for each role.",
              },
              {
                name: "Priya M.",
                role: "Full Stack Developer",
                company: "YC Alumni",
                avatar: "PM",
                gradient: "from-purple-500 to-pink-600",
                stars: 5,
                quote:
                  "Managing separate pitches for backend and frontend roles was exhausting. Now I switch profiles in one click. I bulk-sent 15 emails to fintech recruiters in under 5 minutes. Insane time saver.",
              },
              {
                name: "Jordan K.",
                role: "Backend Engineer",
                company: "Series B Startup",
                avatar: "JK",
                gradient: "from-blue-500 to-cyan-600",
                stars: 5,
                quote:
                  "The personalization is what blew me away. Recruiters at my dream companies actually responded because the emails didn't feel automated. It reads like I wrote every word myself.",
              },
            ].map(({ name, role, company, avatar, gradient, stars, quote }) => (
              <div
                key={name}
                className="relative rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 hover:border-indigo-300 dark:hover:border-indigo-700 hover:shadow-xl hover:shadow-indigo-500/10 transition-all duration-300"
              >
                {/* Quote mark */}
                <div className="absolute top-5 right-6 text-6xl text-slate-100 dark:text-slate-800 font-serif leading-none select-none">"</div>
                {/* Stars */}
                <div className="flex gap-0.5 mb-4">
                  {Array(stars).fill(0).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-6 relative z-10">"{quote}"</p>
                <div className="flex items-center gap-3">
                  <div className={`h-10 w-10 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center text-white text-sm font-bold shadow-md`}>
                    {avatar}
                  </div>
                  <div>
                    <div className="font-bold text-sm text-slate-900 dark:text-white">{name}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">{role} · {company}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FINAL CTA ── */}
      <section className="py-24 md:py-32">
        <div className="container mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-indigo-600 via-purple-600 to-violet-700 p-10 md:p-16 text-center shadow-2xl shadow-indigo-500/30">
            {/* Background texture */}
            <div className="pointer-events-none absolute inset-0">
              <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full bg-white/10 blur-3xl" />
              <div className="absolute -bottom-20 -left-20 w-64 h-64 rounded-full bg-purple-900/30 blur-3xl" />
            </div>

            <div className="relative z-10 space-y-8">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/20 text-white/90 text-xs font-bold backdrop-blur-sm border border-white/20">
                <Sparkles className="h-3.5 w-3.5" />
                Free to Get Started · No Credit Card Needed
              </div>

              <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white tracking-tight leading-tight">
                Your Dream Job Won't{" "}
                <br className="hidden sm:block" />
                Apply Itself.
              </h2>

              <p className="text-white/75 text-lg max-w-lg mx-auto leading-relaxed">
                Join 2,400+ engineers who automated their outreach and started getting 3× more interviews. It takes 2 minutes to set up.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button
                  size="lg"
                  onClick={handleCTA}
                  className="bg-white text-indigo-700 hover:bg-indigo-50 font-bold text-base px-10 shadow-xl hover:scale-105 transition-all duration-300"
                >
                  Start Automating My Applications
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>

              <div className="flex items-center justify-center gap-6 text-white/60 text-xs">
                <span className="flex items-center gap-1.5"><CheckCircle className="h-3.5 w-3.5 text-emerald-300" /> Free plan forever</span>
                <span className="flex items-center gap-1.5"><CheckCircle className="h-3.5 w-3.5 text-emerald-300" /> No spam, ever</span>
                <span className="flex items-center gap-1.5"><CheckCircle className="h-3.5 w-3.5 text-emerald-300" /> Cancel anytime</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
