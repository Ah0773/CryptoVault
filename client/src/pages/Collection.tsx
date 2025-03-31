import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import NftCard from "@/components/NftCard";
import NftDetailModal from "@/components/NftDetailModal";
import { Nft } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";

export default function Collection() {
  const [selectedNft, setSelectedNft] = useState<Nft | null>(null);
  const [showNftModal, setShowNftModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [sortBy, setSortBy] = useState("value-desc");

  // Fetch NFTs
  const { data: nfts, isLoading } = useQuery<Nft[]>({
    queryKey: ['/api/nfts'],
  });

  const handleNftClick = (nft: Nft) => {
    setSelectedNft(nft);
    setShowNftModal(true);
  };

  const closeNftModal = () => {
    setShowNftModal(false);
  };

  // Filter and sort NFTs
  const processedNfts = nfts?.filter(nft => {
    const matchesSearch = searchQuery === "" || 
      nft.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      nft.collection.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = categoryFilter === "all" || nft.category === categoryFilter;
    
    return matchesSearch && matchesCategory;
  }).sort((a, b) => {
    switch(sortBy) {
      case 'value-desc':
        return parseFloat(b.currentValue.replace('ETH', '').trim()) - 
               parseFloat(a.currentValue.replace('ETH', '').trim());
      case 'value-asc':
        return parseFloat(a.currentValue.replace('ETH', '').trim()) - 
               parseFloat(b.currentValue.replace('ETH', '').trim());
      case 'date-desc':
        return new Date(b.acquiredDate).getTime() - new Date(a.acquiredDate).getTime();
      case 'date-asc':
        return new Date(a.acquiredDate).getTime() - new Date(b.acquiredDate).getTime();
      case 'name-asc':
        return a.name.localeCompare(b.name);
      case 'name-desc':
        return b.name.localeCompare(a.name);
      default:
        return 0;
    }
  });

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="mb-8">
        <h1 className="text-2xl font-bold mb-1">My Collection</h1>
        <p className="text-gray-400">Explore and manage all your NFTs</p>
      </div>

      {/* Filters and Search */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mb-8">
        <div className="md:col-span-5 relative">
          <Input
            type="text"
            placeholder="Search by name or collection..."
            className="pl-10 bg-gray-800 border-gray-700"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <svg 
            xmlns="http://www.w3.org/2000/svg" 
            className="h-5 w-5 text-gray-400 absolute left-3 top-2.5" 
            viewBox="0 0 20 20" 
            fill="currentColor"
          >
            <path 
              fillRule="evenodd" 
              d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" 
              clipRule="evenodd" 
            />
          </svg>
        </div>
        <div className="md:col-span-3">
          <Select 
            value={categoryFilter} 
            onValueChange={setCategoryFilter}
          >
            <SelectTrigger className="w-full bg-gray-800 border-gray-700">
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              <SelectItem value="Art">Art</SelectItem>
              <SelectItem value="Collectible">Collectibles</SelectItem>
              <SelectItem value="Virtual Land">Game Items</SelectItem>
              <SelectItem value="Abstract">Abstract</SelectItem>
              <SelectItem value="Space">Space</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="md:col-span-4">
          <Select 
            value={sortBy} 
            onValueChange={setSortBy}
          >
            <SelectTrigger className="w-full bg-gray-800 border-gray-700">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="value-desc">Highest value</SelectItem>
              <SelectItem value="value-asc">Lowest value</SelectItem>
              <SelectItem value="date-desc">Recently acquired</SelectItem>
              <SelectItem value="date-asc">Oldest first</SelectItem>
              <SelectItem value="name-asc">Name (A-Z)</SelectItem>
              <SelectItem value="name-desc">Name (Z-A)</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* NFT Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <Skeleton key={i} className="h-80 w-full rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {processedNfts?.map((nft) => (
            <NftCard 
              key={nft.id} 
              nft={nft} 
              onClick={() => handleNftClick(nft)} 
            />
          ))}
          
          {processedNfts?.length === 0 && (
            <div className="col-span-full text-center py-12">
              <p className="text-gray-400">No NFTs found matching your criteria</p>
            </div>
          )}
        </div>
      )}

      {/* NFT Detail Modal */}
      {selectedNft && (
        <NftDetailModal 
          isOpen={showNftModal} 
          nft={selectedNft} 
          onClose={closeNftModal} 
        />
      )}
    </div>
  );
}
