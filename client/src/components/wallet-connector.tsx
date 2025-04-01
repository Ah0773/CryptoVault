import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { useWallet, WalletStatus } from "@/lib/wallet";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Dialog } from "@/components/ui/dialog";
import { DialogContent } from "@/components/ui/dialog";
import { DialogDescription } from "@/components/ui/dialog";
import { DialogHeader } from "@/components/ui/dialog";
import { DialogTitle } from "@/components/ui/dialog";
import WalletGenerator from "@/components/wallet-generator";
import SavedWallets from "@/components/saved-wallets";
import NetworkSelector from "@/components/network-selector";
import NetworkConnectionWizard from "@/components/network-connection-wizard";
import EnsRegisterModal from "@/components/ens-register-modal";
import WalletSafetyChecklist from "@/components/wallet-safety-checklist";
import WalletConnectionSuccess from "@/components/wallet-connection-success";
import { useToast } from "@/hooks/use-toast";
import { 
  Wallet, 
  ArrowRight, 
  Plus, 
  Import, 
  LogOut, 
  Copy, 
  Settings, 
  BarChart3, 
  CreditCard,
  KeyRound,
  Moon,
  AtSign,
  Tag,
  Globe,
  Wifi
} from "lucide-react"

export default function WalletConnector() {
  const { toast } = useToast();
  const { 
    status, 
    walletAddress, 
    shortAddress, 
    avatarColor, 
    balance,
    balanceUsd,
    network,
    connect, 
    connectMetaMask,
    connectPhantom,
    connectWalletConnect,
    error,
    disconnect,
    lookupEnsName,
    hasEnsName,
    formatAddressOrEns
  } = useWallet();
  
  const [showWalletOptions, setShowWalletOptions] = useState(false);
  const [showWalletGenerator, setShowWalletGenerator] = useState(false);
  const [showSavedWallets, setShowSavedWallets] = useState(false);
  const [showEnsRegister, setShowEnsRegister] = useState(false);
  const [showNetworkWizard, setShowNetworkWizard] = useState(false);
  const [showConnectionSuccess, setShowConnectionSuccess] = useState(false);
  const [connectedWalletType, setConnectedWalletType] = useState<'native' | 'metamask' | 'phantom' | 'other'>('other');
  const [ensName, setEnsName] = useState<string | null>(null);
  const [isLoadingEns, setIsLoadingEns] = useState(false);
  
  // Show error toast if there's an error
  useEffect(() => {
    if (error && status === "error") {
      toast({
        title: "Wallet Error",
        description: error,
        variant: "destructive"
      });
    }
  }, [error, status, toast]);
  
  // Show connection success dialog when wallet is connected
  useEffect(() => {
    if (status === "connected" && walletAddress) {
      // Determine the wallet type
      let walletType: 'native' | 'metamask' | 'phantom' | 'other' = 'other';
      
      // Check if the wallet is coming from a provider
      if (typeof window !== 'undefined') {
        const ethereumProvider = window.ethereum as any;
        const phantomProvider = (window as any).phantom;
        
        if (ethereumProvider?.isMetaMask) {
          walletType = 'metamask';
        } else if (phantomProvider) {
          walletType = 'phantom';
        } else {
          // If not from an external provider, it's our native wallet
          walletType = 'native';
        }
      } else {
        walletType = 'native';
      }
      
      setConnectedWalletType(walletType);
      setShowConnectionSuccess(true);
    }
  }, [status, walletAddress]);
  
  // Check for ENS name when wallet is connected
  useEffect(() => {
    const checkEnsName = async () => {
      if (walletAddress && network === 'ethereum' && status === 'connected') {
        try {
          setIsLoadingEns(true);
          const name = await lookupEnsName(walletAddress);
          setEnsName(name);
        } catch (error) {
          console.error("Error looking up ENS name:", error);
        } finally {
          setIsLoadingEns(false);
        }
      } else {
        setEnsName(null);
      }
    };
    
    checkEnsName();
  }, [walletAddress, network, status, lookupEnsName]);
  
  // Handle wallet creation or import completion
  const handleWalletCreated = (address: string) => {
    toast({
      title: "Wallet Ready",
      description: `Wallet ${address.substring(0, 6)}...${address.substring(address.length - 4)} is ready to use.`
    });
  };
  
  // Copy address to clipboard
  const copyAddressToClipboard = () => {
    if (walletAddress) {
      navigator.clipboard.writeText(walletAddress);
      toast({
        title: "Address Copied",
        description: "Wallet address copied to clipboard"
      });
    }
  };
  
  // Show wallet options menu
  const handleConnectClick = () => {
    setShowWalletOptions(true);
  };
  
  // Create new wallet
  const handleCreateWallet = () => {
    setShowWalletOptions(false);
    setShowWalletGenerator(true);
  };
  
  // Import existing wallet
  const handleImportWallet = () => {
    setShowWalletOptions(false);
    setShowWalletGenerator(true);
  };
  
  // Use a saved wallet
  const handleUseSavedWallet = () => {
    setShowWalletOptions(false);
    setShowSavedWallets(true);
  };
  
  // Handle MetaMask wallet connection
  const handleMetaMaskConnect = () => {
    setShowWalletOptions(false);
    connectMetaMask().catch((err: Error) => {
      toast({
        title: "Connection Error",
        description: err.message || "Failed to connect to MetaMask",
        variant: "destructive"
      });
    });
  };
  
  // Handle Phantom wallet connection
  const handlePhantomConnect = () => {
    setShowWalletOptions(false);
    connectPhantom().catch((err: Error) => {
      toast({
        title: "Connection Error",
        description: err.message || "Failed to connect to Phantom wallet",
        variant: "destructive"
      });
    });
  };
  
  // Handle WalletConnect connection
  const handleWalletConnectConnect = () => {
    setShowWalletOptions(false);
    connectWalletConnect().catch((err: Error) => {
      toast({
        title: "Connection Error",
        description: err.message || "Failed to connect with WalletConnect",
        variant: "destructive"
      });
    });
  };
  
  // Determine if we should show the connect button
  const showConnectButton = status === "disconnected" || status === "error";
  
  if (showConnectButton) {
    return (
      <>
        <Button 
          onClick={handleConnectClick}
          className="bg-primary hover:bg-primary/90 text-white"
        >
          Connect Wallet
        </Button>
        
        {/* Wallet Options Dialog */}
        <Dialog open={showWalletOptions} onOpenChange={setShowWalletOptions}>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Connect a Wallet</DialogTitle>
              <DialogDescription>
                Choose how you want to connect to MoonVault
              </DialogDescription>
            </DialogHeader>
            

            
            <div className="grid gap-4 py-4">
              <Button 
                onClick={handleCreateWallet}
                className="flex justify-between items-center h-14"
              >
                <span className="flex items-center">
                  <Plus className="h-5 w-5 mr-2" />
                  Create New Wallet
                </span>
                <ArrowRight className="h-5 w-5" />
              </Button>
              
              <Button 
                onClick={handleImportWallet}
                variant="outline"
                className="flex justify-between items-center h-14"
              >
                <span className="flex items-center">
                  <Import className="h-5 w-5 mr-2" />
                  Import Existing Wallet
                </span>
                <ArrowRight className="h-5 w-5" />
              </Button>
              
              <Button 
                onClick={handleUseSavedWallet}
                variant="outline"
                className="flex justify-between items-center h-14"
              >
                <span className="flex items-center">
                  <KeyRound className="h-5 w-5 mr-2" />
                  Use Saved Wallet
                </span>
                <ArrowRight className="h-5 w-5" />
              </Button>
              
              <Button 
                onClick={handleMetaMaskConnect}
                variant="outline"
                className="flex justify-between items-center h-14"
              >
                <span className="flex items-center">
                  <Wallet className="h-5 w-5 mr-2" />
                  Connect with MetaMask
                </span>
                <ArrowRight className="h-5 w-5" />
              </Button>
              
              <Button 
                onClick={handlePhantomConnect}
                variant="outline"
                className="flex justify-between items-center h-14"
              >
                <span className="flex items-center">
                  <Moon className="h-5 w-5 mr-2" />
                  Connect with Phantom
                </span>
                <ArrowRight className="h-5 w-5" />
              </Button>
              
              <Button 
                onClick={handleWalletConnectConnect}
                variant="outline"
                className="flex justify-between items-center h-14"
              >
                <span className="flex items-center">
                  <Wifi className="h-5 w-5 mr-2" />
                  Connect with WalletConnect
                </span>
                <ArrowRight className="h-5 w-5" />
              </Button>
            </div>
          </DialogContent>
        </Dialog>
        
        {/* Wallet Generator/Import Dialog */}
        <WalletGenerator
          open={showWalletGenerator}
          onClose={() => setShowWalletGenerator(false)}
          onWalletCreated={handleWalletCreated}
        />
        
        {/* Saved Wallets Dialog */}
        <SavedWallets
          open={showSavedWallets}
          onClose={() => setShowSavedWallets(false)}
        />
      </>
    );
  }
  
  if (status === "connecting") {
    return (
      <Button 
        disabled
        className="bg-primary text-white opacity-70"
      >
        <span className="mr-2">
          <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
        </span>
        Connecting...
      </Button>
    );
  }
  
  return (
    <div className="flex items-center space-x-3">
      {/* Network Selector */}
      <NetworkSelector onOpenNetworkWizard={() => setShowNetworkWizard(true)} />
      
      {/* Balance Display (desktop only) */}
      <div className="hidden md:flex flex-col items-end mr-2">
        <div className="text-sm font-medium">{parseFloat(balance).toFixed(4)} {network === 'ethereum' ? 'ETH' : network === 'polygon' ? 'MATIC' : 'BNB'}</div>
        <div className="text-xs text-gray-500">{balanceUsd}</div>
      </div>
      
      {/* Wallet Address Dropdown */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            className="flex items-center space-x-2 bg-gray-100 hover:bg-gray-200 px-3 py-2"
          >
            <span className="hidden sm:inline">
              {ensName ? (
                <span className="flex items-center">
                  <AtSign className="h-3 w-3 mr-1 text-primary" />
                  {ensName}
                </span>
              ) : (
                shortAddress
              )}
            </span>
            <span className="sm:hidden">{shortAddress}</span>
            <div 
              className="h-6 w-6 rounded-full" 
              style={{ 
                background: avatarColor || 'linear-gradient(to right, var(--primary), var(--primary-foreground))'
              }}
            ></div>
            {isLoadingEns && (
              <div className="absolute top-0 right-0 h-3 w-3">
                <svg className="animate-spin h-3 w-3 text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              </div>
            )}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-60">
          <DropdownMenuLabel>My Wallet</DropdownMenuLabel>
          
          {/* Balance (mobile friendly) */}
          <div className="px-2 py-2 flex items-center justify-between">
            <div className="flex items-center">
              <CreditCard className="h-4 w-4 mr-2 text-gray-500" />
              <span className="text-sm">Balance</span>
            </div>
            <div className="text-right">
              <div className="text-sm font-medium">
                {parseFloat(balance).toFixed(4)} {network === 'ethereum' ? 'ETH' : network === 'polygon' ? 'MATIC' : 'BNB'}
              </div>
              <div className="text-xs text-gray-500">{balanceUsd}</div>
            </div>
          </div>
          
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={copyAddressToClipboard} className="cursor-pointer">
            <Copy className="h-4 w-4 mr-2 text-gray-500" />
            Copy Address
          </DropdownMenuItem>
          <DropdownMenuItem className="cursor-pointer">
            <BarChart3 className="h-4 w-4 mr-2 text-gray-500" />
            View Transactions
          </DropdownMenuItem>
          <DropdownMenuItem className="cursor-pointer">
            <Settings className="h-4 w-4 mr-2 text-gray-500" />
            Settings
          </DropdownMenuItem>
          <DropdownMenuItem 
            onClick={() => setShowNetworkWizard(true)}
            className="cursor-pointer"
          >
            <Globe className="h-4 w-4 mr-2 text-primary" />
            Network Connection Wizard
          </DropdownMenuItem>
          <DropdownMenuItem 
            onClick={() => setShowWalletGenerator(true)}
            className="cursor-pointer"
          >
            <Import className="h-4 w-4 mr-2 text-gray-500" />
            Import Another Wallet
          </DropdownMenuItem>
          {/* ENS Menu Items - Only show on Ethereum network */}
          {network === 'ethereum' && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuLabel>ENS Name Service</DropdownMenuLabel>
              
              {/* Show ENS name status */}
              <div className="px-2 py-2">
                <div className="flex items-center mb-1">
                  <AtSign className="h-4 w-4 mr-2 text-primary" />
                  <span className="text-sm font-medium">ENS Name</span>
                </div>
                {isLoadingEns ? (
                  <div className="text-xs flex items-center">
                    <span className="mr-2">Loading ENS info...</span>
                    <svg className="animate-spin h-3 w-3" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                  </div>
                ) : ensName ? (
                  <div className="text-xs text-gray-800 font-medium">
                    Your address has the ENS name: <span className="text-primary">{ensName}</span>
                  </div>
                ) : (
                  <div className="text-xs text-gray-600">
                    No ENS name found for this address
                  </div>
                )}
              </div>
              
              {/* Register ENS Name Button */}
              <DropdownMenuItem 
                onClick={() => setShowEnsRegister(true)}
                className="cursor-pointer"
              >
                <Tag className="h-4 w-4 mr-2 text-gray-500" />
                Register ENS Name
              </DropdownMenuItem>
            </>
          )}

          <DropdownMenuSeparator />
          <DropdownMenuItem 
            onClick={disconnect}
            className="cursor-pointer text-red-600"
          >
            <LogOut className="h-4 w-4 mr-2 text-red-500" />
            Disconnect
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      
      {/* Wallet Generator/Import Dialog */}
      <WalletGenerator
        open={showWalletGenerator}
        onClose={() => setShowWalletGenerator(false)}
        onWalletCreated={handleWalletCreated}
      />
      
      {/* Saved Wallets Dialog */}
      <SavedWallets
        open={showSavedWallets}
        onClose={() => setShowSavedWallets(false)}
      />
      
      {/* ENS Registration Dialog */}
      <EnsRegisterModal
        open={showEnsRegister}
        onClose={() => setShowEnsRegister(false)}
      />
      
      {/* Network Connection Wizard */}
      <NetworkConnectionWizard
        open={showNetworkWizard}
        onClose={() => setShowNetworkWizard(false)}
      />
      
      {/* Connection Success Dialog with Wallet Safety Checklist */}
      <WalletConnectionSuccess
        open={showConnectionSuccess}
        onClose={() => setShowConnectionSuccess(false)}
        walletAddress={walletAddress || ''}
        walletType={connectedWalletType}
      />
    </div>
  );
}
