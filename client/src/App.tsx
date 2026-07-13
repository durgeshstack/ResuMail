
import Home from "./components/home/Home";
import { Routes, Route } from "react-router-dom";
import { useThemeStore } from "./hooks/useThemeStore";
import { useEffect } from "react";
import DashBoard from "./components/dashboard/DashBoard";

const App = () => {
  const theme = useThemeStore((state) => state.theme);
  const setTheme = useThemeStore((state) => state.setTheme);

  useEffect(() => {
    setTheme(theme);
  }, []);
  return (
    <Routes>
      <Route path="/" element={<Home />} />

      <Route path="/dashboard" element={<DashBoard />} />
    </Routes>
  );
};

export default App;
