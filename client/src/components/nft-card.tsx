import { NftWithCollection } from "@shared/schema";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Heart, ExternalLink, Eye } from "lucide-react";

interface NftCardProps {
  nft: NftWithCollection;
  onView: () => void;
}

export default function NftCard({ nft, onView }: NftCardProps) {
  return (
    <Card className="overflow-hidden hover:shadow-md transition-all duration-300 group">
      <div className="relative aspect-square">
        <img 
          src={nft.imageUrl} 
          alt={nft.name} 
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <div className="absolute top-3 right-3">
          <span className="bg-card/90 text-xs font-medium px-2 py-1 rounded-full border border-border/50">
            {nft.collection.name}
          </span>
        </div>
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300 flex items-center justify-center opacity-0 group-hover:opacity-100">
          <Button variant="secondary" size="sm" onClick={onView} className="shadow-lg">
            <Eye className="h-4 w-4 mr-1" />
            View
          </Button>
        </div>
      </div>
      <CardContent className="p-4">
        <div className="flex justify-between items-start">
          <div>
            <h4 className="font-medium">{nft.name}</h4>
            <p className="text-xs text-muted-foreground">Token ID: {nft.tokenId}</p>
          </div>
          <div className="flex items-center">
            <span className="text-xs font-medium px-2 py-1 rounded-md bg-primary/10 text-primary">
              {nft.price} ETH
            </span>
          </div>
        </div>
        <div className="mt-4 flex justify-between items-center">
          <button 
            className="text-primary text-sm font-medium hover:underline flex items-center"
            onClick={onView}
          >
            <Eye className="h-3.5 w-3.5 mr-1" />
            Details
          </button>
          <div className="flex items-center">
            <button className="text-muted-foreground hover:text-primary transition-colors p-1 rounded-full">
              <Heart className="h-3.5 w-3.5" />
            </button>
            <button className="text-muted-foreground hover:text-primary transition-colors p-1 rounded-full ml-1">
              <ExternalLink className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
