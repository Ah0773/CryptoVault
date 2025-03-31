import { Switch, Route } from "wouter";
import { useState, useEffect } from "react";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/Dashboard";
import Collection from "@/pages/Collection";
import Transactions from "@/pages/Transactions";
import Settings from "@/pages/Settings";
import Sidebar from "@/components/Sidebar";
import MobileNav from "@/components/MobileNav";
import { useToast } from "@/hooks/use-toast";
import ConnectWalletModal from "@/components/ConnectWalletModal";
import { useWallet } from "@/hooks/useWallet";

function Router() {
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const { isConnected } = useWallet();
  const [showConnectModal, setShowConnectModal] = useState(false);
  const { toast } = useToast();
  
  useEffect(() => {
    if (!isConnected) {
      setShowConnectModal(true);
    }
  }, [isConnected]);

  useEffect(() => {
    // Check wallet connection status on initial load
    queryClient.prefetchQuery({
      queryKey: ['/api/wallet'],
    });
  }, []);

  const toggleMobileMenu = () => {
    setShowMobileMenu(!showMobileMenu);
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#111827] text-gray-100">
      {/* Sidebar (desktop) */}
      <Sidebar isOpen={true} />
      
      {/* Mobile Header */}
      <div className="md:hidden flex items-center justify-between p-4 bg-gray-800 border-b border-gray-700">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"></div>
          <h1 className="text-lg font-bold">NFT Wallet</h1>
        </div>
        <button 
          className="p-2 rounded-lg hover:bg-gray-700"
          onClick={toggleMobileMenu}
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      </div>

      {/* Main Content */}
      <main className="flex-1 overflow-auto pb-16 md:pb-0">
        <Switch>
          <Route path="/" component={Dashboard}/>
          <Route path="/collection" component={Collection}/>
          <Route path="/transactions" component={Transactions}/>
          <Route path="/settings" component={Settings}/>
          <Route component={NotFound} />
        </Switch>
      </main>

      {/* Mobile Navigation */}
      <MobileNav />

      {/* Connect Wallet Modal */}
      <ConnectWalletModal 
        isOpen={showConnectModal} 
        onClose={() => {
          if (isConnected) {
            setShowConnectModal(false);
          } else {
            toast({
              title: "Wallet Required",
              description: "Please connect a wallet to use the app",
              variant: "destructive"
            });
          }
        }}
      />
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router />
      <Toaster />
    </QueryClientProvider>
  );
}

export default App;
