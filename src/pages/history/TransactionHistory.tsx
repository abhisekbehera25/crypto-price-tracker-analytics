import { useTransactions, TransactionType } from "@/providers/TransactionProvider";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ArrowDownUp, ArrowUpRight, ArrowDownRight, SendHorizontal, DownloadIcon } from "lucide-react";

const transactionTypes: TransactionType[] = ["buy", "sell", "send", "receive"];

export const TransactionHistory = () => {
  const { transactions, getTransactionsByType } = useTransactions();

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getTransactionIcon = (type: TransactionType) => {
    switch (type) {
      case "buy":
        return <ArrowDownRight className="text-green-500" />;
      case "sell":
        return <ArrowUpRight className="text-red-500" />;
      case "send":
        return <SendHorizontal className="text-blue-500" />;
      case "receive":
        return <DownloadIcon className="text-purple-500" />;
      default:
        return <ArrowDownUp />;
    }
  };

  return (
    <div className="container mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">Transaction History</h1>
      </div>

      <Card className="p-6">
        <Tabs defaultValue="all">
          <TabsList>
            <TabsTrigger value="all">All</TabsTrigger>
            {transactionTypes.map((type) => (
              <TabsTrigger key={type} value={type}>
                {type.charAt(0).toUpperCase() + type.slice(1)}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value="all">
            <TransactionList 
              transactions={transactions} 
              formatDate={formatDate}
              getTransactionIcon={getTransactionIcon}
            />
          </TabsContent>

          {transactionTypes.map((type) => (
            <TabsContent key={type} value={type}>
              <TransactionList 
                transactions={getTransactionsByType(type)}
                formatDate={formatDate}
                getTransactionIcon={getTransactionIcon}
              />
            </TabsContent>
          ))}
        </Tabs>
      </Card>
    </div>
  );
};

const TransactionList = ({ 
  transactions, 
  formatDate,
  getTransactionIcon 
}: { 
  transactions: any[], 
  formatDate: (timestamp: number) => string,
  getTransactionIcon: (type: TransactionType) => JSX.Element
}) => {
  if (transactions.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        No transactions found
      </div>
    );
  }

  return (
    <ScrollArea className="h-[400px] w-full">
      <div className="space-y-4">
        {transactions.map((tx) => (
          <div
            key={tx.id}
            className="flex items-center justify-between p-4 rounded-lg bg-card hover:bg-accent/50 transition-colors"
          >
            <div className="flex items-center gap-4">
              <div className="p-2 rounded-full bg-background">
                {getTransactionIcon(tx.type)}
              </div>
              <div>
                <p className="font-medium">
                  {tx.type.charAt(0).toUpperCase() + tx.type.slice(1)} {tx.cryptocurrency}
                </p>
                <p className="text-sm text-muted-foreground">
                  {formatDate(tx.timestamp)}
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="font-medium">
                {tx.type === "buy" || tx.type === "receive" ? "+" : "-"}
                {tx.amount} {tx.cryptocurrency}
              </p>
              {tx.price && (
                <p className="text-sm text-muted-foreground">
                  ${tx.price.toLocaleString()}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </ScrollArea>
  );
};
