import { useEffect } from "react";
import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/hooks/use-auth";
import LivingBook from "@/pages/living-book";
import Administrative from "@/pages/administrative";

import NotFound from "@/pages/not-found";

function getVisitorId(): string {
  try {
    let id = localStorage.getItem("visitor_id");
    if (!id) {
      id = crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2) + Date.now().toString(36);
      localStorage.setItem("visitor_id", id);
    }
    return id;
  } catch {
    return "unknown-" + Math.random().toString(36).slice(2);
  }
}

function useVisitTracking() {
  useEffect(() => {
    const path = window.location.pathname;
    if (path.startsWith("/administrative")) return;
    fetch("/api/track-visit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ visitorId: getVisitorId(), path }),
    }).catch(() => {});
  }, []);
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={LivingBook} />
      <Route path="/administrative" component={Administrative} />

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  useVisitTracking();
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
