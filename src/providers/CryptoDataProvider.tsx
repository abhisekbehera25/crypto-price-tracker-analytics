
import { createContext, useContext, useState, useEffect } from "react";

export interface CryptoData {
  id: string;
  symbol: string;
  name: string;
  image: string;
  current_price: number;
  market_cap: number;
  market_cap_rank: number;
  total_volume: number;
  price_change_percentage_24h: number;
  price_change_percentage_7d?: number;
  price_change_percentage_30d?: number;
  circulating_supply: number;
  total_supply: number;
  sparkline_7d?: {
    price: number[];
  };
}

interface CryptoContextProps {
  cryptoData: CryptoData[];
  isLoading: boolean;
  error: Error | null;
  refreshData: () => void;
  getCryptoById: (id: string) => CryptoData | undefined;
}

const CryptoContext = createContext<CryptoContextProps | undefined>(undefined);

// Mock crypto data
const mockCryptoData: CryptoData[] = [
  {
    id: "bitcoin",
    symbol: "btc",
    name: "Bitcoin",
    image: "https://assets.coingecko.com/coins/images/1/large/bitcoin.png",
    current_price: 60052,
    market_cap: 1175089391816,
    market_cap_rank: 1,
    total_volume: 26894670018,
    price_change_percentage_24h: 1.25,
    price_change_percentage_7d: 5.32,
    price_change_percentage_30d: 11.56,
    circulating_supply: 19582718,
    total_supply: 21000000,
    sparkline_7d: {
      price: [60232, 59876, 59943, 60123, 61042, 60543, 60012, 59896, 60345, 60567, 60234, 60078, 60432, 60652, 60132, 59876, 60234, 60543, 60012, 60543, 61042, 60543, 60052]
    }
  },
  {
    id: "ethereum",
    symbol: "eth",
    name: "Ethereum",
    image: "https://assets.coingecko.com/coins/images/279/large/ethereum.png",
    current_price: 3245.78,
    market_cap: 390234780956,
    market_cap_rank: 2,
    total_volume: 14532670823,
    price_change_percentage_24h: 2.34,
    price_change_percentage_7d: 4.56,
    price_change_percentage_30d: 8.21,
    circulating_supply: 120327102,
    total_supply: 0,
    sparkline_7d: {
      price: [3240, 3220, 3210, 3230, 3250, 3260, 3245, 3235, 3255, 3270, 3250, 3240, 3260, 3280, 3260, 3240, 3250, 3270, 3240, 3235, 3245, 3265, 3245.78]
    }
  },
  {
    id: "binancecoin",
    symbol: "bnb",
    name: "Binance Coin",
    image: "https://assets.coingecko.com/coins/images/825/large/bnb-icon2_2x.png",
    current_price: 568.34,
    market_cap: 87348157624,
    market_cap_rank: 3,
    total_volume: 1657834521,
    price_change_percentage_24h: -0.87,
    price_change_percentage_7d: 2.12,
    price_change_percentage_30d: 6.45,
    circulating_supply: 153432897,
    total_supply: 168137036,
    sparkline_7d: {
      price: [565, 570, 568, 572, 575, 570, 565, 563, 568, 570, 567, 565, 569, 573, 571, 568, 570, 574, 571, 567, 568, 570, 568.34]
    }
  },
  {
    id: "solana",
    symbol: "sol",
    name: "Solana",
    image: "https://assets.coingecko.com/coins/images/4128/large/solana.png",
    current_price: 143.87,
    market_cap: 61845762358,
    market_cap_rank: 4,
    total_volume: 2984561072,
    price_change_percentage_24h: 3.45,
    price_change_percentage_7d: 7.89,
    price_change_percentage_30d: 15.67,
    circulating_supply: 429870217,
    total_supply: 562854037,
    sparkline_7d: {
      price: [140, 142, 141, 143, 146, 145, 142, 140, 144, 147, 146, 144, 146, 149, 147, 144, 145, 148, 146, 144, 142, 144, 143.87]
    }
  },
  {
    id: "ripple",
    symbol: "xrp",
    name: "XRP",
    image: "https://assets.coingecko.com/coins/images/44/large/xrp-symbol-white-128.png",
    current_price: 0.5423,
    market_cap: 29845672134,
    market_cap_rank: 5,
    total_volume: 1287456982,
    price_change_percentage_24h: 1.12,
    price_change_percentage_7d: 3.45,
    price_change_percentage_30d: 5.67,
    circulating_supply: 55012321890,
    total_supply: 100000000000,
    sparkline_7d: {
      price: [0.54, 0.53, 0.54, 0.55, 0.56, 0.55, 0.54, 0.53, 0.54, 0.55, 0.54, 0.53, 0.54, 0.55, 0.54, 0.53, 0.54, 0.55, 0.54, 0.53, 0.54, 0.55, 0.5423]
    }
  },
  {
    id: "cardano",
    symbol: "ada",
    name: "Cardano",
    image: "https://assets.coingecko.com/coins/images/975/large/cardano.png",
    current_price: 0.4523,
    market_cap: 15967452863,
    market_cap_rank: 6,
    total_volume: 654321987,
    price_change_percentage_24h: 0.98,
    price_change_percentage_7d: 2.34,
    price_change_percentage_30d: 4.56,
    circulating_supply: 35304170520,
    total_supply: 45000000000,
    sparkline_7d: {
      price: [0.45, 0.44, 0.45, 0.46, 0.47, 0.46, 0.45, 0.44, 0.45, 0.46, 0.45, 0.44, 0.45, 0.46, 0.45, 0.44, 0.45, 0.46, 0.45, 0.44, 0.45, 0.46, 0.4523]
    }
  },
  {
    id: "dogecoin",
    symbol: "doge",
    name: "Dogecoin",
    image: "https://assets.coingecko.com/coins/images/5/large/dogecoin.png",
    current_price: 0.1423,
    market_cap: 19834567821,
    market_cap_rank: 7,
    total_volume: 987654321,
    price_change_percentage_24h: 2.34,
    price_change_percentage_7d: 5.67,
    price_change_percentage_30d: 8.90,
    circulating_supply: 139387605170,
    total_supply: 0,
    sparkline_7d: {
      price: [0.14, 0.13, 0.14, 0.15, 0.14, 0.13, 0.14, 0.15, 0.14, 0.13, 0.14, 0.15, 0.14, 0.13, 0.14, 0.15, 0.14, 0.13, 0.14, 0.15, 0.14, 0.13, 0.1423]
    }
  },
  {
    id: "polkadot",
    symbol: "dot",
    name: "Polkadot",
    image: "https://assets.coingecko.com/coins/images/12171/large/polkadot.png",
    current_price: 6.87,
    market_cap: 8976543210,
    market_cap_rank: 8,
    total_volume: 543210987,
    price_change_percentage_24h: 1.56,
    price_change_percentage_7d: 3.78,
    price_change_percentage_30d: 7.89,
    circulating_supply: 1317754283,
    total_supply: 1337794456,
    sparkline_7d: {
      price: [6.80, 6.75, 6.78, 6.82, 6.85, 6.82, 6.78, 6.75, 6.79, 6.83, 6.80, 6.76, 6.80, 6.84, 6.81, 6.78, 6.81, 6.85, 6.82, 6.79, 6.82, 6.86, 6.87]
    }
  },
  {
    id: "litecoin",
    symbol: "ltc",
    name: "Litecoin",
    image: "https://assets.coingecko.com/coins/images/2/large/litecoin.png",
    current_price: 87.43,
    market_cap: 6543210987,
    market_cap_rank: 9,
    total_volume: 432109876,
    price_change_percentage_24h: 0.78,
    price_change_percentage_7d: 2.34,
    price_change_percentage_30d: 5.67,
    circulating_supply: 74876890,
    total_supply: 84000000,
    sparkline_7d: {
      price: [87, 86, 87, 88, 89, 88, 87, 86, 87, 88, 87, 86, 87, 88, 87, 86, 87, 88, 87, 86, 87, 88, 87.43]
    }
  },
  {
    id: "chainlink",
    symbol: "link",
    name: "Chainlink",
    image: "https://assets.coingecko.com/coins/images/877/large/chainlink-new-logo.png",
    current_price: 14.32,
    market_cap: 5432109876,
    market_cap_rank: 10,
    total_volume: 321098765,
    price_change_percentage_24h: 1.23,
    price_change_percentage_7d: 3.45,
    price_change_percentage_30d: 6.78,
    circulating_supply: 378099635,
    total_supply: 1000000000,
    sparkline_7d: {
      price: [14.2, 14.1, 14.2, 14.3, 14.4, 14.3, 14.2, 14.1, 14.2, 14.3, 14.2, 14.1, 14.2, 14.3, 14.2, 14.1, 14.2, 14.3, 14.2, 14.1, 14.2, 14.3, 14.32]
    }
  }
];

export const CryptoDataProvider = ({ children }: { children: React.ReactNode }) => {
  const [cryptoData, setCryptoData] = useState<CryptoData[]>(mockCryptoData);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<Error | null>(null);

  // Function to refresh data (simulate websocket updates)
  const refreshData = () => {
    setIsLoading(true);
    setError(null);

    // Simulate API call
    setTimeout(() => {
      try {
        // Add some random variation to prices to simulate market movements
        const updatedData = mockCryptoData.map(crypto => {
          const changePercent = (Math.random() * 2 - 1) * 0.5; // between -0.5% and +0.5%
          const newPrice = crypto.current_price * (1 + changePercent / 100);
          
          return {
            ...crypto,
            current_price: parseFloat(newPrice.toFixed(newPrice < 1 ? 4 : 2)),
            price_change_percentage_24h: parseFloat((crypto.price_change_percentage_24h + changePercent / 10).toFixed(2))
          };
        });
        
        setCryptoData(updatedData);
        setIsLoading(false);
      } catch (err) {
        setError(err as Error);
        setIsLoading(false);
      }
    }, 1000);
  };

  // Function to get a specific crypto by id
  const getCryptoById = (id: string): CryptoData | undefined => {
    return cryptoData.find(crypto => crypto.id === id);
  };

  // Initial fetch on mount
  useEffect(() => {
    refreshData();
    
    // Simulate WebSocket updates every 10 seconds
    const intervalId = setInterval(() => {
      refreshData();
    }, 10000);
    
    return () => clearInterval(intervalId);
  }, []);

  return (
    <CryptoContext.Provider
      value={{
        cryptoData,
        isLoading,
        error,
        refreshData,
        getCryptoById
      }}
    >
      {children}
    </CryptoContext.Provider>
  );
};

export const useCryptoData = () => {
  const context = useContext(CryptoContext);
  if (context === undefined) {
    throw new Error("useCryptoData must be used within a CryptoDataProvider");
  }
  return context;
};
