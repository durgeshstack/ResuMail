import Protected from "@/wrapper/Protected";
import AppSidebar from "./AppSidebar";
import { SidebarProvider } from "../ui/sidebar";
import DashBoardHeader from "./DashBoardHeader";
import { useSearchParams } from "react-router-dom";
import SendEmail from "../menus/SendEmail";
import EmailSetting from "../menus/EmailSetting";
import Profile from "../menus/profile/Profile";
import TemplateList from "../menus/template/TemplateList";

const MenuMap = {
  "send-job-email": SendEmail,
  "email-settings": EmailSetting,
  "profile": Profile,
  "email-templates": TemplateList,
};

type MenuType = keyof typeof MenuMap;

const DashBoard = () => {
  const [searchParams] = useSearchParams();
  const menu = (searchParams.get("menu") || "profile") as MenuType;
  const SelectedComponent = MenuMap[menu] || Profile;

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background">
        <AppSidebar />
        <div className="flex flex-col flex-1 min-w-0">
          <DashBoardHeader />
          <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
            <SelectedComponent />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default Protected(DashBoard);