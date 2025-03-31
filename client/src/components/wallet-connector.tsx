import { Button } from "@/components/ui/button";
import { useWallet } from "@/lib/wallet.tsx";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function WalletConnector() {
  const { 
    status, 
    walletAddress, 
    shortAddress, 
    avatarColor, 
    connect, 
    disconnect 
  } = useWallet();
  
  if (status === "disconnected") {
    return (
      <Button 
        onClick={connect}
        className="bg-primary hover:bg-primary/90 text-white"
      >
        Connect Wallet
      </Button>
    );
  }
  
  if (status === "connecting") {
    return (
      <Button 
        disabled
        className="bg-primary text-white opacity-70"
      >
        <span className="mr-2">
          <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
        </span>
        Connecting...
      </Button>
    );
  }
  
  return (
    <div className="flex items-center">
      <div className="hidden sm:flex items-center mr-4 text-sm text-gray-600">
        <span className="h-2 w-2 bg-green-500 rounded-full mr-2"></span>
        <span>Connected</span>
      </div>
      
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            className="flex items-center space-x-2 bg-gray-100 hover:bg-gray-200 px-3 py-2"
          >
            <span className="hidden sm:inline">{shortAddress}</span>
            <span className="sm:hidden">{shortAddress}</span>
            <div className={`h-6 w-6 rounded-full bg-${avatarColor || 'gradient-to-r from-purple-400 to-pink-400'}`}></div>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuLabel>My Wallet</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem className="cursor-pointer">
            <i className='bx bx-copy text-gray-500 mr-2'></i>
            Copy Address
          </DropdownMenuItem>
          <DropdownMenuItem className="cursor-pointer">
            <i className='bx bx-cog text-gray-500 mr-2'></i>
            Settings
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem 
            onClick={disconnect}
            className="cursor-pointer text-red-600"
          >
            <i className='bx bx-log-out text-red-500 mr-2'></i>
            Disconnect
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
