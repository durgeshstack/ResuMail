
import { 
  Sparkles, 
  Layers, 
  Send, 
  Zap, 
} from "lucide-react";
const LandingPage = () => {
  return (
    <section id="stack" className="py-20">
        <div className="container mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-gradient-to-b from-white to-slate-50/50 p-8 md:p-12 dark:from-slate-950 dark:to-slate-900/50 shadow-md">
            <div className="grid gap-8 lg:grid-cols-3 items-center">
              <div className="lg:col-span-1">
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">Built To Endure</span>
                <h2 className="text-2xl font-bold tracking-tight mt-2 md:text-3xl">Cutting-Edge Architecture</h2>
                <p className="mt-4 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  Engineered natively with standard production toolchains to support completely asynchronous AI processing, dynamic server SMTP distribution, and state caching.
                </p>
              </div>
              <div className="lg:col-span-2 grid gap-4 grid-cols-1 sm:grid-cols-2">
                <div className="p-4 border border-slate-200/60 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-950">
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white mb-2 flex items-center gap-1.5"><Zap className="h-4 w-4 text-amber-500"/> Frontend Engine</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">React, TypeScript, Vite, Tailwind CSS v4, Zustand State Container, Shadcn UI primitives.</p>
                </div>
                <div className="p-4 border border-slate-200/60 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-950">
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white mb-2 flex items-center gap-1.5"><Layers className="h-4 w-4 text-blue-500"/> Robust Backend</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Node.js, Express, strict native TypeScript runtime compilation, and MongoDB modeling via Mongoose.</p>
                </div>
                <div className="p-4 border border-slate-200/60 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-950">
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white mb-2 flex items-center gap-1.5"><Sparkles className="h-4 w-4 text-indigo-500"/> AI Engine Integration</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Native Integration with Google Gemini AI API ecosystem (<code className="text-[10px] text-pink-600 dark:text-pink-400">@google/genai</code>).</p>
                </div>
                <div className="p-4 border border-slate-200/60 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-950">
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white mb-2 flex items-center gap-1.5"><Send className="h-4 w-4 text-emerald-500"/> Dispatch Infrastructure</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Robust Node.js SMTP transport configuration featuring localized error boundaries using Nodemailer.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
  )
}

export default LandingPage
