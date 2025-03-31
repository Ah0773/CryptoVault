import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { NftWithCollection } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { getNftAttributes, formatRelativeTime, formatShortAddress } from "@/lib/nft-data";
import { useWallet } from "@/lib/wallet.tsx";
import { Skeleton } from "@/components/ui/skeleton";
import SendNftModal from "./send-nft-modal";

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
  const attributes = getNftAttributes(nft);
  
  return (
    <div>
      <Dialog open={open} onOpenChange={(open) => !open && onClose()}>
        <DialogContent className="max-w-4xl w-full max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-display font-bold">NFT Details</DialogTitle>
          </DialogHeader>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <div className="bg-gray-100 rounded-xl overflow-hidden">
                <img 
                  src={nft.imageUrl} 
                  alt={nft.name} 
                  className="w-full h-auto"
                />
              </div>
              
              <div className="mt-6 bg-gray-50 rounded-xl p-4">
                <h4 className="font-medium text-gray-900 mb-3">Provenance</h4>
                <div className="space-y-2">
                  <div className="flex items-center">
                    <div className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center">
                      <i className="bx bx-link text-sm text-gray-500"></i>
                    </div>
                    <a href="#" className="ml-2 text-sm text-primary hover:underline">View on Etherscan</a>
                  </div>
                  <div className="flex items-center">
                    <div className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center">
                      <i className="bx bx-globe text-sm text-gray-500"></i>
                    </div>
                    <a href="#" className="ml-2 text-sm text-primary hover:underline">View on OpenSea</a>
                  </div>
                  <div className="flex items-center">
                    <div className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center">
                      <i className="bx bx-file text-sm text-gray-500"></i>
                    </div>
                    <a href="#" className="ml-2 text-sm text-primary hover:underline">IPFS Metadata</a>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <span className="bg-gray-100 text-xs font-medium px-2 py-1 rounded-full">
                    {nft.collection.name}
                  </span>
                  <h2 className="mt-2 font-display text-2xl font-bold">{nft.name}</h2>
                </div>
                <div className="flex items-center space-x-2">
                  <button className="text-gray-400 hover:text-gray-600 p-2">
                    <i className="bx bx-heart"></i>
                  </button>
                  <button className="text-gray-400 hover:text-gray-600 p-2">
                    <i className="bx bx-share-alt"></i>
                  </button>
                </div>
              </div>

              <div className="mb-6">
                <div className="flex items-center mb-2">
                  <div className={`h-6 w-6 rounded-full bg-${walletAddress ? 'gradient-to-r from-purple-400 to-pink-400' : 'gray-200'} mr-2`}></div>
                  <p className="text-sm">Owned by <span className="font-medium">you</span></p>
                </div>
                <p className="text-sm text-gray-500">Acquired on {formattedAcquisitionDate}</p>
              </div>

              <div className="bg-gray-50 rounded-xl p-4 mb-6">
                <div className="flex justify-between items-center mb-3">
                  <h4 className="font-medium text-gray-900">Current Value</h4>
                  <span className="text-xs text-gray-500">Last updated 2 days ago</span>
                </div>
                <div className="flex items-center">
                  <img 
                    src="https://upload.wikimedia.org/wikipedia/commons/thumb/0/05/Ethereum_logo_2014.svg/1257px-Ethereum_logo_2014.svg.png" 
                    alt="ETH" 
                    className="h-6 w-6 mr-2"
                  />
                  <span className="text-2xl font-display font-bold">{nft.price} ETH</span>
                  <span className="ml-2 text-sm text-gray-500">($124,523.50)</span>
                </div>
                <div className="mt-2 flex items-center text-success text-sm">
                  <i className="bx bx-up-arrow-alt"></i>
                  <span className="ml-1">+12.4% from purchase price</span>
                </div>
              </div>

              {nft.description && (
                <div className="mb-6">
                  <h4 className="font-medium text-gray-900 mb-3">Description</h4>
                  <p className="text-sm text-gray-600">{nft.description}</p>
                </div>
              )}

              {attributes.length > 0 && (
                <div className="mb-6">
                  <h4 className="font-medium text-gray-900 mb-3">Properties</h4>
                  <div className="grid grid-cols-3 gap-3">
                    {attributes.map((attr, index) => (
                      <div key={index} className="bg-primary/10 rounded-lg p-3 text-center">
                        <p className="text-xs text-primary font-medium uppercase">{attr.trait_type}</p>
                        <p className="text-sm font-medium mt-1">{attr.value}</p>
                        {attr.rarity && (
                          <p className="text-xs text-gray-500 mt-1">{attr.rarity} have this trait</p>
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
                    <i className="bx bx-transfer-alt mr-2"></i>
                    Send NFT
                  </Button>
                  <Button variant="outline" className="flex-1 flex items-center justify-center">
                    <i className="bx bx-list-ul mr-2"></i>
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