import { useState } from "react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useWallet } from "@/hooks/useWallet";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { SiMetamask, SiCoinbase } from 'react-icons/si'; // Added import for react-icons


interface ConnectWalletModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ConnectWalletModal({ isOpen, onClose }: ConnectWalletModalProps) {
  const { toast } = useToast();
  const { connect, isConnected } = useWallet();
  const [isConnecting, setIsConnecting] = useState(false);

  const handleConnect = async (provider: string) => {
    try {
      setIsConnecting(true);

      // Generate a mock address based on the provider for the demo
      const mockAddress = provider === 'metamask' ? 
        '0xf3b217c90acd7fcb5d5a4a61a289256f7a8c4' : 
        `0x${Math.random().toString(16).slice(2, 12)}...${Math.random().toString(16).slice(2, 6)}`;

      // Connect the wallet through our hook
      await connect(mockAddress);

      // Register the wallet with the server
      await apiRequest('POST', '/api/wallet/connect', { address: mockAddress });

      toast({
        title: "Wallet Connected",
        description: "Your wallet has been successfully connected",
      });

      onClose();
    } catch (error) {
      console.error("Failed to connect wallet:", error);
      toast({
        title: "Connection Failed",
        description: "Failed to connect your wallet. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsConnecting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="bg-gray-800 border-gray-700 text-white sm:max-w-md">
        <DialogTitle>Connect Wallet</DialogTitle> {/* Added DialogTitle */}
        <DialogDescription>Choose your preferred wallet to connect to the application.</DialogDescription>
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-full mx-auto mb-4 flex items-center justify-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M18 8a6 6 0 01-7.743 5.743L10 14l-1 1-1 1H6v2H2v-4l4.257-4.257A6 6 0 1118 8zm-6-4a1 1 0 100 2 2 2 0 012 2 1 1 0 102 0 4 4 0 00-4-4z" clipRule="evenodd" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold">Connect Your Wallet</h2>
          <p className="text-gray-400 mt-2">Choose a wallet to connect to the NFT Wallet app</p>
        </div>

        <div className="space-y-3">
          <Button 
            onClick={() => handleConnect('metamask')} 
            disabled={isConnecting}
            className="w-full bg-gray-900 hover:bg-gray-700 transition p-4 h-auto justify-between text-left font-normal"
          >
            <div className="flex items-center">
              <SiMetamask className="w-8 h-8 mr-3 text-white"/> {/* Replaced with react-icon */}
              <span className="font-medium">MetaMask</span>
            </div>
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
            </svg>
          </Button>

          <Button 
            onClick={() => handleConnect('coinbase')} 
            disabled={isConnecting}
            className="w-full bg-gray-900 hover:bg-gray-700 transition p-4 h-auto justify-between text-left font-normal"
          >
            <div className="flex items-center">
              <SiCoinbase className="w-8 h-8 mr-3 text-white"/> {/* Replaced with react-icon */}
              <span className="font-medium">Coinbase Wallet</span>
            </div>
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
            </svg>
          </Button>

          <Button 
            onClick={() => handleConnect('walletconnect')} 
            disabled={isConnecting}
            className="w-full bg-gray-900 hover:bg-gray-700 transition p-4 h-auto justify-between text-left font-normal"
          >
            <div className="flex items-center">
              <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center mr-3">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M14 5.5C14 7.98528 11.9853 10 9.5 10C7.01472 10 5 7.98528 5 5.5C5 3.01472 7.01472 1 9.5 1C11.9853 1 14 3.01472 14 5.5Z" fill="white"/>
                  <path d="M11 10.5C11 12.9853 8.98528 15 6.5 15C4.01472 15 2 12.9853 2 10.5C2 8.01472 4.01472 6 6.5 6C8.98528 6 11 8.01472 11 10.5Z" fill="white"/>
                </svg>
              </div>
              <span className="font-medium">WalletConnect</span>
            </div>
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
            </svg>
          </Button>
        </div>

        <div className="mt-6 text-center">
          <p className="text-sm text-gray-400">
            By connecting your wallet, you agree to our <a href="#" className="text-indigo-400 hover:underline" rel="noopener noreferrer">Terms of Service</a> and <a href="#" className="text-indigo-400 hover:underline" rel="noopener noreferrer">Privacy Policy</a>
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}