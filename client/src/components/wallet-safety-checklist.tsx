import { Check, X, AlertCircle, ShieldCheck } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

interface WalletSafetyChecklistProps {
  walletType?: 'native' | 'metamask' | 'phantom' | 'other';
}

export default function WalletSafetyChecklist({ walletType = 'other' }: WalletSafetyChecklistProps) {
  // Determine what permissions are granted based on wallet type
  const isMetamask = walletType === 'metamask';
  const isPhantom = walletType === 'phantom';
  const isNative = walletType === 'native';
  
  return (
    <div className="space-y-4">
      <Alert variant="default" className="bg-primary/10 border-primary/30">
        <ShieldCheck className="h-4 w-4 text-primary" />
        <AlertTitle>Wallet Safety Check</AlertTitle>
        <AlertDescription>
          Understanding what happens when you connect your wallet to MoonVault
        </AlertDescription>
      </Alert>
      
      <div className="space-y-3">
        <div className="flex items-start">
          <div className="mr-2 mt-0.5">
            <Check className="h-5 w-5 text-green-500" />
          </div>
          <div>
            <p className="font-medium">MoonVault can view your wallet address</p>
            <p className="text-sm text-gray-500">This allows us to display your NFTs and balance</p>
          </div>
        </div>
        
        <div className="flex items-start">
          <div className="mr-2 mt-0.5">
            <Check className="h-5 w-5 text-green-500" />
          </div>
          <div>
            <p className="font-medium">MoonVault can request approval for transactions</p>
            <p className="text-sm text-gray-500">You will always need to confirm before any transaction is sent</p>
          </div>
        </div>
        
        <div className="flex items-start">
          <div className="mr-2 mt-0.5">
            <Check className="h-5 w-5 text-green-500" />
          </div>
          <div>
            <p className="font-medium">Smart contract interactions are verified</p>
            <p className="text-sm text-gray-500">Our contracts have been audited for security</p>
          </div>
        </div>
        
        <div className="flex items-start">
          <div className="mr-2 mt-0.5">
            {isNative ? (
              <Check className="h-5 w-5 text-green-500" />
            ) : (
              <X className="h-5 w-5 text-red-500" />
            )}
          </div>
          <div>
            <p className="font-medium">Your private keys {isNative ? 'remain encrypted locally' : 'are not accessible to MoonVault'}</p>
            <p className="text-sm text-gray-500">
              {isNative 
                ? 'Native wallets encrypt your keys and never expose them online' 
                : 'Your wallet provider maintains control of your private keys'}
            </p>
          </div>
        </div>
        
        <div className="flex items-start">
          <div className="mr-2 mt-0.5">
            <X className="h-5 w-5 text-red-500" />
          </div>
          <div>
            <p className="font-medium">MoonVault cannot send transactions without your approval</p>
            <p className="text-sm text-gray-500">We will never automatically sign or send transactions</p>
          </div>
        </div>
        
        <div className="flex items-start">
          <div className="mr-2 mt-0.5">
            <X className="h-5 w-5 text-red-500" />
          </div>
          <div>
            <p className="font-medium">MoonVault cannot access other accounts or apps</p>
            <p className="text-sm text-gray-500">Connection is limited to MoonVault only</p>
          </div>
        </div>
      </div>
      
      <Separator />
      
      <div className="pt-2 text-sm text-gray-500">
        <p className="flex items-center">
          <AlertCircle className="h-4 w-4 mr-2 text-amber-500" />
          Always review transaction details before signing
        </p>
      </div>
    </div>
  );
}