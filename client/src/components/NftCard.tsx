import { formatDistanceToNow } from "date-fns";
import { Nft } from "@shared/schema";
import { Badge } from "@/components/ui/badge";
import { EthereumLogo } from "@/components/ui/ethereum-logo";

interface NftCardProps {
  nft: Nft;
  onClick: () => void;
}

export default function NftCard({ nft, onClick }: NftCardProps) {
  return (
    <div 
      className="bg-gray-800 border border-gray-700 rounded-xl overflow-hidden cursor-pointer transition-all duration-200 hover:shadow-lg hover:shadow-indigo-500/20 hover:-translate-y-1"
      onClick={onClick}
    >
      <div className="relative">
        <img 
          src={nft.imageUrl} 
          alt={nft.name} 
          className="w-full h-48 object-cover" 
        />
        <div className="absolute top-3 right-3 bg-black bg-opacity-60 rounded-full px-2 py-1 text-xs">
          {nft.tokenId}
        </div>
        {nft.verified && (
          <div className="absolute top-3 left-3">
            <Badge variant="outline" className="bg-indigo-500 bg-opacity-20 border-indigo-500 text-indigo-300 font-normal">
              Verified
            </Badge>
          </div>
        )}
      </div>
      <div className="p-4">
        <div className="flex justify-between items-start mb-2">
          <div>
            <h3 className="font-semibold text-lg">{nft.name}</h3>
            <p className="text-gray-400 text-xs">{nft.collection}</p>
          </div>
          {nft.verified && (
            <div className="bg-indigo-500 bg-opacity-20 rounded-full p-1">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-indigo-300" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
            </div>
          )}
        </div>
        <div className="flex justify-between items-center mt-3 pt-3 border-t border-gray-700">
          <div>
            <p className="text-xs text-gray-400">Current Value</p>
            <div className="flex items-center">
              <EthereumLogo className="mr-1" />
              <p className="font-semibold">{nft.currentValue}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-400">Acquired</p>
            <p className="text-sm">
              {formatDistanceToNow(new Date(nft.acquiredDate), { addSuffix: true })}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
