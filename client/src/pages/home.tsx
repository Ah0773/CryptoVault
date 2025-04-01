import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Header from "@/components/layout/header";
import MobileNavigation from "@/components/layout/mobile-navigation";
import NftCard from "@/components/nft-card";
import StatCard from "@/components/stat-card";
import TransactionTable from "@/components/transaction-table";
import NftDetailModal from "@/components/nft-detail-modal";
import { useWallet } from "@/lib/wallet";
import { NftWithCollection } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

export default function Home() {
  const { userId, status } = useWallet();
  const { toast } = useToast();
  
  // State for search and filtering
  const [searchQuery, setSearchQuery] = useState("");
  const [collectionFilter, setCollectionFilter] = useState("all");
  
  // State for NFT detail modal
  const [selectedNft, setSelectedNft] = useState<NftWithCollection | null>(null);
  
  // Fetch NFT data
  const { 
    data: nfts = [] as NftWithCollection[], 
    isLoading: isLoadingNfts,
    error: nftsError
  } = useQuery({
    queryKey: userId ? [`/api/nfts/${userId}`] : [''],
    enabled: status === "connected" && !!userId
  });
  
  // Fetch user stats
  const { 
    data: stats = {
      totalNfts: 0,
      collections: 0,
      floorValue: "0",
      lastTransaction: "Never"
    },
    isLoading: isLoadingStats,
  } = useQuery({
    queryKey: userId ? [`/api/user/${userId}/stats`] : [''],
    enabled: status === "connected" && !!userId
  });
  
  // Fetch collections for filter
  const { data: collections = [] as any[] } = useQuery({
    queryKey: ["/api/collections"],
    enabled: status === "connected"
  });
  
  // Handle NFT card click to show details
  const handleViewNftDetails = (nft: NftWithCollection) => {
    setSelectedNft(nft);
  };
  
  // Filter NFTs based on search and collection filter
  const filteredNfts = nfts.filter((nft: NftWithCollection) => {
    const matchesSearch = searchQuery === "" || 
      nft.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      nft.collection.name.toLowerCase().includes(searchQuery.toLowerCase());
      
    const matchesCollection = collectionFilter === "all" || 
      nft.collection.id.toString() === collectionFilter;
      
    return matchesSearch && matchesCollection;
  });
  
  // Group NFTs by "featured" and "recent"
  const featuredNfts = filteredNfts.slice(0, 4);
  const recentNfts = filteredNfts.slice(4, 6); // Just show two more as recent
  
  // Show message if wallet is not connected
  if (status !== "connected") {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-2xl font-display font-bold mb-4 dark:text-white">Welcome to MoonVault</h2>
            <p className="mb-6 text-gray-600 dark:text-gray-300 max-w-md mx-auto">
              Connect your wallet to view and manage your crypto & NFT collection
            </p>
          </div>
        </main>
      </div>
    );
  }
  
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Dashboard Overview */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
            <div>
              <h2 className="font-display text-2xl font-bold text-gray-900 dark:text-white">Your NFT Collection</h2>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Manage and view your digital collectibles</p>
            </div>
            <div className="mt-4 sm:mt-0 flex items-center space-x-3">
              <div className="relative">
                <Input
                  type="text"
                  placeholder="Search NFTs..."
                  className="w-full sm:w-64 pl-10 pr-4"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <i className='bx bx-search absolute left-3 top-2.5 text-gray-400'></i>
              </div>
              <div className="relative">
                <Select value={collectionFilter} onValueChange={setCollectionFilter}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="All Collections" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Collections</SelectItem>
                    {collections.map((collection: any) => (
                      <SelectItem key={collection.id} value={collection.id.toString()}>
                        {collection.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <StatCard 
              title="Total NFTs" 
              value={stats?.totalNfts || 0} 
              isLoading={isLoadingStats} 
            />
            <StatCard 
              title="Collections" 
              value={stats?.collections || 0} 
              isLoading={isLoadingStats} 
            />
            <StatCard 
              title="Floor Value (ETH)" 
              value={stats?.floorValue || "0"} 
              isLoading={isLoadingStats} 
            />
            <StatCard 
              title="Last Transaction" 
              value={stats?.lastTransaction || "Never"} 
              isLoading={isLoadingStats} 
              isText
            />
          </div>
        </div>

        {/* NFT Grid */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-display text-lg font-bold dark:text-white">Featured NFTs</h3>
            <div className="flex space-x-2">
              <button className="bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 p-2 rounded-lg">
                <i className='bx bx-grid text-gray-700 dark:text-gray-300'></i>
              </button>
              <button className="bg-white dark:bg-gray-800 p-2 rounded-lg border border-gray-200 dark:border-gray-700">
                <i className='bx bx-list-ul text-gray-700 dark:text-gray-300'></i>
              </button>
            </div>
          </div>

          {isLoadingNfts ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="animate-pulse bg-white dark:bg-gray-800 rounded-xl overflow-hidden shadow-sm border border-gray-100 dark:border-gray-700 h-[360px]">
                  <div className="bg-gray-200 dark:bg-gray-700 h-64"></div>
                  <div className="p-4">
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-2"></div>
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : nftsError ? (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 p-4 rounded-lg">
              Failed to load NFTs. Please try again.
            </div>
          ) : featuredNfts.length === 0 ? (
            <div className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 p-8 rounded-lg text-center">
              <i className='bx bx-image text-4xl mb-2 dark:text-gray-400'></i>
              <h4 className="font-medium mb-2 dark:text-white">No NFTs Found</h4>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                {searchQuery || collectionFilter !== "all" 
                  ? "No NFTs match your search criteria." 
                  : "You don't have any NFTs in your collection yet."}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {featuredNfts.map((nft: NftWithCollection) => (
                <NftCard 
                  key={nft.id}
                  nft={nft}
                  onView={() => handleViewNftDetails(nft)}
                />
              ))}
            </div>
          )}

          {recentNfts.length > 0 && (
            <div className="mt-10 mb-6">
              <h3 className="font-display text-lg font-bold mb-6">Recent Additions</h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {recentNfts.map((nft: NftWithCollection) => (
                  <NftCard 
                    key={nft.id}
                    nft={nft}
                    onView={() => handleViewNftDetails(nft)}
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Transaction History */}
        <TransactionTable userId={userId!} />
      </main>
      
      <MobileNavigation />
      
      {/* NFT Detail Modal */}
      {selectedNft && (
        <NftDetailModal
          nft={selectedNft}
          open={!!selectedNft}
          onClose={() => setSelectedNft(null)}
        />
      )}
    </div>
  );
}
