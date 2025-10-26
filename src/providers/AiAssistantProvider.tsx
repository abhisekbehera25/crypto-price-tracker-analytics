
import { createContext, useContext, useState } from "react";

export interface Message {
  id: string;
  content: string;
  role: "user" | "assistant";
  timestamp: number;
}

export interface Analysis {
  type: "sentiment" | "trend" | "recommendation";
  cryptoId?: string;
  result: string;
  confidence: number;
  summary: string;
}

interface AiAssistantContextProps {
  messages: Message[];
  isLoading: boolean;
  sendMessage: (content: string) => Promise<void>;
  getAnalysis: (cryptoId: string) => Promise<Analysis>;
  clearMessages: () => void;
}

const AiAssistantContext = createContext<AiAssistantContextProps | undefined>(undefined);

// Mock responses based on pattern matching
const getMockResponse = (userMessage: string): string => {
  const lowerCaseMessage = userMessage.toLowerCase();
  
  if (lowerCaseMessage.includes("hello") || lowerCaseMessage.includes("hi")) {
    return "Hello! I'm your crypto AI assistant. How can I help you today?";
  }
  
  if (lowerCaseMessage.includes("bitcoin") || lowerCaseMessage.includes("btc")) {
    return "Bitcoin is currently showing a bullish trend with strong support levels. Technical indicators suggest a potential breakout in the next few days. Would you like me to analyze a specific aspect of Bitcoin's performance?";
  }
  
  if (lowerCaseMessage.includes("ethereum") || lowerCaseMessage.includes("eth")) {
    return "Ethereum's recent performance has been influenced by overall market sentiment and ongoing network upgrades. Layer 2 scaling solutions are starting to show impact on transaction volumes. Recent price action suggests consolidation before the next move.";
  }
  
  if (lowerCaseMessage.includes("market") || lowerCaseMessage.includes("trend")) {
    return "The current crypto market is showing mixed signals. Bitcoin dominance is at 45%, with altcoins showing varied performance. Regulatory news from major economies continues to influence short-term movements. Based on on-chain metrics, long-term holders haven't significantly changed their positions, which is typically a bullish indicator.";
  }
  
  if (lowerCaseMessage.includes("invest") || lowerCaseMessage.includes("buy")) {
    return "When considering crypto investments, it's important to do your own research and consider your risk tolerance. Diversification across different assets can help manage volatility. Dollar-cost averaging (regular small purchases) is often recommended for crypto investing rather than trying to time the market.";
  }
  
  if (lowerCaseMessage.includes("price") || lowerCaseMessage.includes("prediction")) {
    return "While I can analyze current trends, specific price predictions are speculative. The crypto market is influenced by many factors including regulatory news, technological developments, market sentiment, and macroeconomic conditions. Current technical indicators suggest a continuation of the recent trend in the short term.";
  }
  
  if (lowerCaseMessage.includes("thank")) {
    return "You're welcome! If you have any other questions about cryptocurrency markets or trading, feel free to ask.";
  }
  
  // Default response
  return "I understand you're interested in crypto markets. Could you provide more specific details about what you'd like to know? I can help with market analysis, trend identification, or information about specific cryptocurrencies.";
};

export const AiAssistantProvider = ({ children }: { children: React.ReactNode }) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      content: "Hello! I'm your crypto AI assistant. How can I help you analyze the market today?",
      role: "assistant",
      timestamp: Date.now()
    }
  ]);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const sendMessage = async (content: string): Promise<void> => {
    if (!content.trim()) return;

    // Add user message
    const userMessage: Message = {
      id: `user-${Date.now()}`,
      content,
      role: "user",
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    // Simulate AI response delay
    setTimeout(() => {
      const responseContent = getMockResponse(content);
      
      const assistantMessage: Message = {
        id: `assistant-${Date.now()}`,
        content: responseContent,
        role: "assistant",
        timestamp: Date.now()
      };

      setMessages(prev => [...prev, assistantMessage]);
      setIsLoading(false);
    }, 1500);
  };

  const getAnalysis = async (cryptoId: string): Promise<Analysis> => {
    setIsLoading(true);

    // Simulate API call for analysis
    return new Promise((resolve) => {
      setTimeout(() => {
        let analysis: Analysis;

        switch (cryptoId) {
          case "bitcoin":
            analysis = {
              type: "sentiment",
              cryptoId: "bitcoin",
              result: "Bullish",
              confidence: 0.78,
              summary: "Bitcoin is showing strong bullish signals based on on-chain metrics and institutional inflows. Technical indicators suggest a potential continuation of the uptrend with key resistance levels at $62,000 and $65,000."
            };
            break;
          case "ethereum":
            analysis = {
              type: "trend",
              cryptoId: "ethereum",
              result: "Consolidation with Bullish Bias",
              confidence: 0.65,
              summary: "Ethereum is in a consolidation phase with a bullish bias. The ETH/BTC ratio suggests relative strength. Network metrics show increased activity on Layer 2 solutions, potentially reducing fee pressure on the main chain."
            };
            break;
          default:
            analysis = {
              type: "recommendation",
              cryptoId,
              result: "Neutral",
              confidence: 0.55,
              summary: "Current market analysis suggests a neutral position is prudent. While some indicators show positive momentum, others signal caution. Consider dollar-cost averaging rather than lump-sum positions in the current market environment."
            };
        }

        setIsLoading(false);
        resolve(analysis);
      }, 2000);
    });
  };

  const clearMessages = () => {
    setMessages([
      {
        id: "welcome",
        content: "Hello! I'm your crypto AI assistant. How can I help you analyze the market today?",
        role: "assistant",
        timestamp: Date.now()
      }
    ]);
  };

  return (
    <AiAssistantContext.Provider
      value={{
        messages,
        isLoading,
        sendMessage,
        getAnalysis,
        clearMessages
      }}
    >
      {children}
    </AiAssistantContext.Provider>
  );
};

export const useAiAssistant = () => {
  const context = useContext(AiAssistantContext);
  if (context === undefined) {
    throw new Error("useAiAssistant must be used within an AiAssistantProvider");
  }
  return context;
};
