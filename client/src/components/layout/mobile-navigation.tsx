import { Link, useLocation } from "wouter";
import { Home, Activity, Wallet, Settings } from 'lucide-react';

export default function MobileNavigation() {
  const [location] = useLocation();
  
  return (
    <div className="sm:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-10">
      <div className="flex justify-around">
        <Link href="/">
          <div className={`flex flex-col items-center py-3 cursor-pointer ${location === "/" ? "text-primary" : "text-gray-500"}`}>
            <Home className="w-5 h-5" />
            <span className="text-xs mt-1">Home</span>
          </div>
        </Link>
        <Link href="/activity">
          <div className={`flex flex-col items-center py-3 cursor-pointer ${location === "/activity" ? "text-primary" : "text-gray-500"}`}>
            <Activity className="w-5 h-5" />
            <span className="text-xs mt-1">Activity</span>
          </div>
        </Link>
        <Link href="/transactions">
          <div className={`flex flex-col items-center py-3 cursor-pointer ${location === "/transactions" ? "text-primary" : "text-gray-500"}`}>
            <Wallet className="w-5 h-5" />
            <span className="text-xs mt-1">Wallet</span>
          </div>
        </Link>
        <Link href="/settings">
          <div className={`flex flex-col items-center py-3 cursor-pointer ${location === "/settings" ? "text-primary" : "text-gray-500"}`}>
            <Settings className="w-5 h-5" />
            <span className="text-xs mt-1">Settings</span>
          </div>
        </Link>
      </div>
    </div>
  );
}
