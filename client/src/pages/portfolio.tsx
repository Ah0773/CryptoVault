import React, { useState } from 'react';
import Header from "@/components/layout/header";
import MobileNavigation from "@/components/layout/mobile-navigation";
import PortfolioValue from "@/components/portfolio-value";
import { useWallet } from "@/lib/wallet";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { PlusCircle, Download, DollarSign, BarChart3, PieChart } from "lucide-react";

export default function Portfolio() {
  const { status, walletAddress } = useWallet();
  const [portfolioTab, setPortfolioTab] = useState("overview");
  
  // Show message if wallet is not connected
  if (status !== "connected") {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-2xl font-display font-bold mb-4">Portfolio View</h2>
            <p className="mb-6 text-gray-600 max-w-md mx-auto">
              Connect your wallet to view your portfolio value and assets
            </p>
          </div>
        </main>
      </div>
    );
  }
  
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
          <div>
            <h2 className="font-display text-2xl font-bold text-gray-900">Your Portfolio</h2>
            <p className="mt-1 text-sm text-gray-500">View and track your crypto assets across chains</p>
          </div>
          <div className="mt-4 sm:mt-0 flex items-center space-x-3">
            <Button variant="outline" size="sm" className="flex items-center gap-1">
              <Download className="w-4 h-4" />
              Export
            </Button>
          </div>
        </div>
        
        <Tabs defaultValue="overview" value={portfolioTab} onValueChange={setPortfolioTab} className="mb-6">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="tokens">Tokens</TabsTrigger>
            <TabsTrigger value="nfts">NFTs</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>
          
          <TabsContent value="overview" className="mt-6">
            <div className="grid grid-cols-1 gap-6">
              {/* Full Portfolio Value with Chart */}
              <PortfolioValue showChart={true} />
              
              {/* Additional Insights */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <BarChart3 className="w-5 h-5 text-primary" />
                      Asset Allocation
                    </CardTitle>
                    <CardDescription>Distribution of your investments</CardDescription>
                  </CardHeader>
                  <CardContent className="h-[250px] flex items-center justify-center text-muted-foreground">
                    Asset allocation chart will appear here
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <PieChart className="w-5 h-5 text-primary" />
                      Chain Distribution
                    </CardTitle>
                    <CardDescription>Assets by blockchain network</CardDescription>
                  </CardHeader>
                  <CardContent className="h-[250px] flex items-center justify-center text-muted-foreground">
                    Chain distribution chart will appear here
                  </CardContent>
                </Card>
              </div>
              
              {/* Quick Actions */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                <Card>
                  <CardContent className="p-6">
                    <Button variant="outline" className="w-full flex items-center justify-center gap-2">
                      <PlusCircle className="w-4 h-4" />
                      Add Tokens
                    </Button>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-6">
                    <Button variant="outline" className="w-full flex items-center justify-center gap-2">
                      <DollarSign className="w-4 h-4" />
                      Swap Tokens
                    </Button>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-6">
                    <Button variant="outline" className="w-full flex items-center justify-center gap-2">
                      <Download className="w-4 h-4" />
                      Export History
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>
          
          <TabsContent value="tokens">
            <Card>
              <CardHeader>
                <CardTitle>Token Holdings</CardTitle>
                <CardDescription>Your cryptocurrency tokens across all chains</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Your token holdings will be displayed here
                </p>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="nfts">
            <Card>
              <CardHeader>
                <CardTitle>NFT Holdings</CardTitle>
                <CardDescription>Your non-fungible tokens across all chains</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Your NFT holdings will be displayed here
                </p>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="analytics">
            <Card>
              <CardHeader>
                <CardTitle>Portfolio Analytics</CardTitle>
                <CardDescription>Detailed analytics and performance metrics</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Advanced analytics will be displayed here
                </p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
      
      <MobileNavigation />
    </div>
  );
}