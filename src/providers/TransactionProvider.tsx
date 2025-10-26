
import { createContext, useContext, useState, useEffect } from "react";
import { useAuth, User } from "./AuthProvider";
import { toast } from "sonner";

export type TransactionType = "buy" | "sell" | "send" | "receive" | "swap" | "deposit" | "withdraw" | "interest";

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  cryptocurrency: string;
  timestamp: number;
  status: "completed" | "pending" | "failed";
  fromAddress?: string;
  toAddress?: string;
  fee?: number;
  price?: number; // For buy/sell, the price at the time of transaction
  notes?: string;
}

interface TransactionContextProps {
  transactions: Transaction[];
  isLoading: boolean;
  error: Error | null;
  addTransaction: (transaction: Omit<Transaction, "id" | "timestamp" | "status">) => Promise<boolean>;
  getTransactionsByType: (type: TransactionType) => Transaction[];
}

const TransactionContext = createContext<TransactionContextProps | undefined>(undefined);

// Mock transactions
const generateMockTransactions = (user: User): Transaction[] => {
  const now = Date.now();
  const day = 24 * 60 * 60 * 1000;

  const mockTransactions: Transaction[] = [
    {
      id: "tx1",
      type: "buy",
      amount: 0.15,
      cryptocurrency: "BTC",
      timestamp: now - 2 * day,
      status: "completed",
      price: 58245.32,
      fee: 0.0015
    },
    {
      id: "tx2",
      type: "buy",
      amount: 1.2,
      cryptocurrency: "ETH",
      timestamp: now - 5 * day,
      status: "completed",
      price: 3120.45,
      fee: 0.002
    },
    {
      id: "tx3",
      type: "sell",
      amount: 0.05,
      cryptocurrency: "BTC",
      timestamp: now - 10 * day,
      status: "completed",
      price: 59876.23,
      fee: 0.0005
    },
    {
      id: "tx4",
      type: "send",
      amount: 0.5,
      cryptocurrency: "ETH",
      timestamp: now - 15 * day,
      status: "completed",
      fromAddress: user.walletId,
      toAddress: "0x9i8h7g6f5e4d3c2b1a0",
      fee: 0.0008
    },
    {
      id: "tx5",
      type: "receive",
      amount: 500,
      cryptocurrency: "XRP",
      timestamp: now - 20 * day,
      status: "completed",
      fromAddress: "0x9i8h7g6f5e4d3c2b1a0",
      toAddress: user.walletId
    },
    {
      id: "tx6",
      type: "swap",
      amount: 0.2,
      cryptocurrency: "BTC",
      timestamp: now - 25 * day,
      status: "completed",
      notes: "Swapped to 5.8 ETH",
      fee: 0.0012
    },
    {
      id: "tx7",
      type: "deposit",
      amount: 1000,
      cryptocurrency: "USDT",
      timestamp: now - 30 * day,
      status: "completed"
    },
    {
      id: "tx8",
      type: "buy",
      amount: 15,
      cryptocurrency: "SOL",
      timestamp: now - 35 * day,
      status: "completed",
      price: 129.34,
      fee: 0.05
    }
  ];

  return mockTransactions;
};

export const TransactionProvider = ({ children }: { children: React.ReactNode }) => {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (user) {
      // Load transactions for this user
      setIsLoading(true);
      
      try {
        // In a real app, we would fetch from API
        const userTransactions = generateMockTransactions(user);
        setTransactions(userTransactions);
        setIsLoading(false);
      } catch (err) {
        setError(err as Error);
        setIsLoading(false);
      }
    } else {
      setTransactions([]);
    }
  }, [user]);

  const addTransaction = async (transaction: Omit<Transaction, "id" | "timestamp" | "status">): Promise<boolean> => {
    setIsLoading(true);
    
    // Simulate API call
    return new Promise((resolve) => {
      setTimeout(() => {
        try {
          const newTransaction: Transaction = {
            ...transaction,
            id: `tx${transactions.length + 1}`,
            timestamp: Date.now(),
            status: "completed"
          };
          
          setTransactions(prev => [newTransaction, ...prev]);
          toast.success("Transaction completed successfully!");
          resolve(true);
        } catch (err) {
          setError(err as Error);
          toast.error("Transaction failed. Please try again.");
          resolve(false);
        } finally {
          setIsLoading(false);
        }
      }, 1500);
    });
  };

  const getTransactionsByType = (type: TransactionType): Transaction[] => {
    return transactions.filter(tx => tx.type === type);
  };

  return (
    <TransactionContext.Provider
      value={{
        transactions,
        isLoading,
        error,
        addTransaction,
        getTransactionsByType
      }}
    >
      {children}
    </TransactionContext.Provider>
  );
};

export const useTransactions = () => {
  const context = useContext(TransactionContext);
  if (context === undefined) {
    throw new Error("useTransactions must be used within a TransactionProvider");
  }
  return context;
};
