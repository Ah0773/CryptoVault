import { useState } from "react";
import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useWallet } from "@/hooks/use-wallet";

const navItems = [
  { name: "Collection", href: "/", icon: "image" },
  { name: "Transactions", href: "/transactions", icon: "exchange-alt" },
  { name: "Favorites", href: "/favorites", icon: "star" },
  { name: "Settings", href: "/settings", icon: "cog" },
];

export function MobileNav() {
  const [location] = useLocation();
  const [open, setOpen] = useState(false);
  const { wallet } = useWallet();
  
  return (
    <>
      {/* Top Mobile Navigation */}
      <div className="md:hidden bg-white border-b border-gray-200 py-3 px-4 flex items-center justify-between">
        <h1 className="text-xl font-bold text-primary">NFT Vault</h1>
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <button className="text-gray-700">
              <i className="fas fa-bars"></i>
            </button>
          </SheetTrigger>
          <SheetContent side="left" className="p-0">
            <div className="flex flex-col h-full">
              <div className="p-6">
                <h1 className="text-2xl font-bold text-primary">NFT Vault</h1>
              </div>
              <nav className="mt-6 flex-1">
                <ul>
                  {navItems.map((item) => (
                    <li 
                      key={item.name}
                      className={cn(
                        "px-6 py-3",
                        location === item.href 
                          ? "bg-primary bg-opacity-10 border-l-4 border-primary" 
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
                            : "text-gray-700 hover:text-primary transition-colors"
                        )}
                      >
                        <i className={`fas fa-${item.icon} mr-3`}></i>
                        <span>{item.name}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
              {wallet.isConnected && (
                <div className="p-6 border-t border-gray-200">
                  <div className="bg-gray-100 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-600">ETH Balance</span>
                      <span className="text-sm font-bold">{wallet.balance} ETH</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-600">USD Value</span>
                      <span className="text-sm font-bold">${wallet.balanceUsd}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </SheetContent>
        </Sheet>
      </div>
      
      {/* Bottom Mobile Navigation */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 flex justify-around py-3 z-10">
        {navItems.map((item) => (
          <Link href={item.href} key={item.name}>
            <button 
              className={cn(
                "flex flex-col items-center",
                location === item.href ? "text-primary" : "text-gray-600"
              )}
            >
              <i className={`fas fa-${item.icon}`}></i>
              <span className="text-xs mt-1">{item.name}</span>
            </button>
          </Link>
        ))}
      </div>
    </>
  );
}

export default MobileNav;
