import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import NFTGallery from "@/pages/nft-gallery";
import CreateNFT from "@/pages/create-nft";
import { useState, useEffect } from "react";
import { WalletProvider } from "@/lib/wallet";
import Sidebar from "@/components/sidebar";
import MobileNav from "@/components/mobile-nav";
import { WebSocketProvider } from "@/components/websocket-provider";
import { ThemeProvider } from "@/lib/theme-provider";

function Router() {
  const [location] = useLocation();
  
  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <MobileNav />
      
      <div className="flex-1">
        <main className="min-h-screen pb-16 md:pb-0">
          <Switch>
            <Route path="/" component={Home} />
            <Route path="/nft-gallery" component={NFTGallery} />
            <Route path="/create-nft" component={CreateNFT} />
            <Route component={NotFound} />
          </Switch>
        </main>
      </div>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <WalletProvider>
          {/* WebSocketProvider temporarily disabled due to reconnection issues */}
          <Router />
          <Toaster />
        </WalletProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
