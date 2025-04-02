import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent } from '@/components/ui/card';
import { 
  Wallet as WalletIcon, 
  PlusCircle, 
  ShieldCheck, 
  ExternalLink, 
  ChevronRight,
  Coins,
  GhostIcon,
  Combine,
  Award
} from 'lucide-react';
import { useWallet } from '../lib/wallet';
import WalletGenerator from './wallet-generator';
import { useToast } from '@/hooks/use-toast';

export default function ImprovedWalletConnector() {
  const [open, setOpen] = useState(false);
  const [walletGenOpen, setWalletGenOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('connect');
  const { status, connectMetaMask, connectPhantom, connectWalletConnect } = useWallet();
  const { toast } = useToast();

  // Handle different connection methods
  const handleMetaMaskConnect = async () => {
    try {
      await connectMetaMask();
      setOpen(false);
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
    }
  };

  const handlePhantomConnect = async () => {
    try {
      await connectPhantom();
      setOpen(false);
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
    }
  };

  const handleWalletConnectConnect = async () => {
    try {
      await connectWalletConnect();
      setOpen(false);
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
    }
  };

  const handleTrustWalletConnect = async () => {
    try {
      // Trust wallet can be connected via WalletConnect
      await connectWalletConnect();
      setOpen(false);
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
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button 
            className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
          >
            {status === 'connected' ? 'Connected' : 'Connect Wallet'}
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-center text-xl">Connect Your Wallet</DialogTitle>
          </DialogHeader>
          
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
                  onClick={handleMetaMaskConnect}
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
                  onClick={handlePhantomConnect}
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
                  onClick={handleWalletConnectConnect}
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
                  onClick={handleTrustWalletConnect}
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
          
          <div className="mt-4 text-center text-xs text-muted-foreground">
            By connecting a wallet, you agree to the MoonVault{' '}
            <a href="#" className="underline hover:text-primary">Terms of Service</a>
          </div>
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