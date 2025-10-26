
import { useState, useEffect } from "react";
import { useAuth } from "@/providers/AuthProvider";
import { useCryptoData } from "@/providers/CryptoDataProvider";
import { useTransactions } from "@/providers/TransactionProvider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ArrowUpRight, ArrowDownLeft, Clock, Filter, RefreshCw, PlusCircle } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface WalletBalance {
  cryptoId: string;
  symbol: string;
  name: string;
  amount: number;
  value: number;
  icon: string;
  changePercentage: number;
}

export const WalletPage = () => {
  const { user } = useAuth();
  const { cryptoData } = useCryptoData();
  const { transactions } = useTransactions();
  const [balances, setBalances] = useState<WalletBalance[]>([]);
  const [totalBalance, setTotalBalance] = useState<number>(0);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  // Calculate wallet balances based on transactions
  useEffect(() => {
    if (transactions.length === 0 || cryptoData.length === 0) return;

    const walletMap = new Map<string, number>();
    
    // Calculate net amount for each cryptocurrency
    transactions.forEach(tx => {
      const currentAmount = walletMap.get(tx.cryptocurrency) || 0;
      
      if (tx.type === "buy") {
        walletMap.set(tx.cryptocurrency, currentAmount + tx.amount);
      } else if (tx.type === "sell") {
        walletMap.set(tx.cryptocurrency, currentAmount - tx.amount);
      } else if (tx.type === "send" && tx.fromAddress === user?.walletId) {
        walletMap.set(tx.cryptocurrency, currentAmount - tx.amount);
      } else if (tx.type === "receive" && tx.toAddress === user?.walletId) {
        walletMap.set(tx.cryptocurrency, currentAmount + tx.amount);
      }
    });
    
    // Create balance objects with current prices
    const balanceArray: WalletBalance[] = [];
    let total = 0;
    
    walletMap.forEach((amount, cryptoId) => {
      if (amount <= 0) return; // Skip zero or negative balances
      
      const crypto = cryptoData.find(c => c.symbol.toLowerCase() === cryptoId.toLowerCase() || c.id === cryptoId.toLowerCase());
      if (crypto) {
        const value = amount * crypto.current_price;
        total += value;
        
        balanceArray.push({
          cryptoId: crypto.id,
          symbol: crypto.symbol.toUpperCase(),
          name: crypto.name,
          amount,
          value,
          icon: crypto.image,
          changePercentage: crypto.price_change_percentage_24h
        });
      }
    });
    
    // Sort by value (highest first)
    balanceArray.sort((a, b) => b.value - a.value);
    
    setBalances(balanceArray);
    setTotalBalance(total);
  }, [transactions, cryptoData, user]);
  
  const handleRefresh = () => {
    setIsRefreshing(true);
    // Simulate refresh with timeout
    setTimeout(() => {
      setIsRefreshing(false);
    }, 1000);
  };
  
  // Recent transactions (last 5)
  const recentTransactions = [...transactions]
    .sort((a, b) => b.timestamp - a.timestamp)
    .slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Crypto Wallet</h1>
          <p className="text-muted-foreground">Manage your digital assets in one place</p>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={handleRefresh} variant="outline" size="sm">
            <RefreshCw className={`h-4 w-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button size="sm">
            <PlusCircle className="h-4 w-4 mr-2" />
            Add Funds
          </Button>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="md:col-span-3">
          <CardHeader className="pb-3">
            <CardTitle className="text-2xl font-bold">Total Balance</CardTitle>
            <CardDescription>Your combined crypto assets value</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row justify-between md:items-end gap-4">
              <div>
                <p className="text-4xl font-bold">${totalBalance.toLocaleString('en-US', { maximumFractionDigits: 2 })}</p>
                <p className="text-sm text-muted-foreground mt-1">
                  {balances.length} {balances.length === 1 ? 'cryptocurrency' : 'cryptocurrencies'}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {balances.slice(0, 5).map(balance => (
                  <div key={balance.cryptoId} className="flex items-center gap-1.5 bg-secondary px-2.5 py-1 rounded-full">
                    <img src={balance.icon} alt={balance.name} className="h-5 w-5" />
                    <span className="text-xs font-medium">{balance.symbol}</span>
                  </div>
                ))}
                {balances.length > 5 && (
                  <div className="bg-secondary px-2.5 py-1 rounded-full">
                    <span className="text-xs font-medium">+{balances.length - 5} more</span>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Your Assets</CardTitle>
            <CardDescription>Current balances and performance</CardDescription>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[400px] pr-4">
              <div className="space-y-4">
                {balances.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground">No assets found in your wallet</p>
                    <Button variant="outline" className="mt-4">Get Started</Button>
                  </div>
                ) : (
                  balances.map(balance => (
                    <div key={balance.cryptoId} className="flex items-center justify-between p-3 rounded-lg border">
                      <div className="flex items-center gap-3">
                        <img src={balance.icon} alt={balance.name} className="h-10 w-10" />
                        <div>
                          <h4 className="font-semibold">{balance.name}</h4>
                          <p className="text-sm text-muted-foreground">{balance.symbol}</p>
                        </div>
                      </div>
                      <div className="flex flex-col items-end">
                        <p className="font-medium">{balance.amount.toLocaleString('en-US', { maximumFractionDigits: 8 })} {balance.symbol}</p>
                        <div className="flex items-center gap-1.5">
                          <p className="text-sm font-medium">${balance.value.toLocaleString('en-US', { maximumFractionDigits: 2 })}</p>
                          <span className={`text-xs ${balance.changePercentage >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                            {balance.changePercentage >= 0 ? '+' : ''}{balance.changePercentage.toFixed(2)}%
                          </span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Your recent transactions</CardDescription>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[400px] pr-4">
              <div className="space-y-4">
                {recentTransactions.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground">No recent transactions</p>
                  </div>
                ) : (
                  recentTransactions.map(tx => (
                    <div key={tx.id} className="flex items-start gap-3 p-3 rounded-lg border">
                      <div className={`p-2 rounded-full ${
                        tx.type === 'buy' || tx.type === 'receive' 
                          ? 'bg-green-100 dark:bg-green-900/20 text-green-600 dark:text-green-400' 
                          : 'bg-red-100 dark:bg-red-900/20 text-red-600 dark:text-red-400'
                      }`}>
                        {tx.type === 'buy' || tx.type === 'receive' 
                          ? <ArrowDownLeft className="h-5 w-5" /> 
                          : <ArrowUpRight className="h-5 w-5" />}
                      </div>
                      <div className="flex-1">
                        <div className="flex justify-between items-start">
                          <div>
                            <h4 className="font-medium capitalize">{tx.type}</h4>
                            <p className="text-sm text-muted-foreground">
                              {tx.amount} {tx.cryptocurrency.toUpperCase()}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className={`font-medium ${
                              tx.type === 'buy' || tx.type === 'receive' 
                                ? 'text-green-600 dark:text-green-400' 
                                : 'text-red-600 dark:text-red-400'
                            }`}>
                              {tx.type === 'buy' || tx.type === 'receive' ? '+' : '-'}
                              {tx.amount} {tx.cryptocurrency.toUpperCase()}
                            </p>
                            <div className="flex items-center justify-end gap-1 text-xs text-muted-foreground">
                              <Clock className="h-3 w-3" />
                              <span>{formatDistanceToNow(tx.timestamp, { addSuffix: true })}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>
      
      <Tabs defaultValue="all" className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="all">All Transactions</TabsTrigger>
          <TabsTrigger value="buy">Buy</TabsTrigger>
          <TabsTrigger value="sell">Sell</TabsTrigger>
          <TabsTrigger value="send">Send</TabsTrigger>
          <TabsTrigger value="receive">Receive</TabsTrigger>
        </TabsList>
        
        <TabsContent value="all" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-semibold">Transaction History</h3>
            <Button variant="outline" size="sm">
              <Filter className="h-4 w-4 mr-2" />
              Filter
            </Button>
          </div>
          
          <div className="border rounded-lg overflow-hidden">
            <div className="grid grid-cols-5 gap-4 p-4 font-medium border-b bg-muted/50">
              <div>Type</div>
              <div>Asset</div>
              <div>Amount</div>
              <div>Date</div>
              <div>Status</div>
            </div>
            <ScrollArea className="h-[350px]">
              {transactions.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-muted-foreground">No transaction history yet</p>
                </div>
              ) : (
                transactions.map(tx => (
                  <div key={tx.id} className="grid grid-cols-5 gap-4 p-4 border-b last:border-0">
                    <div className="flex items-center gap-2">
                      <div className={`p-1.5 rounded-full ${
                        tx.type === 'buy' || tx.type === 'receive' 
                          ? 'bg-green-100 dark:bg-green-900/20 text-green-600 dark:text-green-400' 
                          : 'bg-red-100 dark:bg-red-900/20 text-red-600 dark:text-red-400'
                      }`}>
                        {tx.type === 'buy' || tx.type === 'receive' 
                          ? <ArrowDownLeft className="h-4 w-4" /> 
                          : <ArrowUpRight className="h-4 w-4" />}
                      </div>
                      <span className="capitalize">{tx.type}</span>
                    </div>
                    <div>{tx.cryptocurrency.toUpperCase()}</div>
                    <div className={
                      tx.type === 'buy' || tx.type === 'receive' 
                        ? 'text-green-600 dark:text-green-400' 
                        : 'text-red-600 dark:text-red-400'
                    }>
                      {tx.type === 'buy' || tx.type === 'receive' ? '+' : '-'}
                      {tx.amount} {tx.cryptocurrency.toUpperCase()}
                    </div>
                    <div>{new Date(tx.timestamp).toLocaleDateString()}</div>
                    <div>
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
                        {tx.status}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </ScrollArea>
          </div>
        </TabsContent>
        
        <TabsContent value="buy">
          <div className="text-center py-12">
            <p className="text-muted-foreground">Filter implementation will be added in future updates</p>
          </div>
        </TabsContent>
        
        <TabsContent value="sell">
          <div className="text-center py-12">
            <p className="text-muted-foreground">Filter implementation will be added in future updates</p>
          </div>
        </TabsContent>
        
        <TabsContent value="send">
          <div className="text-center py-12">
            <p className="text-muted-foreground">Filter implementation will be added in future updates</p>
          </div>
        </TabsContent>
        
        <TabsContent value="receive">
          <div className="text-center py-12">
            <p className="text-muted-foreground">Filter implementation will be added in future updates</p>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};
