import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { useWallet } from "@/lib/wallet";
import { 
  Home, 
  Image, 
  History, 
  Star, 
  Settings, 
  PlusCircle, 
  Layers,
  BarChart2,
  Wallet
} from "lucide-react";

const navItems = [
  { name: "Dashboard", href: "/", icon: <Home className="w-4 h-4 mr-3" /> },
  { name: "Portfolio", href: "/portfolio", icon: <BarChart2 className="w-4 h-4 mr-3" /> },
  { name: "NFT Gallery", href: "/nft-gallery", icon: <Layers className="w-4 h-4 mr-3" /> },
  { name: "Create NFT", href: "/create-nft", icon: <PlusCircle className="w-4 h-4 mr-3" /> },
  { name: "Transactions", href: "/transactions", icon: <History className="w-4 h-4 mr-3" /> },
  { name: "Favorites", href: "/favorites", icon: <Star className="w-4 h-4 mr-3" /> },
  { name: "Settings", href: "/settings", icon: <Settings className="w-4 h-4 mr-3" /> },
];

export default function Sidebar() {
  const [location] = useLocation();
  const { 
    status, 
    walletAddress, 
    balance, 
    balanceUsd,
    network 
  } = useWallet();
  
  const isConnected = status === "connected";
  
  return (
    <aside className="bg-background border-r border-border w-full md:w-64 md:flex md:flex-col md:min-h-screen hidden md:block">
      <div className="p-6">
        <h1 className="text-2xl font-bold text-primary">MoonVault</h1>
      </div>
      <nav className="mt-6 flex-1">
        <ul>
          {navItems.map((item) => (
            <li 
              key={item.name}
              className={cn(
                "px-6 py-3",
                location === item.href 
                  ? "bg-primary/10 border-l-4 border-primary" 
                  : "border-l-4 border-transparent"
              )}
            >
              <Link 
                href={item.href}
                className={cn(
                  "flex items-center",
                  location === item.href 
                    ? "text-primary" 
                    : "text-foreground hover:text-primary transition-colors"
                )}
              >
                {item.icon}
                <span>{item.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      {isConnected && (
        <div className="p-6 border-t border-border">
          <div className="bg-card rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-muted-foreground">
                {network === 'ethereum' ? 'ETH' : network === 'polygon' ? 'MATIC' : 'BNB'} Balance
              </span>
              <span className="text-sm font-bold text-foreground">{balance}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-muted-foreground">USD Value</span>
              <span className="text-sm font-bold text-foreground">{balanceUsd}</span>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
