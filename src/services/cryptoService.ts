
import { CryptoData } from "@/providers/CryptoDataProvider";

// This service simulates a WebSocket connection for crypto price updates
export class CryptoWebSocketSimulator {
  private intervalId: number | null = null;
  private subscribers: ((data: CryptoData[]) => void)[] = [];
  private cryptoData: CryptoData[] = [];

  constructor(initialData: CryptoData[]) {
    this.cryptoData = [...initialData];
  }

  // Start the simulated WebSocket
  connect(): void {
    if (this.intervalId) return;

    // Simulate updates every 5 seconds
    this.intervalId = window.setInterval(() => {
      // Update prices with small random variations to simulate real-time changes
      this.cryptoData = this.cryptoData.map(crypto => {
        // Random price change between -1% and +1%
        const priceChangePercent = (Math.random() * 2 - 1) * 1;
        const newPrice = crypto.current_price * (1 + priceChangePercent / 100);
        
        // Update 24h change with a smaller variation
        const new24hChange = crypto.price_change_percentage_24h + (Math.random() * 0.4 - 0.2);
        
        return {
          ...crypto,
          current_price: parseFloat(newPrice.toFixed(newPrice < 1 ? 4 : 2)),
          price_change_percentage_24h: parseFloat(new24hChange.toFixed(2))
        };
      });

      // Notify all subscribers
      this.notifySubscribers();
    }, 5000);

    console.log("Crypto WebSocket simulator connected");
  }

  // Disconnect the simulated WebSocket
  disconnect(): void {
    if (this.intervalId) {
      window.clearInterval(this.intervalId);
      this.intervalId = null;
      console.log("Crypto WebSocket simulator disconnected");
    }
  }

  // Subscribe to updates
  subscribe(callback: (data: CryptoData[]) => void): () => void {
    this.subscribers.push(callback);
    
    // Immediately provide current data
    callback([...this.cryptoData]);
    
    // Return unsubscribe function
    return () => {
      this.subscribers = this.subscribers.filter(subscriber => subscriber !== callback);
    };
  }

  // Notify all subscribers with updated data
  private notifySubscribers(): void {
    const data = [...this.cryptoData];
    this.subscribers.forEach(subscriber => subscriber(data));
  }

  // Force a manual update (useful for testing)
  forceUpdate(): void {
    this.notifySubscribers();
  }

  // Get current data
  getData(): CryptoData[] {
    return [...this.cryptoData];
  }
}

// Factory function to create the simulator
export const createCryptoWebSocketSimulator = (initialData: CryptoData[]): CryptoWebSocketSimulator => {
  return new CryptoWebSocketSimulator(initialData);
};
