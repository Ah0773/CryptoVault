import { useWallet } from "@/hooks/use-wallet";
import { Button } from "@/components/ui/button";

export default function WalletConnector() {
  const { wallet, connectWallet, disconnectWallet, isConnecting } = useWallet();

  return (
    <div className="mt-4 md:mt-0">
      {wallet.isConnected ? (
        <div id="wallet-status">
          <div className="flex items-center space-x-2 mb-2">
            <div className="w-3 h-3 rounded-full bg-green-500"></div>
            <span className="font-mono text-sm text-gray-700 truncate">
              {wallet.shortenedAddress}
            </span>
            <button 
              className="text-gray-500 hover:text-gray-700"
              onClick={() => {
                navigator.clipboard.writeText(wallet.address);
              }}
            >
              <i className="fas fa-clipboard"></i>
            </button>
          </div>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={disconnectWallet} 
            className="w-full"
          >
            Disconnect Wallet
          </Button>
        </div>
      ) : (
        <Button 
          id="connect-wallet" 
          onClick={connectWallet} 
          disabled={isConnecting}
          className="bg-primary hover:bg-primary/90 text-white"
        >
          <i className="fas fa-wallet mr-2"></i>
          <span>{isConnecting ? 'Connecting...' : 'Connect Wallet'}</span>
        </Button>
      )}
    </div>
  );
}
