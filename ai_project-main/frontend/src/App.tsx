import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AgeProvider } from "@/context/AgeContext";
import { LanguageProvider, useLanguage } from "@/context/LanguageContext";
import Navbar from "@/components/Navbar";
import LanguageGate from "@/components/LanguageGate";
import Index from "./pages/Index";
import ScanPage from "./pages/ScanPage";
import ParentDashboard from "./pages/ParentDashboard";
import ChatbotPage from "./pages/ChatbotPage";
import YouTubeConverter from "./pages/YouTubeConverter";
import SuggestedVideos from "./pages/SuggestedVideos";
import StoryPlayerPage from "./pages/StoryPlayerPage";
import QuizPage from "./pages/QuizPage";
import SmartFriendPage from "./pages/SmartFriendPage";
import AboutUsPage from "./pages/AboutUsPage";
import ContactUsPage from "./pages/ContactUsPage";
import ActivityPage from "./pages/ActivityPage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const AppShell = () => {
  const { language } = useLanguage();

  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      {language && <Navbar />}
      <LanguageGate>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/scan" element={<ScanPage />} />
          <Route path="/story" element={<StoryPlayerPage />} />
          <Route path="/quiz" element={<QuizPage />} />
          <Route path="/parent-dashboard" element={<ParentDashboard />} />
          <Route path="/chatbot" element={<ChatbotPage />} />
          <Route path="/youtube-converter" element={<YouTubeConverter />} />
          <Route path="/suggested-videos" element={<SuggestedVideos />} />
          <Route path="/smart-friend" element={<SmartFriendPage />} />
          <Route path="/about-us" element={<AboutUsPage />} />
          <Route path="/contact-us" element={<ContactUsPage />} />
          <Route path="/activity" element={<ActivityPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </LanguageGate>
    </BrowserRouter>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <LanguageProvider>
        <AgeProvider>
          <Toaster />
          <Sonner />
          <AppShell />
        </AgeProvider>
      </LanguageProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
