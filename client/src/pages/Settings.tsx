import { useQuery, useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { useWallet } from "@/hooks/useWallet";
import { Skeleton } from "@/components/ui/skeleton";

export default function Settings() {
  const { toast } = useToast();
  const { address, disconnect } = useWallet();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [autoConnect, setAutoConnect] = useState(true);
  const [displayCurrency, setDisplayCurrency] = useState("ETH");
  const [theme, setTheme] = useState("dark");

  // Fetch wallet info (balance, etc.)
  const { data: walletInfo, isLoading } = useQuery({
    queryKey: ['/api/wallet'],
  });

  const handleSaveSettings = () => {
    toast({
      title: "Settings Saved",
      description: "Your preferences have been updated",
    });
  };

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="mb-8">
        <h1 className="text-2xl font-bold mb-1">Settings</h1>
        <p className="text-gray-400">Manage your preferences and wallet settings</p>
      </div>

      <Tabs defaultValue="general" className="space-y-6">
        <TabsList className="bg-gray-800">
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="wallet">Wallet</TabsTrigger>
          <TabsTrigger value="appearance">Appearance</TabsTrigger>
          <TabsTrigger value="about">About</TabsTrigger>
        </TabsList>

        {/* General Settings */}
        <TabsContent value="general">
          <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
              <CardTitle>General Settings</CardTitle>
              <CardDescription>Manage your general preferences</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="notifications">Notifications</Label>
                  <p className="text-sm text-gray-400">Receive updates about your NFTs and transactions</p>
                </div>
                <Switch
                  id="notifications"
                  checked={notificationsEnabled}
                  onCheckedChange={setNotificationsEnabled}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="auto-connect">Auto-connect wallet</Label>
                  <p className="text-sm text-gray-400">Automatically connect your wallet when the app loads</p>
                </div>
                <Switch
                  id="auto-connect"
                  checked={autoConnect}
                  onCheckedChange={setAutoConnect}
                />
              </div>
            </CardContent>
            <CardFooter>
              <Button onClick={handleSaveSettings}>Save Settings</Button>
            </CardFooter>
          </Card>
        </TabsContent>

        {/* Wallet Settings */}
        <TabsContent value="wallet">
          <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
              <CardTitle>Wallet Settings</CardTitle>
              <CardDescription>Manage your connected wallet</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {isLoading ? (
                <Skeleton className="h-24 w-full" />
              ) : (
                <>
                  <div>
                    <Label>Connected Wallet</Label>
                    <div className="mt-2 p-3 bg-gray-900 rounded-lg font-mono text-sm break-all">
                      {address || walletInfo?.address || "Not connected"}
                    </div>
                  </div>

                  <div>
                    <Label>Display Currency</Label>
                    <div className="flex mt-2">
                      <Button 
                        variant={displayCurrency === "ETH" ? "default" : "outline"} 
                        className="mr-2" 
                        onClick={() => setDisplayCurrency("ETH")}
                      >
                        ETH
                      </Button>
                      <Button 
                        variant={displayCurrency === "USD" ? "default" : "outline"} 
                        className="mr-2"
                        onClick={() => setDisplayCurrency("USD")}
                      >
                        USD
                      </Button>
                      <Button 
                        variant={displayCurrency === "EUR" ? "default" : "outline"} 
                        onClick={() => setDisplayCurrency("EUR")}
                      >
                        EUR
                      </Button>
                    </div>
                  </div>
                </>
              )}
            </CardContent>
            <CardFooter className="flex justify-between">
              <Button onClick={handleSaveSettings}>Save Settings</Button>
              <Button variant="destructive" onClick={disconnect}>Disconnect Wallet</Button>
            </CardFooter>
          </Card>
        </TabsContent>

        {/* Appearance Settings */}
        <TabsContent value="appearance">
          <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
              <CardTitle>Appearance</CardTitle>
              <CardDescription>Customize how the app looks</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label>Theme</Label>
                <div className="flex mt-2">
                  <Button 
                    variant={theme === "dark" ? "default" : "outline"} 
                    className="mr-2" 
                    onClick={() => setTheme("dark")}
                  >
                    Dark
                  </Button>
                  <Button 
                    variant={theme === "light" ? "default" : "outline"} 
                    className="mr-2"
                    onClick={() => setTheme("light")}
                  >
                    Light
                  </Button>
                  <Button 
                    variant={theme === "system" ? "default" : "outline"} 
                    onClick={() => setTheme("system")}
                  >
                    System
                  </Button>
                </div>
              </div>
            </CardContent>
            <CardFooter>
              <Button onClick={handleSaveSettings}>Save Settings</Button>
            </CardFooter>
          </Card>
        </TabsContent>

        {/* About */}
        <TabsContent value="about">
          <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
              <CardTitle>About NFT Wallet</CardTitle>
              <CardDescription>Application information</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="font-medium text-lg">NFT Wallet</h3>
                <p className="text-gray-400">Version 1.0.0</p>
              </div>
              <div>
                <p className="text-gray-300">
                  A web-based NFT wallet for viewing and managing digital collectibles with a modern interface.
                </p>
              </div>
              <div>
                <h4 className="font-medium mb-2">Features</h4>
                <ul className="list-disc pl-5 text-gray-300 space-y-1">
                  <li>View and manage your NFT collection</li>
                  <li>Track transaction history</li>
                  <li>Connect to Ethereum wallets</li>
                  <li>View detailed NFT information</li>
                  <li>Monitor collection value</li>
                </ul>
              </div>
              <div className="pt-4">
                <p className="text-sm text-gray-400">
                  Built with React, TailwindCSS, and ShadcnUI
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
