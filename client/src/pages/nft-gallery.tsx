import { useState, useEffect } from "react";
import { useWallet } from "@/lib/wallet";
import { useToast } from "@/hooks/use-toast";
import {
  Search,
  Filter,
  ArrowUpDown,
  Grid3X3,
  List,
  ImageIcon,
  Wallet,
  Loader2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Link } from "wouter";
import NftDetailModal from "@/components/nft-detail-modal";
import { NftWithCollection } from "@shared/schema";

// Sample NFT data (in a real app, this would come from the backend)
const sampleNFTs: NftWithCollection[] = [
  {
    id: 1,
    name: "Cosmic Explorer #42",
    description: "A journey through the digital cosmos",
    tokenId: "42",
    imageUrl: "https://placehold.co/600x600/2563eb/FFFFFF/png?text=Cosmic+NFT+%2342&font=montserrat",
    collectionId: 1,
    ownerId: 1,
    price: "0.5",
    currencySymbol: "ETH",
    acquiredAt: new Date(),
    createdAt: new Date(),
    metadata: { 
      attributes: [
        { trait_type: "Rarity", value: "Rare" },
        { trait_type: "Type", value: "Explorer" }
      ]
    },
    collection: {
      id: 1,
      name: "Cosmic Explorers",
      symbol: "COSMIC",
      description: "A collection of cosmic explorers traversing the digital universe",
      contractAddress: "0x1234567890abcdef1234567890abcdef12345678",
      createdAt: new Date()
    }
  },
  {
    id: 2,
    name: "Digital Dreamscape #18",
    description: "A surreal digital landscape from the deep dreamscape",
    tokenId: "18",
    imageUrl: "https://placehold.co/600x600/10b981/FFFFFF/png?text=Dream+NFT+%2318&font=montserrat",
    collectionId: 2,
    ownerId: 1,
    price: "0.3",
    currencySymbol: "ETH",
    acquiredAt: new Date(),
    createdAt: new Date(),
    metadata: { 
      attributes: [
        { trait_type: "Rarity", value: "Common" },
        { trait_type: "Type", value: "Landscape" }
      ]
    },
    collection: {
      id: 2,
      name: "Digital Dreamscapes",
      symbol: "DREAM",
      description: "A collection of surreal digital dreamscapes",
      contractAddress: "0xabcdef1234567890abcdef1234567890abcdef12",
      createdAt: new Date()
    }
  },
  {
    id: 3,
    name: "Crypto Punk #1337",
    description: "One of the original crypto punks",
    tokenId: "1337",
    imageUrl: "https://placehold.co/600x600/f59e0b/FFFFFF/png?text=Punk+%231337&font=montserrat",
    collectionId: 3,
    ownerId: 1,
    price: "2.5",
    currencySymbol: "ETH",
    acquiredAt: new Date(),
    createdAt: new Date(),
    metadata: { 
      attributes: [
        { trait_type: "Rarity", value: "Legendary" },
        { trait_type: "Type", value: "Punk" }
      ]
    },
    collection: {
      id: 3,
      name: "Crypto Punks",
      symbol: "PUNK",
      description: "The original NFT collection that started it all",
      contractAddress: "0x7890abcdef1234567890abcdef1234567890abcd",
      createdAt: new Date()
    }
  },
  {
    id: 4,
    name: "Magic Mushroom #007",
    description: "A mystical mushroom with magical properties",
    tokenId: "007",
    imageUrl: "https://placehold.co/600x600/ef4444/FFFFFF/png?text=Magic+%23007&font=montserrat",
    collectionId: 4,
    ownerId: 1,
    price: "0.7",
    currencySymbol: "ETH",
    acquiredAt: new Date(),
    createdAt: new Date(),
    metadata: { 
      attributes: [
        { trait_type: "Rarity", value: "Uncommon" },
        { trait_type: "Type", value: "Nature" }
      ]
    },
    collection: {
      id: 4,
      name: "Magic Mushrooms",
      symbol: "MSHROOM",
      description: "A collection of mystical mushrooms from the digital forest",
      contractAddress: "0xdef1234567890abcdef1234567890abcdef123456",
      createdAt: new Date()
    }
  }
];

// Filter and sort types
type FilterOption = "all" | "owned" | "created" | "favorited";
type SortOption = "newest" | "oldest" | "price-high" | "price-low" | "name-az" | "name-za";
type ViewMode = "grid" | "list";

export default function NFTGallery() {
  const { toast } = useToast();
  const { walletAddress, status, network, networkDisplayName } = useWallet();
  
  // State
  const [nfts, setNfts] = useState<NftWithCollection[]>([]);
  const [filteredNfts, setFilteredNfts] = useState<NftWithCollection[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterOption, setFilterOption] = useState<FilterOption>("all");
  const [sortOption, setSortOption] = useState<SortOption>("newest");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  
  // Modal state
  const [selectedNft, setSelectedNft] = useState<NftWithCollection | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  
  // Load NFTs
  useEffect(() => {
    const loadNFTs = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        // In a real app, this would be an API call to your backend or directly to the blockchain
        // For this demo, we'll use the sample data with a delay to simulate loading
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        setNfts(sampleNFTs);
      } catch (err: any) {
        console.error("Error loading NFTs:", err);
        setError(err.message || "Failed to load NFTs. Please try again.");
        
        toast({
          title: "Error Loading NFTs",
          description: err.message || "Failed to load NFTs. Please try again.",
          variant: "destructive"
        });
      } finally {
        setIsLoading(false);
      }
    };
    
    loadNFTs();
  }, [toast, network]);
  
  // Apply filters and sorting to NFTs
  useEffect(() => {
    let result = [...nfts];
    
    // Apply filters
    if (filterOption === "owned") {
      // In a real app, this would filter by owner address
      result = result.filter(nft => nft.ownerId === 1);
    } else if (filterOption === "created") {
      // In a real app, this would filter by creator address
      result = result.filter(nft => nft.ownerId === 1);
    } else if (filterOption === "favorited") {
      // In a real app, this would filter by favorited status
      result = result.filter(nft => nft.id % 2 === 0); // Just for demo
    }
    
    // Apply search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        nft => 
          nft.name.toLowerCase().includes(query) || 
          nft.description?.toLowerCase().includes(query) ||
          nft.collection.name.toLowerCase().includes(query)
      );
    }
    
    // Apply sorting
    switch (sortOption) {
      case "newest":
        result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        break;
      case "oldest":
        result.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
        break;
      case "price-high":
        result.sort((a, b) => {
          const priceA = a.price ? parseFloat(a.price) : 0;
          const priceB = b.price ? parseFloat(b.price) : 0;
          return priceB - priceA;
        });
        break;
      case "price-low":
        result.sort((a, b) => {
          const priceA = a.price ? parseFloat(a.price) : 0;
          const priceB = b.price ? parseFloat(b.price) : 0;
          return priceA - priceB;
        });
        break;
      case "name-az":
        result.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case "name-za":
        result.sort((a, b) => b.name.localeCompare(a.name));
        break;
    }
    
    setFilteredNfts(result);
  }, [nfts, filterOption, sortOption, searchQuery]);
  
  // Handle NFT click to show details
  const handleNftClick = (nft: NftWithCollection) => {
    setSelectedNft(nft);
    setShowDetailModal(true);
  };
  
  // Not connected state
  if (status !== "connected") {
    return (
      <div className="container mx-auto py-8">
        <Card className="max-w-md mx-auto">
          <CardHeader>
            <CardTitle>NFT Gallery</CardTitle>
            <CardDescription>
              Connect your wallet to view your NFTs
            </CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center py-6">
            <div className="text-center">
              <Wallet className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <p className="text-sm text-gray-500 mb-4">
                You need to connect a wallet to view your NFTs
              </p>
              <Button className="bg-primary text-white">
                Connect Wallet
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }
  
  // Loading state
  if (isLoading) {
    return (
      <div className="container mx-auto py-16 flex justify-center items-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary mb-4" />
          <p className="text-gray-500">Loading your NFTs...</p>
        </div>
      </div>
    );
  }
  
  return (
    <div className="container mx-auto py-8 px-4">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div>
          <h1 className="text-3xl font-bold">NFT Gallery</h1>
          <p className="text-gray-500 mt-1">Explore and manage your digital collectibles</p>
        </div>
        
        <Link href="/create-nft">
          <Button className="bg-primary text-white">
            <ImageIcon className="h-4 w-4 mr-2" />
            Create New NFT
          </Button>
        </Link>
      </div>
      
      <div className="bg-white rounded-lg shadow-sm border p-4 mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
            <Input
              type="text"
              placeholder="Search NFTs by name or collection"
              className="pl-9"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          
          <div className="flex gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="gap-1">
                  <Filter className="h-4 w-4" />
                  <span className="hidden sm:inline">Filter</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Filter by</DropdownMenuLabel>
                <DropdownMenuItem onClick={() => setFilterOption("all")}>
                  All NFTs
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setFilterOption("owned")}>
                  Owned by me
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setFilterOption("created")}>
                  Created by me
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setFilterOption("favorited")}>
                  Favorited
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="gap-1">
                  <ArrowUpDown className="h-4 w-4" />
                  <span className="hidden sm:inline">Sort</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Sort by</DropdownMenuLabel>
                <DropdownMenuItem onClick={() => setSortOption("newest")}>
                  Newest First
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setSortOption("oldest")}>
                  Oldest First
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setSortOption("price-high")}>
                  Price: High to Low
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setSortOption("price-low")}>
                  Price: Low to High
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setSortOption("name-az")}>
                  Name: A to Z
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setSortOption("name-za")}>
                  Name: Z to A
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            
            <Button 
              variant={viewMode === "grid" ? "default" : "outline"} 
              className="px-2"
              onClick={() => setViewMode("grid")}
            >
              <Grid3X3 className="h-4 w-4" />
            </Button>
            
            <Button 
              variant={viewMode === "list" ? "default" : "outline"} 
              className="px-2"
              onClick={() => setViewMode("list")}
            >
              <List className="h-4 w-4" />
            </Button>
          </div>
        </div>
        
        <div className="flex gap-2 mt-4 flex-wrap">
          <Badge variant={filterOption === "all" ? "default" : "outline"} className="cursor-pointer" onClick={() => setFilterOption("all")}>
            All
          </Badge>
          <Badge variant={filterOption === "owned" ? "default" : "outline"} className="cursor-pointer" onClick={() => setFilterOption("owned")}>
            Owned
          </Badge>
          <Badge variant={filterOption === "created" ? "default" : "outline"} className="cursor-pointer" onClick={() => setFilterOption("created")}>
            Created
          </Badge>
          <Badge variant={filterOption === "favorited" ? "default" : "outline"} className="cursor-pointer" onClick={() => setFilterOption("favorited")}>
            Favorited
          </Badge>
          
          {searchQuery && (
            <Badge variant="secondary" className="cursor-pointer flex items-center gap-1" onClick={() => setSearchQuery("")}>
              "{searchQuery}" <span className="text-xs">×</span>
            </Badge>
          )}
        </div>
      </div>
      
      {/* Network Tabs */}
      <Tabs defaultValue="all" className="mb-6">
        <TabsList>
          <TabsTrigger value="all">All Networks</TabsTrigger>
          <TabsTrigger value="ethereum">Ethereum</TabsTrigger>
          <TabsTrigger value="polygon">Polygon</TabsTrigger>
          <TabsTrigger value="bsc">BSC</TabsTrigger>
        </TabsList>
      </Tabs>
      
      {/* Empty state */}
      {filteredNfts.length === 0 && (
        <div className="text-center py-16 bg-gray-50 rounded-lg">
          <ImageIcon className="h-12 w-12 mx-auto text-gray-300 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-1">No NFTs Found</h3>
          <p className="text-gray-500 max-w-md mx-auto mb-6">
            {searchQuery 
              ? `No NFTs match your search for "${searchQuery}". Try a different search term.` 
              : "You don't have any NFTs yet. Create or purchase an NFT to get started."}
          </p>
          <Link href="/create-nft">
            <Button className="bg-primary text-white">
              <ImageIcon className="h-4 w-4 mr-2" />
              Create New NFT
            </Button>
          </Link>
        </div>
      )}
      
      {/* Grid View */}
      {viewMode === "grid" && filteredNfts.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredNfts.map((nft) => (
            <Card 
              key={nft.id} 
              className="overflow-hidden hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => handleNftClick(nft)}
            >
              <div className="aspect-square overflow-hidden bg-gray-100">
                <img 
                  src={nft.imageUrl} 
                  alt={nft.name} 
                  className="w-full h-full object-cover"
                />
              </div>
              <CardContent className="p-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-medium text-sm line-clamp-1">{nft.name}</h3>
                    <p className="text-xs text-gray-500 line-clamp-1">{nft.collection.name}</p>
                  </div>
                  {nft.price && (
                    <div className="text-right">
                      <p className="text-sm font-semibold">{nft.price} {nft.currencySymbol}</p>
                    </div>
                  )}
                </div>
                {nft.metadata?.attributes && nft.metadata.attributes.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {nft.metadata.attributes.slice(0, 2).map((attr: any, index) => (
                      <Badge key={index} variant="secondary" className="text-xs">
                        {attr.trait_type}: {attr.value}
                      </Badge>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
      
      {/* List View */}
      {viewMode === "list" && filteredNfts.length > 0 && (
        <div className="border rounded-lg overflow-hidden">
          {filteredNfts.map((nft, index) => (
            <div key={nft.id}>
              <div 
                className="flex items-center p-4 hover:bg-gray-50 cursor-pointer"
                onClick={() => handleNftClick(nft)}
              >
                <div className="w-16 h-16 rounded overflow-hidden bg-gray-100 flex-shrink-0">
                  <img 
                    src={nft.imageUrl} 
                    alt={nft.name} 
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="ml-4 flex-1">
                  <div className="flex justify-between">
                    <div>
                      <h3 className="font-medium">{nft.name}</h3>
                      <p className="text-sm text-gray-500">{nft.collection.name}</p>
                    </div>
                    <div className="text-right">
                      {nft.price && (
                        <p className="font-semibold">{nft.price} {nft.currencySymbol}</p>
                      )}
                      <p className="text-xs text-gray-500">Token ID: {nft.tokenId}</p>
                    </div>
                  </div>
                </div>
              </div>
              {index < filteredNfts.length - 1 && <Separator />}
            </div>
          ))}
        </div>
      )}
      
      {/* NFT Detail Modal */}
      {selectedNft && (
        <NftDetailModal
          nft={selectedNft}
          open={showDetailModal}
          onClose={() => setShowDetailModal(false)}
        />
      )}
    </div>
  );
}