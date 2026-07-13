
import { Mail, UserPen, SendHorizontal, ChevronUp } from "lucide-react";
import { useSearchParams } from "react-router-dom";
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

const AppSidebar = () => {
  const user = useAuthStore((state) => state.user);
  const [searchParams, setSearchParams] = useSearchParams();
  

  const currentMenu = searchParams.get("menu") || "email-settings";

  const menuItems = [
    {
      title: "Manage Job Profile",
      icon: UserPen,
      key: "profile",
    },
    {
      title: "Email Templates",
      icon: Mail,
      key: "email-templates",
    },
    {
      title: "Email Setting",
      icon: Mail,
      key: "email-settings",
    },
    {
      title: "Send Email for Job",
      icon: SendHorizontal,
      key: "send-job-email",
    },
  ];

  return (
    <Sidebar variant="sidebar">
      <SidebarHeader className="border-b border-sidebar-border p-4">
        <div className="flex items-center gap-2">
          <div className="flex h-6 w-6 items-center justify-center rounded-md bg-primary text-primary-foreground font-bold text-xs">
            R
          </div>
          <span className="font-semibold text-sm tracking-tight">ResuMail AI</span>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Application</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => {
                const isActive = currentMenu === item.key;
                
                return (
                  <SidebarMenuItem key={item.key}>
                    <SidebarMenuButton 
                      isActive={isActive} // Highlights the active tab visual states
                      onClick={() => setSearchParams({ menu: item.key })}
                    >
                      <div className="flex w-full items-center gap-3 cursor-pointer">
                        <item.icon className="h-4 w-4 shrink-0" />
                        <span className="text-sm font-medium">{item.title}</span>
                      </div>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border p-3">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton className="h-12 w-full justify-between px-2 hover:bg-sidebar-accent">
              <div className="flex items-center gap-2 text-left">
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-muted font-medium text-xs uppercase">
                  {(user?.name || "User").slice(0, 2)}
                </div>
                <div className="flex flex-col truncate max-w-[130px]">
                  <span className="truncate font-medium text-sm leading-tight">
                    {user?.name || "Welcome!"}
                  </span>
                  <span className="truncate text-xs text-muted-foreground leading-none">
                    {user?.email || "Signed In"}
                  </span>
                </div>
              </div>
              <ChevronUp className="h-4 w-4 text-muted-foreground" />
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
};

export default AppSidebar;