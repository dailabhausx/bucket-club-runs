import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { useEffect } from "react";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { trpc } from "./lib/trpc";
import Admin from "./pages/Admin";
import Format from "./pages/Format";
import Home from "./pages/Home";
import Leaderboard from "./pages/Leaderboard";
import OpenGym from "./pages/OpenGym";
import Rules from "./pages/Rules";
import Schedule from "./pages/Schedule";
import Squads from "./pages/Squads";
import Verify from "./pages/Verify";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/schedule" component={Schedule} />
      <Route path="/squads" component={Squads} />
      <Route path="/leaderboard" component={Leaderboard} />
      <Route path="/open-gym" component={OpenGym} />
      <Route path="/format" component={Format} />
      <Route path="/rules" component={Rules} />
      <Route path="/admin" component={Admin} />
      <Route path="/verify" component={Verify} />
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  // Ensure sample data exists on first load (idempotent — skips if already seeded).
  const seed = trpc.seed.useMutation();
  useEffect(() => {
    seed.mutate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark">
        <TooltipProvider>
          <Toaster theme="dark" richColors />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
