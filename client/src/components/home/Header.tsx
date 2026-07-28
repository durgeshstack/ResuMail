import { Button } from "../ui/button";
import { Mail, Sun, Moon } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuthStore } from "../../hooks/useAuthStore";
import { useThemeStore } from "../../hooks/useThemeStore";
import { Avatar, AvatarFallback } from "../ui/avatar";

const Header = () => {
  const [_, setSearchParams] = useSearchParams();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const logout = useAuthStore((state) => state.logout);
  const user = useAuthStore((state) => state.user);
  const { theme, toggleTheme } = useThemeStore();
  const navigate = useNavigate();

  const handleLogoutClick = async () => {
    await logout();
    navigate("/?auth=signin");
  };
  const handleSearch = () => {
    setSearchParams({ auth: "signin" });
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/70 bg-background/85 backdrop-blur-md dark:border-border/50 dark:bg-background/90">
      <div className="container mx-auto flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-md shadow-indigo-500/20">
            <Mail className="h-5 w-5" />
          </div>
          <span className="text-xl font-bold tracking-tight text-foreground">
            ResuMail{" "}
            <span className="text-indigo-600 dark:text-indigo-400">AI</span>
          </span>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {/* Theme toggle */}
          <button
            onClick={toggleTheme}
            title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground hover:text-foreground hover:bg-muted transition-all duration-200"
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {isAuthenticated ? (
            <div className="flex items-center gap-3">
              <Avatar className="h-8 w-8">
                <AvatarFallback className="text-xs bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
                  {(user?.name || "U").slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <Button variant="ghost" size="sm" className="cursor-pointer hidden sm:inline-flex" onClick={handleLogoutClick}>
                Sign out
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" className="cursor-pointer hidden sm:inline-flex" onClick={handleSearch}>
                Sign In
              </Button>
              <Button
                size="sm"
                className="bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 cursor-pointer text-white shadow-md shadow-indigo-600/20"
                onClick={handleSearch}
              >
                Get Started Free
              </Button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;

