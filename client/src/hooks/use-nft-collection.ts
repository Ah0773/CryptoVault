import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { queryClient } from "@/lib/queryClient";
import { useState } from "react";
import { NFTFilter, NFTSort } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

// Default user ID for our demo
const DEFAULT_USER_ID = 1;

export function useNFTCollection() {
  const { toast } = useToast();
  const [filter, setFilter] = useState<NFTFilter>("all");
  const [sort, setSort] = useState<NFTSort>("recent");
  
  // Fetch NFTs based on filter and sort
  const { 
    data: nfts = [], 
    isLoading,
    isError
  } = useQuery({
    queryKey: [`/api/nfts?filter=${filter}&sort=${sort}`],
  });
  
  // Toggle favorite mutation
  const toggleFavoriteMutation = useMutation({
    mutationFn: async (nftId: number) => {
      return apiRequest('POST', `/api/nfts/${nftId}/favorite`, {});
    },
    onSuccess: async () => {
      // Invalidate queries to refresh NFT data
      await queryClient.invalidateQueries({ queryKey: ['/api/nfts'] });
      await queryClient.invalidateQueries({ queryKey: [`/api/nfts/favorites/${DEFAULT_USER_ID}`] });
    },
    onError: (error) => {
      toast({
        title: "Failed to update",
        description: "Could not update favorite status",
        variant: "destructive",
      });
      console.error("Failed to toggle favorite:", error);
    }
  });
  
  // Get favorites
  const { 
    data: favorites = [],
    isLoading: favoritesLoading 
  } = useQuery({
    queryKey: [`/api/nfts/favorites/${DEFAULT_USER_ID}`],
  });
  
  // Handle filter change
  const handleFilterChange = (newFilter: NFTFilter) => {
    setFilter(newFilter);
  };
  
  // Handle sort change
  const handleSortChange = (newSort: NFTSort) => {
    setSort(newSort);
  };
  
  // Toggle favorite status for an NFT
  const toggleFavorite = (nftId: number) => {
    toggleFavoriteMutation.mutate(nftId);
  };
  
  return {
    nfts,
    favorites,
    isLoading,
    favoritesLoading,
    isError,
    filter,
    sort,
    handleFilterChange,
    handleSortChange,
    toggleFavorite,
  };
}
