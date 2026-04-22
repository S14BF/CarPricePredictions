import Dashboard from "./pages/dashboard";
// Other pages will be created and imported in the next step
import { AppLayout } from "@/components/layout";
import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import React from "react";

const PredictPrice = React.lazy(() => import("./pages/predict"));
const CompareCars = React.lazy(() => import("./pages/compare"));
const MarketAnalysis = React.lazy(() => import("./pages/market"));
const SearchHistory = React.lazy(() => import("./pages/history"));

const queryClient = new QueryClient();

function Router() {
  return (
    <React.Suspense fallback={<div className="flex h-[50vh] items-center justify-center"><div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" /></div>}>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/predict" component={PredictPrice} />
        <Route path="/compare" component={CompareCars} />
        <Route path="/market" component={MarketAnalysis} />
        <Route path="/history" component={SearchHistory} />
        <Route component={NotFound} />
      </Switch>
    </React.Suspense>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <AppLayout>
            <Router />
          </AppLayout>
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
