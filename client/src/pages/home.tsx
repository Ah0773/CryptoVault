import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import NftCard from "@/components/nft-card";
import StatCard from "@/components/stat-card";
import NftDetailModal from "@/components/nft-detail-modal";
import { useWallet } from "@/lib/wallet";
import { Collection, NftWithCollection } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { 
  Wallet, 
  Plus, 
  Layers, 
  History, 
  Settings, 
  ChevronRight, 
  PlayCircle, 
  ExternalLink,
  Sparkles,
  Shield,
  Server,
  Gem,
  Rocket
} from "lucide-react";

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
      <div className="min-h-screen bg-[#0B0B14] text-white">
        {/* Navbar */}
        <header className="border-b border-white/10 backdrop-blur-sm sticky top-0 z-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
            <div className="flex items-center">
              <span className="text-xl font-bold text-white mr-2 flex items-center">
                <span className="text-primary">Moon</span>Vault
                <span className="ml-1 text-xs text-primary uppercase font-medium">NFT</span>
              </span>
            </div>
            
            <div className="hidden md:flex items-center space-x-6">
              <Link href="/features" className="text-sm text-white/70 hover:text-white transition-colors">
                <span className="flex items-center">
                  <Sparkles className="h-4 w-4 mr-1.5 text-primary" />
                  Features
                </span>
              </Link>
              <Link href="/nft-showcase" className="text-sm text-white/70 hover:text-white transition-colors">
                <span className="flex items-center">
                  <Gem className="h-4 w-4 mr-1.5 text-primary" />
                  NFT Showcase
                </span>
              </Link>
              <Link href="/testimonials" className="text-sm text-white/70 hover:text-white transition-colors">
                <span className="flex items-center">
                  <Server className="h-4 w-4 mr-1.5 text-primary" />
                  Testimonials
                </span>
              </Link>
              <Link href="/contact" className="text-sm text-white/70 hover:text-white transition-colors">
                <span className="flex items-center">
                  <ExternalLink className="h-4 w-4 mr-1.5 text-primary" />
                  Contact
                </span>
              </Link>
            </div>
            
            <div className="flex items-center space-x-4">
              <Button 
                size="sm" 
                onClick={connectMetaMask}
                className="bg-gradient-to-r from-blue-600 to-primary hover:from-blue-700 hover:to-primary/90 text-white border-none"
              >
                <Wallet className="mr-2 h-4 w-4" />
                Connect Wallet
              </Button>
            </div>
          </div>
        </header>
        
        <main>
          {/* Hero Section */}
          <section className="relative pt-16 pb-24 md:pt-24 md:pb-32 overflow-hidden">
            <div className="absolute inset-0 bg-grid-pattern opacity-10 pointer-events-none"></div>
            
            {/* Gradient background effect */}
            <div className="absolute top-0 left-0 right-0 h-[500px] bg-gradient-to-b from-primary/20 to-transparent pointer-events-none"></div>
            <div className="absolute -top-24 -right-24 w-96 h-96 bg-gradient-to-b from-blue-500/20 to-blue-500/5 blur-3xl rounded-full pointer-events-none"></div>
            <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-gradient-to-t from-primary/20 to-primary/5 blur-3xl rounded-full pointer-events-none"></div>
            
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                <div>
                  <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-6">
                    The Ultimate <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-primary">NFT</span> Wallet & <br/>
                    <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary to-blue-400">Minting</span> Platform
                  </h1>
                  
                  <p className="text-lg text-white/70 mb-8 max-w-lg">
                    MoonVault makes creating, storing, and trading NFTs simple with military-grade security, multi-chain support, and built-in AI generation.
                  </p>
                  
                  <div className="flex flex-wrap gap-4">
                    <Button 
                      size="lg" 
                      onClick={connectMetaMask}
                      className="bg-gradient-to-r from-blue-600 to-primary hover:from-blue-700 hover:to-primary/90 text-white border-none shadow-xl shadow-primary/20"
                    >
                      <Rocket className="mr-2 h-5 w-5" />
                      Start Minting Now
                    </Button>
                    
                    <Button 
                      variant="outline" 
                      size="lg"
                      className="bg-white/5 border-white/10 hover:bg-white/10 text-white"
                    >
                      <PlayCircle className="mr-2 h-5 w-5" />
                      Watch Demo
                    </Button>
                  </div>
                  
                  <div className="mt-8 flex items-center">
                    <div className="flex -space-x-2">
                      <div className="w-8 h-8 rounded-full bg-blue-500 border-2 border-[#0B0B14] flex items-center justify-center text-xs font-medium">S</div>
                      <div className="w-8 h-8 rounded-full bg-green-500 border-2 border-[#0B0B14] flex items-center justify-center text-xs font-medium">P</div>
                      <div className="w-8 h-8 rounded-full bg-yellow-500 border-2 border-[#0B0B14] flex items-center justify-center text-xs font-medium">M</div>
                    </div>
                    <div className="ml-3 text-sm text-white/60">
                      <span className="font-medium text-white">10,000+</span> NFT creators trust MoonVault
                    </div>
                  </div>
                </div>
                
                <div className="relative">
                  <div className="relative bg-gradient-to-br from-[#191932]/50 to-[#15152D]/50 rounded-2xl p-4 shadow-2xl border border-white/10 overflow-hidden">
                    <div className="absolute inset-0 bg-grid-pattern opacity-10"></div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-gradient-to-br from-purple-600/80 to-purple-700/80 rounded-xl p-6 flex items-center justify-center aspect-square">
                        <Sparkles className="h-12 w-12 text-white" />
                      </div>
                      
                      <div className="bg-gradient-to-br from-blue-500/80 to-blue-600/80 rounded-xl p-6 flex items-center justify-center aspect-square">
                        <Shield className="h-12 w-12 text-white" />
                      </div>
                      
                      <div className="col-span-2 bg-gradient-to-br from-primary/80 to-primary rounded-xl p-4">
                        <div className="flex justify-between items-center">
                          <span className="text-xs text-white/60">Floor Price</span>
                        </div>
                        <div className="mt-1 flex items-center">
                          <span className="text-2xl font-bold">2.8 ETH</span>
                        </div>
                      </div>
                      
                      <div className="bg-gradient-to-br from-indigo-500/80 to-indigo-600/80 rounded-xl p-4">
                        <div className="flex justify-between items-center">
                          <span className="text-xs text-white/60">NFTs Minted</span>
                        </div>
                        <div className="mt-1">
                          <span className="text-2xl font-bold">45.2k</span>
                        </div>
                      </div>
                      
                      <div className="bg-gradient-to-br from-fuchsia-500/80 to-fuchsia-600/80 rounded-xl p-4">
                        <div className="flex justify-between items-center">
                          <span className="text-xs text-white/60">Gas Saved</span>
                        </div>
                        <div className="mt-1">
                          <span className="text-2xl font-bold">73%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
          
          {/* Trusted By Section */}
          <section className="py-12 bg-white/5">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
              <h2 className="text-lg text-white/50 uppercase mb-8 font-medium">TRUSTED BY TOP NFT CREATORS</h2>
              
              <div className="grid grid-cols-2 md:grid-cols-5 gap-8 items-center justify-items-center">
                <div className="flex items-center space-x-2 text-white/70 hover:text-white transition-colors">
                  <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center">
                    <span className="text-xs text-primary">Ξ</span>
                  </div>
                  <span className="font-medium">Ethereum</span>
                </div>
                
                <div className="flex items-center space-x-2 text-white/70 hover:text-white transition-colors">
                  <div className="w-6 h-6 rounded-full bg-blue-500/20 flex items-center justify-center">
                    <span className="text-xs text-blue-500">O</span>
                  </div>
                  <span className="font-medium">OpenSea</span>
                </div>
                
                <div className="flex items-center space-x-2 text-white/70 hover:text-white transition-colors">
                  <div className="w-6 h-6 rounded-full bg-indigo-500/20 flex items-center justify-center">
                    <span className="text-xs text-indigo-500">P</span>
                  </div>
                  <span className="font-medium">Polygon</span>
                </div>
                
                <div className="flex items-center space-x-2 text-white/70 hover:text-white transition-colors">
                  <div className="w-6 h-6 rounded-full bg-yellow-500/20 flex items-center justify-center">
                    <span className="text-xs text-yellow-500">B</span>
                  </div>
                  <span className="font-medium">Binance NFT</span>
                </div>
                
                <div className="flex items-center space-x-2 text-white/70 hover:text-white transition-colors">
                  <div className="w-6 h-6 rounded-full bg-green-500/20 flex items-center justify-center">
                    <span className="text-xs text-green-500">R</span>
                  </div>
                  <span className="font-medium">Rarible</span>
                </div>
              </div>
            </div>
          </section>
          
          {/* Features Section */}
          <section className="py-16 md:py-24 relative overflow-hidden">
            <div className="absolute inset-0 bg-grid-pattern opacity-10 pointer-events-none"></div>
            
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                Revolutionary <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary to-blue-400">NFT Features</span>
              </h2>
              <p className="text-white/60 max-w-2xl mx-auto">
                MoonVault combines cutting-edge technology with intuitive design for both beginners and pros
              </p>
            </div>
            
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="bg-gradient-to-br from-[#191932]/50 to-[#15152D]/50 rounded-xl p-6 border border-white/10 shadow-xl backdrop-blur-sm">
                  <div className="bg-primary/20 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
                    <Wallet className="text-primary w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-bold mb-3">Multi-Chain Wallet</h3>
                  <p className="text-white/60">Secure management of digital assets across Ethereum, Polygon, and BSC with military-grade encryption.</p>
                </div>
                
                <div className="bg-gradient-to-br from-[#191932]/50 to-[#15152D]/50 rounded-xl p-6 border border-white/10 shadow-xl backdrop-blur-sm">
                  <div className="bg-blue-500/20 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
                    <Layers className="text-blue-500 w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-bold mb-3">NFT Creation</h3>
                  <p className="text-white/60">Create, mint, and distribute your own NFT collections with gas-optimized ERC-721 and ERC-1155 support.</p>
                </div>
                
                <div className="bg-gradient-to-br from-[#191932]/50 to-[#15152D]/50 rounded-xl p-6 border border-white/10 shadow-xl backdrop-blur-sm">
                  <div className="bg-indigo-500/20 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
                    <Shield className="text-indigo-500 w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-bold mb-3">Advanced Security</h3>
                  <p className="text-white/60">Multi-signature transactions, hardware wallet integration, and biometric authentication for enterprise-grade protection.</p>
                </div>
              </div>
            </div>
          </section>
          
          {/* Made With Section */}
          <section className="pb-8 text-center">
            <div className="text-xs text-white/40">
              Made with ❤️
            </div>
          </section>
        </main>
      </div>
    );
  }
  
  // Dashboard view for connected users
  return (
    <div className="min-h-screen flex flex-col bg-[#0B0B14] text-white">
      <header className="border-b border-white/10 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center">
            <span className="text-xl font-bold mr-2 flex items-center">
              <span className="text-primary">Moon</span>Vault
              <span className="ml-1 text-xs text-primary uppercase font-medium">NFT</span>
            </span>
            <div className="ml-2 px-2 py-1 text-xs rounded-md bg-primary/20 text-primary">
              {network === 'ethereum' ? 'ETH' : network === 'polygon' ? 'POLYGON' : 'BSC'}
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="px-3 py-1.5 text-sm rounded-md bg-white/5 border border-white/10">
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
              <p className="text-sm text-white/60">
                Manage and explore your digital collectibles
              </p>
            </div>
            
            <div className="mt-4 sm:mt-0 flex items-center space-x-3">
              <Button 
                asChild 
                className="bg-gradient-to-r from-blue-600 to-primary hover:from-blue-700 hover:to-primary/90 text-white border-none"
              >
                <Link href="/create-nft">
                  <Plus className="mr-2 h-4 w-4" />
                  Create NFT
                </Link>
              </Button>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-gradient-to-br from-[#191932]/50 to-[#15152D]/50 rounded-xl p-5 border border-white/10">
              <p className="text-sm text-white/60 mb-1">Total NFTs</p>
              {isLoadingStats ? (
                <div className="h-8 w-16 bg-white/10 rounded animate-pulse"></div>
              ) : (
                <p className="text-2xl font-bold">{stats?.totalNfts || 0}</p>
              )}
            </div>
            
            <div className="bg-gradient-to-br from-[#191932]/50 to-[#15152D]/50 rounded-xl p-5 border border-white/10">
              <p className="text-sm text-white/60 mb-1">Collections</p>
              {isLoadingStats ? (
                <div className="h-8 w-16 bg-white/10 rounded animate-pulse"></div>
              ) : (
                <p className="text-2xl font-bold">{stats?.collections || 0}</p>
              )}
            </div>
            
            <div className="bg-gradient-to-br from-[#191932]/50 to-[#15152D]/50 rounded-xl p-5 border border-white/10">
              <p className="text-sm text-white/60 mb-1">Floor Value</p>
              {isLoadingStats ? (
                <div className="h-8 w-16 bg-white/10 rounded animate-pulse"></div>
              ) : (
                <p className="text-2xl font-bold">{stats?.floorValue || "0"} ETH</p>
              )}
            </div>
            
            <div className="bg-gradient-to-br from-[#191932]/50 to-[#15152D]/50 rounded-xl p-5 border border-white/10">
              <p className="text-sm text-white/60 mb-1">Last Transaction</p>
              {isLoadingStats ? (
                <div className="h-8 w-24 bg-white/10 rounded animate-pulse"></div>
              ) : (
                <p className="text-2xl font-bold">{stats?.lastTransaction || "Never"}</p>
              )}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Link href="/nft-gallery">
            <div className="bg-gradient-to-br from-[#191932]/50 to-[#15152D]/50 rounded-xl p-4 border border-white/10 hover:border-primary/50 transition-colors cursor-pointer flex justify-between items-center">
              <div className="flex items-center">
                <div className="bg-primary/20 w-10 h-10 rounded-lg flex items-center justify-center mr-3">
                  <Layers className="text-primary w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-medium">NFT Gallery</h3>
                  <p className="text-sm text-white/60">View your full collection</p>
                </div>
              </div>
              <ChevronRight className="h-5 w-5 text-white/40" />
            </div>
          </Link>
          
          <Link href="/create-nft">
            <div className="bg-gradient-to-br from-[#191932]/50 to-[#15152D]/50 rounded-xl p-4 border border-white/10 hover:border-blue-500/50 transition-colors cursor-pointer flex justify-between items-center">
              <div className="flex items-center">
                <div className="bg-blue-500/20 w-10 h-10 rounded-lg flex items-center justify-center mr-3">
                  <Plus className="text-blue-500 w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-medium">Create NFT</h3>
                  <p className="text-sm text-white/60">Mint a new collectible</p>
                </div>
              </div>
              <ChevronRight className="h-5 w-5 text-white/40" />
            </div>
          </Link>
          
          <Link href="/transactions">
            <div className="bg-gradient-to-br from-[#191932]/50 to-[#15152D]/50 rounded-xl p-4 border border-white/10 hover:border-indigo-500/50 transition-colors cursor-pointer flex justify-between items-center">
              <div className="flex items-center">
                <div className="bg-indigo-500/20 w-10 h-10 rounded-lg flex items-center justify-center mr-3">
                  <History className="text-indigo-500 w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-medium">Transactions</h3>
                  <p className="text-sm text-white/60">View your history</p>
                </div>
              </div>
              <ChevronRight className="h-5 w-5 text-white/40" />
            </div>
          </Link>
        </div>

        {/* Featured NFTs */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold">Your NFTs</h2>
            <Button 
              variant="ghost" 
              size="sm" 
              asChild 
              className="text-white/70 hover:text-white hover:bg-white/10"
            >
              <Link href="/nft-gallery">View All</Link>
            </Button>
          </div>

          {isLoadingNfts ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="animate-pulse bg-gradient-to-br from-[#191932]/50 to-[#15152D]/50 rounded-xl overflow-hidden shadow-sm border border-white/10 h-[320px]">
                  <div className="bg-white/5 h-64"></div>
                  <div className="p-4">
                    <div className="h-4 bg-white/10 rounded w-3/4 mb-2"></div>
                    <div className="h-4 bg-white/10 rounded w-1/2"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : nftsError ? (
            <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-4 rounded-lg">
              Failed to load NFTs. Please try again.
            </div>
          ) : featuredNfts.length === 0 ? (
            <div className="bg-gradient-to-br from-[#191932]/50 to-[#15152D]/50 border border-white/10 text-white/70 p-8 rounded-lg text-center">
              <Layers className="mx-auto h-10 w-10 mb-2 text-white/40" />
              <h4 className="font-medium mb-2">No NFTs Found</h4>
              <p className="text-sm mb-4">
                You don't have any NFTs in your collection yet.
              </p>
              <Button 
                asChild 
                className="bg-gradient-to-r from-blue-600 to-primary hover:from-blue-700 hover:to-primary/90 text-white border-none"
              >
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
