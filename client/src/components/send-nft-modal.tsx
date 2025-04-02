import { useState, useEffect } from "react";
import { Loader2, SendHorizontal, CheckCircle, XCircle, Search } from "lucide-react";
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
import ethUtils from "@/lib/eth-utils";
const { validateAndResolveAddress, shortenAddress } = ethUtils;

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
          <DialogTitle className="flex items-center">
            <SendHorizontal className="h-5 w-5 mr-2 text-primary" />
            Send NFT
          </DialogTitle>
          <DialogDescription>
            Send your NFT to another wallet address or ENS name
          </DialogDescription>
        </DialogHeader>
        
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="recipient" className="flex items-center">
              Recipient Address or ENS Name
            </Label>
            <div className="relative">
              <Input
                id="recipient"
                placeholder="0x... or name.eth"
                value={recipient}
                onChange={(e) => handleRecipientChange(e.target.value)}
                disabled={isSending}
                className="pl-9"
              />
              <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">
                <Search className="h-4 w-4" />
              </div>
            </div>
            
            {isResolving && (
              <div className="flex items-center text-sm text-muted-foreground">
                <Loader2 className="h-3 w-3 mr-2 animate-spin" />
                Resolving address...
              </div>
            )}
            
            {resolvedAddress && !isResolving && (
              <div className="text-sm text-green-500 flex items-center">
                <CheckCircle className="h-3.5 w-3.5 mr-2" />
                Resolved: {shortenAddress(resolvedAddress)}
              </div>
            )}
            
            {error && (
              <div className="text-sm text-destructive flex items-center">
                <XCircle className="h-3.5 w-3.5 mr-2" />
                {error}
              </div>
            )}
          </div>
          
          <div className="grid gap-2">
            <Label>NFT Details</Label>
            <div className="glass-card flex items-center space-x-3 rounded-lg p-3">
              <div 
                className="h-14 w-14 rounded-md bg-cover bg-center border border-border/50 overflow-hidden"
                style={{ backgroundImage: `url(${nft.imageUrl})` }}
              />
              <div>
                <div className="font-medium text-sm">{nft.name}</div>
                <div className="text-xs text-muted-foreground">{nft.collection.name}</div>
                <div className="mt-1 text-xs bg-primary/10 rounded px-2 py-0.5 inline-block text-primary">
                  Token ID: {nft.tokenId}
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <DialogFooter>
          <Button 
            variant="outline" 
            onClick={onClose}
            disabled={isSending}
            className="w-full sm:w-auto"
          >
            Cancel
          </Button>
          <Button 
            onClick={handleSend}
            disabled={!resolvedAddress || isSending || isResolving}
            className="w-full sm:w-auto"
          >
            {isSending ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Sending...
              </>
            ) : (
              <>
                <SendHorizontal className="h-4 w-4 mr-2" />
                Send NFT
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}