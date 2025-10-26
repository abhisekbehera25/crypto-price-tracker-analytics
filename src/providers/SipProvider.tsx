
import { createContext, useContext, useState } from "react";
import { useAuth } from "./AuthProvider";
import { toast } from "sonner";

export interface SipPlan {
  id: string;
  cryptoId: string;
  amount: number;
  frequency: "daily" | "weekly" | "monthly";
  startDate: string;
  active: boolean;
  totalInvested: number;
  nextExecutionDate: string;
}

export interface SipCalculation {
  totalAmount: number;
  estimatedReturns: number;
  finalValue: number;
  yearlyBreakdown: {
    year: number;
    investment: number;
    value: number;
    returns: number;
  }[];
}

interface SipContextProps {
  userSips: SipPlan[];
  isLoading: boolean;
  createSip: (plan: Omit<SipPlan, "id" | "totalInvested" | "nextExecutionDate">) => Promise<boolean>;
  cancelSip: (id: string) => Promise<boolean>;
  calculateSip: (
    amount: number,
    duration: number,
    frequency: "daily" | "weekly" | "monthly",
    expectedReturn: number
  ) => SipCalculation;
}

const SipContext = createContext<SipContextProps | undefined>(undefined);

// Mock SIP plans
const mockSipPlans: SipPlan[] = [
  {
    id: "sip1",
    cryptoId: "bitcoin",
    amount: 50,
    frequency: "weekly",
    startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    active: true,
    totalInvested: 250,
    nextExecutionDate: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "sip2",
    cryptoId: "ethereum",
    amount: 100,
    frequency: "monthly",
    startDate: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
    active: true,
    totalInvested: 200,
    nextExecutionDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString()
  }
];

export const SipProvider = ({ children }: { children: React.ReactNode }) => {
  const { user } = useAuth();
  const [userSips, setUserSips] = useState<SipPlan[]>(mockSipPlans);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const createSip = async (plan: Omit<SipPlan, "id" | "totalInvested" | "nextExecutionDate">): Promise<boolean> => {
    if (!user) {
      toast.error("You must be logged in to create a SIP");
      return false;
    }

    setIsLoading(true);

    // Simulate API call
    return new Promise((resolve) => {
      setTimeout(() => {
        try {
          // Calculate next execution date based on frequency
          let nextDate = new Date();
          switch (plan.frequency) {
            case "daily":
              nextDate.setDate(nextDate.getDate() + 1);
              break;
            case "weekly":
              nextDate.setDate(nextDate.getDate() + 7);
              break;
            case "monthly":
              nextDate.setMonth(nextDate.getMonth() + 1);
              break;
          }

          const newSip: SipPlan = {
            ...plan,
            id: `sip${userSips.length + 1}`,
            totalInvested: 0,
            nextExecutionDate: nextDate.toISOString()
          };

          setUserSips(prev => [...prev, newSip]);
          toast.success("SIP plan created successfully!");
          resolve(true);
        } catch (error) {
          toast.error("Failed to create SIP plan. Please try again.");
          resolve(false);
        } finally {
          setIsLoading(false);
        }
      }, 1000);
    });
  };

  const cancelSip = async (id: string): Promise<boolean> => {
    if (!user) {
      toast.error("You must be logged in to cancel a SIP");
      return false;
    }

    setIsLoading(true);

    // Simulate API call
    return new Promise((resolve) => {
      setTimeout(() => {
        try {
          setUserSips(prev => 
            prev.map(sip => 
              sip.id === id ? { ...sip, active: false } : sip
            )
          );
          toast.success("SIP plan canceled successfully!");
          resolve(true);
        } catch (error) {
          toast.error("Failed to cancel SIP plan. Please try again.");
          resolve(false);
        } finally {
          setIsLoading(false);
        }
      }, 1000);
    });
  };

  const calculateSip = (
    amount: number,
    duration: number, // in years
    frequency: "daily" | "weekly" | "monthly",
    expectedReturn: number // annual percentage
  ): SipCalculation => {
    // Convert to monthly computations
    let periodsPerYear: number;
    let effectiveAmount: number;

    switch (frequency) {
      case "daily":
        periodsPerYear = 365;
        effectiveAmount = amount;
        break;
      case "weekly":
        periodsPerYear = 52;
        effectiveAmount = amount;
        break;
      case "monthly":
        periodsPerYear = 12;
        effectiveAmount = amount;
        break;
      default:
        periodsPerYear = 12;
        effectiveAmount = amount;
    }

    const totalPeriods = duration * periodsPerYear;
    const ratePerPeriod = expectedReturn / 100 / periodsPerYear;

    // Calculate using SIP formula: P * ((1 + r)^n - 1) / r * (1 + r)
    const futureValue = effectiveAmount * 
      ((Math.pow(1 + ratePerPeriod, totalPeriods) - 1) / ratePerPeriod) * 
      (1 + ratePerPeriod);

    const totalInvestment = effectiveAmount * totalPeriods;
    const estimatedReturns = futureValue - totalInvestment;

    // Calculate yearly breakdown
    const yearlyBreakdown = [];
    for (let year = 1; year <= duration; year++) {
      const periodsCompleted = year * periodsPerYear;
      const investmentToDate = effectiveAmount * periodsCompleted;
      
      const valueToDate = effectiveAmount * 
        ((Math.pow(1 + ratePerPeriod, periodsCompleted) - 1) / ratePerPeriod) * 
        (1 + ratePerPeriod);
      
      const returnsToDate = valueToDate - investmentToDate;
      
      yearlyBreakdown.push({
        year,
        investment: parseFloat(investmentToDate.toFixed(2)),
        value: parseFloat(valueToDate.toFixed(2)),
        returns: parseFloat(returnsToDate.toFixed(2))
      });
    }

    return {
      totalAmount: parseFloat(totalInvestment.toFixed(2)),
      estimatedReturns: parseFloat(estimatedReturns.toFixed(2)),
      finalValue: parseFloat(futureValue.toFixed(2)),
      yearlyBreakdown
    };
  };

  return (
    <SipContext.Provider
      value={{
        userSips,
        isLoading,
        createSip,
        cancelSip,
        calculateSip
      }}
    >
      {children}
    </SipContext.Provider>
  );
};

export const useSip = () => {
  const context = useContext(SipContext);
  if (context === undefined) {
    throw new Error("useSip must be used within a SipProvider");
  }
  return context;
};
