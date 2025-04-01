import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { useState, useEffect } from "react";
import { WalletProvider } from "@/lib/wallet";
import { WebSocketProvider } from "@/components/websocket-provider";
import { ThemeProvider } from "@/lib/theme-provider";
import ErrorBoundary from "@/components/ui/error-boundary";
import { lazyLoad } from "@/lib/lazy-load";

// Lazy-loaded components with code splitting
const Sidebar = lazyLoad(() => import("@/components/sidebar"), { compact: true });
const MobileNav = lazyLoad(() => import("@/components/mobile-nav"), { compact: true });

// Lazy-loaded pages
const Home = lazyLoad(() => import("@/pages/home"));
const NFTGallery = lazyLoad(() => import("@/pages/nft-gallery"));
const CreateNFT = lazyLoad(() => import("@/pages/create-nft"));
const NotFound = lazyLoad(() => import("@/pages/not-found"), { compact: true });

// Transactions, Settings and Favorites are other routes we might have
const Transactions = lazyLoad(() => import("@/pages/transactions"), { 
  delayMs: 400, // Slightly longer delay for smoother experience
});
const Settings = lazyLoad(() => import("@/pages/settings"), { compact: true });
const Favorites = lazyLoad(() => import("@/pages/favorites"));

// Track routes for performance monitoring
const trackPageView = (path: string) => {
  // In production this would connect to an analytics service
  console.info(`[Navigation] Page viewed: ${path}`);
  
  // Performance mark for debugging
  if (typeof performance !== 'undefined' && performance.mark) {
    performance.mark(`navigation:${path}`);
  }
};

function Router() {
  const [location] = useLocation();
  
  // Track route changes
  useEffect(() => {
    trackPageView(location);
  }, [location]);
  
  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <MobileNav />
      
      <div className="flex-1">
        <main className="min-h-screen pb-16 md:pb-0">
          <ErrorBoundary>
            <Switch>
              <Route path="/" component={Home} />
              <Route path="/nft-gallery" component={NFTGallery} />
              <Route path="/create-nft" component={CreateNFT} />
              <Route path="/transactions" component={Transactions} />
              <Route path="/settings" component={Settings} />
              <Route path="/favorites" component={Favorites} />
              <Route component={NotFound} />
            </Switch>
          </ErrorBoundary>
        </main>
      </div>
    </div>
  );
}

function App() {
  // Preload critical components when idle
  useEffect(() => {
    if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
      // @ts-ignore - TypeScript doesn't include requestIdleCallback by default
      window.requestIdleCallback(() => {
        // Preload future routes during idle time
        import("@/pages/settings");
        import("@/pages/transactions");
      });
    }
  }, []);
  
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <WalletProvider>
            <WebSocketProvider>
              <Router />
              <Toaster />
            </WebSocketProvider>
          </WalletProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;
