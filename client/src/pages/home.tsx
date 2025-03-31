import { useState } from "react";
import WalletConnector from "@/components/wallet-connector";
import NFTCard from "@/components/nft-card";
import { useNFTCollection } from "@/hooks/use-nft-collection";
import { NFTFilter, NFTSort } from "@shared/schema";

export default function Home() {
  const { 
    nfts, 
    isLoading, 
    filter, 
    sort, 
    handleFilterChange, 
    handleSortChange, 
    toggleFavorite 
  } = useNFTCollection();
  
  return (
    <main className="flex-1 p-6 pb-20 md:pb-6">
      {/* Header */}
      <header className="mb-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">My NFT Collection</h2>
            <p className="text-gray-600 mt-1">Manage and view your digital assets</p>
          </div>
          
          <WalletConnector />
        </div>
      </header>
      
      {/* Filter and Sort */}
      <div className="mb-6 flex flex-col md:flex-row md:justify-between md:items-center space-y-4 md:space-y-0">
        <div className="flex space-x-2 overflow-x-auto pb-2">
          <FilterButton 
            label="All NFTs" 
            active={filter === 'all'} 
            onClick={() => handleFilterChange('all')} 
          />
          <FilterButton 
            label="Images" 
            active={filter === 'image'} 
            onClick={() => handleFilterChange('image')} 
          />
          <FilterButton 
            label="Videos" 
            active={filter === 'video'} 
            onClick={() => handleFilterChange('video')} 
          />
          <FilterButton 
            label="3D Art" 
            active={filter === '3d'} 
            onClick={() => handleFilterChange('3d')} 
          />
        </div>
        <div className="flex items-center space-x-2">
          <span className="text-gray-600 text-sm">Sort by:</span>
          <select 
            className="border border-gray-300 rounded-lg py-2 px-3 text-sm bg-white"
            value={sort}
            onChange={(e) => handleSortChange(e.target.value as NFTSort)}
          >
            <option value="recent">Recently Added</option>
            <option value="oldest">Oldest First</option>
            <option value="highToLow">Value: High to Low</option>
            <option value="lowToHigh">Value: Low to High</option>
          </select>
        </div>
      </div>
      
      {/* NFT Collection */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[...Array(8)].map((_, index) => (
            <div 
              key={index} 
              className="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100 animate-pulse"
            >
              <div className="bg-gray-200 w-full aspect-square"></div>
              <div className="p-4 space-y-3">
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                <div className="flex justify-between items-center pt-2">
                  <div className="h-3 bg-gray-200 rounded w-1/4"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/4"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : nfts.length > 0 ? (
        <div id="nft-collection" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {nfts.map((nft) => (
            <NFTCard 
              key={nft.id} 
              nft={nft} 
              onToggleFavorite={toggleFavorite}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <div className="mx-auto w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4">
            <i className="fas fa-image text-3xl text-gray-400"></i>
          </div>
          <h3 className="text-lg font-medium text-gray-900">No NFTs Found</h3>
          <p className="mt-1 text-gray-500">
            Connect your wallet to view your NFT collection.
          </p>
        </div>
      )}
      
      {/* Pagination */}
      {nfts.length > 0 && (
        <div className="mt-8 flex justify-center">
          <nav className="flex items-center space-x-2">
            <button className="px-3 py-1 rounded border border-gray-300 bg-white text-gray-500">
              <i className="fas fa-chevron-left"></i>
            </button>
            <button className="px-3 py-1 rounded border border-primary bg-primary text-white">1</button>
            <button className="px-3 py-1 rounded border border-gray-300 bg-white text-gray-700">2</button>
            <button className="px-3 py-1 rounded border border-gray-300 bg-white text-gray-700">3</button>
            <button className="px-3 py-1 rounded border border-gray-300 bg-white text-gray-500">
              <i className="fas fa-chevron-right"></i>
            </button>
          </nav>
        </div>
      )}
    </main>
  );
}

interface FilterButtonProps {
  label: string;
  active: boolean;
  onClick: () => void;
}

function FilterButton({ label, active, onClick }: FilterButtonProps) {
  return (
    <button
      className={`px-4 py-2 rounded-lg text-sm ${
        active 
          ? "bg-primary text-white" 
          : "bg-white text-gray-700 hover:bg-gray-50"
      }`}
      onClick={onClick}
    >
      {label}
    </button>
  );
}
