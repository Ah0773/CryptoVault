import { createWeb3Modal, defaultWagmiConfig } from '@web3modal/wagmi/react'
import { WagmiConfig } from 'wagmi'
import { mainnet } from 'viem/chains'
import { ReactNode, useEffect, useState } from 'react'
import { envConfig } from './env-config'

// Get the project ID from environment configuration
const projectId = envConfig.walletConnectProjectId

if (!projectId) {
  console.warn('Missing VITE_WALLET_CONNECT_PROJECT_ID - WalletConnect functionality may be limited')
}

// Configure the metadata for the Web3Modal
const metadata = {
  name: 'MoonVault',
  description: 'A secure multi-chain wallet for your crypto & NFT collection',
  url: typeof window !== 'undefined' ? window.location.origin : 'https://moonvault.app',
  icons: [`${typeof window !== 'undefined' ? window.location.origin : ''}/moonvault-logo.svg`]
}

// Create wagmi config with default settings for Web3Modal
const config = defaultWagmiConfig({
  chains: [mainnet], // We're starting with just mainnet for simplicity
  projectId,
  metadata,
  enableWalletConnect: true,
  enableCoinbase: true,
  enableInjected: true,
})

// Initialize the Web3Modal with our configuration
createWeb3Modal({
  wagmiConfig: config,
  projectId,
  themeMode: 'light',
  themeVariables: {
    '--w3m-accent': 'var(--primary)',
  }
})

// Provider component to wrap app with WagmiConfig
export function Web3Provider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false)
  
  useEffect(() => {
    setReady(true)
  }, [])
  
  return (
    <>
      {ready ? (
        <WagmiConfig config={config}>
          {children}
        </WagmiConfig>
      ) : null}
    </>
  )
}

// Expose Web3Modal functions for easy access from other components
export const web3Modal = {
  open: () => {
    // Use the global event system that Web3Modal listens to
    if (typeof document !== 'undefined') {
      const event = new CustomEvent('w3m-open-modal')
      document.dispatchEvent(event)
    }
  }
}

// Mock MetaMask provider for testing in environments without extension
export function mockMetaMaskProvider() {
  if (typeof window !== 'undefined' && !window.ethereum) {
    Object.defineProperty(window, 'ethereum', {
      value: {
        isMetaMask: true,
        request: async ({ method, params }: { method: string; params?: any[] }) => {
          switch (method) {
            case 'eth_requestAccounts':
              return ['0x0000000000000000000000000000000000000000']
            case 'eth_accounts':
              return ['0x0000000000000000000000000000000000000000']
            case 'eth_chainId':
              return '0x1'
            default:
              throw new Error(`Method not implemented: ${method}`)
          }
        },
        on: (eventName: string, callback: any) => {},
        removeListener: (eventName: string, callback: any) => {},
        enable: async () => ['0x0000000000000000000000000000000000000000'],
      },
      writable: true,
    })
  }
}