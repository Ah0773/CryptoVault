import { useState, useEffect } from "react";
import { useWallet } from "@/lib/wallet";
import { NetworkName, CHAIN_CONFIGS } from "@/lib/chain-config";
import { useToast } from "@/hooks/use-toast";
import { Check, AlertCircle, RefreshCw, Wifi, WifiOff, Zap, Gauge, ExternalLink } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Label } from "@/components/ui/label";

interface NetworkConnectionWizardProps {
  open: boolean;
  onClose: () => void;
}

interface NetworkStatusData {
  ping: number;
  blockHeight: number;
  gasPrice: string;
  isConnected: boolean;
  error?: string;
}

export default function NetworkConnectionWizard({ open, onClose }: NetworkConnectionWizardProps) {
  const { toast } = useToast();
  const { network, switchToNetwork, status, isLoading } = useWallet();
  
  const [step, setStep] = useState<'select' | 'connect' | 'diagnostics' | 'complete'>('select');
  const [selectedNetwork, setSelectedNetwork] = useState<NetworkName>(network);
  const [isConnecting, setIsConnecting] = useState(false);
  const [connectionProgress, setConnectionProgress] = useState(0);
  const [connectionStatus, setConnectionStatus] = useState<'idle' | 'connecting' | 'success' | 'error'>('idle');
  const [networkStatusData, setNetworkStatusData] = useState<Record<NetworkName, NetworkStatusData>>({
    ethereum: { ping: 0, blockHeight: 0, gasPrice: '0', isConnected: false },
    polygon: { ping: 0, blockHeight: 0, gasPrice: '0', isConnected: false },
    bsc: { ping: 0, blockHeight: 0, gasPrice: '0', isConnected: false },
  });
  const [activeDiagnosticNetwork, setActiveDiagnosticNetwork] = useState<NetworkName>(network);

  // Reset wizard when opened
  useEffect(() => {
    if (open) {
      setStep('select');
      setSelectedNetwork(network);
      setConnectionStatus('idle');
      setConnectionProgress(0);
    }
  }, [open, network]);

  // Simulate network status check
  const checkNetworkStatus = async (networkName: NetworkName) => {
    try {
      setNetworkStatusData(prev => ({
        ...prev,
        [networkName]: {
          ...prev[networkName],
          isConnected: false,
        }
      }));

      // Simulating network checks
      // In a real implementation, this would make actual RPC calls to check the network status
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Generate realistic network data
      const ping = Math.floor(Math.random() * 100) + 20; // 20-120ms ping
      const blockHeight = 18000000 + Math.floor(Math.random() * 100000);
      const gasPriceGwei = (Math.random() * 30 + 5).toFixed(1); // 5-35 Gwei
      
      setNetworkStatusData(prev => ({
        ...prev,
        [networkName]: {
          ping,
          blockHeight,
          gasPrice: gasPriceGwei,
          isConnected: true
        }
      }));
      
      return true;
    } catch (error) {
      setNetworkStatusData(prev => ({
        ...prev,
        [networkName]: {
          ...prev[networkName],
          isConnected: false,
          error: error instanceof Error ? error.message : 'Unknown error occurred'
        }
      }));
      return false;
    }
  };

  // Handle network connection simulation
  const handleConnectToNetwork = async () => {
    if (selectedNetwork === network) {
      // Already on this network, just run checks
      setStep('diagnostics');
      setActiveDiagnosticNetwork(selectedNetwork);
      checkNetworkStatus(selectedNetwork);
      return;
    }

    setConnectionStatus('connecting');
    setIsConnecting(true);
    setConnectionProgress(0);

    // Simulate connection progress
    const interval = setInterval(() => {
      setConnectionProgress(prev => {
        if (prev >= 95) {
          clearInterval(interval);
          return 95;
        }
        return prev + Math.floor(Math.random() * 10) + 1;
      });
    }, 300);

    try {
      // Actual network switch
      await switchToNetwork(selectedNetwork);
      
      // Finish the progress bar
      clearInterval(interval);
      setConnectionProgress(100);
      
      // Show success message
      toast({
        title: "Network Connected",
        description: `Successfully connected to ${CHAIN_CONFIGS[selectedNetwork].chainName}`,
      });
      
      // Run diagnostics
      await checkNetworkStatus(selectedNetwork);
      
      setConnectionStatus('success');
      setStep('diagnostics');
      setActiveDiagnosticNetwork(selectedNetwork);
    } catch (error) {
      clearInterval(interval);
      setConnectionProgress(0);
      setConnectionStatus('error');
      
      toast({
        title: "Connection Failed",
        description: error instanceof Error ? error.message : 'Failed to connect to network',
        variant: "destructive",
      });
    } finally {
      setIsConnecting(false);
    }
  };

  // Run diagnostics on a specific network
  const runNetworkDiagnostics = async (networkName: NetworkName) => {
    setActiveDiagnosticNetwork(networkName);
    await checkNetworkStatus(networkName);
  };

  // Handle wizard completion
  const handleComplete = () => {
    onClose();
    toast({
      title: "Network Setup Complete",
      description: `You're now connected to ${CHAIN_CONFIGS[network].chainName}`,
    });
  };

  return (
    <Dialog open={open} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Network Connection Wizard</DialogTitle>
          <DialogDescription>
            Configure and test your blockchain network connection
          </DialogDescription>
        </DialogHeader>

        {step === 'select' && (
          <div className="space-y-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="network-select">Select Blockchain Network</Label>
                <Select 
                  value={selectedNetwork} 
                  onValueChange={(value) => setSelectedNetwork(value as NetworkName)}
                >
                  <SelectTrigger id="network-select" className="w-full">
                    <SelectValue placeholder="Select network" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(CHAIN_CONFIGS).map(([key, config]) => (
                      <SelectItem key={key} value={key}>
                        <div className="flex items-center">
                          <div className="w-5 h-5 mr-2 overflow-hidden">
                            <img 
                              src={config.iconUrl} 
                              alt={config.chainName} 
                              className="w-full h-full object-contain"
                              onError={(e) => {
                                (e.target as HTMLImageElement).style.display = 'none';
                              }}
                            />
                          </div>
                          {config.chainName}
                          {config.testnet && (
                            <Badge variant="outline" className="ml-2 text-xs">Testnet</Badge>
                          )}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">Network Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Chain ID:</span>
                    <span className="font-medium">{CHAIN_CONFIGS[selectedNetwork].chainId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Currency:</span>
                    <span className="font-medium">{CHAIN_CONFIGS[selectedNetwork].nativeCurrency.symbol}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Type:</span>
                    <span className="font-medium">{CHAIN_CONFIGS[selectedNetwork].testnet ? 'Testnet' : 'Mainnet'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Explorer:</span>
                    <a 
                      href={CHAIN_CONFIGS[selectedNetwork].blockExplorerUrls[0]} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="font-medium text-primary flex items-center hover:underline"
                    >
                      View <ExternalLink className="h-3 w-3 ml-1" />
                    </a>
                  </div>
                </CardContent>
              </Card>
            </div>

            <DialogFooter>
              <Button onClick={() => {
                setStep('connect');
                handleConnectToNetwork();
              }}>
                Connect to Network
              </Button>
            </DialogFooter>
          </div>
        )}

        {step === 'connect' && (
          <div className="space-y-6">
            <div className="text-center space-y-4 py-6">
              <div className="flex justify-center mb-4">
                {connectionStatus === 'connecting' && (
                  <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary"></div>
                )}
                {connectionStatus === 'success' && (
                  <div className="rounded-full h-16 w-16 bg-green-100 flex items-center justify-center">
                    <Check className="h-8 w-8 text-green-600" />
                  </div>
                )}
                {connectionStatus === 'error' && (
                  <div className="rounded-full h-16 w-16 bg-red-100 flex items-center justify-center">
                    <AlertCircle className="h-8 w-8 text-red-600" />
                  </div>
                )}
              </div>

              <h3 className="text-xl font-medium">
                {connectionStatus === 'connecting' && 'Connecting to Network...'}
                {connectionStatus === 'success' && 'Connection Successful!'}
                {connectionStatus === 'error' && 'Connection Failed'}
              </h3>
              
              <p className="text-muted-foreground">
                {connectionStatus === 'connecting' && `Establishing connection to ${CHAIN_CONFIGS[selectedNetwork].chainName}`}
                {connectionStatus === 'success' && `You are now connected to ${CHAIN_CONFIGS[selectedNetwork].chainName}`}
                {connectionStatus === 'error' && 'There was an error connecting to the network. Please try again.'}
              </p>

              {connectionStatus === 'connecting' && (
                <div className="w-full max-w-md mx-auto mt-6">
                  <Progress value={connectionProgress} className="h-2 w-full" />
                  <p className="text-xs text-right mt-1">{connectionProgress}%</p>
                </div>
              )}
            </div>

            <DialogFooter>
              {connectionStatus === 'connecting' && (
                <Button disabled variant="outline">
                  Connecting...
                </Button>
              )}
              {connectionStatus === 'error' && (
                <div className="flex gap-2 w-full justify-end">
                  <Button variant="outline" onClick={() => setStep('select')}>
                    Back
                  </Button>
                  <Button onClick={handleConnectToNetwork}>
                    Retry
                  </Button>
                </div>
              )}
              {connectionStatus === 'success' && (
                <Button onClick={() => setStep('diagnostics')}>
                  Run Diagnostics
                </Button>
              )}
            </DialogFooter>
          </div>
        )}

        {step === 'diagnostics' && (
          <div className="space-y-6">
            <Tabs defaultValue={activeDiagnosticNetwork} onValueChange={(value) => runNetworkDiagnostics(value as NetworkName)}>
              <TabsList className="grid grid-cols-3 mb-4">
                {Object.entries(CHAIN_CONFIGS).map(([key, config]) => (
                  <TabsTrigger key={key} value={key} className="flex items-center">
                    <div className="w-4 h-4 mr-2 overflow-hidden">
                      <img 
                        src={config.iconUrl} 
                        alt={config.chainName} 
                        className="w-full h-full object-contain"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = 'none';
                        }}
                      />
                    </div>
                    <span className="truncate">{config.nativeCurrency.symbol}</span>
                  </TabsTrigger>
                ))}
              </TabsList>

              {Object.entries(CHAIN_CONFIGS).map(([key, config]) => {
                const networkKey = key as NetworkName;
                const statusData = networkStatusData[networkKey];
                const isNetworkConnected = statusData.isConnected;
                
                return (
                  <TabsContent key={key} value={key} className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-medium">{config.chainName}</h3>
                      <Badge variant={isNetworkConnected ? "success" : "destructive"}>
                        {isNetworkConnected ? (
                          <span className="flex items-center"><Wifi className="h-3 w-3 mr-1" /> Connected</span>
                        ) : (
                          <span className="flex items-center"><WifiOff className="h-3 w-3 mr-1" /> Not Connected</span>
                        )}
                      </Badge>
                    </div>
                    
                    <Card>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-base">Connection Diagnostics</CardTitle>
                        <CardDescription>
                          Network health information
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        {!statusData.isConnected && !statusData.error && (
                          <div className="flex items-center justify-center py-4">
                            <RefreshCw className="h-5 w-5 animate-spin text-muted-foreground mr-2" />
                            <span>Testing connection...</span>
                          </div>
                        )}
                        
                        {statusData.error && (
                          <div className="bg-red-50 p-4 rounded-md text-red-800">
                            <div className="flex">
                              <AlertCircle className="h-5 w-5 text-red-500 mr-2" />
                              <div>
                                <h4 className="font-semibold">Connection Error</h4>
                                <p className="text-sm">{statusData.error}</p>
                              </div>
                            </div>
                          </div>
                        )}
                        
                        {statusData.isConnected && (
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="bg-gray-50 p-3 rounded-md">
                              <div className="flex items-center text-sm text-muted-foreground mb-1">
                                <Gauge className="h-4 w-4 mr-1" />
                                <span>Network Latency</span>
                              </div>
                              <p className="text-xl font-semibold">{statusData.ping} ms</p>
                              <span className={`text-xs ${statusData.ping < 50 ? 'text-green-600' : statusData.ping < 100 ? 'text-yellow-600' : 'text-red-600'}`}>
                                {statusData.ping < 50 ? 'Excellent' : statusData.ping < 100 ? 'Good' : 'Poor'}
                              </span>
                            </div>
                            
                            <div className="bg-gray-50 p-3 rounded-md">
                              <div className="flex items-center text-sm text-muted-foreground mb-1">
                                <Zap className="h-4 w-4 mr-1" />
                                <span>Gas Price</span>
                              </div>
                              <p className="text-xl font-semibold">{statusData.gasPrice} Gwei</p>
                              <span className={`text-xs ${Number(statusData.gasPrice) < 15 ? 'text-green-600' : Number(statusData.gasPrice) < 30 ? 'text-yellow-600' : 'text-red-600'}`}>
                                {Number(statusData.gasPrice) < 15 ? 'Low' : Number(statusData.gasPrice) < 30 ? 'Moderate' : 'High'}
                              </span>
                            </div>
                            
                            <div className="bg-gray-50 p-3 rounded-md">
                              <div className="flex items-center text-sm text-muted-foreground mb-1">
                                <div className="flex items-center">
                                  <svg className="h-4 w-4 mr-1" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M4 5V19H20V5H4Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                    <path d="M4 9H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                    <path d="M8 15H10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                  </svg>
                                  <span>Block Height</span>
                                </div>
                              </div>
                              <p className="text-xl font-semibold">{statusData.blockHeight.toLocaleString()}</p>
                              <span className="text-xs text-blue-600">
                                Latest
                              </span>
                            </div>
                          </div>
                        )}
                      </CardContent>
                      <CardFooter className="flex justify-between pt-2">
                        <Button 
                          variant="ghost" 
                          size="sm"
                          disabled={!statusData.isConnected}
                          onClick={() => {
                            window.open(config.blockExplorerUrls[0], '_blank');
                          }}
                        >
                          Open Explorer
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => checkNetworkStatus(networkKey)}
                        >
                          <RefreshCw className="h-4 w-4 mr-2" />
                          Refresh
                        </Button>
                      </CardFooter>
                    </Card>
                    
                    {networkKey !== network && statusData.isConnected && (
                      <div className="flex justify-end">
                        <Button 
                          size="sm"
                          onClick={async () => {
                            try {
                              await switchToNetwork(networkKey);
                              toast({
                                title: "Network Changed",
                                description: `Successfully switched to ${config.chainName}`,
                              });
                            } catch (error) {
                              toast({
                                title: "Network Change Failed",
                                description: error instanceof Error ? error.message : 'Failed to switch networks',
                                variant: "destructive",
                              });
                            }
                          }}
                        >
                          Switch to {config.nativeCurrency.symbol}
                        </Button>
                      </div>
                    )}
                  </TabsContent>
                );
              })}
            </Tabs>

            <DialogFooter>
              <Button onClick={handleComplete}>
                Complete Setup
              </Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}