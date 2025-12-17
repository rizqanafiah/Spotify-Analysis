import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { DashboardLayout } from "./layouts/DashboardLayout";
import Overview from "./pages/Overview";
import Preferences from "./pages/Preferences";
import Trends from "./pages/Trends";
import TrendsDebug from "./pages/TrendsDebug";
import Rules from "./pages/Rules";
import Recommendations from "./pages/Recommendations";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route element={<DashboardLayout />}>
            <Route path="/" element={<Overview />} />
            <Route path="/preferences" element={<Preferences />} />
            <Route path="/trends" element={<Trends />} />
            <Route path="/trends-debug" element={<TrendsDebug />} />
            <Route path="/rules" element={<Rules />} />
            <Route path="/recommendations" element={<Recommendations />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
