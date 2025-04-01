import React, { createContext, useContext, useEffect, useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { useWebSocket, WebSocketStatus } from '@/hooks/use-websocket';

// Define the shape of the context
interface WebSocketContextType {
  status: WebSocketStatus;
  lastMessage: any;
  connected: boolean;
  sendMessage: (message: { type: string; [key: string]: any }) => boolean;
}

// Create context with default values
const WebSocketContext = createContext<WebSocketContextType>({
  status: 'closed',
  lastMessage: null,
  connected: false,
  sendMessage: () => false,
});

// Custom hook to access the WebSocket context
export const useWebSocketContext = () => useContext(WebSocketContext);

interface WebSocketProviderProps {
  children: React.ReactNode;
}

export function WebSocketProvider({ children }: WebSocketProviderProps) {
  const toast = useToast();
  const [notifications, setNotifications] = useState<Array<{ id: string; title: string; message: string }>>([]);
  const [connectionRetries, setConnectionRetries] = useState(0);
  const maxRetries = 5;
  
  // Initialize WebSocket connection with limited retries
  const { status, lastMessage, sendMessage } = useWebSocket({
    onOpen: () => {
      // Only show connection message on first connect or after connection issues
      if (connectionRetries > 0) {
        toast.toast({
          title: "Connected to MoonVault",
          description: "You will receive real-time updates for your NFTs.",
          variant: "default",
        });
      }
      // Reset retry counter on successful connection
      setConnectionRetries(0);
    },
    onClose: () => {
      // Track connection retries
      setConnectionRetries(prev => {
        const newCount = prev + 1;
        // Only notify on first few disconnects to avoid spamming
        if (newCount === maxRetries) {
          toast.toast({
            title: "Connection Issues",
            description: "Having trouble maintaining connection to the server.",
            variant: "destructive",
          });
        }
        return newCount;
      });
    },
    onError: () => {
      // Only show error on first few attempts
      if (connectionRetries < 2) {
        toast.toast({
          title: "Connection Error",
          description: "Could not connect to MoonVault real-time service.",
          variant: "destructive",
        });
      }
    },
    reconnectInterval: 3000, // 3 seconds between reconnect attempts
    reconnectAttempts: connectionRetries < maxRetries ? 3 : 0, // Reduce attempts if we keep failing
    autoConnect: true,
  });
  
  // Process incoming WebSocket messages
  useEffect(() => {
    if (lastMessage) {
      const { type } = lastMessage;
      
      // Handle different message types
      switch (type) {
        case 'nft_minted':
          toast.toast({
            title: "New NFT Minted!",
            description: `${lastMessage.user} minted a new NFT: ${lastMessage.nftName}`,
            variant: "default",
          });
          break;
          
        case 'transaction_completed':
          toast.toast({
            title: "Transaction Completed",
            description: lastMessage.message,
            variant: "default",
          });
          break;
          
        case 'notification':
          toast.toast({
            title: lastMessage.title || "Notification",
            description: lastMessage.message,
            variant: lastMessage.variant || "default",
          });
          break;
          
        case 'pong':
          // Connection is alive, no visible notification needed
          break;
        
        case 'connected':
          // Server sent a connected message, no need to show another toast
          console.log('Connected to WebSocket server:', lastMessage.message);
          break;
          
        default:
          // For unhandled message types, log to console
          console.log('Received WebSocket message:', lastMessage);
      }
    }
  }, [lastMessage, toast]);
  
  // Calculate if connected based on status
  const connected = status === 'open';
  
  // Provide context value to children
  return (
    <WebSocketContext.Provider value={{ status, lastMessage, connected, sendMessage }}>
      {children}
    </WebSocketContext.Provider>
  );
}