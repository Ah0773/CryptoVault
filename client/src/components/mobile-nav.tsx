import { useState } from "react";
import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useWallet } from "@/lib/wallet";
import { useTheme } from "@/lib/theme-provider";
import { 
  Home, 
  Layers, 
  PlusCircle,
  History, 
  Star, 
  Settings,
  Menu,
  Moon,
  Sun,
  BarChart2
} from "lucide-react";
import { Button } from "@/components/ui/button";

const navItems = [
  { name: "Dashboard", href: "/", icon: <Home className="w-4 h-4 mb-1" /> },
  { name: "Portfolio", href: "/portfolio", icon: <BarChart2 className="w-4 h-4 mb-1" /> },
  { name: "NFT Gallery", href: "/nft-gallery", icon: <Layers className="w-4 h-4 mb-1" /> },
  { name: "Create NFT", href: "/create-nft", icon: <PlusCircle className="w-4 h-4 mb-1" /> },
  { name: "Transactions", href: "/transactions", icon: <History className="w-4 h-4 mb-1" /> },
];

export function MobileNav() {
  const [location] = useLocation();
  const [open, setOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const { 
    status, 
    walletAddress, 
    balance, 
    balanceUsd, 
    network
  } = useWallet();
  
  const isConnected = status === "connected";
  
  return (
    <>
      {/* Top Mobile Navigation */}
      <div className="md:hidden bg-background border-b border-border py-3 px-4 flex items-center justify-between">
        <h1 className="text-xl font-bold text-primary">MoonVault</h1>
        <div className="flex items-center gap-2">
          <Button 
            variant="ghost" 
            size="icon"
            onClick={toggleTheme}
            className="rounded-full"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? (
              <Sun className="h-5 w-5" />
            ) : (
              <Moon className="h-5 w-5" />
            )}
          </Button>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <button className="text-foreground">
                <Menu className="w-6 h-6" />
              </button>
            </SheetTrigger>
            <SheetContent side="left" className="p-0">
              <div className="flex flex-col h-full">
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
                          onClick={() => setOpen(false)}
                          className={cn(
                            "flex items-center",
                            location === item.href 
                              ? "text-primary" 
                              : "text-foreground hover:text-primary transition-colors"
                          )}
                        >
                          {item.icon}
                          <span className="ml-3">{item.name}</span>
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
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
      
      {/* Bottom Mobile Navigation */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-background border-t border-border flex justify-around py-3 z-10">
        {navItems.map((item) => (
          <Link href={item.href} key={item.name}>
            <button 
              className={cn(
                "flex flex-col items-center",
                location === item.href ? "text-primary" : "text-muted-foreground"
              )}
            >
              {item.icon}
              <span className="text-xs mt-1">{item.name}</span>
            </button>
          </Link>
        ))}
      </div>
    </>
  );
}

export default MobileNav;
