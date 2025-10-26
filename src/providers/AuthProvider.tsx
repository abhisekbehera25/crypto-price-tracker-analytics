
import { createContext, useContext, useState, useEffect } from "react";
import { toast } from "sonner";

export interface User {
  id: string;
  username: string;
  email: string;
  walletId: string;
  avatar?: string;
  balance: {
    [key: string]: number;
  };
}

interface AuthContextProps {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  register: (username: string, email: string, password: string) => Promise<boolean>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextProps | undefined>(undefined);

// Mock user data
const mockUsers: User[] = [
  {
    id: "1",
    username: "johndoe",
    email: "john@example.com",
    walletId: "0x1a2b3c4d5e6f7g8h9i0j",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=john",
    balance: {
      BTC: 0.45,
      ETH: 4.2,
      USDT: 1250,
      XRP: 2500,
      SOL: 35
    }
  },
  {
    id: "2",
    username: "janedoe",
    email: "jane@example.com",
    walletId: "0x9i8h7g6f5e4d3c2b1a0",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=jane",
    balance: {
      BTC: 0.75,
      ETH: 8.5,
      USDT: 3450,
      XRP: 5000,
      SOL: 120
    }
  }
];

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for existing session
    const savedUser = localStorage.getItem("cryptoUser");
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (error) {
        console.error("Failed to parse user data:", error);
        localStorage.removeItem("cryptoUser");
      }
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    setIsLoading(true);
    
    // Simulate API call
    return new Promise((resolve) => {
      setTimeout(() => {
        const foundUser = mockUsers.find(u => u.email === email);
        
        if (foundUser && password === "password") { // Simple mock password check
          setUser(foundUser);
          localStorage.setItem("cryptoUser", JSON.stringify(foundUser));
          toast.success("Login successful!");
          resolve(true);
        } else {
          toast.error("Invalid credentials. Try again.");
          resolve(false);
        }
        setIsLoading(false);
      }, 1000);
    });
  };

  const register = async (username: string, email: string, password: string): Promise<boolean> => {
    setIsLoading(true);
    
    // Simulate API call
    return new Promise((resolve) => {
      setTimeout(() => {
        // Check if user already exists
        const userExists = mockUsers.some(u => u.email === email);
        
        if (userExists) {
          toast.error("User with this email already exists.");
          resolve(false);
        } else {
          // Generate wallet ID
          const walletId = "0x" + Array.from({ length: 20 }, () => Math.floor(Math.random() * 16).toString(16)).join("");
          
          // Create new user
          const newUser: User = {
            id: (mockUsers.length + 1).toString(),
            username,
            email,
            walletId,
            avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`,
            balance: {
              BTC: 0.1,
              ETH: 1.5,
              USDT: 500,
              XRP: 1000,
              SOL: 20
            }
          };
          
          // In a real app, we would add to the database
          mockUsers.push(newUser);
          
          setUser(newUser);
          localStorage.setItem("cryptoUser", JSON.stringify(newUser));
          toast.success("Registration successful!");
          resolve(true);
        }
        setIsLoading(false);
      }, 1000);
    });
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("cryptoUser");
    toast.success("Logged out successfully");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        register,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
