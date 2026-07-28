import { Mail, UserPen, SendHorizontal, Settings2, LayoutTemplate, LogOut } from "lucide-react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useAuthStore } from "@/hooks/useAuthStore";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
} from "../ui/sidebar";

const menuItems = [
  {
    title: "Job Profiles",
    icon: UserPen,
    key: "profile",
    description: "Manage resumes",
  },
  {
    title: "Email Templates",
    icon: LayoutTemplate,
    key: "email-templates",
    description: "AI-generated drafts",
  },
  {
    title: "Send Emails",
    icon: SendHorizontal,
    key: "send-job-email",
    description: "Bulk outreach",
  },
  {
    title: "Email Settings",
    icon: Settings2,
    key: "email-settings",
    description: "SMTP credentials",
  },
];

const AppSidebar = () => {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const currentMenu = searchParams.get("menu") || "profile";

  const handleLogout = async () => {
    await logout();
    navigate("/?auth=signin");
  };

  return (
    <Sidebar variant="sidebar" className="border-r border-sidebar-border">
      {/* ── Header / Brand ── */}
      <SidebarHeader className="border-b border-sidebar-border px-4 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-md shadow-indigo-500/25 shrink-0">
            <Mail className="h-4 w-4" />
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-sm tracking-tight leading-none">
              ResuMail
              <span className="text-indigo-500 dark:text-indigo-400"> AI</span>
            </span>
            <span className="text-[10px] text-muted-foreground leading-none mt-0.5">
              Job Outreach Platform
            </span>
          </div>
        </div>
      </SidebarHeader>

      {/* ── Navigation ── */}
      <SidebarContent className="px-2 py-3">
        <SidebarGroup>
          <SidebarGroupLabel className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60 px-2 mb-1">
            Navigation
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-0.5">
              {menuItems.map((item) => {
                const isActive = currentMenu === item.key;
                return (
                  <SidebarMenuItem key={item.key}>
                    <SidebarMenuButton
                      isActive={isActive}
                      onClick={() => setSearchParams({ menu: item.key })}
                      className={`
                        group h-auto py-2.5 px-3 rounded-lg cursor-pointer transition-all duration-200
                        ${isActive
                          ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 shadow-sm"
                          : "hover:bg-sidebar-accent text-sidebar-foreground"
                        }
                      `}
                    >
                      <div className="flex items-center gap-3 w-full">
                        <div className={`
                          flex h-7 w-7 items-center justify-center rounded-md shrink-0 transition-all duration-200
                          ${isActive
                            ? "bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400"
                            : "bg-muted/50 text-muted-foreground group-hover:bg-muted group-hover:text-foreground"
                          }
                        `}>
                          <item.icon className="h-3.5 w-3.5" />
                        </div>
                        <div className="flex flex-col min-w-0">
                          <span className={`text-sm font-medium leading-none ${isActive ? "" : ""}`}>
                            {item.title}
                          </span>
                          <span className="text-[10px] text-muted-foreground leading-none mt-0.5 truncate">
                            {item.description}
                          </span>
                        </div>
                        {isActive && (
                          <div className="ml-auto h-1.5 w-1.5 rounded-full bg-indigo-500 dark:bg-indigo-400 shrink-0" />
                        )}
                      </div>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      {/* ── Footer / User ── */}
      <SidebarFooter className="border-t border-sidebar-border p-3">
        <div className="flex items-center gap-3 px-2 py-2 rounded-lg bg-muted/40">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 text-white text-xs font-bold shrink-0 shadow-sm">
            {(user?.name || "U").slice(0, 2).toUpperCase()}
          </div>
          <div className="flex flex-col min-w-0 flex-1">
            <span className="text-sm font-semibold truncate leading-none">
              {user?.name || "User"}
            </span>
            <span className="text-[10px] text-muted-foreground truncate leading-none mt-0.5">
              {user?.email || ""}
            </span>
          </div>
          <button
            onClick={handleLogout}
            title="Sign out"
            className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all duration-200 shrink-0"
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
};

export default AppSidebar;