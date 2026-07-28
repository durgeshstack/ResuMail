import { Mail, Globe } from "lucide-react";

const Footer = () => {
  return (
    <footer className="border-t border-slate-200 bg-white dark:border-slate-800/60 dark:bg-slate-950">
      <div className="container mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-8">
          {/* Brand */}
          <div className="flex flex-col items-center md:items-start gap-2">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-md">
                <Mail className="h-4 w-4" />
              </div>
              <span className="text-lg font-extrabold tracking-tight bg-gradient-to-r from-slate-900 to-slate-600 dark:from-white dark:to-slate-400 bg-clip-text text-transparent">
                ResuMail <span className="text-indigo-600 dark:text-indigo-400">AI</span>
              </span>
            </div>
            <p className="text-xs text-slate-400 max-w-[220px] text-center md:text-left">
              AI-powered job outreach automation for modern engineers.
            </p>
          </div>

          {/* Links */}
          <div className="flex items-center gap-6 text-sm text-slate-500 dark:text-slate-400">
            <a href="#" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors font-medium">Privacy</a>
            <a href="#" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors font-medium">Terms</a>
            <a href="#how-it-works" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors font-medium">How It Works</a>
            <a href="#features" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors font-medium">Features</a>
          </div>

          {/* Socials */}
          <div className="flex items-center gap-3">
            {["GitHub", "Twitter", "LinkedIn"].map((label) => (
              <a
                key={label}
                href="#"
                aria-label={label}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:border-indigo-300 dark:hover:border-indigo-700 transition-all duration-200 text-[10px] font-bold"
              >
                {label.slice(0, 2)}
              </a>
            ))}
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-900 text-center text-xs text-slate-400 dark:text-slate-600">
          © {new Date().getFullYear()} ResuMail AI. All rights reserved. Built with ❤️ for aggressive job hunters.
        </div>
      </div>
    </footer>
  );
};

export default Footer;
