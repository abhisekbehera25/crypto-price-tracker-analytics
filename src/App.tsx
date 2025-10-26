
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/markets" element={<Index />} />
          <Route path="/trade" element={<Index />} />
          <Route path="/send" element={<Index />} />
          <Route path="/history" element={<Index />} />
          <Route path="/crypto-sip" element={<Index />} />
          <Route path="/sip-calculator" element={<Index />} />
          <Route path="/price-prediction" element={<Index />} />
          <Route path="/wallet" element={<Index />} />
          <Route path="/portfolio" element={<Index />} />
          <Route path="/investments" element={<Index />} />
          <Route path="/ai-assistant" element={<Index />} />
          <Route path="/news" element={<Index />} />
          <Route path="/profile" element={<Index />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
