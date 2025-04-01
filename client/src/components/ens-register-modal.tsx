import { useState, useEffect } from "react";
import { useWallet } from "@/lib/wallet";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";

interface EnsRegisterModalProps {
  open: boolean;
  onClose: () => void;
}

export default function EnsRegisterModal({ open, onClose }: EnsRegisterModalProps) {
  const { toast } = useToast();
  const { walletAddress, isEnsNameAvailable, registerEnsName } = useWallet();
  
  const [ensName, setEnsName] = useState("");
  const [isChecking, setIsChecking] = useState(false);
  const [isAvailable, setIsAvailable] = useState<boolean | null>(null);
  const [isRegistering, setIsRegistering] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Clear form on open/close
  useEffect(() => {
    if (open) {
      setEnsName("");
      setIsAvailable(null);
      setError(null);
    }
  }, [open]);
  
  // Normalize ENS name input
  const normalizeEnsName = (input: string) => {
    // Remove spaces and convert to lowercase
    let normalized = input.trim().toLowerCase();
    
    // Remove .eth if present
    if (normalized.endsWith(".eth")) {
      normalized = normalized.slice(0, -4);
    }
    
    return normalized;
  };
  
  // Check if the ENS name is available
  const checkAvailability = async () => {
    if (!ensName) {
      setError("Please enter an ENS name to check");
      return;
    }
    
    const normalizedName = normalizeEnsName(ensName);
    
    if (normalizedName.length < 3) {
      setError("ENS names must be at least 3 characters long");
      return;
    }
    
    try {
      setIsChecking(true);
      setError(null);
      
      const available = await isEnsNameAvailable(normalizedName);
      setIsAvailable(available);
      
      if (!available) {
        setError(`Sorry, ${normalizedName}.eth is already taken`);
      }
    } catch (err) {
      setError("Error checking ENS name availability");
      console.error(err);
    } finally {
      setIsChecking(false);
    }
  };
  
  // Register the ENS name
  const handleRegister = async () => {
    if (!walletAddress || !ensName || !isAvailable) return;
    
    const normalizedName = normalizeEnsName(ensName);
    
    try {
      setIsRegistering(true);
      setError(null);
      
      const success = await registerEnsName(normalizedName, walletAddress);
      
      if (success) {
        toast({
          title: "ENS Name Registered",
          description: `Successfully registered ${normalizedName}.eth`
        });
        onClose();
      } else {
        setError("Failed to register ENS name. Please try again.");
      }
    } catch (err) {
      setError("Error registering ENS name");
      console.error(err);
    } finally {
      setIsRegistering(false);
    }
  };
  
  // Handle input change
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEnsName(e.target.value);
    setIsAvailable(null);
    setError(null);
  };
  
  // Handle form submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isAvailable) {
      handleRegister();
    } else {
      checkAvailability();
    }
  };
  
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Register ENS Name</DialogTitle>
          <DialogDescription>
            Register a custom Ethereum Name Service domain that points to your wallet address.
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="ensName">ENS Name</Label>
            <div className="flex items-center space-x-2">
              <Input
                id="ensName"
                placeholder="yourname"
                value={ensName}
                onChange={handleInputChange}
                disabled={isChecking || isRegistering}
                className="flex-1"
              />
              <span className="text-gray-600">.eth</span>
            </div>
            <p className="text-sm text-gray-500">
              Names must be at least 3 characters long and can contain letters and numbers.
            </p>
          </div>
          
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          
          {isAvailable === true && (
            <Alert variant="default" className="bg-green-50 border-green-200">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-800">
                Great! <strong>{normalizeEnsName(ensName)}.eth</strong> is available for registration.
              </AlertDescription>
            </Alert>
          )}
          
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isChecking || isRegistering}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isChecking || isRegistering || (!isAvailable && isAvailable !== null)}
              className="relative"
            >
              {isChecking ? (
                <>
                  <Loader2 className="animate-spin mr-2 h-4 w-4" />
                  Checking...
                </>
              ) : isRegistering ? (
                <>
                  <Loader2 className="animate-spin mr-2 h-4 w-4" />
                  Registering...
                </>
              ) : isAvailable ? (
                'Register Now'
              ) : (
                'Check Availability'
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}