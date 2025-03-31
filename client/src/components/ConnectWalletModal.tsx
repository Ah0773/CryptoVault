import { useState } from "react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useWallet } from "@/hooks/useWallet";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { FaEthereum } from "react-icons/fa";
import { generateAddress } from "@/lib/eth-utils";
import SentinelWallet from "./SentinelWallet";
// Using custom SVG icons instead of SiMetamask and SiCoinbase


interface ConnectWalletModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ConnectWalletModal({ isOpen, onClose }: ConnectWalletModalProps) {
  const { toast } = useToast();
  const { connect, isConnected } = useWallet();
  const [isConnecting, setIsConnecting] = useState(false);
  const [showSentinelWallet, setShowSentinelWallet] = useState(false);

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

  // Handle the connection from the Sentinel wallet component
  const handleSentinelConnect = async (address: string) => {
    try {
      await connect(address);
      onClose();
    } catch (error) {
      console.error("Failed to connect Sentinel wallet:", error);
      toast({
        title: "Connection Failed",
        description: "Failed to connect your Sentinel wallet. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      {showSentinelWallet ? (
        <SentinelWallet 
          isOpen={showSentinelWallet}
          onClose={() => setShowSentinelWallet(false)}
          onConnect={handleSentinelConnect}
        />
      ) : (
        <DialogContent className="bg-gray-800 border-gray-700 text-white sm:max-w-md">
          <DialogTitle>Connect Wallet</DialogTitle>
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
                <div className="w-8 h-8 mr-3 flex items-center justify-center">
                  <svg width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M24.6 3L15.5 9.8L17.2 5.4L24.6 3Z" fill="#E17726" stroke="#E17726" strokeWidth="0.25" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M3.3 3L12.3 9.9L10.7 5.4L3.3 3Z" fill="#E27625" stroke="#E27625" strokeWidth="0.25" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M21.3 19.7L18.8 23.8L24.1 25.4L25.6 19.8L21.3 19.7Z" fill="#E27625" stroke="#E27625" strokeWidth="0.25" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M2.3 19.8L3.8 25.4L9.1 23.8L6.6 19.7L2.3 19.8Z" fill="#E27625" stroke="#E27625" strokeWidth="0.25" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M8.8 12.7L7.4 15.1L12.6 15.4L12.4 9.7L8.8 12.7Z" fill="#E27625" stroke="#E27625" strokeWidth="0.25" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M19.1 12.7L15.4 9.6L15.3 15.4L20.5 15.1L19.1 12.7Z" fill="#E27625" stroke="#E27625" strokeWidth="0.25" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M9.1 23.8L12.2 22.1L9.6 19.8L9.1 23.8Z" fill="#E27625" stroke="#E27625" strokeWidth="0.25" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M15.7 22.1L18.8 23.8L18.3 19.8L15.7 22.1Z" fill="#E27625" stroke="#E27625" strokeWidth="0.25" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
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
                <div className="w-8 h-8 mr-3 flex items-center justify-center">
                  <svg width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="14" cy="14" r="12" fill="#2952E8"/>
                    <path d="M14 8C10.6863 8 8 10.6863 8 14C8 17.3137 10.6863 20 14 20C17.3137 20 20 17.3137 20 14C20 10.6863 17.3137 8 14 8ZM11.5 14C11.5 12.6193 12.6193 11.5 14 11.5C15.3807 11.5 16.5 12.6193 16.5 14C16.5 15.3807 15.3807 16.5 14 16.5C12.6193 16.5 11.5 15.3807 11.5 14Z" fill="white"/>
                  </svg>
                </div>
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
            
            <Button 
              onClick={() => setShowSentinelWallet(true)} 
              disabled={isConnecting}
              className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 transition p-4 h-auto justify-between text-left font-normal"
            >
              <div className="flex items-center">
                <div className="w-8 h-8 rounded-md bg-white/10 flex items-center justify-center mr-3">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-white" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M11 3a1 1 0 10-2 0v1a1 1 0 102 0V3zM15.657 5.757a1 1 0 00-1.414-1.414l-.707.707a1 1 0 001.414 1.414l.707-.707zM18 10a1 1 0 01-1 1h-1a1 1 0 110-2h1a1 1 0 011 1zM5.05 6.464A1 1 0 106.464 5.05l-.707-.707a1 1 0 00-1.414 1.414l.707.707zM5 10a1 1 0 01-1 1H3a1 1 0 110-2h1a1 1 0 011 1zM8 16v-1h4v1a2 2 0 11-4 0zM12 14c.015-.34.208-.646.477-.859a4 4 0 10-4.954 0c.27.213.462.519.476.859h4.002z" />
                  </svg>
                </div>
                <div>
                  <span className="font-medium block">Sentinel Wallet</span>
                  <span className="text-xs text-gray-300">Create a non-custodial multi-chain wallet</span>
                </div>
              </div>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-white/70" viewBox="0 0 20 20" fill="currentColor">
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
      )}
    </Dialog>
  );
}