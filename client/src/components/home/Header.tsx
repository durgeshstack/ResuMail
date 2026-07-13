import { Button } from "../ui/button";
import { Mail } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuthStore } from "../../hooks/useAuthStore";
import {
  Avatar,
  AvatarFallback,
} from "../ui/avatar";

const Header = () => {
  const [_, setSearchParams] = useSearchParams();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  const logout = useAuthStore((state) => state.logout);
  const user = useAuthStore((state) => state.user);

  const navigate = useNavigate();

  const handleLogoutClick = async () => {
    await logout();
    navigate("/?auth=signin");
  };
  const handleSearch = () => {
    setSearchParams({ auth: "signin" });
  };
  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200/80 bg-slate-50/80 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-950/80">
      <div className="container mx-auto flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-md shadow-indigo-500/20">
            <Mail className="h-5 w-5" />
          </div>
          <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-slate-900 via-indigo-950 to-purple-950 bg-clip-text text-transparent dark:from-white dark:via-slate-200 dark:to-slate-400">
            ResuMail{" "}
            <span className="text-indigo-600 dark:text-indigo-400">AI</span>
          </span>
        </div>
        {isAuthenticated ? (
          <div className="flex items-center gap-4">
            <Avatar>
              <AvatarFallback>{(user?.name || "User").slice(0, 2).toUpperCase()}</AvatarFallback>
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
        ) : (
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              className="hidden  cursor-pointer sm:inline-flex"
              onClick={handleSearch}
            >
              Sign In
            </Button>

            <Button
              size="sm"
              className="bg-indigo-600 cursor-pointer hover:bg-indigo-700 text-white shadow-lg shadow-indigo-600/10"
              onClick={handleSearch}
            >
              Get Started Free
            </Button>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
