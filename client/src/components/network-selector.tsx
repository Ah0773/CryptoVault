import { useState } from 'react';
import { useWallet } from '@/lib/wallet';
import { NetworkName, CHAIN_CONFIGS } from '@/lib/chain-config';
import { Check, ChevronDown, Wifi, Globe } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface NetworkSelectorProps {
  onOpenNetworkWizard?: () => void;
}

export default function NetworkSelector({ onOpenNetworkWizard }: NetworkSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { toast } = useToast();
  
  const {
    network,
    networkDisplayName,
    supportedNetworks,
    switchToNetwork,
    status,
    isLoading
  } = useWallet();
  
  const handleNetworkChange = async (networkName: NetworkName) => {
    if (network === networkName) return;
    
    try {
      await switchToNetwork(networkName);
      toast({
        title: 'Network Changed',
        description: `Successfully switched to ${CHAIN_CONFIGS[networkName].chainName}`,
      });
    } catch (error) {
      toast({
        title: 'Network Change Failed',
        description: error instanceof Error ? error.message : 'Failed to switch networks',
        variant: 'destructive',
      });
    }
  };
  
  // Disable network selector if not connected
  const isDisabled = status !== 'connected' || isLoading;
  
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild disabled={isDisabled}>
        <Button 
          variant="outline" 
          className={`flex items-center space-x-2 ${isDisabled ? 'opacity-50 cursor-not-allowed' : ''}`} 
          onClick={() => setIsOpen(true)}
        >
          <div className="w-4 h-4 rounded-full bg-primary/20 flex items-center justify-center overflow-hidden">
            <img
              src={CHAIN_CONFIGS[network].iconUrl}
              alt={networkDisplayName}
              className="w-3 h-3 object-contain"
              onError={(e) => {
                // Replace broken image with a colored div
                const target = e.target as HTMLImageElement;
                target.style.display = 'none';
              }}
            />
          </div>
          <span className="text-sm font-medium">{networkDisplayName}</span>
          {isLoading ? (
            <div className="w-4 h-4 rounded-full border-2 border-t-transparent border-primary animate-spin"></div>
          ) : (
            <ChevronDown className="h-4 w-4 text-gray-500" />
          )}
        </Button>
      </DropdownMenuTrigger>
      
      <DropdownMenuContent align="end" className="w-44">
        {supportedNetworks.map((networkName) => (
          <DropdownMenuItem
            key={networkName}
            className="flex items-center justify-between cursor-pointer"
            onClick={() => handleNetworkChange(networkName)}
          >
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 rounded-full bg-primary/20 flex items-center justify-center overflow-hidden">
                <img
                  src={CHAIN_CONFIGS[networkName].iconUrl}
                  alt={CHAIN_CONFIGS[networkName].chainName}
                  className="w-3 h-3 object-contain"
                  onError={(e) => {
                    // Replace broken image with a colored div
                    const target = e.target as HTMLImageElement;
                    target.style.display = 'none';
                  }}
                />
              </div>
              <span>{CHAIN_CONFIGS[networkName].chainName}</span>
            </div>
            {network === networkName && <Check className="h-4 w-4 text-primary" />}
          </DropdownMenuItem>
        ))}
        
        <DropdownMenuSeparator />
        
        <DropdownMenuItem
          className="flex items-center justify-between cursor-pointer"
          onClick={() => onOpenNetworkWizard && onOpenNetworkWizard()}
        >
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 flex items-center justify-center">
              <Globe className="h-4 w-4 text-primary" />
            </div>
            <span>Network Wizard</span>
          </div>
          <Wifi className="h-4 w-4 text-primary" />
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}