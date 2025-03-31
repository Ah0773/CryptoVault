import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import { useState, useEffect } from "react";
import { WalletProvider } from "@/lib/wallet";
import { Web3Provider } from "@/lib/wallet-provider";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Web3Provider>
        <WalletProvider>
          <Router />
          <Toaster />
        </WalletProvider>
      </Web3Provider>
    </QueryClientProvider>
  );
}

export default App;
