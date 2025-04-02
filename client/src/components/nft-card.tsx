import { NftWithCollection } from "@shared/schema";
import { Card, CardContent } from "@/components/ui/card";
import { formatRelativeTime } from "@/lib/nft-data";
import { Heart, Share2, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";

interface NftCardProps {
  nft: NftWithCollection;
  onView: () => void;
}

export default function NftCard({ nft, onView }: NftCardProps) {
  return (
    <Card className="overflow-hidden hover:shadow-md transition-all duration-300 border-border/50 hover:border-border">
      <div className="relative aspect-square">
        <img 
          src={nft.imageUrl} 
          alt={nft.name} 
          className="w-full h-full object-cover"
        />
        <div className="absolute top-3 right-3">
          <span className="bg-card/70 backdrop-blur-sm text-xs font-medium px-2 py-1 rounded-full border border-border/50">
            {nft.collection.name}
          </span>
        </div>
      </div>
      <CardContent className="p-4">
        <div className="flex justify-between items-start">
          <div>
            <h4 className="font-bold">{nft.name}</h4>
            <p className="text-sm text-muted-foreground">Token ID: {nft.tokenId}</p>
          </div>
          <div className="flex items-center">
            <div className="w-5 h-5 rounded-full bg-primary/10 mr-1.5 flex items-center justify-center">
              <span className="text-xs font-bold text-primary">Ξ</span>
            </div>
            <span className="font-medium">{nft.price}</span>
          </div>
        </div>
        <div className="mt-4 flex justify-between items-center">
          <Button 
            variant="ghost" 
            size="sm" 
            className="text-primary font-medium p-0 h-auto hover:bg-transparent hover:underline"
            onClick={onView}
          >
            <ExternalLink className="h-3.5 w-3.5 mr-1.5" />
            View Details
          </Button>
          <div className="flex items-center space-x-2">
            <button className="text-muted-foreground hover:text-primary transition-colors">
              <Heart className="h-4 w-4" />
            </button>
            <button className="text-muted-foreground hover:text-primary transition-colors">
              <Share2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
