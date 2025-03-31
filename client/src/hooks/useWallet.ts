import { create } from "zustand";
import { persist } from "zustand/middleware";

interface WalletState {
  address: string | null;
  isConnected: boolean;
  connect: (address: string) => Promise<void>;
  disconnect: () => void;
}

export const useWallet = create<WalletState>()(
  persist(
    (set) => ({
      address: null,
      isConnected: false,
      
      connect: async (address: string) => {
        // In a real implementation, this would use ethers.js to connect to an actual wallet
        // For MVP, we're just storing the address
        set({ address, isConnected: true });
      },
      
      disconnect: () => {
        set({ address: null, isConnected: false });
      }
    }),
    {
      name: 'wallet-storage',
      // Only persist these fields to local storage
      partialize: (state) => ({ 
        address: state.address,
        isConnected: state.isConnected
      }),
    }
  )
);
