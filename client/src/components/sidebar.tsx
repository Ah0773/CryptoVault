import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { useWallet } from "@/hooks/use-wallet";

const navItems = [
  { name: "My Collection", href: "/", icon: "image" },
  { name: "Transactions", href: "/transactions", icon: "exchange-alt" },
  { name: "Favorites", href: "/favorites", icon: "star" },
  { name: "Settings", href: "/settings", icon: "cog" },
];

export default function Sidebar() {
  const [location] = useLocation();
  const { wallet } = useWallet();
  
  return (
    <aside className="bg-white border-r border-gray-200 w-full md:w-64 md:flex md:flex-col md:min-h-screen hidden md:block">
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
                  ? "bg-primary bg-opacity-10 border-l-4 border-primary" 
                  : "border-l-4 border-transparent"
              )}
            >
              <Link 
                href={item.href}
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
    </aside>
  );
}
