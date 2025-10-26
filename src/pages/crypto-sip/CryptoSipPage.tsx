
import React, { useState } from "react";
import { useCryptoData } from "@/providers/CryptoDataProvider";
import { useSip } from "@/providers/SipProvider";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PiggyBank, Calendar, Clock, X, CheckCircle, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

export const CryptoSipPage = () => {
  const { cryptoData, isLoading } = useCryptoData();
  const { userSips, createSip, cancelSip } = useSip();
  const [selectedCrypto, setSelectedCrypto] = useState("bitcoin");
  const [amount, setAmount] = useState<string>("");
  const [frequency, setFrequency] = useState<"daily" | "weekly" | "monthly">("monthly");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleCreateSip = async () => {
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      toast.error("Please enter a valid amount");
      return;
    }

    setIsSubmitting(true);
    try {
      const success = await createSip({
        cryptoId: selectedCrypto,
        amount: numAmount,
        frequency,
        startDate: new Date().toISOString(),
        active: true
      });

      if (success) {
        toast.success("SIP plan created successfully!");
        setAmount("");
      }
    } catch (error) {
      toast.error("Failed to create SIP plan. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancelSip = async (id: string) => {
    try {
      const success = await cancelSip(id);
      if (success) {
        toast.success("SIP plan canceled successfully!");
      }
    } catch (error) {
      toast.error("Failed to cancel SIP plan. Please try again.");
    }
  };

  const formatFrequency = (freq: string) => {
    switch (freq) {
      case "daily": return "Daily";
      case "weekly": return "Weekly";
      case "monthly": return "Monthly";
      default: return freq;
    }
  };

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">Crypto SIP Plans</h1>
      
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PiggyBank className="h-5 w-5 text-primary" />
              Create New SIP Plan
            </CardTitle>
            <CardDescription>
              Set up recurring investments in your favorite cryptocurrencies
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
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
              <label className="block text-sm font-medium mb-2">Investment Amount</label>
              <Input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Enter amount in USD"
                min="1"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Frequency</label>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant={frequency === "daily" ? "default" : "outline"}
                  onClick={() => setFrequency("daily")}
                >
                  Daily
                </Button>
                <Button
                  type="button"
                  variant={frequency === "weekly" ? "default" : "outline"}
                  onClick={() => setFrequency("weekly")}
                >
                  Weekly
                </Button>
                <Button
                  type="button"
                  variant={frequency === "monthly" ? "default" : "outline"}
                  onClick={() => setFrequency("monthly")}
                >
                  Monthly
                </Button>
              </div>
            </div>
          </CardContent>
          <CardFooter>
            <Button 
              className="w-full"
              onClick={handleCreateSip}
              disabled={isSubmitting}
            >
              {isSubmitting ? "Creating..." : "Create SIP Plan"}
            </Button>
          </CardFooter>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-primary" />
              Your Active SIP Plans
            </CardTitle>
            <CardDescription>
              Manage your existing systematic investment plans
            </CardDescription>
          </CardHeader>
          <CardContent>
            {userSips.length === 0 ? (
              <div className="text-center py-6">
                <AlertCircle className="h-10 w-10 mx-auto text-muted-foreground mb-2" />
                <p className="text-muted-foreground">You don't have any active SIP plans yet.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {userSips.map((sip) => (
                  <div key={sip.id} className="border rounded-md p-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-medium">
                          {sip.cryptoId.charAt(0).toUpperCase() + sip.cryptoId.slice(1)}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          ${sip.amount} {formatFrequency(sip.frequency)}
                        </p>
                        <div className="flex items-center text-xs mt-1">
                          <Clock className="h-3 w-3 mr-1 text-muted-foreground" />
                          <span className="text-muted-foreground">
                            Next: {format(new Date(sip.nextExecutionDate), "MMM d, yyyy")}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleCancelSip(sip.id)}
                          disabled={!sip.active}
                          className="text-destructive hover:text-destructive"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <div className="mt-2 pt-2 border-t">
                      <div className="flex justify-between items-center text-sm">
                        <span>Total invested:</span>
                        <span className="font-medium">${sip.totalInvested}</span>
                      </div>
                      <div className="flex items-center mt-1">
                        <CheckCircle className="h-3 w-3 mr-1 text-green-500" />
                        <span className="text-xs text-green-500">
                          {sip.active ? "Active" : "Inactive"}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
