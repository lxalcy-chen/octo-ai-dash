import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Layout from "./pages/Layout.tsx";
import AiEmployee from "./pages/AiEmployee.tsx";
import AiBrain from "./pages/AiBrain.tsx";
import AiFinance from "./pages/AiFinance.tsx";
import NotFound from "./pages/NotFound.tsx";
import { RecordingModeProvider, useRecordingMode } from "./components/octopus/RecordingModeContext.tsx";
import { demoController, isDemoRecordingMode } from "./components/octopus/demoController.ts";
import { useEffect } from "react";

const queryClient = new QueryClient();

const AppRoutes = () => {
  const { recordingMode } = useRecordingMode();

  useEffect(() => {
    if (!recordingMode || !isDemoRecordingMode()) return;
    const timer = window.setTimeout(() => demoController.start(), 0);
    return () => window.clearTimeout(timer);
  }, [recordingMode]);

  return (
    <div className={`h-screen w-screen ${recordingMode ? "recording-mode" : ""}`}>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Navigate to="/ai-employee" replace />} />
            <Route path="/ai-employee" element={<AiEmployee />} />
            <Route path="/ai-brain" element={<AiBrain />} />
            <Route path="/ai-finance" element={<AiFinance />} />
            <Route path="/model-market" element={<AiEmployee />} />
            <Route path="/learning" element={<AiEmployee />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <RecordingModeProvider>
        <AppRoutes />
      </RecordingModeProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
