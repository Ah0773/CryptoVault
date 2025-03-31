import { useState } from "react";
import { useWallet } from "@/hooks/use-wallet";
import WalletConnector from "@/components/wallet-connector";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

export default function Settings() {
  const { wallet } = useWallet();
  const { toast } = useToast();
  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [highSecurity, setHighSecurity] = useState(false);
  
  const handleResetData = () => {
    toast({
      title: "Data Reset",
      description: "Your app data has been reset.",
    });
  };
  
  return (
    <main className="flex-1 p-6 pb-20 md:pb-6">
      {/* Header */}
      <header className="mb-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Settings</h2>
            <p className="text-gray-600 mt-1">Manage your wallet and app preferences</p>
          </div>
          
          <WalletConnector />
        </div>
      </header>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Wallet Section */}
        <Card>
          <CardHeader>
            <CardTitle>Wallet Settings</CardTitle>
            <CardDescription>
              Configure your Ethereum wallet settings
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h3 className="text-sm font-medium mb-2">Connected Address</h3>
              {wallet.isConnected ? (
                <div className="flex items-center space-x-2 bg-gray-100 p-2 rounded">
                  <div className="w-3 h-3 rounded-full bg-green-500"></div>
                  <code className="text-sm">{wallet.address}</code>
                  <button 
                    className="text-gray-500 hover:text-gray-700 ml-auto"
                    onClick={() => {
                      navigator.clipboard.writeText(wallet.address);
                      toast({
                        title: "Address Copied",
                        description: "Wallet address copied to clipboard",
                      });
                    }}
                  >
                    <i className="fas fa-clipboard"></i>
                  </button>
                </div>
              ) : (
                <p className="text-gray-500 text-sm">No wallet connected</p>
              )}
            </div>
            
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="high-security">High Security Mode</Label>
                <p className="text-xs text-gray-500">Require confirmation for all transactions</p>
              </div>
              <Switch 
                id="high-security" 
                checked={highSecurity}
                onCheckedChange={setHighSecurity}
              />
            </div>
          </CardContent>
        </Card>
        
        {/* App Preferences */}
        <Card>
          <CardHeader>
            <CardTitle>App Preferences</CardTitle>
            <CardDescription>
              Customize your app experience
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="notifications">Notifications</Label>
                <p className="text-xs text-gray-500">Receive alerts about your NFTs</p>
              </div>
              <Switch 
                id="notifications" 
                checked={notifications}
                onCheckedChange={setNotifications}
              />
            </div>
            
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="dark-mode">Dark Mode</Label>
                <p className="text-xs text-gray-500">Switch between light and dark theme</p>
              </div>
              <Switch 
                id="dark-mode" 
                checked={darkMode}
                onCheckedChange={setDarkMode}
              />
            </div>
            
            <div className="pt-4">
              <Button 
                variant="outline" 
                className="w-full text-red-500 hover:text-red-600 hover:bg-red-50"
                onClick={handleResetData}
              >
                Reset App Data
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
