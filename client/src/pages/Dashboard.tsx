import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import StatCard from "@/components/StatCard";
import NftCard from "@/components/NftCard";
import TransactionList from "@/components/TransactionList";
import NftDetailModal from "@/components/NftDetailModal";
import { Nft, Transaction } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";

export default function Dashboard() {
  const [selectedNft, setSelectedNft] = useState<Nft | null>(null);
  const [showNftModal, setShowNftModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  // Fetch dashboard stats
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['/api/stats'],
  });

  // Fetch NFTs
  const { data: nfts, isLoading: nftsLoading } = useQuery<Nft[]>({
    queryKey: ['/api/nfts'],
  });

  // Fetch transactions
  const { data: transactions, isLoading: txLoading } = useQuery<Transaction[]>({
    queryKey: ['/api/transactions'],
  });

  const handleNftClick = (nft: Nft) => {
    setSelectedNft(nft);
    setShowNftModal(true);
  };

  const closeNftModal = () => {
    setShowNftModal(false);
  };

  // Filter NFTs based on search and category
  const filteredNfts = nfts?.filter(nft => {
    const matchesSearch = searchQuery === "" || 
      nft.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      nft.collection.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = categoryFilter === "all" || nft.category === categoryFilter;
    
    return matchesSearch && matchesCategory;
  });

  const recentTransactions = transactions?.slice(0, 3);

  return (
    <div className="container mx-auto px-4 py-6">
      {/* Header Section */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold mb-1">Dashboard</h1>
        <p className="text-gray-400">View and manage your NFT collection</p>
        
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
          {statsLoading ? (
            <>
              <Skeleton className="h-24 w-full rounded-xl" />
              <Skeleton className="h-24 w-full rounded-xl" />
              <Skeleton className="h-24 w-full rounded-xl" />
            </>
          ) : (
            <>
              <StatCard 
                title="Collection Value" 
                value={stats?.totalValue || "0 ETH"} 
                change="+2.5%" 
                isPositive={true} 
              />
              <StatCard 
                title="Total NFTs" 
                value={stats?.nftCount.toString() || "0"} 
                change="+1" 
                isPositive={true} 
              />
              <StatCard 
                title="Transactions (30d)" 
                value={stats?.recentTransactionCount.toString() || "0"} 
                change="-2" 
                isPositive={false} 
              />
            </>
          )}
        </div>
      </div>
      
      {/* NFT Collection Section */}
      <div className="mb-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
          <h2 className="text-xl font-semibold mb-4 md:mb-0">My Collection</h2>
          <div className="flex flex-col space-y-2 md:flex-row md:space-y-0 md:space-x-3 w-full md:w-auto">
            <div className="relative">
              <Input
                type="text"
                placeholder="Search NFTs..."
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
            <Select 
              value={categoryFilter} 
              onValueChange={setCategoryFilter}
            >
              <SelectTrigger className="w-full md:w-40 bg-gray-800 border-gray-700">
                <SelectValue placeholder="All NFTs" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All NFTs</SelectItem>
                <SelectItem value="Art">Art</SelectItem>
                <SelectItem value="Collectible">Collectibles</SelectItem>
                <SelectItem value="Virtual Land">Game Items</SelectItem>
                <SelectItem value="Abstract">Abstract</SelectItem>
                <SelectItem value="Space">Space</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* NFT Grid */}
        {nftsLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="h-80 w-full rounded-xl" />
            ))}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredNfts?.slice(0, 6).map((nft) => (
                <NftCard 
                  key={nft.id} 
                  nft={nft} 
                  onClick={() => handleNftClick(nft)} 
                />
              ))}
              
              {filteredNfts?.length === 0 && (
                <div className="col-span-full text-center py-12">
                  <p className="text-gray-400">No NFTs found matching your criteria</p>
                </div>
              )}
            </div>
            
            {/* Pagination (simplified for MVP) */}
            {filteredNfts && filteredNfts.length > 0 && (
              <div className="flex justify-center mt-8">
                <div className="flex space-x-1">
                  <Button variant="outline" size="icon" className="bg-gray-800 border-gray-700">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </Button>
                  <Button variant="default" size="sm">1</Button>
                  <Button variant="outline" size="sm" className="bg-gray-800 border-gray-700">2</Button>
                  <Button variant="outline" size="sm" className="bg-gray-800 border-gray-700">3</Button>
                  <Button variant="outline" size="icon" className="bg-gray-800 border-gray-700">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                    </svg>
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
      
      {/* Recent Transactions Section */}
      <div>
        <h2 className="text-xl font-semibold mb-6">Recent Transactions</h2>
        
        {txLoading ? (
          <Skeleton className="h-64 w-full rounded-xl" />
        ) : (
          <TransactionList transactions={recentTransactions || []} />
        )}
      </div>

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
