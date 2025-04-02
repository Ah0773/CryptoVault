import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import NftCard from "@/components/nft-card";
import StatCard from "@/components/stat-card";
import NftDetailModal from "@/components/nft-detail-modal";
import { useWallet } from "@/lib/wallet";
import { Collection, NftWithCollection } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Wallet, Plus, Layers, History, Settings, ChevronRight } from "lucide-react";

interface UserStats {
  totalNfts: number;
  collections: number;
  floorValue: string;
  lastTransaction: string;
}

export default function Home() {
  const { userId, status, walletAddress, shortAddress, connectMetaMask, connectWalletConnect, network } = useWallet();
  const { toast } = useToast();
  
  // State for NFT detail modal
  const [selectedNft, setSelectedNft] = useState<NftWithCollection | null>(null);
  
  // Fetch NFT data
  const { 
    data: nfts = [] as NftWithCollection[], 
    isLoading: isLoadingNfts,
    error: nftsError
  } = useQuery<NftWithCollection[]>({
    queryKey: userId ? [`/api/nfts/${userId}`] : [''],
    enabled: status === "connected" && !!userId
  });
  
  // Fetch user stats
  const { 
    data: stats = {} as UserStats,
    isLoading: isLoadingStats,
  } = useQuery<UserStats>({
    queryKey: userId ? [`/api/user/${userId}/stats`] : [''],
    enabled: status === "connected" && !!userId
  });
  
  // Handle NFT card click to show details
  const handleViewNftDetails = (nft: NftWithCollection) => {
    setSelectedNft(nft);
  };

  // Create a featured subset
  const featuredNfts = nfts.slice(0, 4);
  
  // Show welcome page if wallet is not connected
  if (status !== "connected") {
    return (
      <div className="min-h-screen flex flex-col bg-gradient-to-b from-background to-background">
        <div className="absolute inset-0 bg-grid-pattern opacity-5 pointer-events-none"></div>
        
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between py-16 md:py-24">
          <div className="md:w-1/2 text-center md:text-left mb-12 md:mb-0">
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-6 bg-clip-text text-transparent bg-gradient-to-r from-primary to-primary/80">
              MoonVault
            </h1>
            <h2 className="text-2xl md:text-3xl font-semibold mb-4">
              Manage Your Multi-Chain NFT Collection
            </h2>
            <p className="text-muted-foreground text-lg mb-8 max-w-md">
              Create, collect, and trade NFTs across multiple blockchains with a unified, 
              secure wallet experience.
            </p>
            
            <div className="space-y-4 md:space-y-0 md:space-x-4 flex flex-col md:flex-row">
              <Button 
                size="lg" 
                onClick={connectMetaMask}
                className="w-full md:w-auto"
              >
                <Wallet className="mr-2 h-5 w-5" />
                Connect MetaMask
              </Button>
              
              <Button 
                variant="outline" 
                size="lg"
                onClick={connectWalletConnect}
                className="w-full md:w-auto"
              >
                Connect Wallet
              </Button>
            </div>
            
            <div className="mt-8 flex items-center justify-center md:justify-start space-x-8">
              <div className="flex items-center text-muted-foreground">
                <div className="w-2 h-2 rounded-full bg-green-500 mr-2"></div>
                <span className="text-sm">Ethereum</span>
              </div>
              <div className="flex items-center text-muted-foreground">
                <div className="w-2 h-2 rounded-full bg-purple-500 mr-2"></div>
                <span className="text-sm">Polygon</span>
              </div>
              <div className="flex items-center text-muted-foreground">
                <div className="w-2 h-2 rounded-full bg-yellow-500 mr-2"></div>
                <span className="text-sm">BSC</span>
              </div>
            </div>
          </div>
          
          <div className="md:w-1/2 flex justify-center">
            <div className="relative w-full max-w-md">
              <div className="aspect-square bg-gradient-to-br from-primary/20 to-primary/10 rounded-2xl flex items-center justify-center shadow-xl">
                <div className="text-8xl font-bold text-primary/40">MV</div>
              </div>
              <div className="absolute -bottom-6 -right-6 bg-card rounded-xl p-4 shadow-lg border border-border w-48">
                <div className="text-sm font-medium mb-1">Multi-Chain Support</div>
                <div className="text-xs text-muted-foreground">Securely manage NFTs across networks</div>
              </div>
              <div className="absolute -top-6 -left-6 bg-card rounded-xl p-4 shadow-lg border border-border w-48">
                <div className="text-sm font-medium mb-1">NFT Creation</div>
                <div className="text-xs text-muted-foreground">Mint and manage your own NFTs</div>
              </div>
            </div>
          </div>
        </main>
        
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pb-16">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-card rounded-xl p-6 border border-border">
              <div className="bg-primary/10 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
                <Wallet className="text-primary w-6 h-6" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Secure Wallet</h3>
              <p className="text-muted-foreground text-sm">Generate new wallets or import existing ones with BIP-39 mnemonic support and local encryption.</p>
            </div>
            
            <div className="bg-card rounded-xl p-6 border border-border">
              <div className="bg-primary/10 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
                <Layers className="text-primary w-6 h-6" />
              </div>
              <h3 className="text-lg font-semibold mb-2">NFT Creation</h3>
              <p className="text-muted-foreground text-sm">Create, mint, and distribute your own NFT collections with support for ERC-721 and ERC-1155 standards.</p>
            </div>
            
            <div className="bg-card rounded-xl p-6 border border-border">
              <div className="bg-primary/10 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
                <Settings className="text-primary w-6 h-6" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Multi-Chain Support</h3>
              <p className="text-muted-foreground text-sm">Seamlessly interact with Ethereum, Polygon, and BSC networks in a unified interface.</p>
            </div>
          </div>
        </div>
      </div>
    );
  }
  
  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b bg-card/30 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center">
            <span className="text-xl font-bold text-primary mr-2">MoonVault</span>
            <div className="ml-2 px-2 py-1 text-xs rounded-md bg-primary/10 text-primary">
              {network === 'ethereum' ? 'ETH' : network === 'polygon' ? 'POLYGON' : 'BSC'}
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="px-3 py-1.5 text-sm rounded-md bg-card border border-border">
              {shortAddress}
            </div>
          </div>
        </div>
      </header>
      
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Dashboard Overview */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold mb-2">Dashboard</h1>
              <p className="text-sm text-muted-foreground">
                Manage and explore your digital collectibles
              </p>
            </div>
            
            <div className="mt-4 sm:mt-0 flex items-center space-x-3">
              <Button asChild variant="default">
                <Link href="/create-nft">
                  <Plus className="mr-2 h-4 w-4" />
                  Create NFT
                </Link>
              </Button>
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

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Link href="/nft-gallery">
            <div className="bg-card hover:bg-accent/50 border border-border rounded-lg p-4 transition-colors cursor-pointer flex justify-between items-center">
              <div className="flex items-center">
                <div className="bg-primary/10 w-10 h-10 rounded-lg flex items-center justify-center mr-3">
                  <Layers className="text-primary w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-medium">NFT Gallery</h3>
                  <p className="text-sm text-muted-foreground">View your full collection</p>
                </div>
              </div>
              <ChevronRight className="h-5 w-5 text-muted-foreground" />
            </div>
          </Link>
          
          <Link href="/create-nft">
            <div className="bg-card hover:bg-accent/50 border border-border rounded-lg p-4 transition-colors cursor-pointer flex justify-between items-center">
              <div className="flex items-center">
                <div className="bg-primary/10 w-10 h-10 rounded-lg flex items-center justify-center mr-3">
                  <Plus className="text-primary w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-medium">Create NFT</h3>
                  <p className="text-sm text-muted-foreground">Mint a new collectible</p>
                </div>
              </div>
              <ChevronRight className="h-5 w-5 text-muted-foreground" />
            </div>
          </Link>
          
          <Link href="/transactions">
            <div className="bg-card hover:bg-accent/50 border border-border rounded-lg p-4 transition-colors cursor-pointer flex justify-between items-center">
              <div className="flex items-center">
                <div className="bg-primary/10 w-10 h-10 rounded-lg flex items-center justify-center mr-3">
                  <History className="text-primary w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-medium">Transactions</h3>
                  <p className="text-sm text-muted-foreground">View your history</p>
                </div>
              </div>
              <ChevronRight className="h-5 w-5 text-muted-foreground" />
            </div>
          </Link>
        </div>

        {/* Featured NFTs */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold">Your NFTs</h2>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/nft-gallery">View All</Link>
            </Button>
          </div>

          {isLoadingNfts ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="animate-pulse bg-card rounded-xl overflow-hidden shadow-sm border border-border h-[320px]">
                  <div className="bg-muted h-64"></div>
                  <div className="p-4">
                    <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                    <div className="h-4 bg-muted rounded w-1/2"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : nftsError ? (
            <div className="bg-destructive/10 border border-destructive/20 text-destructive p-4 rounded-lg">
              Failed to load NFTs. Please try again.
            </div>
          ) : featuredNfts.length === 0 ? (
            <div className="bg-muted/30 border border-border text-muted-foreground p-8 rounded-lg text-center">
              <Layers className="mx-auto h-10 w-10 mb-2 text-muted-foreground/60" />
              <h4 className="font-medium mb-2">No NFTs Found</h4>
              <p className="text-sm mb-4">
                You don't have any NFTs in your collection yet.
              </p>
              <Button asChild>
                <Link href="/create-nft">Create Your First NFT</Link>
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredNfts.map((nft: NftWithCollection) => (
                <NftCard 
                  key={nft.id}
                  nft={nft}
                  onView={() => handleViewNftDetails(nft)}
                />
              ))}
            </div>
          )}
        </div>
      </main>
      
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
