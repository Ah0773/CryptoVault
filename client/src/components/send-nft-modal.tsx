import { useState, useEffect } from "react";
import { Loader2 } from "lucide-react";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { NftWithCollection } from "@shared/schema";
import { validateAndResolveAddress, shortenAddress } from "@/lib/eth-utils";

interface SendNftModalProps {
  nft: NftWithCollection;
  open: boolean;
  onClose: () => void;
  onSend: (recipient: string) => Promise<void>;
}

export default function SendNftModal({ nft, open, onClose, onSend }: SendNftModalProps) {
  const [recipient, setRecipient] = useState("");
  const [resolvedAddress, setResolvedAddress] = useState<string | null>(null);
  const [isResolving, setIsResolving] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState("");
  const { toast } = useToast();

  // Reset state when modal opens
  useEffect(() => {
    if (open) {
      setRecipient("");
      setResolvedAddress(null);
      setError("");
      setIsResolving(false);
      setIsSending(false);
    }
  }, [open]);

  // Function to handle input change with ENS resolution
  const handleRecipientChange = (value: string) => {
    setRecipient(value);
    setError("");
    setResolvedAddress(null);
    
    // If input is empty, don't try to resolve
    if (!value.trim()) return;
    
    // If input looks like it might be an ENS name or Ethereum address, try to resolve it
    if (value.includes('.') || value.startsWith('0x')) {
      resolveAddressFromInput(value);
    }
  };

  // Function to resolve an ENS name or validate an Ethereum address
  const resolveAddressFromInput = async (input: string) => {
    setIsResolving(true);
    try {
      const resolved = await validateAndResolveAddress(input);
      setResolvedAddress(resolved);
      if (!resolved) {
        setError("Invalid address or ENS name");
      }
    } catch (error) {
      console.error("Error resolving address:", error);
      setError("Failed to resolve address");
    } finally {
      setIsResolving(false);
    }
  };

  // Handle the send action
  const handleSend = async () => {
    if (!resolvedAddress) {
      setError("Please enter a valid address or ENS name");
      return;
    }

    setIsSending(true);
    try {
      await onSend(resolvedAddress);
      toast({
        title: "NFT Sent Successfully",
        description: `${nft.name} has been sent to ${recipient}`,
      });
      onClose();
    } catch (error) {
      console.error("Error sending NFT:", error);
      setError("Failed to send NFT. Please try again.");
      toast({
        title: "Transaction Failed",
        description: "There was an error sending your NFT",
        variant: "destructive",
      });
    } finally {
      setIsSending(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">Send NFT</DialogTitle>
          <DialogDescription>
            Send your NFT to another wallet address or ENS name
          </DialogDescription>
        </DialogHeader>
        
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="recipient">Recipient Address or ENS Name</Label>
            <Input
              id="recipient"
              placeholder="0x... or name.eth"
              value={recipient}
              onChange={(e) => handleRecipientChange(e.target.value)}
              disabled={isSending}
              className="border-border/50 focus:border-primary"
            />
            
            {isResolving && (
              <div className="flex items-center text-sm text-muted-foreground">
                <Loader2 className="h-3 w-3 mr-2 animate-spin" />
                Resolving address...
              </div>
            )}
            
            {resolvedAddress && !isResolving && (
              <div className="text-sm text-green-500">
                Resolved: {shortenAddress(resolvedAddress)}
              </div>
            )}
            
            {error && (
              <div className="text-sm text-destructive">
                {error}
              </div>
            )}
          </div>
          
          <div className="grid gap-2">
            <Label>NFT Details</Label>
            <div className="flex items-center space-x-3 glass-card rounded-md p-3">
              <div 
                className="h-12 w-12 rounded-md bg-cover bg-center border border-border/50" 
                style={{ backgroundImage: `url(${nft.imageUrl})` }}
              />
              <div>
                <div className="font-semibold">{nft.name}</div>
                <div className="text-sm text-muted-foreground">{nft.collection.name}</div>
              </div>
            </div>
          </div>
        </div>
        
        <DialogFooter>
          <Button 
            variant="outline" 
            onClick={onClose}
            disabled={isSending}
          >
            Cancel
          </Button>
          <Button 
            onClick={handleSend}
            disabled={!resolvedAddress || isSending || isResolving}
          >
            {isSending ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Sending...
              </>
            ) : "Send NFT"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}