
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTransactions } from "@/providers/TransactionProvider";
import { useCryptoData } from "@/providers/CryptoDataProvider";
import { useAuth } from "@/providers/AuthProvider";
import { toast } from "sonner";
import { ArrowDownUp, PiggyBank } from "lucide-react";

export const TradePage = () => {
  const [amount, setAmount] = useState<string>("");
  const [selectedCrypto, setSelectedCrypto] = useState("bitcoin");
  const { addTransaction } = useTransactions();
  const { cryptoData, getCryptoById } = useCryptoData();
  const { user } = useAuth();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleTrade = async (type: "buy" | "sell") => {
    if (!user) {
      toast.error("Please login to trade");
      return;
    }

    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      toast.error("Please enter a valid amount");
      return;
    }

    const crypto = getCryptoById(selectedCrypto);
    if (!crypto) {
      toast.error("Selected cryptocurrency not found");
      return;
    }

    setIsProcessing(true);
    try {
      const success = await addTransaction({
        type,
        amount: numAmount,
        cryptocurrency: crypto.symbol.toUpperCase(),
        price: crypto.current_price,
        fee: numAmount * 0.001 // 0.1% fee
      });

      if (success) {
        toast.success(`${type === "buy" ? "Purchase" : "Sale"} successful!`);
        setAmount("");
      }
    } catch (error) {
      toast.error("Transaction failed. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <h1 className="text-3xl font-bold mb-6">Buy & Sell Crypto</h1>
      
      <div className="grid md:grid-cols-2 gap-6">
        <Card className="p-6">
          <Tabs defaultValue="buy">
            <TabsList className="grid grid-cols-2 w-full mb-6">
              <TabsTrigger value="buy">Buy</TabsTrigger>
              <TabsTrigger value="sell">Sell</TabsTrigger>
            </TabsList>

            <TabsContent value="buy">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Select Cryptocurrency</label>
                  <select 
                    className="w-full p-2 border rounded-md bg-background"
                    value={selectedCrypto}
                    onChange={(e) => setSelectedCrypto(e.target.value)}
                  >
                    {cryptoData.map((crypto) => (
                      <option key={crypto.id} value={crypto.id}>
                        {crypto.name} ({crypto.symbol.toUpperCase()})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Amount (USD)</label>
                  <Input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="Enter amount in USD"
                    min="0"
                  />
                </div>

                <Button 
                  className="w-full" 
                  onClick={() => handleTrade("buy")}
                  disabled={isProcessing}
                >
                  {isProcessing ? "Processing..." : "Buy Now"}
                </Button>
              </div>
            </TabsContent>

            <TabsContent value="sell">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Select Cryptocurrency</label>
                  <select 
                    className="w-full p-2 border rounded-md bg-background"
                    value={selectedCrypto}
                    onChange={(e) => setSelectedCrypto(e.target.value)}
                  >
                    {cryptoData.map((crypto) => (
                      <option key={crypto.id} value={crypto.id}>
                        {crypto.name} ({crypto.symbol.toUpperCase()})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Amount (USD)</label>
                  <Input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="Enter amount in USD"
                    min="0"
                  />
                </div>

                <Button 
                  className="w-full" 
                  variant="destructive"
                  onClick={() => handleTrade("sell")}
                  disabled={isProcessing}
                >
                  {isProcessing ? "Processing..." : "Sell Now"}
                </Button>
              </div>
            </TabsContent>
          </Tabs>
        </Card>

        <Card className="p-6">
          <h2 className="text-xl font-semibold mb-4">Market Information</h2>
          {getCryptoById(selectedCrypto) && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span>Current Price</span>
                <span className="font-semibold">
                  ${getCryptoById(selectedCrypto)?.current_price.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span>24h Change</span>
                <span className={`font-semibold ${
                  (getCryptoById(selectedCrypto)?.price_change_percentage_24h || 0) >= 0 
                    ? 'text-green-500' 
                    : 'text-red-500'
                }`}>
                  {getCryptoById(selectedCrypto)?.price_change_percentage_24h.toFixed(2)}%
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span>Market Cap</span>
                <span className="font-semibold">
                  ${getCryptoById(selectedCrypto)?.market_cap.toLocaleString()}
                </span>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};
