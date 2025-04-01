import { useEffect, useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { connectWallet, shortenAddress } from "@/lib/eth-utils";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

// The default user ID for our demo
const DEFAULT_USER_ID = 1;

export interface WalletState {
  address: string;
  shortenedAddress: string;
  balance: string;
  balanceUsd: string;
  isConnected: boolean;
  isLoading: boolean;
}

export function useWallet() {
  const { toast } = useToast();
  
  // Fetch the wallet state from the API
  const { data: wallet, isLoading, refetch } = useQuery({
    queryKey: [`/api/wallet/${DEFAULT_USER_ID}`],
    refetchOnWindowFocus: false,
  });

  // Connect wallet mutation
  const connectMutation = useMutation({
    mutationFn: async () => {
      // First, connect to the wallet and get the address
      const address = await connectWallet();
      
      // Then, send the address to the server
      return apiRequest('POST', '/api/wallet/connect', {
        address,
        userId: DEFAULT_USER_ID
      });
    },
    onSuccess: async () => {
      // Invalidate the wallet query to trigger a refetch
      await queryClient.invalidateQueries({ queryKey: [`/api/wallet/${DEFAULT_USER_ID}`] });
      toast({
        title: "Wallet Connected",
        description: "Your wallet has been successfully connected.",
      });
    },
    onError: (error) => {
      toast({
        title: "Connection Failed",
        description: "Failed to connect wallet. Please try again.",
        variant: "destructive",
      });
      console.error("Failed to connect wallet:", error);
    }
  });

  // Disconnect wallet mutation
  const disconnectMutation = useMutation({
    mutationFn: async () => {
      return apiRequest('POST', '/api/wallet/disconnect', {
        userId: DEFAULT_USER_ID
      });
    },
    onSuccess: async () => {
      // Invalidate the wallet query to trigger a refetch
      await queryClient.invalidateQueries({ queryKey: [`/api/wallet/${DEFAULT_USER_ID}`] });
      toast({
        title: "Wallet Disconnected",
        description: "Your wallet has been disconnected.",
      });
    },
    onError: (error) => {
      toast({
        title: "Disconnection Failed",
        description: "Failed to disconnect wallet. Please try again.",
        variant: "destructive",
      });
      console.error("Failed to disconnect wallet:", error);
    }
  });

  // Derived wallet state with shortened address
  const walletState: WalletState = {
    address: wallet?.address || "",
    shortenedAddress: wallet?.address ? shortenAddress(wallet.address) : "",
    balance: wallet?.balance || "0",
    balanceUsd: wallet?.balanceUsd || "0",
    isConnected: wallet?.isConnected || false,
    isLoading: isLoading || connectMutation.isPending || disconnectMutation.isPending
  };

  // Connect and disconnect handler functions
  const connectWalletHandler = () => {
    connectMutation.mutate();
  };

  const disconnectWalletHandler = () => {
    disconnectMutation.mutate();
  };

  return {
    // Expose the original properties
    wallet: walletState,
    connectWallet: connectWalletHandler,
    disconnectWallet: disconnectWalletHandler,
    isConnecting: connectMutation.isPending,
    isDisconnecting: disconnectMutation.isPending,
    
    // Expose direct properties for easier access
    address: walletState.address,
    shortenedAddress: walletState.shortenedAddress,
    balance: walletState.balance,
    balanceUsd: walletState.balanceUsd,
    isConnected: walletState.isConnected,
    status: walletState.isConnected ? "connected" : "disconnected",
    network: wallet?.network || "ethereum",
  };
}
