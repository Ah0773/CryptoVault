import { createContext, ReactNode, useContext, useEffect, useState } from 'react'
import { shortenAddress, connectWallet, generateAddress } from './eth-utils'
import { apiRequest } from './queryClient'
import { WalletGenerator, DecryptedWallet } from './wallet-generator'

export type WalletStatus = "disconnected" | "connecting" | "connected" | "error"

export interface WalletContextType {
  status: WalletStatus;
  walletAddress: string | null;
  shortAddress: string | null;
  userId: number | null;
  username: string | null;
  avatarColor: string | null;
  error: string | null;
  connect: (address?: string) => Promise<void>;
  connectMetaMask: () => Promise<void>;
  generateNewWallet: (password: string, name?: string) => Promise<string>;
  importWalletFromMnemonic: (mnemonic: string, password: string, name?: string) => Promise<string>;
  importWalletFromPrivateKey: (privateKey: string, password: string, name?: string) => Promise<string>;
  disconnect: () => void;
}

// Response type for the /api/user/connect endpoint
interface ConnectResponse {
  id: number;
  username: string;
  avatarColor: string;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined)

export function WalletProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<WalletStatus>("disconnected")
  const [userId, setUserId] = useState<number | null>(null)
  const [username, setUsername] = useState<string | null>(null)
  const [avatarColor, setAvatarColor] = useState<string | null>(null)
  const [walletAddress, setWalletAddress] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  
  // Function to connect to MetaMask
  const connectMetaMask = async () => {
    try {
      setStatus("connecting")
      setError(null)
      
      // Connect to MetaMask
      const address = await connectWallet()
      
      if (address) {
        await connectToBackend(address)
      } else {
        throw new Error("Failed to connect to MetaMask")
      }
    } catch (error) {
      console.error('Failed to connect to MetaMask:', error)
      setError(error instanceof Error ? error.message : 'Unknown error connecting to MetaMask')
      setStatus("error")
    }
  }
  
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
  }
  
  // Calculate shortened address for display
  const shortAddress = walletAddress ? shortenAddress(walletAddress) : null
  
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
        connect,
        connectMetaMask,
        generateNewWallet,
        importWalletFromMnemonic,
        importWalletFromPrivateKey,
        disconnect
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