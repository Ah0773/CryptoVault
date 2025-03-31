import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { apiRequest } from "./queryClient";
import { queryClient } from "./queryClient";
import { useToast } from "@/hooks/use-toast";

// Mock addresses for demo purposes
const DEMO_ADDRESSES = [
  "0x7a69c0f994996357a5eaaa99f83a5af15dd3f4c",
  "0x8c693a180084f7c69f1a47cb5d1c8b6",
  "0x3f7bbc34a23a456789ccb5f78a21b5",
];

export type WalletStatus = "disconnected" | "connecting" | "connected";

interface WalletContextType {
  status: WalletStatus;
  walletAddress: string | null;
  shortAddress: string | null;
  userId: number | null;
  username: string | null;
  avatarColor: string | null;
  connect: (address?: string) => Promise<void>;
  disconnect: () => void;
}

const WalletContext = createContext<WalletContextType>({
  status: "disconnected",
  walletAddress: null,
  shortAddress: null,
  userId: null,
  username: null,
  avatarColor: null,
  connect: async () => {},
  disconnect: () => {},
});

export function WalletProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<WalletStatus>("disconnected");
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [userId, setUserId] = useState<number | null>(null);
  const [username, setUsername] = useState<string | null>(null);
  const [avatarColor, setAvatarColor] = useState<string | null>(null);
  const { toast } = useToast();

  // Generate a short address for display (e.g., 0x7a6...3F4c)
  const shortAddress = walletAddress 
    ? `${walletAddress.slice(0, 5)}...${walletAddress.slice(-4)}`
    : null;

  // Check if wallet was previously connected
  useEffect(() => {
    const savedAddress = localStorage.getItem("walletAddress");
    if (savedAddress) {
      reconnectWallet(savedAddress);
    }
  }, []);

  // Reconnect using the stored wallet address
  const reconnectWallet = async (address: string) => {
    try {
      setStatus("connecting");
      const res = await apiRequest("GET", `/api/user/${address}`);
      const userData = await res.json();
      
      setWalletAddress(address);
      setUserId(userData.id);
      setUsername(userData.username);
      setAvatarColor(userData.avatarColor);
      setStatus("connected");
      
      // Refresh data
      queryClient.invalidateQueries({ queryKey: [`/api/nfts/${userData.id}`] });
      queryClient.invalidateQueries({ queryKey: [`/api/transactions/${userData.id}`] });
      queryClient.invalidateQueries({ queryKey: [`/api/user/${userData.id}/stats`] });
    } catch (error) {
      console.error("Failed to reconnect wallet:", error);
      localStorage.removeItem("walletAddress");
      setStatus("disconnected");
      toast({
        title: "Connection Failed",
        description: "Could not reconnect your wallet. Please try again.",
        variant: "destructive",
      });
    }
  };

  // Connect to wallet (mock implementation for demo)
  const connect = async (address?: string) => {
    try {
      setStatus("connecting");
      
      // In a real app, we would use ethers.js or web3.js to connect
      // For this MVP, we'll use the provided address or a demo one
      const walletToConnect = address || DEMO_ADDRESSES[0];
      
      // Register/login the user with this wallet address
      const res = await apiRequest("POST", "/api/user/connect", {
        walletAddress: walletToConnect,
      });
      
      const userData = await res.json();
      
      // Save connection info
      setWalletAddress(walletToConnect);
      setUserId(userData.id);
      setUsername(userData.username);
      setAvatarColor(userData.avatarColor);
      localStorage.setItem("walletAddress", walletToConnect);
      
      setStatus("connected");
      
      // Refresh data
      queryClient.invalidateQueries({ queryKey: [`/api/nfts/${userData.id}`] });
      queryClient.invalidateQueries({ queryKey: [`/api/transactions/${userData.id}`] });
      queryClient.invalidateQueries({ queryKey: [`/api/user/${userData.id}/stats`] });
      
      toast({
        title: "Wallet Connected",
        description: "Your wallet has been successfully connected.",
      });
    } catch (error) {
      console.error("Wallet connection error:", error);
      setStatus("disconnected");
      toast({
        title: "Connection Failed",
        description: "Failed to connect wallet. Please try again.",
        variant: "destructive",
      });
    }
  };

  // Disconnect wallet
  const disconnect = () => {
    setWalletAddress(null);
    setUserId(null);
    setUsername(null);
    setAvatarColor(null);
    setStatus("disconnected");
    localStorage.removeItem("walletAddress");
    
    toast({
      title: "Wallet Disconnected",
      description: "Your wallet has been disconnected.",
    });
  };

  return (
    <WalletContext.Provider value={{
      status,
      walletAddress,
      shortAddress,
      userId,
      username,
      avatarColor,
      connect,
      disconnect,
    }}>
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  return useContext(WalletContext);
}
