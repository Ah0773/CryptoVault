import { NftWithCollection } from "@shared/schema";
import { Card, CardContent } from "@/components/ui/card";
import { formatRelativeTime } from "@/lib/nft-data";

interface NftCardProps {
  nft: NftWithCollection;
  onView: () => void;
}

export default function NftCard({ nft, onView }: NftCardProps) {
  return (
    <Card className="overflow-hidden hover:shadow-md transition-shadow duration-300">
      <div className="relative aspect-square">
        <img 
          src={nft.imageUrl} 
          alt={nft.name} 
          className="w-full h-full object-cover"
        />
        <div className="absolute top-3 right-3">
          <span className="bg-white/90 text-xs font-medium px-2 py-1 rounded-full">
            {nft.collection.name}
          </span>
        </div>
      </div>
      <CardContent className="p-4">
        <div className="flex justify-between items-start">
          <div>
            <h4 className="font-display font-bold">{nft.name}</h4>
            <p className="text-sm text-gray-500">Token ID: {nft.tokenId}</p>
          </div>
          <div className="flex items-center">
            <img 
              src="https://upload.wikimedia.org/wikipedia/commons/thumb/0/05/Ethereum_logo_2014.svg/1257px-Ethereum_logo_2014.svg.png" 
              alt="ETH" 
              className="h-4 w-4 mr-1"
            />
            <span className="font-medium">{nft.price}</span>
          </div>
        </div>
        <div className="mt-4 flex justify-between items-center">
          <button 
            className="text-primary text-sm font-medium hover:underline"
            onClick={onView}
          >
            View Details
          </button>
          <div className="flex items-center">
            <button className="text-gray-400 hover:text-gray-600">
              <i className='bx bx-heart'></i>
            </button>
            <button className="text-gray-400 hover:text-gray-600 ml-2">
              <i className='bx bx-share-alt'></i>
            </button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
