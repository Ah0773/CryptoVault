import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { NftWithCollection } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { useWallet } from "@/lib/wallet";
import { Skeleton } from "@/components/ui/skeleton";
import SendNftModal from "./send-nft-modal";
import { 
  Heart, 
  Share2, 
  Link, 
  Globe, 
  FileJson, 
  TrendingUp, 
  SendHorizontal,
  Tag
} from "lucide-react";

interface NftAttributeType {
  trait_type: string;
  value: string;
  rarity?: string;
}

interface NftDetailModalProps {
  nft: NftWithCollection;
  open: boolean;
  onClose: () => void;
}

export default function NftDetailModal({ nft, open, onClose }: NftDetailModalProps) {
  const { walletAddress } = useWallet();
  const [isSendModalOpen, setIsSendModalOpen] = useState(false);
  
  // Get transactions for this NFT
  const { data: transactions = [], isLoading: isLoadingTransactions } = useQuery({
    queryKey: [`/api/nft/${nft.id}/transactions`],
    enabled: open,
  });

  // Calculate acquisition date
  const acquisitionDate = nft.acquiredAt ? new Date(nft.acquiredAt) : null;
  const formattedAcquisitionDate = acquisitionDate 
    ? new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(acquisitionDate)
    : 'Unknown';
  
  // Get attributes from metadata
  const attributes = (() => {
    try {
      if (!nft || !nft.metadata) return [];
      
      // Try to parse metadata if it's a string
      const metadata = typeof nft.metadata === 'string' 
        ? JSON.parse(nft.metadata)
        : nft.metadata;
      
      // Check if attributes exist and are an array
      if (!metadata || !metadata.attributes || !Array.isArray(metadata.attributes)) {
        return [];
      }
      
      // Normalize attribute format
      return metadata.attributes.map((attr) => ({
        trait_type: attr.trait_type || attr.name || 'Property',
        value: String(attr.value || ''),
        rarity: attr.rarity || attr.rarity_percentage 
          ? `${attr.rarity || attr.rarity_percentage}%`
          : undefined
      }));
    } catch (error) {
      console.error('Error parsing NFT attributes:', error);
      return [];
    }
  })();
  
  return (
    <div>
      <Dialog open={open} onOpenChange={(open) => !open && onClose()}>
        <DialogContent className="max-w-4xl w-full max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold">NFT Details</DialogTitle>
          </DialogHeader>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <div className="bg-card/50 rounded-xl overflow-hidden border border-border/50">
                <img 
                  src={nft.imageUrl} 
                  alt={nft.name} 
                  className="w-full h-auto"
                />
              </div>
              
              <div className="mt-6 glass-card rounded-xl p-4">
                <h4 className="font-medium mb-3">Provenance</h4>
                <div className="space-y-2">
                  <div className="flex items-center">
                    <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center">
                      <Link className="h-3.5 w-3.5 text-primary" />
                    </div>
                    <a href="#" className="ml-2 text-sm text-primary hover:underline">View on Etherscan</a>
                  </div>
                  <div className="flex items-center">
                    <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center">
                      <Globe className="h-3.5 w-3.5 text-primary" />
                    </div>
                    <a href="#" className="ml-2 text-sm text-primary hover:underline">View on OpenSea</a>
                  </div>
                  <div className="flex items-center">
                    <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center">
                      <FileJson className="h-3.5 w-3.5 text-primary" />
                    </div>
                    <a href="#" className="ml-2 text-sm text-primary hover:underline">IPFS Metadata</a>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <span className="bg-card/70 text-xs font-medium px-2 py-1 rounded-full border border-border/50">
                    {nft.collection.name}
                  </span>
                  <h2 className="mt-2 text-2xl font-bold">{nft.name}</h2>
                </div>
                <div className="flex items-center space-x-2">
                  <button className="text-muted-foreground hover:text-primary transition-colors p-2 rounded-full">
                    <Heart className="h-4 w-4" />
                  </button>
                  <button className="text-muted-foreground hover:text-primary transition-colors p-2 rounded-full">
                    <Share2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="mb-6">
                <div className="flex items-center mb-2">
                  <div className={`h-6 w-6 rounded-full ${walletAddress ? 'bg-gradient-to-r from-primary/70 to-primary' : 'bg-muted'} mr-2`}></div>
                  <p className="text-sm">Owned by <span className="font-medium">you</span></p>
                </div>
                <p className="text-sm text-muted-foreground">Acquired on {formattedAcquisitionDate}</p>
              </div>

              <div className="glass-card rounded-xl p-4 mb-6">
                <div className="flex justify-between items-center mb-3">
                  <h4 className="font-medium">Current Value</h4>
                  <span className="text-xs text-muted-foreground">Last updated 2 days ago</span>
                </div>
                <div className="flex items-center">
                  <div className="w-6 h-6 rounded-full bg-primary/10 mr-2 flex items-center justify-center">
                    <span className="text-xs font-bold text-primary">Ξ</span>
                  </div>
                  <span className="text-2xl font-bold">{nft.price} ETH</span>
                  <span className="ml-2 text-sm text-muted-foreground">($124,523.50)</span>
                </div>
                <div className="mt-2 flex items-center text-green-500 text-sm">
                  <TrendingUp className="h-3.5 w-3.5 mr-1" />
                  <span>+12.4% from purchase price</span>
                </div>
              </div>

              {nft.description && (
                <div className="mb-6">
                  <h4 className="font-medium mb-3">Description</h4>
                  <p className="text-sm text-muted-foreground">{nft.description}</p>
                </div>
              )}

              {attributes.length > 0 && (
                <div className="mb-6">
                  <h4 className="font-medium mb-3">Properties</h4>
                  <div className="grid grid-cols-3 gap-3">
                    {attributes.map((attr, index) => (
                      <div key={index} className="bg-primary/10 rounded-lg p-3 text-center">
                        <p className="text-xs text-primary font-medium uppercase">{attr.trait_type}</p>
                        <p className="text-sm font-medium mt-1">{attr.value}</p>
                        {attr.rarity && (
                          <p className="text-xs text-muted-foreground mt-1">{attr.rarity} have this trait</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <div className="flex space-x-3">
                  <Button 
                    className="flex-1 flex items-center justify-center"
                    onClick={() => setIsSendModalOpen(true)}
                  >
                    <SendHorizontal className="h-4 w-4 mr-2" />
                    Send NFT
                  </Button>
                  <Button variant="outline" className="flex-1 flex items-center justify-center">
                    <Tag className="h-4 w-4 mr-2" />
                    List for Sale
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
      
      <SendNftModal
        nft={nft}
        open={isSendModalOpen}
        onClose={() => setIsSendModalOpen(false)}
        onSend={async (recipient) => {
          // Here you would implement the actual sending of the NFT
          // using a blockchain transaction
          console.log(`Sending NFT ${nft.id} to ${recipient}`);
          
          // For demo purposes, we'll just delay to simulate a transaction
          await new Promise(resolve => setTimeout(resolve, 2000));
          
          // Close the send modal after the "transaction" is complete
          setIsSendModalOpen(false);
        }}
      />
    </div>
  );
}