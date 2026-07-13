import Protected from "@/wrapper/Protected";
import AppSidebar from "./AppSidebar";
import { SidebarProvider } from "../ui/sidebar";
import DashBoardHeader from "./DashBoardHeader";
import { useSearchParams } from "react-router-dom";
import SendEmail from "../menus/SendEmail";
import EmailSetting from "../menus/EmailSetting";
import Profile from "../menus/Profile";

const MenuMap = {
  "send-job-email": SendEmail,
  "email-settings": EmailSetting,
  "profile": Profile
};

type MenuType = keyof typeof MenuMap;
const DashBoard = () => {
  const [searchParams] = useSearchParams();
const menu = (searchParams.get("menu") || "profile") as MenuType;


  const SelectedComponent = MenuMap[menu] || Profile;

  return (
    <SidebarProvider>
      <AppSidebar />
      <main className="flex-1">
        <DashBoardHeader />
      
        <SelectedComponent />
      </main>
    </SidebarProvider>
  );
};

export default Protected(DashBoard);