
import { createContext, useContext, useState, useEffect } from "react";

export interface NewsItem {
  id: string;
  title: string;
  description: string;
  source: string;
  url: string;
  publishedAt: string;
  image?: string;
  category: "market" | "technology" | "regulation" | "opinion";
  relatedCoins?: string[];
}

interface NewsContextProps {
  news: NewsItem[];
  isLoading: boolean;
  error: Error | null;
  refreshNews: () => void;
  getNewsByCategory: (category: string) => NewsItem[];
}

const NewsContext = createContext<NewsContextProps | undefined>(undefined);

// Mock news data
const mockNewsData: NewsItem[] = [
  {
    id: "news1",
    title: "Bitcoin Surges Above $60,000 as Institutional Adoption Continues",
    description: "Bitcoin has surpassed the $60,000 mark as major financial institutions continue to adopt the cryptocurrency. Analysts predict further growth in the coming months.",
    source: "CryptoNews",
    url: "#",
    publishedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    image: "https://images.unsplash.com/photo-1518546305927-5a555bb7020d?w=800&auto=format&fit=crop",
    category: "market",
    relatedCoins: ["bitcoin"]
  },
  {
    id: "news2",
    title: "Ethereum 2.0 Upgrade Shows Progress: What You Need to Know",
    description: "The long-awaited Ethereum 2.0 upgrade is showing significant progress, with developers reporting successful tests of key components. This upgrade promises to improve scalability and reduce energy consumption.",
    source: "BlockchainReport",
    url: "#",
    publishedAt: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
    image: "https://images.unsplash.com/photo-1622630998477-20aa696ecb05?w=800&auto=format&fit=crop",
    category: "technology",
    relatedCoins: ["ethereum"]
  },
  {
    id: "news3",
    title: "New Regulations for Crypto Exchanges Expected in Major Markets",
    description: "Regulatory bodies in several major markets are preparing to announce new regulations for cryptocurrency exchanges, aiming to increase transparency and protect investors.",
    source: "CryptoInsider",
    url: "#",
    publishedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    image: "https://images.unsplash.com/photo-1621761191319-c6fb62004040?w=800&auto=format&fit=crop",
    category: "regulation"
  },
  {
    id: "news4",
    title: "Solana Network Processes Over 50 Billion Transactions",
    description: "The Solana blockchain has reached a milestone of processing over 50 billion transactions, showcasing its high throughput capabilities that have attracted developers and users alike.",
    source: "CryptoDaily",
    url: "#",
    publishedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    image: "https://images.unsplash.com/photo-1639152201720-5e536d254d81?w=800&auto=format&fit=crop",
    category: "technology",
    relatedCoins: ["solana"]
  },
  {
    id: "news5",
    title: "Is Bitcoin's Volatility Decreasing? Analysis of Recent Market Trends",
    description: "Recent market data suggests that Bitcoin's price volatility may be decreasing over time. Experts analyze what this could mean for the cryptocurrency's adoption as a store of value.",
    source: "CryptoAnalysis",
    url: "#",
    publishedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    image: "https://images.unsplash.com/photo-1591994843349-f415893b3a6b?w=800&auto=format&fit=crop",
    category: "opinion",
    relatedCoins: ["bitcoin"]
  },
  {
    id: "news6",
    title: "Major Retailer Announces Plans to Accept Cryptocurrency Payments",
    description: "A major global retailer has announced plans to begin accepting payments in Bitcoin, Ethereum, and other cryptocurrencies at all of its locations by the end of the year.",
    source: "CryptoNews",
    url: "#",
    publishedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
    category: "market",
    relatedCoins: ["bitcoin", "ethereum"]
  }
];

export const NewsProvider = ({ children }: { children: React.ReactNode }) => {
  const [news, setNews] = useState<NewsItem[]>(mockNewsData);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<Error | null>(null);

  // Function to refresh news
  const refreshNews = () => {
    setIsLoading(true);
    setError(null);

    // Simulate API call
    setTimeout(() => {
      try {
        setNews(mockNewsData);
        setIsLoading(false);
      } catch (err) {
        setError(err as Error);
        setIsLoading(false);
      }
    }, 1000);
  };

  // Function to get news by category
  const getNewsByCategory = (category: string): NewsItem[] => {
    return news.filter(item => item.category === category);
  };

  // Initial fetch on mount
  useEffect(() => {
    refreshNews();
  }, []);

  return (
    <NewsContext.Provider
      value={{
        news,
        isLoading,
        error,
        refreshNews,
        getNewsByCategory
      }}
    >
      {children}
    </NewsContext.Provider>
  );
};

export const useNews = () => {
  const context = useContext(NewsContext);
  if (context === undefined) {
    throw new Error("useNews must be used within a NewsProvider");
  }
  return context;
};
