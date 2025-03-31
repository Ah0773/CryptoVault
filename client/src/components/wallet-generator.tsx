import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { isSecureStorageAvailable } from "@/lib/wallet-generator";
import { useWallet } from "@/lib/wallet";
import { ShieldAlert, Copy } from "lucide-react";

interface WalletGeneratorProps {
  open: boolean;
  onClose: () => void;
  onWalletCreated?: (address: string) => void;
}

export default function WalletGenerator({ open, onClose, onWalletCreated }: WalletGeneratorProps) {
  const { toast } = useToast();
  const { 
    generateNewWallet, 
    importWalletFromMnemonic, 
    importWalletFromPrivateKey 
  } = useWallet();
  
  const [tab, setTab] = useState<"create" | "import">("create");
  const [walletName, setWalletName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [mnemonic, setMnemonic] = useState("");
  const [privateKey, setPrivateKey] = useState("");
  const [agreedToBackup, setAgreedToBackup] = useState(false);
  const [showMnemonic, setShowMnemonic] = useState(false);
  const [generatedMnemonic, setGeneratedMnemonic] = useState("");
  const [generatedAddress, setGeneratedAddress] = useState("");
  const [step, setStep] = useState<"form" | "backup" | "verify">("form");
  const [loading, setLoading] = useState(false);
  
  // Check if secure storage (localStorage) is available
  const secureStorageAvailable = isSecureStorageAvailable();
  
  // Error state
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  // Reset form states
  const resetForm = () => {
    setWalletName("");
    setPassword("");
    setConfirmPassword("");
    setMnemonic("");
    setPrivateKey("");
    setAgreedToBackup(false);
    setShowMnemonic(false);
    setGeneratedMnemonic("");
    setGeneratedAddress("");
    setStep("form");
    setErrors({});
  };
  
  // Handle close
  const handleClose = () => {
    resetForm();
    onClose();
  };
  
  // Validate input
  const validateInput = () => {
    const newErrors: Record<string, string> = {};
    
    // Common validations
    if (!walletName.trim()) {
      newErrors.walletName = "Wallet name is required";
    }
    
    if (password.length < 8) {
      newErrors.password = "Password must be at least 8 characters";
    }
    
    if (password !== confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }
    
    // Tab-specific validations
    if (tab === "import") {
      if (mnemonic.trim() && privateKey.trim()) {
        newErrors.importType = "Please provide either a mnemonic or a private key, not both";
      } else if (!mnemonic.trim() && !privateKey.trim()) {
        newErrors.importType = "Please provide either a mnemonic or a private key";
      } else if (mnemonic.trim() && mnemonic.trim().split(/\s+/).length < 12) {
        newErrors.mnemonic = "Please enter a valid mnemonic phrase (at least 12 words)";
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  // Handle create wallet
  const handleCreateWallet = async () => {
    if (!validateInput()) return;
    
    try {
      setLoading(true);
      
      // Use the wallet context to generate a new wallet
      const address = await generateNewWallet(password, walletName);
      
      // Update states
      setGeneratedAddress(address);
      
      // No need to show backup screen as we're using the WalletContext
      toast({
        title: "Wallet Generated Successfully",
        description: `Address: ${address}`,
      });
      
      // Close the dialog
      handleClose();
      
      // Call the callback
      if (onWalletCreated) {
        onWalletCreated(address);
      }
      
    } catch (error) {
      toast({
        title: "Failed to Create Wallet",
        description: error instanceof Error ? error.message : "An unknown error occurred",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };
  
  // Handle import wallet
  const handleImportWallet = async () => {
    if (!validateInput()) return;
    
    try {
      setLoading(true);
      
      let address;
      if (mnemonic.trim()) {
        // Import from mnemonic using the wallet context
        address = await importWalletFromMnemonic(mnemonic.trim(), password, walletName);
      } else {
        // Import from private key using the wallet context
        address = await importWalletFromPrivateKey(privateKey.trim(), password, walletName);
      }
      
      // Notify success
      toast({
        title: "Wallet Imported Successfully",
        description: `Address: ${address}`,
      });
      
      // Close modal
      handleClose();
      
      // Callback
      if (onWalletCreated) {
        onWalletCreated(address);
      }
      
    } catch (error) {
      toast({
        title: "Failed to Import Wallet",
        description: error instanceof Error ? error.message : "An unknown error occurred",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };
  
  // Render form step
  const renderFormStep = () => (
    <Tabs defaultValue={tab} onValueChange={(value) => setTab(value as "create" | "import")} className="w-full">
      <TabsList className="grid w-full grid-cols-2">
        <TabsTrigger value="create">Create New Wallet</TabsTrigger>
        <TabsTrigger value="import">Import Existing</TabsTrigger>
      </TabsList>
      
      <TabsContent value="create" className="space-y-4 mt-4">
        <div className="space-y-2">
          <Label htmlFor="walletName">Wallet Name</Label>
          <Input
            id="walletName"
            placeholder="My Main Wallet"
            value={walletName}
            onChange={(e) => setWalletName(e.target.value)}
          />
          {errors.walletName && <p className="text-sm text-red-500">{errors.walletName}</p>}
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            type="password"
            placeholder="Minimum 8 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {errors.password && <p className="text-sm text-red-500">{errors.password}</p>}
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="confirmPassword">Confirm Password</Label>
          <Input
            id="confirmPassword"
            type="password"
            placeholder="Re-enter your password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
          {errors.confirmPassword && <p className="text-sm text-red-500">{errors.confirmPassword}</p>}
        </div>
        
        <div className="flex items-center space-x-2 mt-4">
          <Checkbox
            id="termsCreate"
            checked={agreedToBackup}
            onCheckedChange={(checked) => setAgreedToBackup(checked as boolean)}
          />
          <label
            htmlFor="termsCreate"
            className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
          >
            I understand that I need to back up my wallet's mnemonic phrase
          </label>
        </div>
        
        <Button 
          className="w-full mt-4" 
          onClick={handleCreateWallet}
          disabled={loading || !agreedToBackup}
        >
          {loading ? "Creating..." : "Create New Wallet"}
        </Button>
      </TabsContent>
      
      <TabsContent value="import" className="space-y-4 mt-4">
        <div className="space-y-2">
          <Label htmlFor="importWalletName">Wallet Name</Label>
          <Input
            id="importWalletName"
            placeholder="My Imported Wallet"
            value={walletName}
            onChange={(e) => setWalletName(e.target.value)}
          />
          {errors.walletName && <p className="text-sm text-red-500">{errors.walletName}</p>}
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="mnemonic">Mnemonic Phrase (12+ words)</Label>
          <Input
            id="mnemonic"
            placeholder="Enter your seed phrase separated by spaces"
            value={mnemonic}
            onChange={(e) => setMnemonic(e.target.value)}
          />
          {errors.mnemonic && <p className="text-sm text-red-500">{errors.mnemonic}</p>}
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="privateKey">Or Private Key</Label>
          <Input
            id="privateKey"
            placeholder="0x..."
            value={privateKey}
            onChange={(e) => setPrivateKey(e.target.value)}
          />
        </div>
        
        {errors.importType && <p className="text-sm text-red-500">{errors.importType}</p>}
        
        <div className="space-y-2">
          <Label htmlFor="importPassword">Password</Label>
          <Input
            id="importPassword"
            type="password"
            placeholder="Minimum 8 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {errors.password && <p className="text-sm text-red-500">{errors.password}</p>}
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="importConfirmPassword">Confirm Password</Label>
          <Input
            id="importConfirmPassword"
            type="password"
            placeholder="Re-enter your password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
          {errors.confirmPassword && <p className="text-sm text-red-500">{errors.confirmPassword}</p>}
        </div>
        
        <Button 
          className="w-full mt-4" 
          onClick={handleImportWallet}
          disabled={loading}
        >
          {loading ? "Importing..." : "Import Wallet"}
        </Button>
      </TabsContent>
    </Tabs>
  );
  
  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && handleClose()}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>
            {tab === "create" ? "Create New Wallet" : "Import Existing Wallet"}
          </DialogTitle>
          <DialogDescription>
            {!secureStorageAvailable && (
              <div className="bg-red-50 border border-red-200 rounded-md p-3 mt-2 mb-4">
                <p className="text-red-700 text-sm flex items-start">
                  <ShieldAlert className="h-4 w-4 mr-2 mt-0.5 flex-shrink-0" />
                  <span>
                    <strong>Warning:</strong> Secure storage is not available in your browser.
                    Your wallet data will not persist if you clear your browser data.
                  </span>
                </p>
              </div>
            )}
            {tab === "create" 
              ? "Generate a new Ethereum wallet with a secure recovery phrase." 
              : "Import an existing wallet using your mnemonic phrase or private key."}
          </DialogDescription>
        </DialogHeader>
        
        {renderFormStep()}
      </DialogContent>
    </Dialog>
  );
}