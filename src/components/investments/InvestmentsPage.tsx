
import { useState } from "react";
import { useTransactions } from "@/providers/TransactionProvider";
import { useSip } from "@/providers/SipProvider";
import { useCryptoData } from "@/providers/CryptoDataProvider";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { PiggyBank, Calendar, CreditCard, BarChart4, TrendingUp, TrendingDown, Clock, HelpCircle, PlusCircle, Percent } from "lucide-react";

type InvestmentType = "long-term" | "short-term";

interface Investment {
  id: string;
  cryptoId: string;
  cryptoName: string;
  cryptoSymbol: string;
  cryptoIcon: string;
  amount: number;
  initialInvestment: number;
  currentValue: number;
  startDate: Date;
  targetDate?: Date;
  targetPrice?: number;
  type: InvestmentType;
  profitLoss: number;
  profitLossPercent: number;
  status: "active" | "completed";
  progress: number;
}

export const InvestmentsPage = () => {
  const { transactions } = useTransactions();
  const { userSips } = useSip();
  const { cryptoData } = useCryptoData();
  const [activeTab, setActiveTab] = useState<string>("all");
  
  // Mock investments data combining SIPs and long-term holds
  const investments: Investment[] = [
    {
      id: "inv1",
      cryptoId: "bitcoin",
      cryptoName: "Bitcoin",
      cryptoSymbol: "BTC",
      cryptoIcon: "https://assets.coingecko.com/coins/images/1/large/bitcoin.png",
      amount: 0.5,
      initialInvestment: 25000,
      currentValue: 30026,
      startDate: new Date(2023, 3, 15),
      targetDate: new Date(2026, 3, 15),
      targetPrice: 100000,
      type: "long-term",
      profitLoss: 5026,
      profitLossPercent: 20.1,
      status: "active",
      progress: 33
    },
    {
      id: "inv2",
      cryptoId: "ethereum",
      cryptoName: "Ethereum",
      cryptoSymbol: "ETH",
      cryptoIcon: "https://assets.coingecko.com/coins/images/279/large/ethereum.png",
      amount: 4.2,
      initialInvestment: 10000,
      currentValue: 13632.28,
      startDate: new Date(2023, 6, 10),
      targetDate: new Date(2025, 6, 10),
      targetPrice: 8000,
      type: "long-term",
      profitLoss: 3632.28,
      profitLossPercent: 36.3,
      status: "active",
      progress: 60
    },
    {
      id: "inv3",
      cryptoId: "solana",
      cryptoName: "Solana",
      cryptoSymbol: "SOL",
      cryptoIcon: "https://assets.coingecko.com/coins/images/4128/large/solana.png",
      amount: 50,
      initialInvestment: 5000,
      currentValue: 7193.50,
      startDate: new Date(2024, 0, 5),
      targetDate: new Date(2024, 5, 5),
      type: "short-term",
      profitLoss: 2193.50,
      profitLossPercent: 43.87,
      status: "active",
      progress: 75
    },
    {
      id: "inv4",
      cryptoId: "cardano",
      cryptoName: "Cardano",
      cryptoSymbol: "ADA",
      cryptoIcon: "https://assets.coingecko.com/coins/images/975/large/cardano.png",
      amount: 5000,
      initialInvestment: 2500,
      currentValue: 2261.50,
      startDate: new Date(2023, 10, 20),
      targetDate: new Date(2024, 10, 20),
      targetPrice: 1.0,
      type: "long-term",
      profitLoss: -238.50,
      profitLossPercent: -9.54,
      status: "active",
      progress: 45
    },
    {
      id: "inv5",
      cryptoId: "polkadot",
      cryptoName: "Polkadot",
      cryptoSymbol: "DOT",
      cryptoIcon: "https://assets.coingecko.com/coins/images/12171/large/polkadot.png",
      amount: 200,
      initialInvestment: 1500,
      currentValue: 1374,
      startDate: new Date(2024, 1, 15),
      type: "short-term",
      profitLoss: -126,
      profitLossPercent: -8.4,
      status: "active",
      progress: 20
    },
  ];
  
  // Add SIP plans as investments
  const sipInvestments = userSips.map(sip => {
    const crypto = cryptoData.find(c => c.id === sip.cryptoId);
    if (!crypto) return null;
    
    const currentValue = sip.totalInvested > 0 
      ? sip.totalInvested * (1 + crypto.price_change_percentage_24h / 100)
      : 0;
    
    return {
      id: sip.id,
      cryptoId: sip.cryptoId,
      cryptoName: crypto.name,
      cryptoSymbol: crypto.symbol.toUpperCase(),
      cryptoIcon: crypto.image,
      amount: sip.totalInvested / crypto.current_price,
      initialInvestment: sip.totalInvested,
      currentValue,
      startDate: new Date(sip.startDate),
      type: "long-term" as InvestmentType,
      profitLoss: currentValue - sip.totalInvested,
      profitLossPercent: sip.totalInvested > 0 
        ? ((currentValue - sip.totalInvested) / sip.totalInvested) * 100 
        : 0,
      status: sip.active ? "active" : "completed" as "active" | "completed",
      progress: 0 // Will be calculated based on target date if available
    };
  }).filter(Boolean) as Investment[];
  
  const allInvestments = [...investments, ...sipInvestments];
  
  const filteredInvestments = activeTab === "all" 
    ? allInvestments 
    : allInvestments.filter(inv => inv.type === activeTab);
  
  const totalInvested = allInvestments.reduce((sum, inv) => sum + inv.initialInvestment, 0);
  const totalCurrentValue = allInvestments.reduce((sum, inv) => sum + inv.currentValue, 0);
  const totalProfitLoss = totalCurrentValue - totalInvested;
  const totalProfitLossPercent = totalInvested > 0 ? (totalProfitLoss / totalInvested) * 100 : 0;
  
  const longTermTotal = allInvestments
    .filter(inv => inv.type === "long-term")
    .reduce((sum, inv) => sum + inv.currentValue, 0);
    
  const shortTermTotal = allInvestments
    .filter(inv => inv.type === "short-term")
    .reduce((sum, inv) => sum + inv.currentValue, 0);
  
  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">My Investments</h1>
          <p className="text-muted-foreground">Manage your crypto investment strategies</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button>
            <PlusCircle className="h-4 w-4 mr-2" />
            New Investment
          </Button>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Investment</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col">
              <div className="text-2xl font-bold">${totalInvested.toLocaleString('en-US', { maximumFractionDigits: 2 })}</div>
              <div className="flex items-center mt-1">
                <div className="text-muted-foreground text-sm">
                  Initial capital
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Current Value</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col">
              <div className="text-2xl font-bold">${totalCurrentValue.toLocaleString('en-US', { maximumFractionDigits: 2 })}</div>
              <div className="flex items-center mt-1">
                <div className={`flex items-center text-sm ${totalProfitLossPercent >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                  {totalProfitLossPercent >= 0 ? <TrendingUp className="h-4 w-4 mr-1" /> : <TrendingDown className="h-4 w-4 mr-1" />}
                  {totalProfitLossPercent >= 0 ? '+' : ''}{totalProfitLossPercent.toFixed(2)}%
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Long-term Strategy</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col">
              <div className="text-2xl font-bold">${longTermTotal.toLocaleString('en-US', { maximumFractionDigits: 2 })}</div>
              <div className="flex items-center mt-1">
                <div className="text-muted-foreground text-sm">
                  {allInvestments.filter(inv => inv.type === "long-term").length} investments
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Short-term Strategy</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col">
              <div className="text-2xl font-bold">${shortTermTotal.toLocaleString('en-US', { maximumFractionDigits: 2 })}</div>
              <div className="flex items-center mt-1">
                <div className="text-muted-foreground text-sm">
                  {allInvestments.filter(inv => inv.type === "short-term").length} trades
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      
      <Tabs defaultValue="all" className="w-full" onValueChange={setActiveTab}>
        <TabsList className="mb-4">
          <TabsTrigger value="all">All Investments</TabsTrigger>
          <TabsTrigger value="long-term">Long-term</TabsTrigger>
          <TabsTrigger value="short-term">Short-term</TabsTrigger>
        </TabsList>
        
        <TabsContent value="all" className="space-y-4">
          <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
            {filteredInvestments.length === 0 ? (
              <div className="col-span-full text-center py-12">
                <div className="mx-auto w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
                  <BarChart4 className="h-8 w-8 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-medium mb-2">No investments found</h3>
                <p className="text-muted-foreground mb-4">Start your crypto investment journey today.</p>
                <Button>
                  <PlusCircle className="h-4 w-4 mr-2" />
                  Create Investment
                </Button>
              </div>
            ) : (
              filteredInvestments.map(investment => (
                <Card key={investment.id} className="overflow-hidden">
                  <CardHeader className="pb-2">
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-2">
                        <img src={investment.cryptoIcon} alt={investment.cryptoName} className="h-8 w-8" />
                        <div>
                          <CardTitle className="text-base">{investment.cryptoName}</CardTitle>
                          <CardDescription>{investment.cryptoSymbol}</CardDescription>
                        </div>
                      </div>
                      <Badge variant={investment.type === "long-term" ? "default" : "outline"}>
                        {investment.type === "long-term" ? "Long-term" : "Short-term"}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="pb-2">
                    <div className="grid grid-cols-2 gap-4 py-2">
                      <div>
                        <p className="text-sm text-muted-foreground">Initial</p>
                        <p className="font-medium">${investment.initialInvestment.toLocaleString('en-US', { maximumFractionDigits: 2 })}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Current</p>
                        <p className="font-medium">${investment.currentValue.toLocaleString('en-US', { maximumFractionDigits: 2 })}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Profit/Loss</p>
                        <p className={`font-medium ${investment.profitLoss >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                          {investment.profitLoss >= 0 ? '+' : ''}${investment.profitLoss.toLocaleString('en-US', { maximumFractionDigits: 2 })}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Return</p>
                        <p className={`font-medium flex items-center ${investment.profitLossPercent >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                          {investment.profitLossPercent >= 0 ? <TrendingUp className="h-3 w-3 mr-1" /> : <TrendingDown className="h-3 w-3 mr-1" />}
                          {investment.profitLossPercent.toFixed(2)}%
                        </p>
                      </div>
                    </div>
                    
                    {investment.targetDate && (
                      <div className="mt-2">
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-muted-foreground flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {investment.startDate.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                          </span>
                          <span className="text-muted-foreground flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {investment.targetDate.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                          </span>
                        </div>
                        <div className="space-y-1">
                          <div className="flex justify-between text-xs">
                            <span>Progress</span>
                            <span>{investment.progress}%</span>
                          </div>
                          <Progress value={investment.progress} className="h-2" />
                        </div>
                      </div>
                    )}
                    
                    {investment.targetPrice && (
                      <div className="mt-3 flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Target Price:</span>
                        <span className="font-medium">${investment.targetPrice.toLocaleString('en-US')}</span>
                      </div>
                    )}
                  </CardContent>
                  <CardFooter className="border-t pt-3 flex justify-between">
                    <Button variant="ghost" size="sm">Details</Button>
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button variant="outline" size="icon">
                            <HelpCircle className="h-4 w-4" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent className="max-w-60">
                          <p>{investment.type === "long-term" 
                            ? "Long-term investments are held for 1+ years for capital appreciation and tax benefits." 
                            : "Short-term investments are held for less than a year to capitalize on market volatility."}
                          </p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </CardFooter>
                </Card>
              ))
            )}
          </div>
        </TabsContent>
        
        <TabsContent value="long-term">
          <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
            {/* This will be filled automatically based on the filtered investments */}
          </div>
        </TabsContent>
        
        <TabsContent value="short-term">
          <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
            {/* This will be filled automatically based on the filtered investments */}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};
