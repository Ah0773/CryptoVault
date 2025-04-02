import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { configureChains, createConfig } from 'wagmi';
import { createWeb3Modal } from '@web3modal/wagmi';
import { mainnet, polygon, bsc } from 'wagmi/chains';
import { WagmiConfig } from 'wagmi';
import { walletConnectProvider, EIP6963Connector, injectedConnector } from '@web3modal/wagmi';
import { alchemyProvider } from '@wagmi/core/providers/alchemy';
import { publicProvider } from '@wagmi/core/providers/public';
import { NetworkName, CHAIN_CONFIGS } from './chain-config';

// Define the context type
interface WalletContextType {
  walletAddress: string;
  isConnected: boolean;
  balance: string | null;
  balanceUsd: string | null;
  network: NetworkName;
  error: Error | null;
  isLoading: boolean;
  connectMetaMask: () => Promise<void>;
  connectPhantom: () => Promise<void>;
  connectWalletConnect: () => Promise<void>;
  connectTrustWallet: () => Promise<void>;
  disconnectWallet: () => Promise<void>;
  changeNetwork: (network: NetworkName) => Promise<void>;
}

// Create the context
const WalletContext = createContext<WalletContextType | undefined>(undefined);

// Create the provider component
interface WalletProviderProps {
  children: ReactNode;
}

// Get WalletConnect Project ID from env
const projectId = import.meta.env.VITE_WALLET_CONNECT_PROJECT_ID || "";

// Configure chains & providers
const { chains, publicClient } = configureChains(
  [mainnet, polygon, bsc],
  [
    alchemyProvider({ apiKey: import.meta.env.ALCHEMY_API_KEY || "" }),
    walletConnectProvider({ projectId }),
    publicProvider()
  ]
);

// Set up wagmi config
const wagmiConfig = createConfig({
  autoConnect: true,
  connectors: [
    injectedConnector({ chains }),
    EIP6963Connector({ chains })
  ],
  publicClient
});

// Create web3modal
if (projectId) {
  createWeb3Modal({
    wagmiConfig,
    projectId,
    chains,
    themeMode: 'dark',
    themeVariables: {
      '--w3m-accent': '#6366f1', // Indigo-500
      '--w3m-border-radius-master': '0.5rem',
    }
  });
}

export const WalletProvider: React.FC<WalletProviderProps> = ({ children }) => {
  const [walletAddress, setWalletAddress] = useState<string>('');
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const [balance, setBalance] = useState<string | null>(null);
  const [balanceUsd, setBalanceUsd] = useState<string | null>(null);
  const [network, setNetwork] = useState<NetworkName>('ethereum');
  const [error, setError] = useState<Error | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Function to connect with MetaMask
  const connectMetaMask = async (): Promise<void> => {
    try {
      setIsLoading(true);
      if (typeof window.ethereum !== 'undefined') {
        const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
        handleAccountsChanged(accounts);
      } else {
        throw new Error('MetaMask is not installed');
      }
    } catch (error) {
      console.error('Error connecting to MetaMask:', error);
      setError(error instanceof Error ? error : new Error('Failed to connect to MetaMask'));
    } finally {
      setIsLoading(false);
    }
  };

  // Function to connect with Phantom
  const connectPhantom = async (): Promise<void> => {
    try {
      setIsLoading(true);
      if (typeof window.solana !== 'undefined') {
        const response = await window.solana.connect();
        const address = response.publicKey.toString();
        setWalletAddress(address);
        setIsConnected(true);
        setNetwork('solana'); // Add solana to your NetworkName type
      } else {
        throw new Error('Phantom wallet is not installed');
      }
    } catch (error) {
      console.error('Error connecting to Phantom:', error);
      setError(error instanceof Error ? error : new Error('Failed to connect to Phantom'));
    } finally {
      setIsLoading(false);
    }
  };

  // Function to connect with WalletConnect
  const connectWalletConnect = async (): Promise<void> => {
    try {
      setIsLoading(true);
      // Web3Modal handles this
      document.getElementById('web3modal-connect-button')?.click();
    } catch (error) {
      console.error('Error connecting with WalletConnect:', error);
      setError(error instanceof Error ? error : new Error('Failed to connect with WalletConnect'));
    } finally {
      setIsLoading(false);
    }
  };

  // Function to connect with Trust Wallet
  const connectTrustWallet = async (): Promise<void> => {
    try {
      setIsLoading(true);
      // Trust Wallet uses the same interface as MetaMask, but with a different provider
      if (typeof window.ethereum !== 'undefined' && window.ethereum.isTrust) {
        const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
        handleAccountsChanged(accounts);
      } else {
        throw new Error('Trust Wallet is not installed');
      }
    } catch (error) {
      console.error('Error connecting to Trust Wallet:', error);
      setError(error instanceof Error ? error : new Error('Failed to connect to Trust Wallet'));
    } finally {
      setIsLoading(false);
    }
  };

  // Function to disconnect wallet
  const disconnectWallet = async (): Promise<void> => {
    try {
      setIsLoading(true);
      if (window.ethereum) {
        // No standard disconnect method for Ethereum wallets, just clear state
        setWalletAddress('');
        setIsConnected(false);
        setBalance(null);
        setBalanceUsd(null);
      } else if (window.solana) {
        await window.solana.disconnect();
        setWalletAddress('');
        setIsConnected(false);
        setBalance(null);
        setBalanceUsd(null);
      }
    } catch (error) {
      console.error('Error disconnecting wallet:', error);
      setError(error instanceof Error ? error : new Error('Failed to disconnect wallet'));
    } finally {
      setIsLoading(false);
    }
  };

  // Function to change network
  const changeNetwork = async (newNetwork: NetworkName): Promise<void> => {
    try {
      setIsLoading(true);
      setNetwork(newNetwork);

      // If connected to Ethereum-compatible wallet, switch chain
      if (window.ethereum && isConnected) {
        const networkConfig = CHAIN_CONFIGS[newNetwork];
        try {
          await window.ethereum.request({
            method: 'wallet_switchEthereumChain',
            params: [{ chainId: `0x${networkConfig.chainId.toString(16)}` }],
          });
        } catch (switchError: any) {
          // This error code indicates that the chain has not been added to MetaMask.
          if (switchError.code === 4902) {
            await window.ethereum.request({
              method: 'wallet_addEthereumChain',
              params: [
                {
                  chainId: `0x${networkConfig.chainId.toString(16)}`,
                  chainName: networkConfig.chainName,
                  nativeCurrency: {
                    name: networkConfig.currencyName,
                    symbol: networkConfig.currencySymbol,
                    decimals: 18,
                  },
                  rpcUrls: [networkConfig.rpcUrl],
                  blockExplorerUrls: [networkConfig.blockExplorerUrl],
                },
              ],
            });
          } else {
            throw switchError;
          }
        }
      }
    } catch (error) {
      console.error('Error changing network:', error);
      setError(error instanceof Error ? error : new Error('Failed to change network'));
    } finally {
      setIsLoading(false);
    }
  };

  // Helper function to handle account changes
  const handleAccountsChanged = (accounts: string[]) => {
    if (accounts.length === 0) {
      setWalletAddress('');
      setIsConnected(false);
      setBalance(null);
      setBalanceUsd(null);
    } else {
      setWalletAddress(accounts[0]);
      setIsConnected(true);
      fetchBalance(accounts[0]);
    }
  };

  // Function to fetch balance
  const fetchBalance = async (address: string) => {
    try {
      if (window.ethereum) {
        const balanceHex = await window.ethereum.request({
          method: 'eth_getBalance',
          params: [address, 'latest'],
        });
        
        // Convert hex to decimal and then to Ether
        const balanceWei = parseInt(balanceHex, 16);
        const balanceEth = balanceWei / 1e18;
        
        setBalance(balanceEth.toFixed(4));
        
        // Fetch price data for the current network
        const networkConfig = CHAIN_CONFIGS[network];
        const price = networkConfig.currencySymbol === 'ETH' ? 3500 : 
                    networkConfig.currencySymbol === 'MATIC' ? 0.65 : 
                    networkConfig.currencySymbol === 'BNB' ? 300 : 1;
        
        setBalanceUsd(`$${(balanceEth * price).toFixed(2)}`);
      }
    } catch (error) {
      console.error('Error fetching balance:', error);
    }
  };

  // Setup event listeners
  useEffect(() => {
    if (window.ethereum) {
      // Check if already connected
      window.ethereum
        .request({ method: 'eth_accounts' })
        .then(handleAccountsChanged)
        .catch((err: Error) => console.error(err));

      // Listen for account changes
      window.ethereum.on('accountsChanged', handleAccountsChanged);

      // Listen for chain changes
      window.ethereum.on('chainChanged', (_chainId: string) => {
        // Reload the page when chain changes
        window.location.reload();
      });

      // Cleanup function
      return () => {
        window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
        window.ethereum.removeListener('chainChanged', (_chainId: string) => {
          window.location.reload();
        });
      };
    }
  }, []);

  // Context value
  const value: WalletContextType = {
    walletAddress,
    isConnected,
    balance,
    balanceUsd,
    network,
    error,
    isLoading,
    connectMetaMask,
    connectPhantom,
    connectWalletConnect,
    connectTrustWallet,
    disconnectWallet,
    changeNetwork,
  };

  return (
    <WagmiConfig config={wagmiConfig}>
      <WalletContext.Provider value={value}>
        {children}
      </WalletContext.Provider>
    </WagmiConfig>
  );
};

// Create a hook for using the context
export const useWallet = (): WalletContextType => {
  const context = useContext(WalletContext);
  if (context === undefined) {
    throw new Error('useWallet must be used within a WalletProvider');
  }
  return context;
};

// Type definitions to avoid TypeScript errors
declare global {
  interface Window {
    ethereum?: any;
    solana?: any;
  }
}