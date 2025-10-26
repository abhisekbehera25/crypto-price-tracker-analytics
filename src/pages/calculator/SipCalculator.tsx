
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSip } from "@/providers/SipProvider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Calculator, Coins, TrendingUp } from "lucide-react";

export const SipCalculator = () => {
  const [amount, setAmount] = useState<string>("");
  const [duration, setDuration] = useState<string>("1");
  const [frequency, setFrequency] = useState<"daily" | "weekly" | "monthly">("monthly");
  const [expectedReturn, setExpectedReturn] = useState<string>("12");
  const { calculateSip } = useSip();
  const [result, setResult] = useState<any>(null);

  const handleCalculate = () => {
    const calculation = calculateSip(
      Number(amount),
      Number(duration),
      frequency,
      Number(expectedReturn)
    );
    setResult(calculation);
  };

  return (
    <div className="container mx-auto p-6">
      <div className="flex items-center gap-2 mb-6">
        <Calculator className="w-8 h-8 text-primary" />
        <h1 className="text-3xl font-bold">Crypto SIP Calculator</h1>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="p-6 space-y-4">
          <h2 className="text-xl font-semibold mb-4">Enter Details</h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Investment Amount</label>
              <div className="relative">
                <Coins className="absolute left-3 top-2.5 h-5 w-5 text-muted-foreground" />
                <Input
                  type="number"
                  placeholder="Enter amount"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Investment Duration (Years)</label>
              <Input
                type="number"
                placeholder="Enter duration in years"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Investment Frequency</label>
              <Select value={frequency} onValueChange={(value: "daily" | "weekly" | "monthly") => setFrequency(value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select frequency" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="daily">Daily</SelectItem>
                  <SelectItem value="weekly">Weekly</SelectItem>
                  <SelectItem value="monthly">Monthly</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Expected Annual Return (%)</label>
              <div className="relative">
                <TrendingUp className="absolute left-3 top-2.5 h-5 w-5 text-muted-foreground" />
                <Input
                  type="number"
                  placeholder="Enter expected return"
                  value={expectedReturn}
                  onChange={(e) => setExpectedReturn(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <Button onClick={handleCalculate} className="w-full">
              Calculate
            </Button>
          </div>
        </Card>

        {result && (
          <Card className="p-6">
            <h2 className="text-xl font-semibold mb-4">Investment Summary</h2>
            
            <div className="grid gap-4 mb-6">
              <div className="p-4 bg-muted rounded-lg">
                <p className="text-sm text-muted-foreground">Total Investment</p>
                <p className="text-2xl font-bold">${result.totalAmount.toLocaleString()}</p>
              </div>
              
              <div className="p-4 bg-muted rounded-lg">
                <p className="text-sm text-muted-foreground">Expected Returns</p>
                <p className="text-2xl font-bold text-green-500">
                  ${result.estimatedReturns.toLocaleString()}
                </p>
              </div>
              
              <div className="p-4 bg-muted rounded-lg">
                <p className="text-sm text-muted-foreground">Future Value</p>
                <p className="text-2xl font-bold text-primary">
                  ${result.finalValue.toLocaleString()}
                </p>
              </div>
            </div>

            <div className="mt-6">
              <h3 className="text-lg font-semibold mb-4">Year-wise Breakdown</h3>
              <div className="border rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Year</TableHead>
                      <TableHead>Investment</TableHead>
                      <TableHead>Value</TableHead>
                      <TableHead>Returns</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {result.yearlyBreakdown.map((year: any) => (
                      <TableRow key={year.year}>
                        <TableCell>{year.year}</TableCell>
                        <TableCell>${year.investment.toLocaleString()}</TableCell>
                        <TableCell>${year.value.toLocaleString()}</TableCell>
                        <TableCell className="text-green-500">
                          ${year.returns.toLocaleString()}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};
