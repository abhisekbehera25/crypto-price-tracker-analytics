
import React, { useState, useEffect } from "react";
import { useCryptoData } from "@/providers/CryptoDataProvider";
import { usePrediction } from "@/providers/PredictionProvider";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  Area, 
  AreaChart, 
  ResponsiveContainer, 
  Tooltip, 
  XAxis, 
  YAxis,
  CartesianGrid,
  Legend
} from "recharts";
import { format, addDays } from "date-fns";
import { 
  TrendingUp, 
  AlertTriangle,
  ArrowRight,
  AlertCircle,
  Bell,
  Check
} from "lucide-react";
import { toast } from "sonner";

interface PriceAlert {
  id: string;
  cryptoId: string;
  cryptoName: string;
  targetPrice: number;
  currentPrice: number;
  type: "above" | "below";
  active: boolean;
}

export const PricePredictionPage = () => {
  const { cryptoData, isLoading: isLoadingCrypto } = useCryptoData();
  const { getPrediction, isLoading: isLoadingPrediction } = usePrediction();
  const [selectedCrypto, setSelectedCrypto] = useState("");
  const [predictionData, setPredictionData] = useState<any>(null);
  const [alerts, setAlerts] = useState<PriceAlert[]>([]);
  const [alertPrice, setAlertPrice] = useState<string>("");
  const [alertType, setAlertType] = useState<"above" | "below">("above");
  
  useEffect(() => {
    if (cryptoData.length > 0 && !selectedCrypto) {
      setSelectedCrypto(cryptoData[0].id);
    }
  }, [cryptoData, selectedCrypto]);
  
  const handleGetPrediction = async () => {
    if (!selectedCrypto) return;
    
    const crypto = cryptoData.find(c => c.id === selectedCrypto);
    if (!crypto) return;
    
    const result = await getPrediction(selectedCrypto, crypto.current_price);
    if (result) {
      setPredictionData(result);
    }
  };
  
  const handleCreateAlert = () => {
    const numPrice = parseFloat(alertPrice);
    if (isNaN(numPrice) || numPrice <= 0) {
      toast.error("Please enter a valid price");
      return;
    }
    
    const crypto = cryptoData.find(c => c.id === selectedCrypto);
    if (!crypto) return;
    
    const newAlert: PriceAlert = {
      id: `alert-${Date.now()}`,
      cryptoId: selectedCrypto,
      cryptoName: crypto.name,
      targetPrice: numPrice,
      currentPrice: crypto.current_price,
      type: alertType,
      active: true
    };
    
    setAlerts(prev => [...prev, newAlert]);
    setAlertPrice("");
    toast.success(`Alert created for ${crypto.name}`);
  };
  
  const toggleAlert = (id: string) => {
    setAlerts(prev => 
      prev.map(alert => 
        alert.id === id ? { ...alert, active: !alert.active } : alert
      )
    );
    
    const alert = alerts.find(a => a.id === id);
    if (alert) {
      toast.success(`Alert ${alert.active ? 'deactivated' : 'activated'} successfully`);
    }
  };
  
  const removeAlert = (id: string) => {
    setAlerts(prev => prev.filter(alert => alert.id !== id));
    toast.success("Alert removed successfully");
  };
  
  const formatPredictionData = () => {
    if (!predictionData || !predictionData.predictions) return [];
    
    return predictionData.predictions.map((pred: any) => ({
      day: `Day ${pred.day}`,
      price: pred.price,
      confidence: pred.confidence * 100,
      date: format(addDays(new Date(), pred.day), "MMM d")
    }));
  };
  
  const getCurrentCrypto = () => {
    return cryptoData.find(c => c.id === selectedCrypto);
  };
  
  const currentCrypto = getCurrentCrypto();
  const formattedPredictionData = formatPredictionData();
  
  return (
    <div className="container mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">Price Prediction</h1>
      
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-primary" />
                Cryptocurrency Price Prediction
              </CardTitle>
              <CardDescription>
                Get AI-powered price predictions for the next 30 days
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-2">Select Cryptocurrency</label>
                <div className="flex gap-2">
                  <select 
                    className="flex-1 p-2 border rounded-md bg-background"
                    value={selectedCrypto}
                    onChange={(e) => {
                      setSelectedCrypto(e.target.value);
                      setPredictionData(null);
                    }}
                  >
                    {cryptoData.map((crypto) => (
                      <option key={crypto.id} value={crypto.id}>
                        {crypto.name} ({crypto.symbol.toUpperCase()})
                      </option>
                    ))}
                  </select>
                  <Button 
                    onClick={handleGetPrediction} 
                    disabled={isLoadingPrediction || !selectedCrypto}
                  >
                    {isLoadingPrediction ? "Loading..." : "Predict"}
                  </Button>
                </div>
              </div>
              
              {isLoadingPrediction ? (
                <Skeleton className="h-[300px] w-full" />
              ) : predictionData ? (
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-4 justify-between mb-2">
                    <div>
                      <p className="text-sm text-muted-foreground">Current Price</p>
                      <p className="text-2xl font-bold">${currentCrypto?.current_price.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">30-Day Prediction</p>
                      <p className="text-2xl font-bold text-primary">
                        ${formattedPredictionData[formattedPredictionData.length - 1]?.price.toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Potential Change</p>
                      <p className="text-2xl font-bold text-green-500">
                        {((formattedPredictionData[formattedPredictionData.length - 1]?.price / currentCrypto?.current_price - 1) * 100).toFixed(2)}%
                      </p>
                    </div>
                  </div>
                  
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={formattedPredictionData}>
                        <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                        <XAxis 
                          dataKey="date" 
                          tick={{ fontSize: 12 }}
                          tickMargin={10}
                          axisLine={{ strokeWidth: 0 }}
                          tickLine={{ strokeWidth: 0 }}
                        />
                        <YAxis 
                          tickFormatter={(value) => `$${value}`}
                          tick={{ fontSize: 12 }}
                          tickMargin={10}
                          axisLine={{ strokeWidth: 0 }}
                          tickLine={{ strokeWidth: 0 }}
                          domain={['auto', 'auto']}
                        />
                        <Tooltip 
                          formatter={(value: any) => [`$${value.toLocaleString()}`, "Price"]}
                          labelFormatter={(label) => `Date: ${label}`}
                        />
                        <Legend />
                        <Area 
                          type="monotone" 
                          dataKey="price" 
                          stroke="#8884d8" 
                          fill="#8884d8" 
                          fillOpacity={0.3}
                          name="Predicted Price"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                  
                  <div className="bg-muted p-3 rounded-md">
                    <div className="flex items-start gap-2">
                      <AlertTriangle className="h-5 w-5 text-amber-500 mt-0.5" />
                      <div className="text-sm">
                        <p className="font-medium">Disclaimer</p>
                        <p className="text-muted-foreground">
                          These predictions are based on historical data and trends. Cryptocurrency markets 
                          are highly volatile and actual prices may vary significantly. Do not make financial 
                          decisions based solely on these predictions.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-[300px] text-center p-6">
                  <TrendingUp className="h-16 w-16 text-muted-foreground mb-4 opacity-30" />
                  <h3 className="text-lg font-medium">No Prediction Data</h3>
                  <p className="text-muted-foreground mb-4">
                    Select a cryptocurrency and click "Predict" to generate a 30-day price forecast.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
        
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5 text-primary" />
                Price Alerts
              </CardTitle>
              <CardDescription>
                Get notified when prices hit your targets
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Alert Type</label>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant={alertType === "above" ? "default" : "outline"}
                      onClick={() => setAlertType("above")}
                      className="flex-1"
                    >
                      Above
                    </Button>
                    <Button
                      type="button"
                      variant={alertType === "below" ? "default" : "outline"}
                      onClick={() => setAlertType("below")}
                      className="flex-1"
                    >
                      Below
                    </Button>
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-2">Target Price</label>
                  <div className="flex gap-2">
                    <Input
                      type="number"
                      value={alertPrice}
                      onChange={(e) => setAlertPrice(e.target.value)}
                      placeholder="Enter price in USD"
                      min="0"
                    />
                    <Button 
                      onClick={handleCreateAlert}
                      disabled={!alertPrice || !selectedCrypto}
                    >
                      Add
                    </Button>
                  </div>
                </div>
                
                <div className="mt-4">
                  <h3 className="text-sm font-medium mb-2">Your Alerts</h3>
                  {alerts.length === 0 ? (
                    <div className="text-center py-6 border rounded-md">
                      <AlertCircle className="h-10 w-10 mx-auto text-muted-foreground mb-2" />
                      <p className="text-muted-foreground text-sm">No price alerts set</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {alerts.map((alert) => (
                        <div key={alert.id} className="border rounded-md p-3">
                          <div className="flex justify-between items-start">
                            <div>
                              <h4 className="font-medium">{alert.cryptoName}</h4>
                              <div className="flex items-center text-sm">
                                <span className="text-muted-foreground">
                                  {alert.type === "above" ? "Above" : "Below"}
                                </span>
                                <ArrowRight className="h-3 w-3 mx-1" />
                                <span className="font-medium">${alert.targetPrice}</span>
                              </div>
                              <div className="text-xs text-muted-foreground mt-1">
                                Current: ${alert.currentPrice}
                              </div>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => toggleAlert(alert.id)}
                                className={alert.active ? "text-green-500" : "text-muted-foreground"}
                              >
                                <Check className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => removeAlert(alert.id)}
                                className="text-destructive"
                              >
                                <AlertTriangle className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
