
import { createContext, useContext, useState } from "react";
import { toast } from "sonner";

interface PredictionData {
  id: string;
  symbol: string;
  name: string;
  current_price: number;
  predictions: {
    day: number;
    price: number;
    confidence: number;
  }[];
}

interface PredictionContextProps {
  getPrediction: (cryptoId: string, currentPrice: number) => Promise<PredictionData | null>;
  isLoading: boolean;
}

const PredictionContext = createContext<PredictionContextProps | undefined>(undefined);

export const PredictionProvider = ({ children }: { children: React.ReactNode }) => {
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const getPrediction = async (cryptoId: string, currentPrice: number): Promise<PredictionData | null> => {
    setIsLoading(true);
    
    // Simulate AI prediction API call
    return new Promise((resolve) => {
      setTimeout(() => {
        try {
          // Generate random but consistent-looking predictions
          const predictions = Array.from({ length: 30 }, (_, i) => {
            const day = i + 1;
            const randomFactor = Math.sin(day * 0.1) * 0.05 + Math.random() * 0.03 - 0.015;
            const upwardTrend = day * 0.003;
            const price = parseFloat((currentPrice * (1 + randomFactor + upwardTrend)).toFixed(2));
            const confidence = Math.max(0, Math.min(1, 0.95 - (day * 0.02)));
            
            return { day, price, confidence };
          });
          
          const result: PredictionData = {
            id: cryptoId,
            symbol: cryptoId.substring(0, 3).toUpperCase(),
            name: cryptoId.charAt(0).toUpperCase() + cryptoId.slice(1),
            current_price: currentPrice,
            predictions
          };
          
          resolve(result);
        } catch (error) {
          toast.error("Failed to generate prediction. Please try again.");
          resolve(null);
        } finally {
          setIsLoading(false);
        }
      }, 2000);
    });
  };

  return (
    <PredictionContext.Provider
      value={{
        getPrediction,
        isLoading
      }}
    >
      {children}
    </PredictionContext.Provider>
  );
};

export const usePrediction = () => {
  const context = useContext(PredictionContext);
  if (context === undefined) {
    throw new Error("usePrediction must be used within a PredictionProvider");
  }
  return context;
};
