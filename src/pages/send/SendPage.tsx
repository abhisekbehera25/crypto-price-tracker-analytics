
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { useTransactions } from "@/providers/TransactionProvider";
import { useCryptoData } from "@/providers/CryptoDataProvider";
import { useAuth } from "@/providers/AuthProvider";
import { toast } from "sonner";
import { Send } from "lucide-react";

export const SendPage = () => {
  const [amount, setAmount] = useState<string>("");
  const [recipientAddress, setRecipientAddress] = useState("");
  const [selectedCrypto, setSelectedCrypto] = useState("bitcoin");
  const { addTransaction } = useTransactions();
  const { cryptoData, getCryptoById } = useCryptoData();
  const { user } = useAuth();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSend = async () => {
    if (!user) {
      toast.error("Please login to send crypto");
      return;
    }

    if (!recipientAddress) {
      toast.error("Please enter a recipient address");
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
        type: "send",
        amount: numAmount,
        cryptocurrency: crypto.symbol.toUpperCase(),
        fromAddress: user.walletId,
        toAddress: recipientAddress,
        fee: numAmount * 0.001 // 0.1% fee
      });

      if (success) {
        toast.success("Transfer successful!");
        setAmount("");
        setRecipientAddress("");
      }
    } catch (error) {
      toast.error("Transfer failed. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="container mx-auto p-6 max-w-2xl">
      <h1 className="text-3xl font-bold mb-6">Send Crypto</h1>
      
      <Card className="p-6">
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
            <label className="block text-sm font-medium mb-2">Amount</label>
            <Input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Enter amount"
              min="0"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Recipient's Wallet Address</label>
            <Input
              value={recipientAddress}
              onChange={(e) => setRecipientAddress(e.target.value)}
              placeholder="Enter wallet address"
            />
          </div>

          <Button 
            className="w-full"
            onClick={handleSend}
            disabled={isProcessing}
          >
            <Send className="w-4 h-4 mr-2" />
            {isProcessing ? "Processing..." : "Send"}
          </Button>

          {user && (
            <div className="mt-4 p-4 bg-muted rounded-lg">
              <p className="text-sm">Your Wallet Address: {user.walletId}</p>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};
