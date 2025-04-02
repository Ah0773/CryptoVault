import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Wallet as WalletIcon, 
  PlusCircle, 
  ShieldCheck, 
  ExternalLink, 
  ChevronRight,
  Coins,
  GhostIcon,
  Combine,
  Award,
  Key,
  Eye,
  EyeOff,
  Loader2
} from 'lucide-react';
import { useWallet } from '../lib/wallet';
import WalletGenerator from './wallet-generator';
import { useToast } from '@/hooks/use-toast';

type WalletType = 'metamask' | 'phantom' | 'walletconnect' | 'trustwallet';

interface PasswordInput {
  walletType: WalletType;
  address?: string;
}

export default function ImprovedWalletConnector() {
  const [open, setOpen] = useState(false);
  const [walletGenOpen, setWalletGenOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('connect');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [passwordInput, setPasswordInput] = useState<PasswordInput | null>(null);
  
  const { status, connectMetaMask, connectPhantom, connectWalletConnect } = useWallet();
  const { toast } = useToast();

  // Function to initiate password entry for a wallet
  const initiatePasswordFlow = (walletType: WalletType, address?: string) => {
    setPasswordInput({ walletType, address });
    setPassword('');
    setPasswordError('');
  };

  // Handle password submission
  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!passwordInput) return;
    
    if (!password) {
      setPasswordError('Password is required');
      return;
    }
    
    setIsLoading(true);
    setPasswordError('');
    
    try {
      // Different connection methods based on wallet type
      switch (passwordInput.walletType) {
        case 'metamask':
          await connectWithMetaMask();
          break;
        case 'phantom':
          await connectWithPhantom();
          break;
        case 'walletconnect':
          await connectWithWalletConnect();
          break;
        case 'trustwallet':
          await connectWithTrustWallet();
          break;
        default:
          throw new Error('Unknown wallet type');
      }
    } catch (error: any) {
      console.error(`Failed to connect ${passwordInput.walletType}:`, error);
      setPasswordError(error.message || `Failed to connect with ${passwordInput.walletType}`);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle different connection methods
  const connectWithMetaMask = async () => {
    try {
      await connectMetaMask();
      setOpen(false);
      setPasswordInput(null);
      toast({
        title: "Wallet Connected",
        description: "MetaMask wallet connected successfully",
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Connection Failed",
        description: error.message || "Failed to connect to MetaMask",
      });
      throw error;
    }
  };

  const connectWithPhantom = async () => {
    try {
      await connectPhantom();
      setOpen(false);
      setPasswordInput(null);
      toast({
        title: "Wallet Connected",
        description: "Phantom wallet connected successfully",
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Connection Failed",
        description: error.message || "Failed to connect to Phantom",
      });
      throw error;
    }
  };

  const connectWithWalletConnect = async () => {
    try {
      await connectWalletConnect();
      setOpen(false);
      setPasswordInput(null);
      toast({
        title: "Wallet Connected",
        description: "WalletConnect connected successfully",
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Connection Failed",
        description: error.message || "Failed to connect with WalletConnect",
      });
      throw error;
    }
  };

  const connectWithTrustWallet = async () => {
    try {
      // Trust wallet can be connected via WalletConnect
      await connectWalletConnect();
      setOpen(false);
      setPasswordInput(null);
      toast({
        title: "Wallet Connected",
        description: "Trust Wallet connected successfully",
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Connection Failed",
        description: error.message || "Failed to connect to Trust Wallet",
      });
      throw error;
    }
  };

  const handleOpenWalletGenerator = () => {
    setActiveTab('create');
    setWalletGenOpen(true);
  };

  const handleWalletCreated = (address: string) => {
    setWalletGenOpen(false);
    setOpen(false);
    toast({
      title: "Wallet Created",
      description: "Your new MoonVault wallet has been created",
    });
  };

  return (
    <>
      <Dialog open={open} onOpenChange={(newOpen) => {
        if (!newOpen) {
          // Reset password input when dialog closes
          setPasswordInput(null);
        }
        setOpen(newOpen);
      }}>
        <DialogTrigger asChild>
          <Button 
            className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
          >
            {status === 'connected' ? 'Connected' : 'Connect Wallet'}
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-center text-xl">
              {passwordInput 
                ? `Enter Wallet Password` 
                : 'Connect Your Wallet'}
            </DialogTitle>
          </DialogHeader>
          
          {passwordInput ? (
            // Password input UI
            <form onSubmit={handlePasswordSubmit} className="space-y-4 py-4">
              <div className="text-center mb-4">
                <Key className="h-12 w-12 mx-auto text-primary mb-3" />
                <h3 className="text-lg font-medium">Unlock Your {
                  passwordInput.walletType === 'metamask' ? 'MetaMask' :
                  passwordInput.walletType === 'phantom' ? 'Phantom' :
                  passwordInput.walletType === 'walletconnect' ? 'WalletConnect' :
                  'Trust Wallet'
                } Wallet</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Enter your wallet password to continue
                </p>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your wallet password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pr-10"
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {passwordError && (
                  <p className="text-sm text-red-500 mt-1">{passwordError}</p>
                )}
              </div>
              
              <Button 
                type="submit" 
                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Connecting...
                  </>
                ) : (
                  'Connect'
                )}
              </Button>
              
              <Button 
                type="button" 
                variant="outline" 
                className="w-full mt-2"
                onClick={() => setPasswordInput(null)}
              >
                Back
              </Button>
            </form>
          ) : (
            // Main wallet selection UI
            <div>
              <Tabs defaultValue="connect" value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid w-full grid-cols-2 mb-4">
                  <TabsTrigger value="connect">Connect</TabsTrigger>
                  <TabsTrigger value="create">Create New</TabsTrigger>
                </TabsList>
              
                <TabsContent value="connect" className="mt-0">
                  <div className="grid gap-4">
                    <Button 
                      variant="outline" 
                      className="flex justify-between items-center w-full p-4 h-auto" 
                      onClick={() => initiatePasswordFlow('metamask')}
                    >
                      <div className="flex items-center">
                        <Coins className="h-6 w-6 text-orange-500 mr-3" />
                        <span>MetaMask</span>
                      </div>
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                    
                    <Button 
                      variant="outline" 
                      className="flex justify-between items-center w-full p-4 h-auto" 
                      onClick={() => initiatePasswordFlow('phantom')}
                    >
                      <div className="flex items-center">
                        <GhostIcon className="h-6 w-6 text-purple-600 mr-3" />
                        <span>Phantom</span>
                      </div>
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                    
                    <Button 
                      variant="outline" 
                      className="flex justify-between items-center w-full p-4 h-auto" 
                      onClick={() => initiatePasswordFlow('walletconnect')}
                    >
                      <div className="flex items-center">
                        <Combine className="h-6 w-6 text-blue-500 mr-3" />
                        <span>WalletConnect</span>
                      </div>
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                    
                    <Button 
                      variant="outline" 
                      className="flex justify-between items-center w-full p-4 h-auto" 
                      onClick={() => initiatePasswordFlow('trustwallet')}
                    >
                      <div className="flex items-center">
                        <Award className="h-6 w-6 text-blue-400 mr-3" />
                        <span>Trust Wallet</span>
                      </div>
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                  
                  <div className="mt-6">
                    <p className="text-sm text-muted-foreground text-center mb-2">
                      New to crypto wallets?
                    </p>
                    <Button 
                      variant="link" 
                      className="w-full text-blue-500" 
                      onClick={() => setActiveTab('create')}
                    >
                      <PlusCircle className="mr-2 h-4 w-4" />
                      Create a MoonVault wallet
                    </Button>
                  </div>
                </TabsContent>
                
                <TabsContent value="create" className="mt-0">
                  <Card>
                    <CardContent className="pt-6">
                      <div className="text-center mb-4">
                        <WalletIcon className="h-12 w-12 mx-auto text-blue-500 mb-3" />
                        <h3 className="text-lg font-medium">Create a MoonVault Wallet</h3>
                        <p className="text-sm text-muted-foreground mt-1">
                          Your keys, your crypto. Create a secure wallet directly in your browser.
                        </p>
                      </div>
                      
                      <div className="space-y-4 mt-6">
                        <div className="flex items-start">
                          <ShieldCheck className="h-5 w-5 text-green-500 mr-3 mt-0.5" />
                          <div>
                            <h4 className="text-sm font-medium">Secure & Private</h4>
                            <p className="text-xs text-muted-foreground">Your private keys never leave your device</p>
                          </div>
                        </div>
                        
                        <div className="flex items-start">
                          <ExternalLink className="h-5 w-5 text-green-500 mr-3 mt-0.5" />
                          <div>
                            <h4 className="text-sm font-medium">Multi-Chain Support</h4>
                            <p className="text-xs text-muted-foreground">Works with Ethereum, Polygon, and BSC</p>
                          </div>
                        </div>
                      </div>
                      
                      <Button 
                        className="w-full mt-6 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                        onClick={handleOpenWalletGenerator}
                      >
                        Create My Wallet
                      </Button>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </div>
          )}
          
          {!passwordInput && (
            <div className="mt-4 text-center text-xs text-muted-foreground">
              By connecting a wallet, you agree to the MoonVault{' '}
              <a href="#" className="underline hover:text-primary">Terms of Service</a>
            </div>
          )}
        </DialogContent>
      </Dialog>
      
      <WalletGenerator
        open={walletGenOpen}
        onClose={() => setWalletGenOpen(false)}
        onWalletCreated={handleWalletCreated}
      />
    </>
  );
}