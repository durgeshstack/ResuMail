import { SidebarTrigger } from "../ui/sidebar";
import { useSearchParams } from "react-router-dom";
import { useThemeStore } from "@/hooks/useThemeStore";
import { Sun, Moon } from "lucide-react";

const pageMeta: Record<string, { title: string; description: string }> = {
  profile: {
    title: "Job Profiles",
    description: "Upload resumes and define target roles for each profile.",
  },
  "email-templates": {
    title: "Email Templates",
    description: "Review and edit your AI-generated outreach emails.",
  },
  "send-job-email": {
    title: "Send Emails",
    description: "Select a profile, pick a template, and fire off your campaign.",
  },
  "email-settings": {
    title: "Email Settings",
    description: "Manage your Gmail App Passwords for SMTP delivery.",
  },
};

const DashBoardHeader = () => {
  const [searchParams] = useSearchParams();
  const menu = searchParams.get("menu") || "profile";
  const meta = pageMeta[menu] || pageMeta["profile"];

  const { theme, toggleTheme } = useThemeStore();

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/60 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="flex h-14 items-center gap-4 px-4 sm:px-6">
        {/* Sidebar toggle */}
        <SidebarTrigger className="text-muted-foreground hover:text-foreground shrink-0" />

        {/* Divider */}
        <div className="h-5 w-px bg-border shrink-0" />

        {/* Page title */}
        <div className="flex flex-col justify-center min-w-0 flex-1">
          <h1 className="text-sm font-semibold text-foreground leading-none truncate">
            {meta.title}
          </h1>
          <p className="text-[11px] text-muted-foreground leading-none mt-0.5 truncate hidden sm:block">
            {meta.description}
          </p>
        </div>

        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground hover:text-foreground hover:bg-muted transition-all duration-200 shrink-0"
        >
          {theme === "dark" ? (
            <Sun className="h-3.5 w-3.5" />
          ) : (
            <Moon className="h-3.5 w-3.5" />
          )}
        </button>
      </div>
    </header>
  );
};

export default DashBoardHeader;
