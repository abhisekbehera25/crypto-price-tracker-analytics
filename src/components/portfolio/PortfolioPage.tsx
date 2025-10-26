
import React, { useEffect, useState } from "react";
import { useAuth } from "@/providers/AuthProvider";
import { useCryptoData } from "@/providers/CryptoDataProvider";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ChartContainer } from "@/components/ui/chart";
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { format, sub } from 'date-fns';
import { Badge } from "@/components/ui/badge";
import { ArrowDown, ArrowUp, CircleDollarSign } from "lucide-react";

interface PortfolioAsset {
  id: string;
  name: string;
  symbol: string;
  amount: number;
  current_price: number;
  image: string;
  price_change_percentage_24h: number;
  sparkline_7d?: {
    price: number[];
  };
}

const chartConfig = {
  value: {
    label: "Value",
    color: "text-sky-500",
  },
};

export const PortfolioPage = () => {
  const { user } = useAuth();
  const { cryptoData, isLoading } = useCryptoData();
  const [portfolioAssets, setPortfolioAssets] = useState<PortfolioAsset[]>([]);

  useEffect(() => {
    if (user && cryptoData) {
      // Simulate fetching user portfolio data
      // In a real app, this would come from an API
      const userPortfolio = [
        { id: "bitcoin", amount: 0.5 },
        { id: "ethereum", amount: 2.0 },
        { id: "solana", amount: 10 },
      ];

      // Map portfolio data with crypto data
      const assets = userPortfolio.map(item => {
        const crypto = cryptoData.find(c => c.id === item.id);
        return crypto ? { ...crypto, amount: item.amount } : null;
      }).filter(Boolean) as PortfolioAsset[];

      setPortfolioAssets(assets);
    }
  }, [user, cryptoData]);

  const totalPortfolioValue = portfolioAssets.reduce((acc, asset) => {
    return acc + (asset.amount * asset.current_price);
  }, 0);

  const getSparklineData = (sparkline: number[] | undefined): { value: number }[] => {
    if (!sparkline || !Array.isArray(sparkline)) return [];
    return sparkline.map(value => ({ value }));
  };

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">My Portfolio</h1>

      {isLoading ? (
        <Card className="p-6">
          <CardHeader>
            <CardTitle><Skeleton className="h-6 w-64" /></CardTitle>
            <CardDescription><Skeleton className="h-4 w-32" /></CardDescription>
          </CardHeader>
          <CardContent>
            <Skeleton className="h-40 w-full" />
          </CardContent>
        </Card>
      ) : (
        <>
          <Card className="p-6 mb-6">
            <CardHeader>
              <CardTitle>Total Portfolio Value</CardTitle>
              <CardDescription>As of {new Date().toLocaleDateString()}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">${totalPortfolioValue.toLocaleString()}</div>
            </CardContent>
          </Card>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {portfolioAssets.map((asset) => (
              <Card key={asset.id} className="bg-card text-card-foreground">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <img src={asset.image} alt={asset.name} className="w-6 h-6 rounded-full mr-2" />
                    {asset.name} ({asset.symbol.toUpperCase()})
                  </CardTitle>
                  <CardDescription>
                    {asset.amount} {asset.symbol.toUpperCase()}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">${(asset.amount * asset.current_price).toLocaleString()}</div>
                  <div className="flex items-center mt-2">
                    {asset.price_change_percentage_24h > 0 ? (
                      <ArrowUp className="text-green-500 w-4 h-4 mr-1" />
                    ) : (
                      <ArrowDown className="text-red-500 w-4 h-4 mr-1" />
                    )}
                    <span>{asset.price_change_percentage_24h.toFixed(2)}%</span>
                  </div>
                  <div className="h-[80px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={getSparklineData(asset.sparkline_7d?.price)}>
                        <XAxis dataKey="name" axisLine={false} tickLine={false} hide />
                        <YAxis axisLine={false} tickLine={false} hide />
                        <Tooltip />
                        <Area
                          type="monotone"
                          dataKey="value"
                          stroke="var(--color-value)"
                          fill="var(--color-value)"
                          strokeWidth={2}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  );
};
