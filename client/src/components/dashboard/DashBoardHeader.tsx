import { Button } from "../ui/button";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../../hooks/useAuthStore";
import { Avatar, AvatarFallback } from "../ui/avatar";
import { SidebarTrigger } from "../ui/sidebar";

const DashBoardHeader = () => {

  const logout = useAuthStore((state) => state.logout);
  const user = useAuthStore((state) => state.user);

  const navigate = useNavigate();

  const handleLogoutClick = async () => {
    await logout();
    navigate("/?auth=signin");
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200/80 bg-slate-50/80 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-950/80">
      <div className="container mx-auto flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
        <SidebarTrigger />
        <div className="flex items-center gap-4">
          <Avatar>
            <AvatarFallback>
              {(user?.name || "User").slice(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <Button
            variant="ghost"
            size="sm"
            className="hidden  cursor-pointer sm:inline-flex"
            onClick={handleLogoutClick}
          >
            Sign out
          </Button>
        </div>
      </div>
    </header>
  );
};

export default DashBoardHeader;
