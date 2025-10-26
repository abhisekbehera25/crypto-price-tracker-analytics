
import { useState, useEffect } from "react";
import { 
  ArrowDownIcon, 
  ArrowUpIcon, 
  Search, 
  Sliders, 
  RefreshCw,
  ArrowUpDown,
  TrendingUp,
  TrendingDown,
  Info,
  BarChart4
} from "lucide-react";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useCryptoData, CryptoData } from "@/providers/CryptoDataProvider";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  Scatter,
  ScatterChart,
  ZAxis,
  Legend
} from "recharts";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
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
      className="h-6 w-6 rounded-full"
    />
  );
};

export const MarketsView = () => {
  const { cryptoData, isLoading, refreshData } = useCryptoData();
  const navigate = useNavigate();
  
  const [searchTerm, setSearchTerm] = useState("");
  const [sortConfig, setSortConfig] = useState<{
    key: keyof CryptoData | null;
    direction: "ascending" | "descending" | null;
  }>({
    key: "market_cap_rank",
    direction: "ascending",
  });
  const [filteredData, setFilteredData] = useState<CryptoData[]>([]);
  const [selectedCrypto, setSelectedCrypto] = useState<CryptoData | null>(null);
  const [timeframe, setTimeframe] = useState("24h");

  useEffect(() => {
    // Filter and sort the data whenever cryptoData, searchTerm, or sortConfig changes
    let filtered = [...cryptoData];
    
    if (searchTerm) {
      filtered = filtered.filter(
        (crypto) =>
          crypto.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          crypto.symbol.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    if (sortConfig.key && sortConfig.direction) {
      filtered.sort((a, b) => {
        const aValue = a[sortConfig.key as keyof CryptoData];
        const bValue = b[sortConfig.key as keyof CryptoData];
        
        if (aValue === bValue) return 0;
        
        if (sortConfig.direction === "ascending") {
          return aValue < bValue ? -1 : 1;
        } else {
          return aValue > bValue ? -1 : 1;
        }
      });
    }
    
    setFilteredData(filtered);
    
    // Set the first crypto as selected if none is selected
    if (!selectedCrypto && filtered.length > 0) {
      setSelectedCrypto(filtered[0]);
    }
  }, [cryptoData, searchTerm, sortConfig, selectedCrypto]);

  const handleSort = (key: keyof CryptoData) => {
    let direction: "ascending" | "descending" | null = "ascending";
    
    if (sortConfig.key === key) {
      if (sortConfig.direction === "ascending") {
        direction = "descending";
      } else if (sortConfig.direction === "descending") {
        direction = "ascending";
      }
    }
    
    setSortConfig({ key, direction });
  };

  const renderSortIcon = (key: keyof CryptoData) => {
    if (sortConfig.key !== key) {
      return <ArrowUpDown className="ml-1 h-3 w-3" />;
    } else if (sortConfig.direction === "ascending") {
      return <ArrowUpIcon className="ml-1 h-3 w-3" />;
    } else {
      return <ArrowDownIcon className="ml-1 h-3 w-3" />;
    }
  };

  // Generate chart data from sparkline
  const getChartData = (crypto: CryptoData | null) => {
    if (!crypto || !crypto.sparkline_7d?.price) return [];
    
    return crypto.sparkline_7d.price.map((price, i) => ({
      time: i,
      price
    }));
  };

  // Market overview data
  const marketOverviewData = [
    {
      title: "Market Cap",
      value: formatCompactNumber(cryptoData.reduce((acc, crypto) => acc + crypto.market_cap, 0)),
      icon: <BarChart4 className="h-4 w-4" />
    },
    {
      title: "24h Volume",
      value: formatCompactNumber(cryptoData.reduce((acc, crypto) => acc + crypto.total_volume, 0)),
      icon: <RefreshCw className="h-4 w-4" />
    },
    {
      title: "BTC Dominance",
      value: `${((cryptoData.find(c => c.id === "bitcoin")?.market_cap || 0) / 
        cryptoData.reduce((acc, crypto) => acc + crypto.market_cap, 0) * 100).toFixed(1)}%`,
      icon: <Info className="h-4 w-4" />
    }
  ];

  // Distribution chart data
  const distributionData = cryptoData.slice(0, 5).map(crypto => ({
    name: crypto.symbol.toUpperCase(),
    value: crypto.market_cap
  }));

  // Performance scatter plot data
  const performanceData = cryptoData.map(crypto => ({
    name: crypto.symbol.toUpperCase(),
    marketCap: crypto.market_cap,
    priceChange: crypto.price_change_percentage_24h,
    volume: crypto.total_volume
  }));

  const COLORS = ["#8884d8", "#83a6ed", "#8dd1e1", "#82ca9d", "#a4de6c"];

  return (
    <div className="space-y-6 pb-10">
      <div className="flex flex-col space-y-4 md:flex-row md:items-center md:justify-between md:space-y-0">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Markets</h1>
          <p className="text-muted-foreground">
            Real-time cryptocurrency market data and analysis
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search coin..."
              className="pl-8"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Button variant="outline" size="icon" onClick={refreshData}>
            <RefreshCw className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="icon">
            <Sliders className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Market Overview */}
      <div className="grid gap-4 md:grid-cols-3">
        {marketOverviewData.map((item, index) => (
          <Card key={index}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                {item.icon}
                {item.title}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{item.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {/* Market Data Table */}
        <Card className="col-span-full md:col-span-2">
          <CardHeader>
            <CardTitle>Cryptocurrency Prices</CardTitle>
            <CardDescription>
              Live prices of top cryptocurrencies by market cap
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[500px]">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[30px]">#</TableHead>
                    <TableHead className="min-w-[200px]">Name</TableHead>
                    <TableHead 
                      className="cursor-pointer hover:text-primary text-right"
                      onClick={() => handleSort("current_price")}
                    >
                      <div className="flex items-center justify-end">
                        Price {renderSortIcon("current_price")}
                      </div>
                    </TableHead>
                    <TableHead 
                      className="cursor-pointer hover:text-primary text-right"
                      onClick={() => handleSort("price_change_percentage_24h")}
                    >
                      <div className="flex items-center justify-end">
                        24h Change {renderSortIcon("price_change_percentage_24h")}
                      </div>
                    </TableHead>
                    <TableHead 
                      className="cursor-pointer hover:text-primary text-right hidden md:table-cell"
                      onClick={() => handleSort("market_cap")}
                    >
                      <div className="flex items-center justify-end">
                        Market Cap {renderSortIcon("market_cap")}
                      </div>
                    </TableHead>
                    <TableHead 
                      className="cursor-pointer hover:text-primary text-right hidden lg:table-cell"
                      onClick={() => handleSort("total_volume")}
                    >
                      <div className="flex items-center justify-end">
                        Volume (24h) {renderSortIcon("total_volume")}
                      </div>
                    </TableHead>
                    <TableHead className="hidden lg:table-cell">Chart (7d)</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-10">
                        <div className="flex justify-center">
                          <RefreshCw className="h-8 w-8 animate-spin text-primary" />
                        </div>
                        <div className="mt-2 text-muted-foreground">
                          Loading market data...
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : filteredData.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-10">
                        <div className="text-muted-foreground">
                          No cryptocurrencies found
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredData.map((crypto) => (
                      <TableRow 
                        key={crypto.id}
                        className="cursor-pointer hover:bg-secondary/50"
                        onClick={() => setSelectedCrypto(crypto)}
                      >
                        <TableCell className="font-medium">
                          {crypto.market_cap_rank}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <CryptoIcon symbol={crypto.symbol} />
                            <div>
                              <div className="font-medium">{crypto.name}</div>
                              <div className="text-xs text-muted-foreground">
                                {crypto.symbol.toUpperCase()}
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          {formatCurrency(crypto.current_price)}
                        </TableCell>
                        <TableCell className="text-right">
                          <div
                            className={cn(
                              "flex items-center justify-end font-medium",
                              crypto.price_change_percentage_24h >= 0
                                ? "text-success"
                                : "text-destructive"
                            )}
                          >
                            {crypto.price_change_percentage_24h >= 0 ? (
                              <TrendingUp className="mr-1 h-3 w-3" />
                            ) : (
                              <TrendingDown className="mr-1 h-3 w-3" />
                            )}
                            {Math.abs(crypto.price_change_percentage_24h).toFixed(2)}%
                          </div>
                        </TableCell>
                        <TableCell className="text-right hidden md:table-cell">
                          {formatCompactNumber(crypto.market_cap)}
                        </TableCell>
                        <TableCell className="text-right hidden lg:table-cell">
                          {formatCompactNumber(crypto.total_volume)}
                        </TableCell>
                        <TableCell className="hidden lg:table-cell">
                          {crypto.sparkline_7d && crypto.sparkline_7d.price && (
                            <div className="h-10 w-24">
                              <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={getChartData(crypto)}>
                                  <Line
                                    type="monotone"
                                    dataKey="price"
                                    stroke={
                                      crypto.price_change_percentage_7d && 
                                      crypto.price_change_percentage_7d >= 0
                                        ? "#22C55E"
                                        : "#EF4444"
                                    }
                                    strokeWidth={2}
                                    dot={false}
                                  />
                                </LineChart>
                              </ResponsiveContainer>
                            </div>
                          )}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Selected Cryptocurrency Data */}
        <Card className="md:row-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {selectedCrypto && (
                  <>
                    <CryptoIcon symbol={selectedCrypto.symbol} />
                    <CardTitle>{selectedCrypto.name}</CardTitle>
                  </>
                )}
              </div>
              {selectedCrypto && (
                <Badge variant={selectedCrypto.price_change_percentage_24h >= 0 ? "default" : "destructive"}>
                  {selectedCrypto.price_change_percentage_24h >= 0 ? "+" : ""}
                  {selectedCrypto.price_change_percentage_24h.toFixed(2)}%
                </Badge>
              )}
            </div>
            {selectedCrypto && (
              <CardDescription className="flex justify-between">
                <span>{selectedCrypto.symbol.toUpperCase()}</span>
                <span className="font-medium text-foreground">
                  {formatCurrency(selectedCrypto.current_price)}
                </span>
              </CardDescription>
            )}
          </CardHeader>
          <CardContent>
            {selectedCrypto ? (
              <div className="space-y-6">
                <div>
                  <Tabs defaultValue="24h" value={timeframe} onValueChange={setTimeframe}>
                    <TabsList className="w-full">
                      <TabsTrigger value="24h" className="flex-1">24h</TabsTrigger>
                      <TabsTrigger value="7d" className="flex-1">7d</TabsTrigger>
                      <TabsTrigger value="30d" className="flex-1">30d</TabsTrigger>
                    </TabsList>
                  </Tabs>
                </div>

                <div className="h-60">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={getChartData(selectedCrypto)}
                      margin={{ top: 5, right: 5, left: 5, bottom: 5 }}
                    >
                      <defs>
                        <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                          <stop
                            offset="5%"
                            stopColor={selectedCrypto.price_change_percentage_24h >= 0 ? "#22C55E" : "#EF4444"}
                            stopOpacity={0.8}
                          />
                          <stop
                            offset="95%"
                            stopColor={selectedCrypto.price_change_percentage_24h >= 0 ? "#22C55E" : "#EF4444"}
                            stopOpacity={0}
                          />
                        </linearGradient>
                      </defs>
                      <XAxis 
                        dataKey="time" 
                        tick={false}
                        axisLine={false}
                      />
                      <YAxis 
                        domain={["dataMin - 1%", "dataMax + 1%"]}
                        tick={{ fontSize: 12 }}
                        tickFormatter={(value) => `$${value.toFixed(0)}`}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        formatter={(value) => [`$${Number(value).toFixed(2)}`, "Price"]}
                        labelFormatter={(label) => `Day ${label}`}
                      />
                      <Area
                        type="monotone"
                        dataKey="price"
                        stroke={selectedCrypto.price_change_percentage_24h >= 0 ? "#22C55E" : "#EF4444"}
                        fillOpacity={1}
                        fill="url(#colorPrice)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-sm text-muted-foreground">Market Cap</div>
                    <div className="font-medium">{formatCompactNumber(selectedCrypto.market_cap)}</div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground">Volume (24h)</div>
                    <div className="font-medium">{formatCompactNumber(selectedCrypto.total_volume)}</div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground">Circulating Supply</div>
                    <div className="font-medium">{formatCompactNumber(selectedCrypto.circulating_supply)}</div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground">Total Supply</div>
                    <div className="font-medium">
                      {selectedCrypto.total_supply ? formatCompactNumber(selectedCrypto.total_supply) : "∞"}
                    </div>
                  </div>
                </div>

                <div className="flex justify-center gap-2">
                  <Button
                    className="flex-1"
                    onClick={() => navigate(`/trade?crypto=${selectedCrypto.id}`)}
                  >
                    Buy
                  </Button>
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => navigate(`/price-prediction?crypto=${selectedCrypto.id}`)}
                  >
                    Predict
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex h-96 items-center justify-center text-muted-foreground">
                Select a cryptocurrency to view details
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Market Analysis */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Distribution by Market Cap */}
        <Card>
          <CardHeader>
            <CardTitle>Market Cap Distribution</CardTitle>
            <CardDescription>
              Top cryptocurrencies by market capitalization
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={distributionData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {distributionData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value) => [formatCompactNumber(value as number), "Market Cap"]}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Performance Correlation */}
        <Card>
          <CardHeader>
            <CardTitle>Performance Analysis</CardTitle>
            <CardDescription>
              Price change vs. market cap correlation
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart
                  margin={{
                    top: 20,
                    right: 20,
                    bottom: 20,
                    left: 20,
                  }}
                >
                  <XAxis 
                    type="number" 
                    dataKey="marketCap" 
                    name="Market Cap" 
                    tickFormatter={(value) => `$${(value / 1e9).toFixed(0)}B`}
                    domain={['dataMin - 10%', 'dataMax + 10%']}
                  />
                  <YAxis 
                    type="number" 
                    dataKey="priceChange" 
                    name="Price Change" 
                    tickFormatter={(value) => `${value.toFixed(1)}%`}
                    domain={['dataMin - 2', 'dataMax + 2']}
                  />
                  <ZAxis 
                    type="number" 
                    dataKey="volume" 
                    range={[50, 400]} 
                    name="Volume" 
                  />
                  <Tooltip 
                    cursor={{ strokeDasharray: '3 3' }}
                    formatter={(value, name) => {
                      if (name === "Market Cap") return [`$${(value as number / 1e9).toFixed(2)}B`, name];
                      if (name === "Price Change") return [`${value}%`, name];
                      if (name === "Volume") return [formatCompactNumber(value as number), name];
                      return [value, name];
                    }}
                  />
                  <Legend />
                  <Scatter 
                    name="Cryptocurrencies" 
                    data={performanceData} 
                    fill="#8884d8" 
                  />
                </ScatterChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
