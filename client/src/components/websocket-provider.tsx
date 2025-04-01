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
  const { toast } = useToast();
  const [notifications, setNotifications] = useState<Array<{ id: string; title: string; message: string }>>([]);
  
  // Initialize WebSocket connection
  const { status, lastMessage, sendMessage } = useWebSocket({
    onOpen: () => {
      toast({
        title: "Connected to MoonVault",
        description: "You will receive real-time updates for your NFTs.",
        variant: "default",
      });
    },
    onError: () => {
      toast({
        title: "Connection Error",
        description: "Could not connect to MoonVault real-time service.",
        variant: "destructive",
      });
    }
  });
  
  // Process incoming WebSocket messages
  useEffect(() => {
    if (lastMessage) {
      const { type } = lastMessage;
      
      // Handle different message types
      switch (type) {
        case 'nft_minted':
          toast({
            title: "New NFT Minted!",
            description: `${lastMessage.user} minted a new NFT: ${lastMessage.nftName}`,
            variant: "default",
          });
          break;
          
        case 'transaction_completed':
          toast({
            title: "Transaction Completed",
            description: lastMessage.message,
            variant: "default",
          });
          break;
          
        case 'notification':
          toast({
            title: lastMessage.title || "Notification",
            description: lastMessage.message,
            variant: lastMessage.variant || "default",
          });
          break;
          
        case 'pong':
          // Connection is alive, no visible notification needed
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