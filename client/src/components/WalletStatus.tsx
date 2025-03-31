import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useWallet } from "@/hooks/useWallet";
import { apiRequest } from "@/lib/queryClient";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";

export default function WalletStatus() {
  const { address, isConnected, disconnect } = useWallet();
  const { toast } = useToast();
  const [isDisconnecting, setIsDisconnecting] = useState(false);

  // Fetch wallet info from the API
  const { data: walletInfo, isLoading } = useQuery({
    queryKey: ['/api/wallet'],
    enabled: isConnected,
  });

  const handleDisconnect = async () => {
    try {
      setIsDisconnecting(true);
      await apiRequest('POST', '/api/wallet/disconnect', {});
      disconnect();
      
      // Invalidate queries that depend on wallet connection
      queryClient.invalidateQueries({ queryKey: ['/api/wallet'] });
      queryClient.invalidateQueries({ queryKey: ['/api/nfts'] });
      queryClient.invalidateQueries({ queryKey: ['/api/transactions'] });
      queryClient.invalidateQueries({ queryKey: ['/api/stats'] });
      
      toast({
        title: "Wallet Disconnected",
        description: "Your wallet has been successfully disconnected",
      });
    } catch (error) {
      console.error("Failed to disconnect wallet:", error);
      toast({
        title: "Disconnection Failed",
        description: "Failed to disconnect your wallet. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsDisconnecting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-between">
        <div>
          <Skeleton className="h-4 w-16 mb-1" />
          <Skeleton className="h-4 w-32" />
        </div>
        <Skeleton className="h-8 w-24" />
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between">
      <div>
        {isConnected ? (
          <>
            <p className="text-xs text-green-400">Connected</p>
            <p className="text-xs font-mono truncate w-32" title={address}>
              {address}
            </p>
          </>
        ) : (
          <>
            <p className="text-xs text-red-400">Disconnected</p>
            <p className="text-xs text-gray-400">No wallet connected</p>
          </>
        )}
      </div>
      {isConnected && (
        <Button 
          variant="destructive" 
          size="sm" 
          onClick={handleDisconnect}
          disabled={isDisconnecting}
          className="text-xs px-2 py-1 h-auto"
        >
          Disconnect
        </Button>
      )}
    </div>
  );
}

// Import at the top level to avoid TypeScript error
import { useQuery } from "@tanstack/react-query";
