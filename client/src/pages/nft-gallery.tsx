import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useLocation } from 'wouter';
import { format } from 'date-fns';
import { 
  Search, Filter, ChevronDown, Grid3X3, List, ArrowUpDown, 
  Loader2, PlusCircle 
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { 
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, 
  DropdownMenuTrigger, DropdownMenuSeparator 
} from '@/components/ui/dropdown-menu';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AspectRatio } from '@/components/ui/aspect-ratio';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { useWallet } from '@/hooks/use-wallet';
import { NetworkName } from '@/lib/chain-config';
import { useIsMobile } from '@/hooks/use-mobile';
import { useWebSocketContext } from '@/components/websocket-provider';

// Type definitions for NFT and Collection
interface Collection {
  id: number;
  name: string;
  symbol: string;
  description: string | null;
  contractAddress: string | null;
}

interface NFT {
  id: number;
  name: string;
  tokenId: string;
  imageUrl: string;
  description: string | null;
  collectionId: number;
  ownerId: number;
  price: string | null;
  currencySymbol: string | null;
  metadata: any;
  acquiredAt: Date | null;
  collection: Collection;
}

// Type for filter and sort options
type ViewMode = 'grid' | 'list';
type SortOption = 'newest' | 'oldest' | 'name-asc' | 'name-desc' | 'price-high' | 'price-low';
type FilterOption = 'all' | number; // 'all' or collectionId

export default function NFTGalleryPage() {
  const [location, navigate] = useLocation();
  const { address, isConnected } = useWallet();
  const { toast } = useToast();
  const isMobile = useIsMobile();
  const { status: wsStatus } = useWebSocketContext();
  
  // UI state
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [sortOption, setSortOption] = useState<SortOption>('newest');
  const [filterOption, setFilterOption] = useState<FilterOption>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedNFT, setSelectedNFT] = useState<NFT | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  
  interface UserData {
    id: number;
    username: string;
    walletAddress: string;
  }
  
  // Fetch user info if connected
  const { data: userData = {} as UserData, isLoading: userLoading } = useQuery<UserData>({
    queryKey: address ? ['/api/user', address] : [''],
    enabled: !!address,
  });
  
  // Fetch collections
  const { data: collections = [] as Collection[], isLoading: collectionsLoading } = useQuery<Collection[]>({
    queryKey: ['/api/collections'],
  });
  
  // Fetch NFTs for the user
  const { data: nfts = [] as NFT[], isLoading: nftsLoading } = useQuery<NFT[]>({
    queryKey: userData && 'id' in userData ? ['/api/nfts', userData.id] : [''],
    enabled: !!userData && 'id' in userData,
  });
  
  // Apply filters and sorting to the NFT list
  const filteredAndSortedNFTs = React.useMemo(() => {
    if (!nfts) return [];
    
    // Start with filtering by collection
    let filtered = [...nfts];
    if (filterOption !== 'all') {
      filtered = filtered.filter(nft => nft.collectionId === filterOption);
    }
    
    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(nft => 
        nft.name.toLowerCase().includes(query) || 
        nft.collection.name.toLowerCase().includes(query) || 
        (nft.description && nft.description.toLowerCase().includes(query))
      );
    }
    
    // Apply sorting
    return filtered.sort((a, b) => {
      switch (sortOption) {
        case 'newest':
          return new Date(b.acquiredAt || 0).getTime() - new Date(a.acquiredAt || 0).getTime();
        case 'oldest':
          return new Date(a.acquiredAt || 0).getTime() - new Date(b.acquiredAt || 0).getTime();
        case 'name-asc':
          return a.name.localeCompare(b.name);
        case 'name-desc':
          return b.name.localeCompare(a.name);
        case 'price-high':
          return parseFloat(b.price || '0') - parseFloat(a.price || '0');
        case 'price-low':
          return parseFloat(a.price || '0') - parseFloat(b.price || '0');
        default:
          return 0;
      }
    });
  }, [nfts, filterOption, searchQuery, sortOption]);
  
  // Handle NFT selection/detail view
  const handleNFTClick = (nft: NFT) => {
    setSelectedNFT(nft);
    setIsDetailModalOpen(true);
  };
  
  // Navigate to NFT creation page
  const handleCreateNFT = () => {
    navigate('/create-nft');
  };
  
  const isLoading = userLoading || nftsLoading || collectionsLoading;
  
  // Render loading state
  if (isLoading) {
    return (
      <div className="container mx-auto py-6 px-4">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-500 to-pink-500 text-transparent bg-clip-text">NFT Gallery</h1>
          <Skeleton className="h-10 w-32" />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {Array(8).fill(0).map((_, index) => (
            <Card key={index} className="overflow-hidden">
              <div className="relative">
                <Skeleton className="h-64 w-full" />
              </div>
              <CardContent className="p-4">
                <Skeleton className="h-6 w-3/4 mb-2" />
                <Skeleton className="h-4 w-1/2" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }
  
  // If not connected to wallet, show connect message
  if (!isConnected || !address) {
    return (
      <div className="container mx-auto py-12 px-4 text-center">
        <h1 className="text-3xl font-bold mb-6 bg-gradient-to-r from-purple-500 to-pink-500 text-transparent bg-clip-text">NFT Gallery</h1>
        <Card className="max-w-md mx-auto">
          <CardHeader>
            <CardTitle>Wallet Not Connected</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="mb-4">Please connect your wallet to view your NFT collection.</p>
            <Button onClick={() => navigate('/')}>
              Return to Home
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }
  
  // No NFTs yet
  if (filteredAndSortedNFTs.length === 0 && !isLoading) {
    return (
      <div className="container mx-auto py-6 px-4">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-500 to-pink-500 text-transparent bg-clip-text">NFT Gallery</h1>
          <Button onClick={handleCreateNFT}>
            <PlusCircle className="mr-2 h-4 w-4" />
            Create NFT
          </Button>
        </div>
        
        <Card className="text-center py-12">
          <CardContent>
            <h3 className="text-xl font-semibold mb-2">No NFTs Found</h3>
            <p className="mb-6 text-muted-foreground">
              {searchQuery || filterOption !== 'all' 
                ? "No NFTs match your current filters. Try adjusting your search criteria."
                : "You don't have any NFTs yet. Start by creating your first NFT."}
            </p>
            <Button onClick={handleCreateNFT}>
              <PlusCircle className="mr-2 h-4 w-4" />
              Create Your First NFT
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }
  
  // Main gallery view
  return (
    <div className="container mx-auto py-6 px-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-500 to-pink-500 text-transparent bg-clip-text">NFT Gallery</h1>
        
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleCreateNFT}>
            <PlusCircle className="mr-2 h-4 w-4" />
            {isMobile ? "Create" : "Create NFT"}
          </Button>
          
          {wsStatus === 'open' && (
            <Badge variant="outline" className="bg-green-500/10 text-green-500 border-green-500/20">
              Live Updates
            </Badge>
          )}
        </div>
      </div>
      
      {/* Filter and Search Controls */}
      <div className="mb-6 flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            placeholder="Search NFTs..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        
        <div className="flex gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="flex items-center">
                <Filter className="mr-2 h-4 w-4" />
                {filterOption === 'all' 
                  ? 'All Collections' 
                  : collections.find((c: Collection) => c.id === filterOption)?.name || 'Filter'}
                <ChevronDown className="ml-2 h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setFilterOption('all')}>
                All Collections
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              {collections.map((collection: Collection) => (
                <DropdownMenuItem 
                  key={collection.id} 
                  onClick={() => setFilterOption(collection.id)}
                >
                  {collection.name}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="flex items-center">
                <ArrowUpDown className="mr-2 h-4 w-4" />
                {sortOption === 'newest' && 'Newest'}
                {sortOption === 'oldest' && 'Oldest'}
                {sortOption === 'name-asc' && 'Name A-Z'}
                {sortOption === 'name-desc' && 'Name Z-A'}
                {sortOption === 'price-high' && 'Price High-Low'}
                {sortOption === 'price-low' && 'Price Low-High'}
                <ChevronDown className="ml-2 h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setSortOption('newest')}>
                Newest
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setSortOption('oldest')}>
                Oldest
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => setSortOption('name-asc')}>
                Name A-Z
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setSortOption('name-desc')}>
                Name Z-A
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => setSortOption('price-high')}>
                Price High-Low
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setSortOption('price-low')}>
                Price Low-High
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          
          <div className="hidden sm:flex border rounded-md overflow-hidden">
            <Button 
              variant={viewMode === 'grid' ? 'default' : 'ghost'} 
              size="sm" 
              className="rounded-none px-2"
              onClick={() => setViewMode('grid')}
            >
              <Grid3X3 className="h-4 w-4" />
            </Button>
            <Button 
              variant={viewMode === 'list' ? 'default' : 'ghost'} 
              size="sm" 
              className="rounded-none px-2"
              onClick={() => setViewMode('list')}
            >
              <List className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
      
      {/* NFT Display - Grid View */}
      {viewMode === 'grid' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredAndSortedNFTs.map((nft: NFT) => (
            <Card 
              key={nft.id} 
              className="overflow-hidden hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => handleNFTClick(nft)}
            >
              <div className="relative">
                <AspectRatio ratio={1}>
                  <img 
                    src={nft.imageUrl} 
                    alt={nft.name} 
                    className="w-full h-full object-cover"
                  />
                </AspectRatio>
                {nft.price && (
                  <div className="absolute bottom-2 right-2 bg-background/80 py-1 px-2 rounded-md text-sm font-medium">
                    {nft.price} {nft.currencySymbol}
                  </div>
                )}
              </div>
              <CardContent className="p-4">
                <h3 className="font-semibold text-base truncate">{nft.name}</h3>
                <p className="text-sm text-muted-foreground truncate">
                  {nft.collection.name}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
      
      {/* NFT Display - List View */}
      {viewMode === 'list' && (
        <div className="space-y-4">
          {filteredAndSortedNFTs.map((nft: NFT) => (
            <Card 
              key={nft.id} 
              className="overflow-hidden hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => handleNFTClick(nft)}
            >
              <div className="flex">
                <div className="w-24 h-24 sm:w-32 sm:h-32">
                  <img 
                    src={nft.imageUrl} 
                    alt={nft.name} 
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-4 flex-1">
                  <h3 className="font-semibold text-base mb-1">{nft.name}</h3>
                  <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 text-sm">
                    <span className="text-muted-foreground">Collection: {nft.collection.name}</span>
                    {nft.acquiredAt && (
                      <span className="text-muted-foreground">
                        Acquired: {format(new Date(nft.acquiredAt), 'MMM d, yyyy')}
                      </span>
                    )}
                    {nft.price && (
                      <span className="font-medium">
                        {nft.price} {nft.currencySymbol}
                      </span>
                    )}
                  </div>
                  {nft.description && (
                    <p className="text-sm text-muted-foreground mt-2 line-clamp-2">
                      {nft.description}
                    </p>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
      
      {/* NFT Detail Modal */}
      <Dialog open={isDetailModalOpen} onOpenChange={setIsDetailModalOpen}>
        <DialogContent className="sm:max-w-[600px]" aria-describedby="nft-details">
          <div id="nft-details">
          {selectedNFT && (
            <>
              <DialogHeader>
                <DialogTitle>{selectedNFT.name}</DialogTitle>
                <DialogDescription>
                  From the {selectedNFT.collection.name} collection
                </DialogDescription>
              </DialogHeader>
              
              <div className="grid gap-6 py-4">
                <div className="rounded-lg overflow-hidden border">
                  <AspectRatio ratio={1}>
                    <img 
                      src={selectedNFT.imageUrl} 
                      alt={selectedNFT.name} 
                      className="w-full h-full object-cover"
                    />
                  </AspectRatio>
                </div>
                
                <div className="space-y-4">
                  {selectedNFT.description && (
                    <div>
                      <h4 className="text-sm font-medium mb-1">Description</h4>
                      <p className="text-sm text-muted-foreground">
                        {selectedNFT.description}
                      </p>
                    </div>
                  )}
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <h4 className="text-sm font-medium mb-1">Token ID</h4>
                      <p className="text-sm text-muted-foreground truncate">
                        {selectedNFT.tokenId}
                      </p>
                    </div>
                    
                    {selectedNFT.acquiredAt && (
                      <div>
                        <h4 className="text-sm font-medium mb-1">Acquired</h4>
                        <p className="text-sm text-muted-foreground">
                          {format(new Date(selectedNFT.acquiredAt), 'MMM d, yyyy')}
                        </p>
                      </div>
                    )}
                  </div>
                  
                  {selectedNFT.metadata && selectedNFT.metadata.attributes && (
                    <div>
                      <h4 className="text-sm font-medium mb-2">Attributes</h4>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {selectedNFT.metadata.attributes.map((attr: any, index: number) => (
                          <div key={index} className="bg-muted rounded-md p-2">
                            <p className="text-xs text-muted-foreground">{attr.trait_type}</p>
                            <p className="text-sm font-medium truncate">{attr.value}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}