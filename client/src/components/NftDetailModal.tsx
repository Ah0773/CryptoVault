import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Nft, Transaction } from "@shared/schema";
import { EthereumLogo } from "@/components/ui/ethereum-logo";
import { useQuery } from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";

interface NftDetailModalProps {
  isOpen: boolean;
  nft: Nft;
  onClose: () => void;
}

export default function NftDetailModal({ isOpen, nft, onClose }: NftDetailModalProps) {
  // Fetch transactions for this NFT
  const { data: transactions, isLoading: txLoading } = useQuery<Transaction[]>({
    queryKey: [`/api/nfts/${nft.id}/transactions`],
    enabled: isOpen,
  });

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[900px] p-0 bg-gray-800 border-gray-700 text-white">
        <div className="md:flex max-h-[80vh] overflow-hidden">
          <div className="md:w-1/2">
            <div className="relative h-80 md:h-full">
              <img 
                src={nft.imageUrl} 
                alt={nft.name} 
                className="w-full h-full object-cover" 
              />
              <Button 
                size="icon" 
                variant="ghost" 
                onClick={onClose} 
                className="absolute top-4 right-4 rounded-full bg-black bg-opacity-50 hover:bg-opacity-70"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </Button>
            </div>
          </div>
          <div className="md:w-1/2 p-6 max-h-[80vh] overflow-auto">
            <div className="flex justify-between items-start">
              <div>
                <Badge className="bg-gray-700 text-xs font-normal">{nft.category}</Badge>
                <h2 className="text-2xl font-bold mt-2">{nft.name}</h2>
                <p className="text-gray-400 mb-4">
                  {nft.collection} • Token ID: {nft.tokenId}
                </p>
              </div>
              {nft.verified && (
                <div className="bg-indigo-500 bg-opacity-20 rounded-full p-1">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-indigo-300" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                </div>
              )}
            </div>
            
            <div className="my-6">
              <p className="text-gray-300">{nft.description}</p>
            </div>
            
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="bg-gray-900 rounded-lg p-3">
                <p className="text-xs text-gray-400">Current Value</p>
                <div className="flex items-center">
                  <EthereumLogo className="mr-1" size={12} />
                  <p className="font-bold text-lg">{nft.currentValue}</p>
                </div>
              </div>
              <div className="bg-gray-900 rounded-lg p-3">
                <p className="text-xs text-gray-400">Last Sale</p>
                <div className="flex items-center">
                  <EthereumLogo className="mr-1" size={12} />
                  <p className="font-bold text-lg">{nft.lastSaleValue || "N/A"}</p>
                </div>
              </div>
            </div>
            
            <div className="border-t border-gray-700 pt-6 mb-6">
              <h3 className="font-medium mb-3">Properties</h3>
              <div className="flex flex-wrap gap-2">
                {nft.properties && Object.entries(nft.properties).map(([key, value]) => (
                  <div key={key} className="bg-indigo-500 bg-opacity-10 border border-indigo-500 border-opacity-30 rounded-lg px-3 py-2 text-sm">
                    <p className="text-xs text-indigo-300 capitalize">{key}</p>
                    <p className="font-medium">{value as string}</p>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="border-t border-gray-700 pt-6">
              <h3 className="font-medium mb-3">History</h3>
              <ScrollArea className="h-40 pr-2">
                {txLoading ? (
                  <div className="space-y-3">
                    <Skeleton className="h-8 w-full" />
                    <Skeleton className="h-8 w-full" />
                    <Skeleton className="h-8 w-full" />
                  </div>
                ) : transactions && transactions.length > 0 ? (
                  <div className="space-y-3">
                    {transactions.map((tx) => (
                      <div key={tx.id} className="flex items-center justify-between text-sm">
                        <div className="flex items-center space-x-3">
                          <div className={`p-1 rounded-full ${getTransactionColor(tx.type)}`}>
                            {getTransactionIcon(tx.type)}
                          </div>
                          <span className="capitalize">{tx.type}</span>
                        </div>
                        <div className="text-right">
                          <div className="flex items-center">
                            <EthereumLogo className="mr-1" size={10} />
                            <p>{tx.value}</p>
                          </div>
                          <p className="text-gray-400">
                            {formatDistanceToNow(new Date(tx.transactionDate), { addSuffix: true })}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-400 text-center py-4">No transaction history found</p>
                )}
              </ScrollArea>
            </div>

            <div className="border-t border-gray-700 pt-6 mt-6">
              <h3 className="font-medium mb-3">Blockchain Details</h3>
              <div className="space-y-2">
                {nft.metadata && Object.entries(nft.metadata).map(([key, value]) => (
                  <div key={key} className="flex justify-between">
                    <span className="text-gray-400 capitalize">{key}:</span>
                    <span>{value as string}</span>
                  </div>
                ))}
                <div className="flex justify-between">
                  <span className="text-gray-400">Acquired:</span>
                  <span>{formatDistanceToNow(new Date(nft.acquiredDate), { addSuffix: true })}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function getTransactionColor(type: string): string {
  switch(type) {
    case 'purchase':
      return 'bg-green-500 bg-opacity-20';
    case 'sale':
      return 'bg-red-500 bg-opacity-20';
    case 'mint':
      return 'bg-purple-500 bg-opacity-20';
    case 'list':
      return 'bg-blue-500 bg-opacity-20';
    default:
      return 'bg-gray-500 bg-opacity-20';
  }
}

function getTransactionIcon(type: string) {
  switch(type) {
    case 'purchase':
      return (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-green-500" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm.707-10.293a1 1 0 00-1.414-1.414l-3 3a1 1 0 000 1.414l3 3a1 1 0 001.414-1.414L9.414 11H13a1 1 0 100-2H9.414l1.293-1.293z" clipRule="evenodd" />
        </svg>
      );
    case 'sale':
      return (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-red-500" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-8.707l-3-3a1 1 0 00-1.414 1.414L10.586 9H7a1 1 0 100 2h3.586l-1.293 1.293a1 1 0 101.414 1.414l3-3a1 1 0 000-1.414z" clipRule="evenodd" />
        </svg>
      );
    case 'mint':
      return (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-purple-500" viewBox="0 0 20 20" fill="currentColor">
          <path d="M11 17a1 1 0 001.447.894l4-2A1 1 0 0017 15V9.236a1 1 0 00-1.447-.894l-4 2a1 1 0 00-.553.894V17zM15.211 6.276a1 1 0 000-1.788l-4.764-2.382a1 1 0 00-.894 0L4.789 4.488a1 1 0 000 1.788l4.764 2.382a1 1 0 00.894 0l4.764-2.382zM4.447 8.342A1 1 0 003 9.236V15a1 1 0 00.553.894l4 2A1 1 0 009 17v-5.764a1 1 0 00-.553-.894l-4-2z" />
        </svg>
      );
    case 'list':
      return (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-blue-500" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
        </svg>
      );
    default:
      return (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-gray-500" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-3a1 1 0 00-.867.5 1 1 0 11-1.731-1A3 3 0 0113 8a3.001 3.001 0 01-2 2.83V11a1 1 0 11-2 0v-1a1 1 0 011-1 1 1 0 100-2zm0 8a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
        </svg>
      );
  }
}
