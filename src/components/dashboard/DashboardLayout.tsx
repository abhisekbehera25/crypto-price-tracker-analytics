
import { useState } from "react";
import { useAuth } from "@/providers/AuthProvider";
import { useTheme } from "@/providers/ThemeProvider";
import {
  ArrowDownCircle,
  ArrowUpCircle,
  BarChart3,
  User,
  Wallet,
  Home,
  LogOut,
  Settings,
  Menu,
  X,
  ChevronRight,
  Sun,
  Moon,
  PieChart,
  TrendingUp,
  MessageSquareText,
  Newspaper,
  CircleDollarSign,
  RefreshCw,
  Clock,
  Star,
  PiggyBank,
  Calculator
} from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useNavigate, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

interface SidebarItemProps {
  icon: React.ElementType;
  label: string;
  path: string;
  active?: boolean;
  onClick?: () => void;
}

const SidebarItem = ({ icon: Icon, label, path, active, onClick }: SidebarItemProps) => {
  return (
    <Button
      variant="ghost"
      className={cn(
        "w-full justify-start gap-x-3 rounded-md px-3 py-2",
        active ? "bg-primary text-primary-foreground" : "hover:bg-secondary"
      )}
      onClick={onClick}
    >
      <Icon className="h-5 w-5" />
      <span className="font-medium">{label}</span>
      {active && <ChevronRight className="ml-auto h-4 w-4" />}
    </Button>
  );
};

export const DashboardLayout = ({ children }: DashboardLayoutProps) => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const currentPath = location.pathname;

  const sidebarItems = [
    { icon: Home, label: "Dashboard", path: "/" },
    { icon: BarChart3, label: "Markets", path: "/markets" },
    { icon: TrendingUp, label: "Price Prediction", path: "/price-prediction" },
    { icon: CircleDollarSign, label: "Buy & Sell", path: "/trade" },
    { icon: ArrowUpCircle, label: "Send Crypto", path: "/send" },
    { icon: Clock, label: "Transaction History", path: "/history" },
    { icon: PiggyBank, label: "Crypto SIP", path: "/crypto-sip" },
    { icon: Calculator, label: "SIP Calculator", path: "/sip-calculator" },
    { icon: Wallet, label: "Wallet", path: "/wallet" },
    { icon: Star, label: "My Portfolio", path: "/portfolio" },
    { icon: RefreshCw, label: "My Investments", path: "/investments" },
    { icon: MessageSquareText, label: "AI Assistant", path: "/ai-assistant" },
    { icon: Newspaper, label: "Crypto News", path: "/news" },
    { icon: User, label: "My Profile", path: "/profile" },
  ];

  const closeSidebar = () => {
    setSidebarOpen(false);
  };

  const navigateTo = (path: string) => {
    navigate(path);
    closeSidebar();
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <div className="flex min-h-screen bg-background">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-background/80 backdrop-blur-sm lg:hidden"
          onClick={closeSidebar}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r bg-sidebar text-sidebar-foreground transition-transform duration-300 ease-in-out dark:bg-sidebar",
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        <div className="flex h-16 items-center gap-x-3 border-b border-sidebar-border px-6">
          <div className="flex items-center gap-2">
            <div className="relative h-8 w-8">
              <div className="absolute inset-0 rounded-full bg-primary"></div>
              <div className="absolute inset-1 rounded-full bg-background flex items-center justify-center">
                <Wallet className="h-4 w-4 text-primary" />
              </div>
            </div>
            <span className="text-lg font-bold">Crypto Nexus</span>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="ml-auto lg:hidden"
            onClick={closeSidebar}
          >
            <X className="h-5 w-5" />
          </Button>
        </div>
        <ScrollArea className="flex-1 py-4 px-4">
          <div className="space-y-1">
            {sidebarItems.map((item) => (
              <SidebarItem
                key={item.path}
                icon={item.icon}
                label={item.label}
                path={item.path}
                active={currentPath === item.path}
                onClick={() => navigateTo(item.path)}
              />
            ))}
          </div>
          <Separator className="my-4" />
          <div className="space-y-1">
            <SidebarItem
              icon={theme === 'dark' ? Sun : Moon}
              label={`${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
              path="#"
              onClick={toggleTheme}
            />
            <SidebarItem
              icon={Settings}
              label="Settings"
              path="/settings"
              active={currentPath === "/settings"}
              onClick={() => navigateTo("/settings")}
            />
            <SidebarItem
              icon={LogOut}
              label="Logout"
              path="#"
              onClick={handleLogout}
            />
          </div>
        </ScrollArea>
        {user && (
          <div className="border-t border-sidebar-border p-4">
            <div className="flex items-center gap-x-3">
              <div className="relative h-10 w-10 rounded-full overflow-hidden">
                <img 
                  src={user.avatar || "https://api.dicebear.com/7.x/avataaars/svg?seed=default"} 
                  alt="User avatar" 
                  className="object-cover"
                />
              </div>
              <div className="flex flex-col">
                <span className="font-medium">{user.username}</span>
                <span className="text-xs text-sidebar-foreground/70">{user.email}</span>
              </div>
            </div>
          </div>
        )}
      </aside>

      {/* Main content */}
      <main className="flex-1 lg:pl-72">
        {/* Mobile header */}
        <header className="sticky top-0 z-30 flex h-16 items-center gap-x-4 border-b bg-background/95 px-6 backdrop-blur lg:hidden">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="h-5 w-5" />
          </Button>
          <div className="flex items-center gap-2">
            <div className="relative h-8 w-8">
              <div className="absolute inset-0 rounded-full bg-primary"></div>
              <div className="absolute inset-1 rounded-full bg-background flex items-center justify-center">
                <Wallet className="h-4 w-4 text-primary" />
              </div>
            </div>
            <span className="font-bold">Crypto Nexus</span>
          </div>
        </header>

        {/* Page content */}
        <div className="container p-6 mx-auto">{children}</div>
      </main>
    </div>
  );
};
