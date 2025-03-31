import { createContext, ReactNode, useContext, useEffect, useState } from 'react'
import { shortenAddress } from './eth-utils'
import { web3Modal } from './wallet-provider'
import { useAccount, useDisconnect } from 'wagmi'
import { apiRequest } from './queryClient'

export type WalletStatus = "disconnected" | "connecting" | "connected"

interface WalletContextType {
  status: WalletStatus;
  walletAddress: string | null;
  shortAddress: string | null;
  userId: number | null;
  username: string | null;
  avatarColor: string | null;
  connect: (address?: string) => Promise<void>;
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
  
  // Web3Modal connection
  const { address, isConnecting } = useAccount()
  const { disconnect: disconnectWeb3 } = useDisconnect()
  
  // Update state when Web3Modal connects/disconnects
  useEffect(() => {
    if (address) {
      setWalletAddress(address)
      setStatus("connected")
      connect(address).catch(console.error)
    }
  }, [address])
  
  useEffect(() => {
    if (isConnecting) {
      setStatus("connecting")
    }
  }, [isConnecting])
  
  // Function to connect a wallet
  const connect = async (address?: string) => {
    if (!address && !walletAddress) {
      web3Modal.open()
      return
    }
    
    const walletToConnect = address || walletAddress
    if (!walletToConnect) return
    
    try {
      setStatus("connecting")
      
      const response = await apiRequest<ConnectResponse>('/api/user/connect', {
        method: 'POST',
        body: JSON.stringify({
          walletAddress: walletToConnect
        })
      })
      
      setUserId(response.id)
      setUsername(response.username)
      setAvatarColor(response.avatarColor)
      setWalletAddress(walletToConnect)
      setStatus("connected")
    } catch (error) {
      console.error('Failed to connect wallet:', error)
      setStatus("disconnected")
    }
  }
  
  // Function to disconnect the wallet
  const disconnect = () => {
    // Disconnect Web3Modal if it's active
    disconnectWeb3()
    
    // Reset local state
    setUserId(null)
    setUsername(null)
    setAvatarColor(null)
    setWalletAddress(null)
    setStatus("disconnected")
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
        connect,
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