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
const Footer = lazyLoad(() => import("@/components/footer"), { compact: true });
const CookieConsent = lazyLoad(() => import("@/components/cookie-consent"), { compact: true });

// Lazy-loaded pages
const Home = lazyLoad(() => import("@/pages/home"));
const NFTGallery = lazyLoad(() => import("@/pages/nft-gallery"));
const CreateNFT = lazyLoad(() => import("@/pages/create-nft"));
const Favorites = lazyLoad(() => import("@/pages/favorites"));
const Transactions = lazyLoad(() => import("@/pages/transactions"));
const Settings = lazyLoad(() => import("@/pages/settings"));
const Wallet = lazyLoad(() => import("@/pages/wallet"));
const Legal = lazyLoad(() => import("@/pages/legal"), { compact: true });
const NotFound = lazyLoad(() => import("@/pages/not-found"), { compact: true });

// We'll create fallback components for routes that might not exist yet
const NotFoundFallback = () => (
  <div className="py-20 text-center">
    <h1 className="text-2xl font-bold mb-4">Page Not Found</h1>
    <p>The page you're looking for doesn't exist or has been moved.</p>
  </div>
);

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
      
      <div className="flex-1 flex flex-col">
        <main className="flex-1 pb-16 md:pb-0">
          <ErrorBoundary>
            <Switch>
              <Route path="/" component={Home} />
              <Route path="/nft-gallery" component={NFTGallery} />
              <Route path="/create-nft" component={CreateNFT} />
              <Route path="/favorites" component={Favorites} />
              <Route path="/transactions" component={Transactions} />
              <Route path="/settings" component={Settings} />
              <Route path="/wallet" component={Wallet} />
              <Route path="/legal/:document" component={Legal} />
              <Route path="/legal" component={Legal} />
              <Route component={NotFound} />
            </Switch>
          </ErrorBoundary>
        </main>
        <Footer />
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
        // Preload future routes during idle time for better performance
        import("@/pages/nft-gallery");
        import("@/pages/create-nft");
        import("@/pages/favorites");
        import("@/pages/transactions");
        import("@/pages/settings");
        import("@/pages/wallet");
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
              <CookieConsent />
              <Toaster />
            </WebSocketProvider>
          </WalletProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;
