import { Nft } from "@shared/schema";
import { useState } from "react";
import NFTDetailModal from "./nft-detail-modal";

interface NFTCardProps {
  nft: Nft;
  onToggleFavorite: (id: number) => void;
}

export default function NFTCard({ nft, onToggleFavorite }: NFTCardProps) {
  const [showModal, setShowModal] = useState(false);
  
  return (
    <>
      <div 
        className="nft-card bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow border border-gray-100 cursor-pointer"
        onClick={() => setShowModal(true)}
      >
        <div className="relative">
          {nft.mediaType === 'video' ? (
            <div className="w-full aspect-square flex items-center justify-center bg-gray-800">
              <i className="fas fa-film text-5xl text-white"></i>
            </div>
          ) : (
            <img 
              src={nft.imageUrl} 
              alt={nft.name} 
              className="w-full aspect-square object-cover" 
            />
          )}
          <div className="absolute top-2 right-2 bg-white/90 px-2 py-1 rounded-full text-xs font-medium">
            #{nft.tokenId}
          </div>
          {nft.mediaType !== 'image' && (
            <div className="absolute top-2 left-2 bg-pink-500 px-2 py-1 rounded-full text-xs font-medium text-white">
              {nft.mediaType === 'video' ? 'Video' : '3D'}
            </div>
          )}
        </div>
        <div className="p-4">
          <h3 className="font-bold">{nft.name}</h3>
          <p className="text-sm text-gray-600 mt-1">{nft.collection}</p>
          <div className="flex justify-between items-center mt-3">
            <div className="flex items-center">
              {/* Just a placeholder image for now */}
              <div className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center">
                <i className="fas fa-user text-xs text-gray-500"></i>
              </div>
              <span className="text-xs text-gray-600 ml-1">{nft.creatorName}</span>
            </div>
            <span className="text-sm font-medium">{nft.price} ETH</span>
          </div>
        </div>
      </div>
      
      {showModal && (
        <NFTDetailModal 
          nft={nft} 
          onClose={() => setShowModal(false)}
          onToggleFavorite={onToggleFavorite}
        />
      )}
    </>
  );
}
