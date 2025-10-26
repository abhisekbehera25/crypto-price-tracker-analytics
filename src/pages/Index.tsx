
import { useEffect, useState } from "react";
import { useAuth } from "@/providers/AuthProvider";
import { ThemeProvider } from "@/providers/ThemeProvider";
import { AuthProvider } from "@/providers/AuthProvider";
import { CryptoDataProvider } from "@/providers/CryptoDataProvider";
import { TransactionProvider } from "@/providers/TransactionProvider";
import { PredictionProvider } from "@/providers/PredictionProvider";
import { NewsProvider } from "@/providers/NewsProvider";
import { SipProvider } from "@/providers/SipProvider";
import { AiAssistantProvider } from "@/providers/AiAssistantProvider";
import { AuthForm } from "@/components/auth/AuthForm";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { DashboardHome } from "@/components/dashboard/DashboardHome";
import { MarketsView } from "@/components/markets/MarketsView";
import { WalletPage } from "@/components/wallet/WalletPage";
import { PortfolioPage } from "@/components/portfolio/PortfolioPage";
import { InvestmentsPage } from "@/components/investments/InvestmentsPage";
import { AiAssistantPage } from "@/components/ai-assistant/AiAssistantPage";
import { NewsPage } from "@/components/news/NewsPage";
import { ProfilePage } from "@/components/profile/ProfilePage";
import { useLocation } from "react-router-dom";
import { TradePage } from "./trading/TradePage";
import { SendPage } from "./send/SendPage";
import { TransactionHistory } from "./history/TransactionHistory";
import { SipCalculator } from "./calculator/SipCalculator";
import { CryptoSipPage } from "./crypto-sip/CryptoSipPage";
import { PricePredictionPage } from "./price-prediction/PricePredictionPage";

const Index = () => {
  const location = useLocation();
  const [currentPath, setCurrentPath] = useState(location.pathname);

  useEffect(() => {
    setCurrentPath(location.pathname);
  }, [location.pathname]);

  return (
    <ThemeProvider>
      <AuthProvider>
        <CryptoDataProvider>
          <TransactionProvider>
            <PredictionProvider>
              <NewsProvider>
                <SipProvider>
                  <AiAssistantProvider>
                    <AppContent currentPath={currentPath} />
                  </AiAssistantProvider>
                </SipProvider>
              </NewsProvider>
            </PredictionProvider>
          </TransactionProvider>
        </CryptoDataProvider>
      </AuthProvider>
    </ThemeProvider>
  );
};

const AppContent = ({ currentPath }: { currentPath: string }) => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="animate-spin-slow mx-auto h-12 w-12 rounded-full border-4 border-primary border-t-transparent"></div>
          <p className="mt-4 text-lg">Loading Crypto Nexus...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="relative min-h-screen flex flex-col bg-crypto-pattern before:absolute before:inset-0 before:bg-gradient-to-r before:from-background before:to-transparent/80 overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-radial from-primary/20 via-background to-background -z-10" />
        <div className="absolute bottom-0 right-0 w-[600px] h-[600px] bg-primary/40 rounded-full blur-3xl -z-10" />
        
        <div className="flex flex-1 items-center justify-center relative z-10">
          <AuthForm />
        </div>
        
        <footer className="py-6 text-center text-sm text-muted-foreground">
          <p>© 2025 Crypto Nexus. All rights reserved.</p>
        </footer>
      </div>
    );
  }

  return (
    <DashboardLayout>
      {currentPath === "/" && <DashboardHome />}
      {currentPath === "/markets" && <MarketsView />}
      {currentPath === "/trade" && <TradePage />}
      {currentPath === "/send" && <SendPage />}
      {currentPath === "/history" && <TransactionHistory />}
      {currentPath === "/crypto-sip" && <CryptoSipPage />}
      {currentPath === "/sip-calculator" && <SipCalculator />}
      {currentPath === "/price-prediction" && <PricePredictionPage />}
      {currentPath === "/wallet" && <WalletPage />}
      {currentPath === "/portfolio" && <PortfolioPage />}
      {currentPath === "/investments" && <InvestmentsPage />}
      {currentPath === "/ai-assistant" && <AiAssistantPage />}
      {currentPath === "/news" && <NewsPage />}
      {currentPath === "/profile" && <ProfilePage />}
    </DashboardLayout>
  );
};

export default Index;
