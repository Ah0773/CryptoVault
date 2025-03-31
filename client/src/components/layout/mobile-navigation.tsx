import { Link, useLocation } from "wouter";

export default function MobileNavigation() {
  const [location] = useLocation();
  
  return (
    <div className="sm:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-10">
      <div className="flex justify-around">
        <Link href="/">
          <a className={`flex flex-col items-center py-3 ${location === "/" ? "text-primary" : "text-gray-500"}`}>
            <i className='bx bx-collection text-xl'></i>
            <span className="text-xs mt-1">Collection</span>
          </a>
        </Link>
        <Link href="/activity">
          <a className={`flex flex-col items-center py-3 ${location === "/activity" ? "text-primary" : "text-gray-500"}`}>
            <i className='bx bx-trending-up text-xl'></i>
            <span className="text-xs mt-1">Activity</span>
          </a>
        </Link>
        <Link href="/wallet">
          <a className={`flex flex-col items-center py-3 ${location === "/wallet" ? "text-primary" : "text-gray-500"}`}>
            <i className='bx bx-wallet text-xl'></i>
            <span className="text-xs mt-1">Wallet</span>
          </a>
        </Link>
        <Link href="/settings">
          <a className={`flex flex-col items-center py-3 ${location === "/settings" ? "text-primary" : "text-gray-500"}`}>
            <i className='bx bx-cog text-xl'></i>
            <span className="text-xs mt-1">Settings</span>
          </a>
        </Link>
      </div>
    </div>
  );
}
