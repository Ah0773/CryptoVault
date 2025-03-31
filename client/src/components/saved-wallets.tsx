import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { useWallet } from "@/lib/wallet";
import { WalletGenerator } from "@/lib/wallet-generator";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Wallet, LockKeyhole } from 'lucide-react';

interface SavedWalletProps {
  open: boolean;
  onClose: () => void;
}

interface StoredWalletInfo {
  address: string;
  name?: string;
  createdAt: string;
}

export default function SavedWallets({ open, onClose }: SavedWalletProps) {
  const [savedWallets, setSavedWallets] = useState<StoredWalletInfo[]>([]);
  const [selectedWallet, setSelectedWallet] = useState<string | null>(null);
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const { connect } = useWallet();
  const { toast } = useToast();
  
  // Load stored wallets on component mount
  useEffect(() => {
    if (open) {
      try {
        const walletList = WalletGenerator.getWalletList();
        setSavedWallets(walletList);
      } catch (err) {
        console.error('Failed to load wallet list:', err);
        setError('Failed to load saved wallets');
      }
    }
  }, [open]);
  
  // Reset form state when dialog closes
  useEffect(() => {
    if (!open) {
      setSelectedWallet(null);
      setPassword('');
      setError(null);
    }
  }, [open]);
  
  const handleWalletSelect = (address: string) => {
    setSelectedWallet(address);
    setError(null);
  };
  
  const handleUnlock = async () => {
    if (!selectedWallet) {
      setError('Please select a wallet first');
      return;
    }
    
    if (!password) {
      setError('Password is required');
      return;
    }
    
    setIsLoading(true);
    setError(null);
    
    try {
      // Try to decrypt the wallet with the provided password
      const wallet = WalletGenerator.getWallet(selectedWallet, password);
      
      // Connect to the wallet
      await connect(wallet.publicAddress);
      
      toast({
        title: "Wallet Unlocked",
        description: `Successfully connected to ${wallet.walletName || 'your wallet'}`
      });
      
      onClose();
    } catch (err) {
      console.error('Failed to unlock wallet:', err);
      setError(err instanceof Error ? err.message : 'Failed to unlock wallet');
    } finally {
      setIsLoading(false);
    }
  };
  
  if (!open) return null;
  
  return (
    <Card className="w-[350px] max-h-[500px] fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-50 shadow-lg">
      <CardHeader>
        <CardTitle className="text-xl">Your Saved Wallets</CardTitle>
        <CardDescription>
          Select a wallet and enter your password to unlock it
        </CardDescription>
      </CardHeader>
      
      <CardContent>
        {savedWallets.length === 0 ? (
          <div className="text-center py-6 text-muted-foreground">
            <p>No saved wallets found.</p>
            <p className="text-sm mt-2">Create or import a wallet first.</p>
          </div>
        ) : (
          <>
            <ScrollArea className="h-[180px] rounded-md border p-2 mb-4">
              <div className="space-y-2">
                {savedWallets.map((wallet) => (
                  <div
                    key={wallet.address}
                    className={`flex items-center p-2 rounded-md cursor-pointer transition-colors ${
                      selectedWallet === wallet.address
                        ? 'bg-primary/10 border border-primary/50'
                        : 'hover:bg-muted'
                    }`}
                    onClick={() => handleWalletSelect(wallet.address)}
                  >
                    <div className="mr-3 p-2 rounded-full bg-primary/10">
                      <Wallet className="h-4 w-4 text-primary" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium">{wallet.name || 'Unnamed Wallet'}</p>
                      <p className="text-xs text-muted-foreground">{wallet.address.slice(0, 10)}...{wallet.address.slice(-8)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
            
            <div className="space-y-3">
              <div className="space-y-1">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your wallet password"
                    className="pr-10"
                    disabled={!selectedWallet || isLoading}
                  />
                  <LockKeyhole className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                </div>
              </div>
              
              {error && (
                <p className="text-sm text-destructive">{error}</p>
              )}
            </div>
          </>
        )}
      </CardContent>
      
      <CardFooter className="flex justify-between">
        <Button variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button 
          onClick={handleUnlock} 
          disabled={!selectedWallet || !password || isLoading}
          className="relative"
        >
          {isLoading ? (
            <>
              <span className="opacity-0">Unlock</span>
              <span className="absolute inset-0 flex items-center justify-center">
                <svg className="animate-spin h-5 w-5 text-current" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              </span>
            </>
          ) : "Unlock Wallet"}
        </Button>
      </CardFooter>
    </Card>
  );
}