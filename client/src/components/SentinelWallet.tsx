import { useState } from "react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { generateAddress, generateMnemonic } from "@/lib/eth-utils";
import { apiRequest } from "@/lib/queryClient";

// Types for available networks
export type Network = {
  id: string;
  name: string;
  chainId: number;
  icon: string;
  color: string;
};

export const SUPPORTED_NETWORKS: Network[] = [
  {
    id: "ethereum",
    name: "Ethereum",
    chainId: 1,
    icon: "ethereum",
    color: "#627EEA"
  },
  {
    id: "polygon",
    name: "Polygon",
    chainId: 137,
    icon: "polygon",
    color: "#8247E5"
  },
  {
    id: "arbitrum",
    name: "Arbitrum",
    chainId: 42161,
    icon: "arbitrum",
    color: "#28A0F0"
  },
  {
    id: "optimism",
    name: "Optimism",
    chainId: 10,
    icon: "optimism",
    color: "#FF0420"
  },
  {
    id: "base",
    name: "Base",
    chainId: 8453,
    icon: "base",
    color: "#0052FF"
  }
];

interface SentinelWalletProps {
  isOpen: boolean;
  onClose: () => void;
  onConnect: (address: string) => Promise<void>;
}

export default function SentinelWallet({ isOpen, onClose, onConnect }: SentinelWalletProps) {
  const { toast } = useToast();
  const [isCreating, setIsCreating] = useState(false);
  const [walletName, setWalletName] = useState("");
  const [selectedNetwork, setSelectedNetwork] = useState<string>("ethereum");
  const [step, setStep] = useState<"create" | "backup" | "confirm">("create");
  
  // Generate mnemonic phrase
  const [mnemonic] = useState<string>(generateMnemonic());
  
  const resetForm = () => {
    setWalletName("");
    setSelectedNetwork("ethereum");
    setStep("create");
  };
  
  const handleCreateWallet = async () => {
    try {
      setIsCreating(true);
      
      // In a real implementation:
      // 1. Generate cryptographically secure mnemonic 
      // 2. Derive HD wallet from the mnemonic
      // 3. Get an address from the HD wallet for the selected network
      
      // Mock implementation for demo purposes
      const newAddress = generateAddress(selectedNetwork);
      
      // Connect the wallet
      await onConnect(newAddress);
      
      // Register with the server
      await apiRequest('POST', '/api/wallet/connect', { 
        address: newAddress,
        walletType: 'sentinel',
        network: selectedNetwork
      });
      
      toast({
        title: "Sentinel Wallet Created",
        description: `Your non-custodial wallet has been created on the ${
          SUPPORTED_NETWORKS.find(n => n.id === selectedNetwork)?.name
        } network.`,
      });
      
      resetForm();
      onClose();
    } catch (error) {
      console.error("Failed to create Sentinel wallet:", error);
      toast({
        title: "Creation Failed",
        description: "Failed to create your Sentinel wallet. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsCreating(false);
    }
  };
  
  const handleNextStep = () => {
    if (step === "create") {
      if (!walletName) {
        toast({
          title: "Name Required",
          description: "Please enter a name for your wallet.",
          variant: "destructive",
        });
        return;
      }
      setStep("backup");
    } else if (step === "backup") {
      setStep("confirm");
    }
  };
  
  const handleBackStep = () => {
    if (step === "backup") {
      setStep("create");
    } else if (step === "confirm") {
      setStep("backup");
    }
  };
  
  // Render the current step
  const renderStep = () => {
    switch (step) {
      case "create":
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="wallet-name">Wallet Name</Label>
              <Input
                id="wallet-name"
                placeholder="My Sentinel Wallet"
                value={walletName}
                onChange={(e) => setWalletName(e.target.value)}
                className="bg-gray-900 border-gray-700 text-white"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="network">Primary Network</Label>
              <Select 
                value={selectedNetwork} 
                onValueChange={setSelectedNetwork}
              >
                <SelectTrigger id="network" className="bg-gray-900 border-gray-700 text-white">
                  <SelectValue placeholder="Select Network" />
                </SelectTrigger>
                <SelectContent className="bg-gray-900 border-gray-700 text-white">
                  {SUPPORTED_NETWORKS.map((network) => (
                    <SelectItem key={network.id} value={network.id}>
                      <div className="flex items-center">
                        <div 
                          className="w-3 h-3 rounded-full mr-2" 
                          style={{ backgroundColor: network.color }}
                        />
                        {network.name}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-gray-400 mt-1">
                You'll be able to add more networks after setup
              </p>
            </div>
            
            <div className="pt-4">
              <Button
                onClick={handleNextStep}
                disabled={isCreating}
                className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700"
              >
                Continue
              </Button>
            </div>
          </div>
        );
        
      case "backup":
        return (
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-medium mb-1">Backup Recovery Phrase</h3>
              <p className="text-sm text-gray-400 mb-4">
                Write down these 12 words in order and keep them in a safe place. Anyone with access to this phrase can control your wallet.
              </p>
              
              <div className="grid grid-cols-3 gap-2 mb-4">
                {mnemonic.split(" ").map((word, index) => (
                  <div key={index} className="bg-gray-900 p-2 rounded-md border border-gray-700 text-center">
                    <span className="text-gray-500 text-xs mr-1">{index + 1}.</span>
                    <span className="text-sm font-mono">{word}</span>
                  </div>
                ))}
              </div>
              
              <div className="bg-amber-900/20 border border-amber-700/30 rounded-md p-3 mb-4">
                <p className="text-amber-300 text-sm flex items-start">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  Never share your recovery phrase with anyone or store it digitally
                </p>
              </div>
            </div>
            
            <div className="flex space-x-3 pt-2">
              <Button
                onClick={handleBackStep}
                variant="outline"
                className="flex-1 border-gray-700 text-white hover:bg-gray-700"
              >
                Back
              </Button>
              <Button
                onClick={handleNextStep}
                className="flex-1 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700"
              >
                I've Written It Down
              </Button>
            </div>
          </div>
        );
        
      case "confirm":
        return (
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-medium mb-1">Create Your Wallet</h3>
              <p className="text-sm text-gray-400 mb-4">
                You're about to create your Sentinel non-custodial wallet with access to multiple networks.
              </p>
              
              <div className="bg-gray-900 rounded-md border border-gray-700 p-4 mb-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-400">Wallet Name:</span>
                  <span className="font-medium">{walletName}</span>
                </div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-400">Primary Network:</span>
                  <span className="font-medium flex items-center">
                    <div 
                      className="w-2 h-2 rounded-full mr-2" 
                      style={{ 
                        backgroundColor: SUPPORTED_NETWORKS.find(
                          n => n.id === selectedNetwork
                        )?.color 
                      }}
                    />
                    {SUPPORTED_NETWORKS.find(n => n.id === selectedNetwork)?.name}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Recovery Phrase:</span>
                  <span className="font-medium text-green-400">Backed Up ✓</span>
                </div>
              </div>
              
              <div className="bg-indigo-900/20 border border-indigo-700/30 rounded-md p-3 mb-2">
                <p className="text-indigo-300 text-sm flex items-start">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                  You'll be able to connect to {SUPPORTED_NETWORKS.length} different networks
                </p>
              </div>
            </div>
            
            <div className="flex space-x-3 pt-2">
              <Button
                onClick={handleBackStep}
                variant="outline"
                className="flex-1 border-gray-700 text-white hover:bg-gray-700"
              >
                Back
              </Button>
              <Button
                onClick={handleCreateWallet}
                disabled={isCreating}
                className="flex-1 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700"
              >
                {isCreating ? "Creating..." : "Create Sentinel Wallet"}
              </Button>
            </div>
          </div>
        );
    }
  };
  
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="bg-gray-800 border-gray-700 text-white sm:max-w-md">
        <DialogTitle>
          <div className="flex items-center">
            <div className="w-8 h-8 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-md mr-2 flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-white" viewBox="0 0 20 20" fill="currentColor">
                <path d="M11 3a1 1 0 10-2 0v1a1 1 0 102 0V3zM15.657 5.757a1 1 0 00-1.414-1.414l-.707.707a1 1 0 001.414 1.414l.707-.707zM18 10a1 1 0 01-1 1h-1a1 1 0 110-2h1a1 1 0 011 1zM5.05 6.464A1 1 0 106.464 5.05l-.707-.707a1 1 0 00-1.414 1.414l.707.707zM5 10a1 1 0 01-1 1H3a1 1 0 110-2h1a1 1 0 011 1zM8 16v-1h4v1a2 2 0 11-4 0zM12 14c.015-.34.208-.646.477-.859a4 4 0 10-4.954 0c.27.213.462.519.476.859h4.002z" />
              </svg>
            </div>
            Sentinel Wallet
          </div>
        </DialogTitle>
        <DialogDescription>
          Create your secure, non-custodial wallet with access to multiple networks.
        </DialogDescription>
        
        {renderStep()}
      </DialogContent>
    </Dialog>
  );
}