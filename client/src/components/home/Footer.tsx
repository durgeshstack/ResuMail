import { Mail } from "lucide-react";
const Footer = () => {
  return (
    <footer className="border-t border-slate-200 bg-white dark:border-slate-900 dark:bg-slate-950">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-500 dark:text-slate-400">
        <div className="flex items-center gap-2">
          <div className="flex h-6 w-6 items-center justify-center rounded-md bg-indigo-600 text-white">
            <Mail className="h-3.5 w-3.5" />
          </div>
          <span className="font-semibold text-slate-900 dark:text-white">
            ResuMail AI
          </span>
        </div>
        <p>
          © {new Date().getFullYear()} ResuMail AI. Built with extreme
          type-safety for aggressive job hunters.
        </p>
        <div className="flex gap-4">
          <a
            href="#"
            className="hover:text-slate-900 dark:hover:text-white transition-colors"
          >
            Privacy
          </a>
          <a
            href="#"
            className="hover:text-slate-900 dark:hover:text-white transition-colors"
          >
            Terms
          </a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
