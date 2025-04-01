import { createContext, ReactNode, useContext, useEffect, useState } from 'react'
import { 
  shortenAddress, 
  connectWallet, 
  connectPhantomWallet,
  connectWalletConnect,
  importFromSeedPhrase as importWalletFromSeedPhrase, 
  generateAddress,
  lookupEnsName,
  hasEnsName,
  formatAddressOrEns,
  isEnsNameAvailable,
  registerEnsName
} from './eth-utils'
import { apiRequest } from './queryClient'
import { WalletGenerator, DecryptedWallet } from './wallet-generator'
import { NetworkName, CHAIN_CONFIGS, switchNetwork, getProvider } from './chain-config'
import { ethers } from 'ethers'

export type WalletStatus = "disconnected" | "connecting" | "connected" | "error"

export interface WalletContextType {
  status: WalletStatus;
  walletAddress: string | null;
  shortAddress: string | null;
  userId: number | null;
  username: string | null;
  avatarColor: string | null;
  error: string | null;
  network: NetworkName;
  networkDisplayName: string;
  balance: string;
  balanceUsd: string;
  isLoading: boolean;
  supportedNetworks: NetworkName[];
  
  // Connection methods
  connect: (address?: string) => Promise<void>;
  connectMetaMask: () => Promise<void>;
  connectPhantom: () => Promise<void>;
  connectWalletConnect: () => Promise<void>;
  disconnect: () => void;
  
  // Wallet management
  generateNewWallet: (password: string, name?: string) => Promise<string>;
  importWalletFromMnemonic: (mnemonic: string, password: string, name?: string) => Promise<string>;
  importWalletFromPrivateKey: (privateKey: string, password: string, name?: string) => Promise<string>;
  importFromSeedPhrase: (seedPhrase: string, name?: string) => Promise<string>;
  
  // Network management
  switchToNetwork: (networkName: NetworkName) => Promise<void>;
  
  // ENS functionality
  lookupEnsName: (address: string) => Promise<string | null>;
  hasEnsName: (address: string) => Promise<boolean>;
  formatAddressOrEns: (address: string) => Promise<string>;
  isEnsNameAvailable: (ensName: string) => Promise<boolean>;
  registerEnsName: (ensName: string, address: string) => Promise<boolean>;
}

// Response type for the /api/user/connect endpoint
interface ConnectResponse {
  id: number;
  username: string;
  avatarColor: string;
}

// Default network prices in USD (approximations)
const DEFAULT_PRICES: Record<string, number> = {
  'ethereum': 3500,
  'polygon': 0.60,
  'bsc': 300
};

const WalletContext = createContext<WalletContextType | undefined>(undefined)

export const WalletProvider = ({ children }: { children: ReactNode }) => {
  // Connection states
  const [status, setStatus] = useState<WalletStatus>("disconnected")
  const [userId, setUserId] = useState<number | null>(null)
  const [username, setUsername] = useState<string | null>(null)
  const [avatarColor, setAvatarColor] = useState<string | null>(null)
  const [walletAddress, setWalletAddress] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  
  // Network states
  const [network, setNetwork] = useState<NetworkName>("ethereum")
  const [balance, setBalance] = useState<string>("0.0")
  const [balanceUsd, setBalanceUsd] = useState<string>("$0.00")
  const [isLoading, setIsLoading] = useState<boolean>(false)
  
  // List of supported networks
  const supportedNetworks: NetworkName[] = ['ethereum', 'polygon', 'bsc'];
  
  // Update balance when address or network changes
  useEffect(() => {
    if (walletAddress && status === "connected") {
      updateBalance();
    }
  }, [walletAddress, network, status]);
  
  // Function to update balance
  const updateBalance = async () => {
    if (!walletAddress) return;
    
    try {
      setIsLoading(true);
      
      // Get network provider
      const provider = getProvider(network);
      const balance = await provider.getBalance(walletAddress);
      // Convert balance (BigInt) to ether using manual calculation (1 ETH = 10^18 wei)
      const formattedBalance = (Number(balance) / 1e18).toString();
      setBalance(formattedBalance);
      
      // Calculate USD value (simplified for this example)
      const price = DEFAULT_PRICES[network] || 0;
      const balanceInUsd = parseFloat(formattedBalance) * price;
      setBalanceUsd(`$${balanceInUsd.toFixed(2)}`);
    } catch (error) {
      console.error('Failed to update balance:', error);
    } finally {
      setIsLoading(false);
    }
  };
  
  // Function to connect to MetaMask
  const connectMetaMask = async () => {
    try {
      setStatus("connecting")
      setError(null)
      
      // Connect to MetaMask
      const address = await connectWallet()
      
      if (address) {
        await connectToBackend(address)
        
        // Detect current network in MetaMask
        if (window.ethereum && window.ethereum.chainId) {
          const chainIdHex = window.ethereum.chainId;
          const chainIdDec = parseInt(chainIdHex, 16);
          
          // Find matching network
          const networkEntry = Object.entries(CHAIN_CONFIGS).find(
            ([_, config]) => config.chainId === chainIdDec
          );
          
          if (networkEntry) {
            setNetwork(networkEntry[0] as NetworkName);
          }
        }
      } else {
        throw new Error("Failed to connect to MetaMask")
      }
    } catch (error) {
      console.error('Failed to connect to MetaMask:', error)
      setError(error instanceof Error ? error.message : 'Unknown error connecting to MetaMask')
      setStatus("error")
    }
  }
  
  // Function to connect to Phantom wallet
  const connectPhantom = async () => {
    try {
      setStatus("connecting")
      setError(null)
      
      // Connect to Phantom
      const address = await connectPhantomWallet()
      
      if (address) {
        await connectToBackend(address)
        // Phantom is primarily a Solana wallet, but we're adapting it to our interface
        // Default to Ethereum network for now (could be changed based on app requirements)
        setNetwork('ethereum')
      } else {
        throw new Error("Failed to connect to Phantom wallet")
      }
    } catch (error) {
      console.error('Failed to connect to Phantom wallet:', error)
      setError(error instanceof Error ? error.message : 'Unknown error connecting to Phantom wallet')
      setStatus("error")
    }
  }
  
  // Function to import from seed phrase (without encryption)
  const importFromSeedPhrase = async (seedPhrase: string, name?: string): Promise<string> => {
    try {
      setStatus("connecting")
      setError(null)
      
      // Import wallet from seed phrase using eth-utils function
      const walletAddress = await importWalletFromSeedPhrase(seedPhrase)
      
      if (walletAddress) {
        await connectToBackend(walletAddress)
        return walletAddress
      } else {
        throw new Error("Failed to import wallet from seed phrase")
      }
    } catch (error) {
      console.error('Failed to import from seed phrase:', error)
      setError(error instanceof Error ? error.message : 'Unknown error importing from seed phrase')
      setStatus("error")
      throw error
    }
  }
  
  // Function to switch networks
  const switchToNetwork = async (networkName: NetworkName) => {
    try {
      setIsLoading(true);
      setError(null);
      
      if (status === "connected" && window.ethereum) {
        await switchNetwork(networkName);
      }
      
      setNetwork(networkName);
      await updateBalance();
    } catch (error) {
      console.error(`Failed to switch to ${networkName}:`, error);
      setError(error instanceof Error ? error.message : `Failed to switch to ${networkName}`);
    } finally {
      setIsLoading(false);
    }
  };
  
  // Function to generate a new wallet
  const generateNewWallet = async (password: string, name?: string): Promise<string> => {
    try {
      const wallet = WalletGenerator.generateWallet({ 
        password, 
        walletName: name || 'My Wallet' 
      })
      
      await connectToBackend(wallet.publicAddress)
      return wallet.publicAddress
    } catch (error) {
      console.error('Failed to generate wallet:', error)
      setError(error instanceof Error ? error.message : 'Unknown error generating wallet')
      setStatus("error")
      throw error
    }
  }
  
  // Function to import a wallet from mnemonic
  const importWalletFromMnemonic = async (mnemonic: string, password: string, name?: string): Promise<string> => {
    try {
      const wallet = WalletGenerator.importWalletFromMnemonic(
        mnemonic, 
        { password, walletName: name || 'Imported Wallet' }
      )
      
      await connectToBackend(wallet.publicAddress)
      return wallet.publicAddress
    } catch (error) {
      console.error('Failed to import wallet from mnemonic:', error)
      setError(error instanceof Error ? error.message : 'Unknown error importing wallet')
      setStatus("error")
      throw error
    }
  }
  
  // Function to import a wallet from private key
  const importWalletFromPrivateKey = async (privateKey: string, password: string, name?: string): Promise<string> => {
    try {
      const wallet = WalletGenerator.importWalletFromPrivateKey(
        privateKey, 
        { password, walletName: name || 'Imported Wallet' }
      )
      
      await connectToBackend(wallet.publicAddress)
      return wallet.publicAddress
    } catch (error) {
      console.error('Failed to import wallet from private key:', error)
      setError(error instanceof Error ? error.message : 'Unknown error importing wallet')
      setStatus("error")
      throw error
    }
  }
  
  // Function to connect a wallet to the backend
  const connectToBackend = async (address: string) => {
    try {
      const response = await apiRequest<ConnectResponse>('/api/user/connect', {
        method: 'POST',
        body: JSON.stringify({
          walletAddress: address
        })
      })
      
      setUserId(response.id)
      setUsername(response.username)
      setAvatarColor(response.avatarColor)
      setWalletAddress(address)
      setStatus("connected")
      setError(null)
      
      // Update balance after connecting
      await updateBalance()
    } catch (error) {
      console.error('Failed to connect to backend:', error)
      setError('Failed to connect wallet to backend')
      setStatus("error")
      throw error
    }
  }
  
  // General connect function that uses a provided address or generates one
  const connect = async (address?: string) => {
    if (!address) {
      setError('No wallet address provided')
      return
    }
    
    try {
      setStatus("connecting")
      setError(null)
      await connectToBackend(address)
    } catch (error) {
      console.error('Failed to connect wallet:', error)
      setError(error instanceof Error ? error.message : 'Unknown error connecting wallet')
      setStatus("error")
    }
  }
  
  // Function to disconnect the wallet
  const disconnect = () => {
    // Reset local state
    setUserId(null)
    setUsername(null)
    setAvatarColor(null)
    setWalletAddress(null)
    setStatus("disconnected")
    setError(null)
    setBalance("0.0")
    setBalanceUsd("$0.00")
  }
  
  // Calculate shortened address for display
  const shortAddress = walletAddress ? shortenAddress(walletAddress) : null
  
  // Get network display name
  const networkDisplayName = CHAIN_CONFIGS[network].chainName
  
  // Wrap the ENS functions to pass through directly to eth-utils
  const lookupEnsNameFn = async (address: string): Promise<string | null> => {
    return lookupEnsName(address);
  };

  const hasEnsNameFn = async (address: string): Promise<boolean> => {
    return hasEnsName(address);
  };

  const formatAddressOrEnsFn = async (address: string): Promise<string> => {
    return formatAddressOrEns(address);
  };

  const isEnsNameAvailableFn = async (ensName: string): Promise<boolean> => {
    return isEnsNameAvailable(ensName);
  };

  const registerEnsNameFn = async (ensName: string, address: string): Promise<boolean> => {
    return registerEnsName(ensName, address);
  };

  // Function to connect to WalletConnect
  const connectWalletConnectFn = async () => {
    try {
      setStatus("connecting")
      setError(null)
      
      // Connect to WalletConnect
      const address = await connectWalletConnect()
      
      if (address) {
        await connectToBackend(address)
        setNetwork('ethereum') // Default to Ethereum, will update based on connection
      } else {
        throw new Error("Failed to connect with WalletConnect")
      }
    } catch (error) {
      console.error('Failed to connect with WalletConnect:', error)
      setError(error instanceof Error ? error.message : 'Unknown error connecting with WalletConnect')
      setStatus("error")
    }
  }

  return (
    <WalletContext.Provider
      value={{
        status,
        walletAddress,
        shortAddress,
        userId,
        username,
        avatarColor,
        error,
        network,
        networkDisplayName,
        balance,
        balanceUsd,
        isLoading,
        supportedNetworks,
        connect,
        connectMetaMask,
        connectPhantom,
        connectWalletConnect: connectWalletConnectFn,
        generateNewWallet,
        importWalletFromMnemonic,
        importWalletFromPrivateKey,
        importFromSeedPhrase,
        disconnect,
        switchToNetwork,
        lookupEnsName: lookupEnsNameFn,
        hasEnsName: hasEnsNameFn,
        formatAddressOrEns: formatAddressOrEnsFn,
        isEnsNameAvailable: isEnsNameAvailableFn,
        registerEnsName: registerEnsNameFn
      }}
    >
      {children}
    </WalletContext.Provider>
  )
}

export function useWallet() {
  const context = useContext(WalletContext)
  if (context === undefined) {
    throw new Error('useWallet must be used within a WalletProvider')
  }
  return context
}