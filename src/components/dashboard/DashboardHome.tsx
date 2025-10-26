
import { useEffect, useState } from "react";
import { 
  ArrowDownIcon, 
  ArrowUpIcon, 
  ArrowRightIcon, 
  Wallet, 
  RefreshCcw,
  ChevronRight,
  TrendingUp,
  TrendingDown
} from "lucide-react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/providers/AuthProvider";
import { useCryptoData } from "@/providers/CryptoDataProvider";
import { useTransactions } from "@/providers/TransactionProvider";
import { useNews } from "@/providers/NewsProvider";
import { ScrollArea } from "@/components/ui/scroll-area";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from "recharts";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";

// Helper function to format currencies
const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(value);
};

// Helper for large numbers
const formatCompactNumber = (value: number): string => {
  return new Intl.NumberFormat('en-US', {
    notation: 'compact',
    compactDisplay: 'short'
  }).format(value);
};

// Time formatter
const formatTime = (timestamp: number): string => {
  return new Date(timestamp).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

// Crypto Icons component
const CryptoIcon = ({ symbol }: { symbol: string }) => {
  const iconMap: Record<string, string> = {
    btc: "https://assets.coingecko.com/coins/images/1/small/bitcoin.png",
    eth: "https://assets.coingecko.com/coins/images/279/small/ethereum.png",
    sol: "https://assets.coingecko.com/coins/images/4128/small/solana.png",
    usdt: "https://assets.coingecko.com/coins/images/325/small/Tether.png",
    xrp: "https://assets.coingecko.com/coins/images/44/small/xrp-symbol-white-128.png",
    bnb: "https://assets.coingecko.com/coins/images/825/small/bnb-icon2_2x.png",
    ada: "https://assets.coingecko.com/coins/images/975/small/cardano.png",
    doge: "https://assets.coingecko.com/coins/images/5/small/dogecoin.png",
    link: "https://assets.coingecko.com/coins/images/877/small/chainlink-new-logo.png",
    dot: "https://assets.coingecko.com/coins/images/12171/small/polkadot.png",
    ltc: "https://assets.coingecko.com/coins/images/2/small/litecoin.png",
  };

  const lowerSymbol = symbol.toLowerCase();
  const iconUrl = iconMap[lowerSymbol] || `https://api.dicebear.com/7.x/shapes/svg?seed=${lowerSymbol}`;

  return (
    <img
      src={iconUrl}
      alt={`${symbol} icon`}
      className="h-8 w-8 rounded-full bg-secondary"
    />
  );
};

export const DashboardHome = () => {
  const { user } = useAuth();
  const { cryptoData, isLoading: isLoadingCrypto } = useCryptoData();
  const { transactions } = useTransactions();
  const { news } = useNews();
  const navigate = useNavigate();
  
  const [totalBalance, setTotalBalance] = useState(0);
  const [balanceChange, setBalanceChange] = useState(0);
  const [portfolioData, setPortfolioData] = useState<{ name: string; value: number }[]>([]);
  
  // Calculate total portfolio value based on user balance and current prices
  useEffect(() => {
    if (user && cryptoData.length > 0) {
      let total = 0;
      const portfolioItems: { name: string; value: number }[] = [];
      
      Object.entries(user.balance).forEach(([symbol, amount]) => {
        const crypto = cryptoData.find(c => c.symbol.toLowerCase() === symbol.toLowerCase());
        if (crypto) {
          const value = amount * crypto.current_price;
          total += value;
          
          portfolioItems.push({
            name: crypto.name,
            value: parseFloat(value.toFixed(2))
          });
        }
      });
      
      setTotalBalance(total);
      // Random change for demo
      setBalanceChange(parseFloat((Math.random() * 8 - 4).toFixed(2)));
      setPortfolioData(portfolioItems);
    }
  }, [user, cryptoData]);

  const recentTransactions = transactions.slice(0, 5);
  const topPerformers = cryptoData
    .sort((a, b) => b.price_change_percentage_24h - a.price_change_percentage_24h)
    .slice(0, 5);
  
  const worstPerformers = cryptoData
    .sort((a, b) => a.price_change_percentage_24h - b.price_change_percentage_24h)
    .slice(0, 5);

  const latestNews = news.slice(0, 3);

  // Demo chart data
  const priceChartData = cryptoData[0]?.sparkline_7d?.price.map((price, index) => ({
    day: index,
    price
  })) || [];

  return (
    <div className="space-y-6 pb-10">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back, {user?.username}! Here's your crypto portfolio overview.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button 
            onClick={() => navigate("/send")}
            className="gap-1"
          >
            <ArrowUpIcon className="h-4 w-4" />
            Send
          </Button>
          <Button 
            onClick={() => navigate("/trade")}
            className="gap-1"
          >
            <ArrowDownIcon className="h-4 w-4" />
            Buy
          </Button>
        </div>
      </div>

      {/* Portfolio Summary */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Balance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(totalBalance)}</div>
            <div className={cn(
              "flex items-center text-sm",
              balanceChange >= 0 ? "text-success" : "text-destructive"
            )}>
              {balanceChange >= 0 ? 
                <ArrowUpIcon className="mr-1 h-4 w-4" /> : 
                <ArrowDownIcon className="mr-1 h-4 w-4" />
              }
              <span>{Math.abs(balanceChange)}% today</span>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Wallet Balance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center">
              <Wallet className="mr-2 h-4 w-4 text-muted-foreground" />
              <span className="text-2xl font-bold">
                {Object.keys(user?.balance || {}).length} coins
              </span>
            </div>
            <div className="text-sm text-muted-foreground mt-1">
              {Object.keys(user?.balance || {}).slice(0, 3).join(", ")}
              {Object.keys(user?.balance || {}).length > 3 && "..."}
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">24h Market Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <div className="flex flex-col">
                <span className="font-bold text-2xl">
                  {cryptoData[0]?.price_change_percentage_24h > 0 ? "↗" : "↘"}
                </span>
                <span className={cryptoData[0]?.price_change_percentage_24h > 0 ? "text-success" : "text-destructive"}>
                  {cryptoData[0]?.price_change_percentage_24h.toFixed(2)}%
                </span>
              </div>
              <div className="flex-1 h-10">
                {!isLoadingCrypto && cryptoData[0] && (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={priceChartData}>
                      <Line 
                        type="monotone" 
                        dataKey="price" 
                        stroke={cryptoData[0].price_change_percentage_24h > 0 ? "#22C55E" : "#EF4444"} 
                        strokeWidth={2} 
                        dot={false} 
                      />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>
            <div className="text-sm text-muted-foreground mt-1">
              BTC price: {formatCurrency(cryptoData[0]?.current_price || 0)}
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Recent Transactions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{transactions.length}</div>
            <div className="text-sm text-muted-foreground">
              Last transaction: {transactions[0] ? formatTime(transactions[0].timestamp) : "None"}
            </div>
          </CardContent>
          <CardFooter className="p-2">
            <Button variant="ghost" size="sm" className="w-full" onClick={() => navigate("/history")}>
              View all
              <ArrowRightIcon className="ml-1 h-4 w-4" />
            </Button>
          </CardFooter>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-7">
        {/* Portfolio Breakdown */}
        <Card className="md:col-span-4">
          <CardHeader>
            <CardTitle>Portfolio Breakdown</CardTitle>
            <CardDescription>
              Your asset allocation across different cryptocurrencies
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <div className="h-80 w-full p-6">
              {portfolioData.length > 0 && (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={portfolioData}
                    margin={{ top: 20, right: 20, left: 20, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip 
                      formatter={(value) => formatCurrency(value as number)}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="value" 
                      stroke="#8884d8" 
                      fill="url(#colorValue)" 
                    />
                    <defs>
                      <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8884d8" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#8884d8" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
          </CardContent>
          <CardFooter>
            <Button variant="outline" className="w-full" onClick={() => navigate("/portfolio")}>
              View Full Portfolio Details
            </Button>
          </CardFooter>
        </Card>

        {/* Market Movers */}
        <Card className="md:col-span-3">
          <CardHeader>
            <CardTitle>Market Movers</CardTitle>
            <CardDescription>
              Top performers in the last 24 hours
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="gainers">
              <TabsList className="w-full">
                <TabsTrigger value="gainers" className="flex-1">Gainers</TabsTrigger>
                <TabsTrigger value="losers" className="flex-1">Losers</TabsTrigger>
              </TabsList>
              <TabsContent value="gainers" className="mt-4">
                <ScrollArea className="h-60">
                  {topPerformers.map((crypto) => (
                    <div key={crypto.id} className="flex items-center justify-between py-2">
                      <div className="flex items-center gap-2">
                        <CryptoIcon symbol={crypto.symbol} />
                        <div>
                          <div className="font-medium">{crypto.name}</div>
                          <div className="text-sm text-muted-foreground">{crypto.symbol.toUpperCase()}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-medium">{formatCurrency(crypto.current_price)}</div>
                        <div className="flex items-center text-success">
                          <TrendingUp className="mr-1 h-3 w-3" />
                          <span>{crypto.price_change_percentage_24h.toFixed(2)}%</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </ScrollArea>
              </TabsContent>
              <TabsContent value="losers" className="mt-4">
                <ScrollArea className="h-60">
                  {worstPerformers.map((crypto) => (
                    <div key={crypto.id} className="flex items-center justify-between py-2">
                      <div className="flex items-center gap-2">
                        <CryptoIcon symbol={crypto.symbol} />
                        <div>
                          <div className="font-medium">{crypto.name}</div>
                          <div className="text-sm text-muted-foreground">{crypto.symbol.toUpperCase()}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-medium">{formatCurrency(crypto.current_price)}</div>
                        <div className="flex items-center text-destructive">
                          <TrendingDown className="mr-1 h-3 w-3" />
                          <span>{crypto.price_change_percentage_24h.toFixed(2)}%</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </ScrollArea>
              </TabsContent>
            </Tabs>
          </CardContent>
          <CardFooter>
            <Button variant="outline" className="w-full" onClick={() => navigate("/markets")}>
              View All Markets
            </Button>
          </CardFooter>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {/* Recent Transactions */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <div>
              <CardTitle>Recent Transactions</CardTitle>
              <CardDescription>Your latest crypto transactions</CardDescription>
            </div>
            <RefreshCcw className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[280px]">
              {recentTransactions.length > 0 ? (
                <div className="space-y-4">
                  {recentTransactions.map((tx) => (
                    <div
                      key={tx.id}
                      className="flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <div className={cn(
                          "flex h-9 w-9 items-center justify-center rounded-full",
                          tx.type === "buy" || tx.type === "receive" ? "bg-success/20 text-success" : "bg-destructive/20 text-destructive"
                        )}>
                          {tx.type === "buy" || tx.type === "receive" ? (
                            <ArrowDownIcon className="h-4 w-4" />
                          ) : (
                            <ArrowUpIcon className="h-4 w-4" />
                          )}
                        </div>
                        <div>
                          <div className="font-medium capitalize">{tx.type}</div>
                          <div className="text-sm text-muted-foreground">
                            {formatTime(tx.timestamp)}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-medium">
                          {tx.amount} {tx.cryptocurrency}
                        </div>
                        {tx.price && (
                          <div className="text-sm text-muted-foreground">
                            {formatCurrency(tx.price)}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-12 text-center text-muted-foreground">
                  No transactions found
                </div>
              )}
            </ScrollArea>
          </CardContent>
          <CardFooter>
            <Button variant="outline" className="w-full" onClick={() => navigate("/history")}>
              View All Transactions
            </Button>
          </CardFooter>
        </Card>

        {/* News */}
        <Card>
          <CardHeader>
            <CardTitle>Crypto News</CardTitle>
            <CardDescription>Latest updates from the crypto world</CardDescription>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[280px]">
              <div className="space-y-4">
                {latestNews.map((item) => (
                  <div 
                    key={item.id}
                    className="cursor-pointer"
                    onClick={() => window.open(item.url, "_blank")}
                  >
                    <div className="flex gap-3">
                      {item.image && (
                        <img
                          src={item.image}
                          alt={item.title}
                          className="h-16 w-24 rounded-md object-cover"
                        />
                      )}
                      <div className="flex-1">
                        <h4 className="font-medium line-clamp-2">{item.title}</h4>
                        <p className="mt-1 text-xs text-muted-foreground line-clamp-2">
                          {item.description}
                        </p>
                        <div className="mt-1 flex items-center text-xs text-muted-foreground">
                          <span>{item.source}</span>
                          <span className="mx-1">•</span>
                          <span>{new Date(item.publishedAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
          <CardFooter>
            <Button variant="outline" className="w-full" onClick={() => navigate("/news")}>
              View All News
            </Button>
          </CardFooter>
        </Card>
      </div>

      {/* Quick actions */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="cursor-pointer hover:bg-secondary/50 transition-colors" onClick={() => navigate("/trade")}>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Buy & Sell</CardTitle>
          </CardHeader>
          <CardContent className="pb-2">
            <div className="text-sm">Trade cryptocurrencies</div>
          </CardContent>
          <CardFooter className="pt-0">
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
          </CardFooter>
        </Card>
        
        <Card className="cursor-pointer hover:bg-secondary/50 transition-colors" onClick={() => navigate("/send")}>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Send Crypto</CardTitle>
          </CardHeader>
          <CardContent className="pb-2">
            <div className="text-sm">Transfer to another wallet</div>
          </CardContent>
          <CardFooter className="pt-0">
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
          </CardFooter>
        </Card>
        
        <Card className="cursor-pointer hover:bg-secondary/50 transition-colors" onClick={() => navigate("/crypto-sip")}>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Crypto SIP</CardTitle>
          </CardHeader>
          <CardContent className="pb-2">
            <div className="text-sm">Automated periodic investments</div>
          </CardContent>
          <CardFooter className="pt-0">
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
          </CardFooter>
        </Card>
        
        <Card className="cursor-pointer hover:bg-secondary/50 transition-colors" onClick={() => navigate("/ai-assistant")}>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">AI Assistant</CardTitle>
          </CardHeader>
          <CardContent className="pb-2">
            <div className="text-sm">Get personalized market insights</div>
          </CardContent>
          <CardFooter className="pt-0">
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
          </CardFooter>
        </Card>
      </div>
    </div>
  );
};
