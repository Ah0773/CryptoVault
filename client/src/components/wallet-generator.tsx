import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { WalletGenerator as WalletGeneratorUtil, isSecureStorageAvailable } from "@/lib/wallet-generator";

interface WalletGeneratorProps {
  open: boolean;
  onClose: () => void;
  onWalletCreated?: (address: string) => void;
}

export default function WalletGenerator({ open, onClose, onWalletCreated }: WalletGeneratorProps) {
  const { toast } = useToast();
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
      } else if (mnemonic.trim() && mnemonic.trim().split(/\\s+/).length < 12) {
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
      
      // Generate a new wallet
      const wallet = WalletGeneratorUtil.generateWallet({
        walletName,
        password
      });
      
      // Update states
      setGeneratedMnemonic(wallet.mnemonic);
      setGeneratedAddress(wallet.publicAddress);
      
      // Move to backup step
      setStep("backup");
      
      // Show success message
      toast({
        title: "Wallet Generated Successfully",
        description: "Please backup your mnemonic phrase securely.",
      });
      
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
      
      let wallet;
      if (mnemonic.trim()) {
        // Import from mnemonic
        wallet = WalletGeneratorUtil.importWalletFromMnemonic(mnemonic.trim(), {
          walletName,
          password
        });
      } else {
        // Import from private key
        wallet = WalletGeneratorUtil.importWalletFromPrivateKey(privateKey.trim(), {
          walletName,
          password
        });
      }
      
      // Notify success
      toast({
        title: "Wallet Imported Successfully",
        description: `Address: ${wallet.publicAddress}`,
      });
      
      // Close modal
      handleClose();
      
      // Callback
      if (onWalletCreated) {
        onWalletCreated(wallet.publicAddress);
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
  
  // Handle mnemonic verification
  const handleVerifyMnemonic = () => {
    setStep("form");
    
    // Close modal
    handleClose();
    
    // Callback
    if (onWalletCreated) {
      onWalletCreated(generatedAddress);
    }
  };
  
  // Copy mnemonic to clipboard
  const copyMnemonicToClipboard = () => {
    navigator.clipboard.writeText(generatedMnemonic);
    toast({
      title: "Copied to Clipboard",
      description: "Keep your mnemonic phrase in a safe place!"
    });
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
  
  // Render backup step
  const renderBackupStep = () => (
    <div className="space-y-4">
      <div className="bg-amber-50 border border-amber-200 rounded-md p-4 mb-4">
        <h4 className="text-amber-800 font-medium mb-2 flex items-center">
          <i className='bx bx-shield-quarter mr-2 text-lg'></i>
          Important Security Notice
        </h4>
        <p className="text-amber-700 text-sm">
          Your mnemonic phrase is the only way to recover your wallet. Write it down and store it in a secure location. Never share it with anyone.
        </p>
      </div>
      
      <div className="border rounded-md p-4 bg-gray-50">
        <div className="flex justify-between items-center mb-2">
          <Label>Your mnemonic phrase (12 words)</Label>
          <Button
            variant="ghost"
            size="sm"
            className="h-8 px-2 text-xs"
            onClick={() => setShowMnemonic(!showMnemonic)}
          >
            {showMnemonic ? "Hide" : "Reveal"}
          </Button>
        </div>
        
        <div className={`bg-white border rounded-md p-3 font-mono text-sm ${showMnemonic ? "" : "blur-sm select-none"}`}>
          {generatedMnemonic}
        </div>
        
        <div className="flex justify-end mt-2">
          <Button
            variant="outline"
            size="sm"
            className="h-8 text-xs"
            onClick={copyMnemonicToClipboard}
          >
            <i className='bx bx-copy mr-1'></i> Copy
          </Button>
        </div>
      </div>
      
      <div className="border rounded-md p-4 bg-gray-50 mt-4">
        <Label className="mb-2 block">Your wallet address</Label>
        <div className="bg-white border rounded-md p-3 font-mono text-sm truncate">
          {generatedAddress}
        </div>
      </div>
      
      <div className="flex items-center space-x-2 mt-6">
        <Checkbox
          id="backupConfirm"
          checked={agreedToBackup}
          onCheckedChange={(checked) => setAgreedToBackup(checked as boolean)}
        />
        <label
          htmlFor="backupConfirm"
          className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
        >
          I have written down my mnemonic phrase and stored it securely
        </label>
      </div>
      
      <div className="flex space-x-3 mt-4">
        <Button variant="outline" onClick={() => setStep("form")} className="flex-1">
          Back
        </Button>
        <Button onClick={handleVerifyMnemonic} disabled={!agreedToBackup} className="flex-1">
          I've Saved My Phrase
        </Button>
      </div>
    </div>
  );
  
  // Render content based on step
  const renderContent = () => {
    switch (step) {
      case "backup":
        return renderBackupStep();
      case "form":
      default:
        return renderFormStep();
    }
  };
  
  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && handleClose()}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>
            {step === "form" 
              ? (tab === "create" ? "Create New Wallet" : "Import Existing Wallet")
              : "Backup Your Wallet"}
          </DialogTitle>
          <DialogDescription>
            {!secureStorageAvailable && (
              <div className="bg-red-50 border border-red-200 rounded-md p-3 mt-2 mb-4">
                <p className="text-red-700 text-sm">
                  <strong>Warning:</strong> Secure storage is not available in your browser.
                  Your wallet data will not persist if you clear your browser data.
                </p>
              </div>
            )}
            {step === "form" 
              ? (tab === "create" 
                ? "Generate a new Ethereum wallet with a secure recovery phrase." 
                : "Import an existing wallet using your mnemonic phrase or private key.")
              : "Please write down your mnemonic phrase in the correct order."}
          </DialogDescription>
        </DialogHeader>
        
        {renderContent()}
      </DialogContent>
    </Dialog>
  );
}