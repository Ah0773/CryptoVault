import WalletConnector from "@/components/wallet-connector";
import { useNFTCollection } from "@/hooks/use-nft-collection";
import NFTCard from "@/components/nft-card";

export default function Favorites() {
  const { 
    favorites, 
    favoritesLoading, 
    toggleFavorite 
  } = useNFTCollection();
  
  return (
    <main className="flex-1 p-6 pb-20 md:pb-6">
      {/* Header */}
      <header className="mb-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Favorite NFTs</h2>
            <p className="text-gray-600 mt-1">Your saved digital collectibles</p>
          </div>
          
          <WalletConnector />
        </div>
      </header>
      
      {/* Favorites Collection */}
      {favoritesLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[...Array(4)].map((_, index) => (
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
      ) : favorites.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {favorites.map((nft) => (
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
            <i className="fas fa-heart text-3xl text-gray-400"></i>
          </div>
          <h3 className="text-lg font-medium text-gray-900">No Favorites Yet</h3>
          <p className="mt-1 text-gray-500">
            Add NFTs to your favorites by clicking the heart icon.
          </p>
        </div>
      )}
    </main>
  );
}
