import { Button } from "@/components/ui/button";
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle,
} from "@/components/ui/dialog";
import { CheckCircle2 } from "lucide-react";
import WalletSafetyChecklist from "@/components/wallet-safety-checklist";

interface WalletConnectionSuccessProps {
  open: boolean;
  onClose: () => void;
  walletAddress: string;
  walletType: 'native' | 'metamask' | 'phantom' | 'other';
}

export default function WalletConnectionSuccess({
  open,
  onClose,
  walletAddress,
  walletType
}: WalletConnectionSuccessProps) {
  const formattedAddress = walletAddress 
    ? `${walletAddress.substring(0, 6)}...${walletAddress.substring(walletAddress.length - 4)}` 
    : '';
    
  const walletTypeDisplay = walletType === 'native' 
    ? 'MoonVault Wallet' 
    : walletType === 'metamask' 
      ? 'MetaMask' 
      : walletType === 'phantom' 
        ? 'Phantom' 
        : 'External Wallet';
  
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <div className="mx-auto p-2 rounded-full bg-green-100 mb-2">
            <CheckCircle2 className="h-8 w-8 text-green-600" />
          </div>
          <DialogTitle className="text-center text-xl">Wallet Connected Successfully</DialogTitle>
          <DialogDescription className="text-center">
            {walletTypeDisplay} ({formattedAddress}) is now connected to MoonVault
          </DialogDescription>
        </DialogHeader>
        
        <div className="py-4">
          <h3 className="text-lg font-medium mb-2">Permissions Granted</h3>
          <WalletSafetyChecklist walletType={walletType} />
        </div>
        
        <DialogFooter>
          <Button 
            onClick={onClose} 
            className="w-full"
          >
            Continue to MoonVault
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}