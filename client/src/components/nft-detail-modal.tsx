import { Nft } from "@shared/schema";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useTransactions } from "@/hooks/use-transactions";

interface NFTDetailModalProps {
  nft: Nft;
  onClose: () => void;
  onToggleFavorite: (id: number) => void;
}

export default function NFTDetailModal({ nft, onClose, onToggleFavorite }: NFTDetailModalProps) {
  const { 
    getTransactionsForNft, 
    formatTransactionTime, 
    getTransactionTypeInfo 
  } = useTransactions();
  
  const { data: transactions = [] } = getTransactionsForNft(nft.id);
  
  return (
    <Dialog open={true} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-3xl p-0 overflow-auto max-h-[90vh]">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6">
          <div className="md:col-span-1">
            <div className="relative">
              {nft.mediaType === 'video' ? (
                <div className="w-full aspect-square flex items-center justify-center bg-gray-800 rounded-lg">
                  <i className="fas fa-film text-5xl text-white"></i>
                </div>
              ) : (
                <img src={nft.imageUrl} alt={nft.name} className="w-full rounded-lg" />
              )}
              <div className="absolute top-2 right-2 bg-white/90 px-2 py-1 rounded-full text-xs font-medium">
                #{nft.tokenId}
              </div>
            </div>
          </div>
          
          <div className="md:col-span-1">
            <h2 className="text-2xl font-bold">{nft.name}</h2>
            <p className="text-gray-600 mt-1">{nft.collection}</p>
            
            <div className="flex items-center mt-4">
              {/* Just a placeholder image for now */}
              <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center">
                <i className="fas fa-user text-gray-500"></i>
              </div>
              <div className="ml-2">
                <span className="text-xs text-gray-600">Created by</span>
                <p className="font-medium">{nft.creatorName}</p>
              </div>
            </div>
            
            <div className="mt-6">
              <h3 className="font-semibold">Current Price</h3>
              <div className="flex items-center mt-1">
                <i className="fab fa-ethereum text-gray-800 mr-2"></i>
                <span className="text-2xl font-bold">{nft.price} ETH</span>
                <span className="ml-2 text-gray-600">(${nft.priceUsd})</span>
              </div>
            </div>
            
            {nft.description && (
              <div className="mt-6">
                <h3 className="font-semibold">Description</h3>
                <p className="mt-1 text-gray-700">{nft.description}</p>
              </div>
            )}
            
            <div className="mt-6">
              <h3 className="font-semibold">Details</h3>
              <div className="mt-2 grid grid-cols-2 gap-4">
                <div>
                  <span className="text-sm text-gray-600">Contract Address</span>
                  <p className="font-mono text-sm truncate">{nft.contractAddress}</p>
                </div>
                <div>
                  <span className="text-sm text-gray-600">Token ID</span>
                  <p className="font-mono text-sm">{nft.tokenId}</p>
                </div>
                <div>
                  <span className="text-sm text-gray-600">Token Standard</span>
                  <p className="text-sm">{nft.tokenStandard}</p>
                </div>
                <div>
                  <span className="text-sm text-gray-600">Blockchain</span>
                  <p className="text-sm">{nft.blockchain}</p>
                </div>
              </div>
            </div>
            
            {nft.properties && (
              <div className="mt-6">
                <h3 className="font-semibold">Properties</h3>
                <div className="mt-2 flex flex-wrap gap-2">
                  {Object.entries(nft.properties as Record<string, string>).map(([key, value]) => (
                    <div key={key} className="bg-purple-100 rounded-lg px-3 py-1">
                      <span className="text-xs text-gray-600">{key}</span>
                      <p className="text-sm font-medium text-purple-700">{value}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            <div className="mt-8 flex space-x-3">
              <Button className="flex-1">
                Transfer NFT
              </Button>
              <Button 
                variant="outline" 
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleFavorite(nft.id);
                }}
              >
                <i className={`${nft.favorite ? 'fas' : 'far'} fa-heart`}></i>
              </Button>
              <Button variant="outline">
                <i className="fas fa-share-alt"></i>
              </Button>
            </div>
          </div>
        </div>
        
        <div className="border-t border-gray-200 p-6">
          <h3 className="font-semibold mb-4">Transaction History</h3>
          <div className="space-y-4">
            {transactions.length > 0 ? (
              transactions.map((tx) => {
                const { icon, bgColor } = getTransactionTypeInfo(tx.type);
                return (
                  <div key={tx.id} className="flex items-start">
                    <div className={`${bgColor} p-2 rounded-full mr-3`}>
                      <i className={`fas fa-${icon} text-gray-600`}></i>
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between">
                        <p className="font-medium">{tx.type.charAt(0).toUpperCase() + tx.type.slice(1)}</p>
                        <span className="text-sm text-gray-500">{formatTransactionTime(tx.timestamp)}</span>
                      </div>
                      {tx.fromAddress && tx.toAddress && (
                        <p className="text-sm text-gray-600 mt-1">
                          From <span className="font-mono">{tx.fromAddress.slice(0, 6)}...{tx.fromAddress.slice(-4)}</span> to <span className="font-mono">{tx.toAddress.slice(0, 6)}...{tx.toAddress.slice(-4)}</span>
                        </p>
                      )}
                      {tx.price && (
                        <p className="text-sm text-gray-600 mt-1">
                          {tx.type === 'purchase' ? 'Sold for ' : ''}{tx.price} ETH {tx.priceUsd ? `($${tx.priceUsd})` : ''}
                        </p>
                      )}
                      {!tx.fromAddress && tx.toAddress && (
                        <p className="text-sm text-gray-600 mt-1">
                          By <span className="font-mono">{tx.toAddress.slice(0, 6)}...{tx.toAddress.slice(-4)}</span>
                        </p>
                      )}
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="text-gray-500 text-center py-4">No transaction history available</p>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
