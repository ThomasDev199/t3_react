import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Box } from "@mui/material";
import { Dashboard } from "./layouts/Dashboard";
import { AdminDashboard } from "./layouts/AdminDashboard";
import { PageSkeleton } from "./components/PageSkeleton";
import { Login } from "./pages/auth/Login";
import { PublicHome } from "./pages/public/PublicHome";
import { authApi } from "./services/api";

const TOKEN_KEY = "norte-access-token";

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || "");
  const [user, setUser] = useState(null);
  const [dark, setDark] = useState(() => localStorage.getItem("norte-theme") === "dark");
  const [view, setView] = useState("home");
  const [initialLoading, setInitialLoading] = useState(true);

  useEffect(() => {
    let active = true;
    if (!token) {
      setInitialLoading(false);
      return () => { active = false; };
    }
    authApi.me(token)
      .then((currentUser) => { if (active) setUser(currentUser); })
      .catch(() => {
        if (!active) return;
        localStorage.removeItem(TOKEN_KEY);
        setToken("");
        setUser(null);
      })
      .finally(() => { if (active) setInitialLoading(false); });
    return () => { active = false; };
  }, [token]);

  const login = async ({ email, password, full_name, register }) => {
    const response = register
      ? await authApi.register({ email, password, full_name })
      : await authApi.login({ email, password });
    localStorage.setItem(TOKEN_KEY, response.access_token);
    setToken(response.access_token);
    setUser(response.user);
    setView("home");
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    setToken("");
    setUser(null);
    setView("home");
  };

  const askLogin = () => setView("login");
  const toggleTheme = () => setDark((current) => {
    localStorage.setItem("norte-theme", current ? "light" : "dark");
    return !current;
  });
  const navigatePublic = (section) => {
    if (section === "Resumen") window.scrollTo({ top: 0, behavior: "smooth" });
    else document.getElementById("beneficios")?.scrollIntoView({ behavior: "smooth" });
  };

  const backFromLogin = () => {
    if (user) setView("home");
    else setView("home");
  };

  return <Box className={`app-root ${dark ? "dark-mode" : ""}`}><AnimatePresence mode="wait">
    {initialLoading
      ? <motion.div key="initial-skeleton" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><PageSkeleton /></motion.div>
      : view === "login"
        ? <Login key="login" onLogin={login} onBack={backFromLogin} />
        : user?.role === "admin"
          ? <AdminDashboard key="admin-dashboard" user={user} token={token} onLogout={logout} dark={dark} onToggleTheme={toggleTheme} />
          : user
            ? <Dashboard key="dashboard" user={user} onLogout={logout} onLogin={askLogin} dark={dark} onToggleTheme={toggleTheme} />
            : <PublicHome key="home" onLogin={askLogin} onNavigate={navigatePublic} dark={dark} onToggleTheme={toggleTheme} />}
  </AnimatePresence></Box>;
}
