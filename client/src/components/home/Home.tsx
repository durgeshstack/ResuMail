import Header from "./Header";
import LandingPage from "./LandingPage";
import Footer from "./Footer";
import { useSearchParams } from "react-router-dom";
import AuthPages from "../auth/AuthPage";
import { useAuthStore } from "../../hooks/useAuthStore";


const Home = () => {
  const [searchParams] = useSearchParams();
  const authMode = searchParams.get("auth");
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  if (!isAuthenticated && authMode && ["signin", "signup", "forgot","reset"].includes(authMode)) {
    return <AuthPages initialMode={authMode} />;
  }
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-50 font-sans antialiased selection:bg-indigo-500 selection:text-white scroll-smooth">
      <Header />
      <main>
        <LandingPage />
      </main>
      <Footer />
    </div>
  );
};

export default Home;
