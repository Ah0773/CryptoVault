import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import { 
  TrendingUp, 
  TrendingDown, 
  RefreshCw, 
  DollarSign, 
  Wallet,
  Layers,
  Coins
} from 'lucide-react';
import { NetworkName, CHAIN_CONFIGS } from '../lib/chain-config';
import { useWallet } from '../lib/wallet';

// Token definition including ABI and prices
interface Token {
  symbol: string;
  name: string;
  balance: string;
  price: number;
  value: number;
  chainId: number;
  tokenAddress?: string;
  logo?: string;
  change24h: number;
}

interface PortfolioValueProps {
  showChart?: boolean;
}

export default function PortfolioValue({ showChart = true }: PortfolioValueProps) {
  const { walletAddress, network, balance, balanceUsd, isLoading } = useWallet();
  const [tokens, setTokens] = useState<Token[]>([]);
  const [portfolioValue, setPortfolioValue] = useState<number>(0);
  const [portfolioChange, setPortfolioChange] = useState<number>(0);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [timeRange, setTimeRange] = useState<'24h' | '7d' | '30d' | 'all'>('7d');

  // Mock historical data for chart
  const [chartData, setChartData] = useState<any[]>([]);

  // Generate sample chart data
  useEffect(() => {
    if (!showChart) return;
    
    // Base value for the starting point
    const baseValue = parseFloat(balanceUsd?.replace('$', '') || '0') || 1000;
    const volatility = 0.05; // 5% volatility
    
    let data: any[] = [];
    
    // Generate different data based on time range
    const points = timeRange === '24h' ? 24 : timeRange === '7d' ? 7 : timeRange === '30d' ? 30 : 90;
    const interval = timeRange === '24h' ? 'hour' : 'day';
    
    let currentValue = baseValue;
    
    for (let i = 0; i < points; i++) {
      // Random walk with mean reversion
      const randomChange = (Math.random() - 0.5) * 2 * volatility;
      // Add some trend based on time range
      const trend = timeRange === '24h' ? 0.001 : timeRange === '7d' ? 0.005 : 0.01;
      
      currentValue = currentValue * (1 + randomChange + trend);
      
      data.push({
        time: i,
        value: currentValue.toFixed(2),
      });
    }
    
    setChartData(data);
    
    // Calculate portfolio change based on first and last data points
    if (data.length >= 2) {
      const firstValue = parseFloat(data[0].value);
      const lastValue = parseFloat(data[data.length - 1].value);
      const change = ((lastValue - firstValue) / firstValue) * 100;
      setPortfolioChange(change);
    }
  }, [timeRange, balanceUsd, showChart]);

  // Effect to calculate token values when balance changes
  useEffect(() => {
    if (walletAddress) {
      const networkConfig = CHAIN_CONFIGS[network];
      const nativeToken = {
        symbol: networkConfig.currencySymbol,
        name: networkConfig.currencyName,
        balance: balance || '0',
        price: networkConfig.currencySymbol === 'ETH' ? 3500 : 
              networkConfig.currencySymbol === 'MATIC' ? 0.65 : 
              networkConfig.currencySymbol === 'BNB' ? 300 : 1,
        value: parseFloat(balance || '0') * (networkConfig.currencySymbol === 'ETH' ? 3500 : 
              networkConfig.currencySymbol === 'MATIC' ? 0.65 : 
              networkConfig.currencySymbol === 'BNB' ? 300 : 1),
        chainId: networkConfig.chainId,
        change24h: Math.random() * 10 - 5, // Random change between -5% and +5%
      };
      
      // Add some mock tokens based on the network
      const mockTokens: Token[] = [];
      
      if (networkConfig.chainId === 1) { // Ethereum
        mockTokens.push(
          {
            symbol: 'LINK',
            name: 'Chainlink',
            balance: '25.5',
            price: 14.75,
            value: 25.5 * 14.75,
            chainId: 1,
            tokenAddress: '0x514910771af9ca656af840dff83e8264ecf986ca',
            change24h: 2.3,
          },
          {
            symbol: 'UNI',
            name: 'Uniswap',
            balance: '50.2',
            price: 5.85,
            value: 50.2 * 5.85,
            chainId: 1,
            tokenAddress: '0x1f9840a85d5af5bf1d1762f925bdaddc4201f984',
            change24h: -1.2,
          }
        );
      } else if (networkConfig.chainId === 137) { // Polygon
        mockTokens.push(
          {
            symbol: 'AAVE',
            name: 'Aave',
            balance: '3.2',
            price: 92.5,
            value: 3.2 * 92.5,
            chainId: 137,
            tokenAddress: '0xd6df932a45c0f255f85145f286ea0b292b21c90b',
            change24h: 4.8,
          }
        );
      } else if (networkConfig.chainId === 56) { // BSC
        mockTokens.push(
          {
            symbol: 'CAKE',
            name: 'PancakeSwap',
            balance: '125.0',
            price: 1.85,
            value: 125.0 * 1.85,
            chainId: 56,
            tokenAddress: '0x0e09fabb73bd3ade0a17ecc321fd13a19e81ce82',
            change24h: -0.7,
          }
        );
      }
      
      const allTokens = [nativeToken, ...mockTokens];
      setTokens(allTokens);
      
      // Calculate portfolio value
      const totalValue = allTokens.reduce((sum, token) => sum + token.value, 0);
      setPortfolioValue(totalValue);
    }
  }, [walletAddress, network, balance]);

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
    }, 1500);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  };

  if (!walletAddress) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Portfolio Value</CardTitle>
          <CardDescription>Connect your wallet to view your portfolio</CardDescription>
        </CardHeader>
        <CardContent className="h-[200px] flex items-center justify-center">
          <Wallet className="w-12 h-12 text-muted-foreground opacity-20" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <div>
          <CardTitle>Portfolio Value</CardTitle>
          <CardDescription>Track your assets across chains</CardDescription>
        </div>
        <Button variant="outline" size="icon" onClick={handleRefresh} disabled={isRefreshing}>
          <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
        </Button>
      </CardHeader>
      <CardContent>
        <div className="mb-4">
          <div className="flex items-center gap-2">
            <h2 className="text-3xl font-bold">{formatCurrency(portfolioValue)}</h2>
            <Badge variant={portfolioChange >= 0 ? "success" : "destructive"} className="flex items-center gap-1">
              {portfolioChange >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
              {portfolioChange.toFixed(2)}%
            </Badge>
          </div>
        </div>

        {showChart && (
          <>
            <Tabs defaultValue="7d" value={timeRange} onValueChange={(v) => setTimeRange(v as any)} className="mb-4">
              <TabsList className="grid grid-cols-4 w-[260px]">
                <TabsTrigger value="24h">24H</TabsTrigger>
                <TabsTrigger value="7d">7D</TabsTrigger>
                <TabsTrigger value="30d">30D</TabsTrigger>
                <TabsTrigger value="all">All</TabsTrigger>
              </TabsList>
            </Tabs>

            <div className="h-[200px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={chartData}
                  margin={{
                    top: 5,
                    right: 0,
                    left: 0,
                    bottom: 5,
                  }}
                >
                  <defs>
                    <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8884d8" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#8884d8" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                  <XAxis 
                    dataKey="time" 
                    tickFormatter={(tick) => {
                      if (timeRange === '24h') return `${tick}h`;
                      return `D${tick}`;
                    }}
                  />
                  <YAxis hide />
                  <Tooltip 
                    formatter={(value) => formatCurrency(parseFloat(value as string))}
                    labelFormatter={(label) => {
                      if (timeRange === '24h') return `Hour ${label}`;
                      return `Day ${label}`;
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke="#8884d8"
                    fillOpacity={1}
                    fill="url(#colorValue)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </>
        )}

        <div className="mt-4">
          <h3 className="text-sm font-medium mb-2 flex items-center gap-2">
            <Layers className="w-4 h-4" /> Your Assets
          </h3>
          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {tokens.map((token, index) => (
              <div key={index} className="flex items-center justify-between p-2 rounded-lg border">
                <div className="flex items-center gap-3">
                  {token.logo ? (
                    <img src={token.logo} alt={token.symbol} className="w-8 h-8" />
                  ) : (
                    <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                      <Coins className="w-4 h-4 text-primary" />
                    </div>
                  )}
                  <div>
                    <p className="font-medium">{token.symbol}</p>
                    <p className="text-xs text-muted-foreground">{token.balance} tokens</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-medium">{formatCurrency(token.value)}</p>
                  <div className="flex items-center justify-end gap-1 text-xs">
                    <span className={token.change24h >= 0 ? "text-green-500" : "text-red-500"}>
                      {token.change24h >= 0 ? "+" : ""}{token.change24h.toFixed(2)}%
                    </span>
                    {token.change24h >= 0 ? 
                      <TrendingUp className="w-3 h-3 text-green-500" /> : 
                      <TrendingDown className="w-3 h-3 text-red-500" />
                    }
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}