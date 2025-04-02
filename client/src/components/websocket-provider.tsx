import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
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
  status: 'disconnected',
  lastMessage: null,
  connected: false,
  sendMessage: () => false,
});

const WS_RECONNECT_DELAY = 2000; // 2 seconds
const WS_MAX_RETRIES = 3;

// Custom hook to access the WebSocket context
export const useWebSocketContext = () => useContext(WebSocketContext);

interface WebSocketProviderProps {
  children: React.ReactNode;
}

export function WebSocketProvider({ children }: WebSocketProviderProps) {
  const toast = useToast();
  const hasShownConnectionMessage = useRef(false);
  const notificationCount = useRef(0);

  // Initialize WebSocket connection with improved reliability
  const { status, lastMessage, sendMessage } = useWebSocket({
    onOpen: () => {
      // Only show connection message once per session to avoid spamming
      if (!hasShownConnectionMessage.current) {
        toast.toast({
          title: "Connected to MoonVault",
          description: "You will receive real-time updates for your NFTs.",
          variant: "default",
        });
        hasShownConnectionMessage.current = true;
      }
    },
    onClose: (event) => {
      // Only show disconnect message for unexpected closures
      if (event.code !== 1000 && event.code !== 1001) {
        // Limit notifications to avoid spamming
        if (notificationCount.current < 2) {
          notificationCount.current++;
          toast.toast({
            title: "Connection Closed",
            description: "Lost connection to MoonVault real-time service.",
            variant: "default",
          });
        }
      }
    },
    onError: () => {
      // Limit error notifications to avoid spamming
      if (notificationCount.current < 2) {
        notificationCount.current++;
        toast.toast({
          title: "Connection Error",
          description: "Could not connect to MoonVault real-time service.",
          variant: "destructive",
        });
      }
    },
    reconnectInterval: 5000, // 5 seconds between reconnect attempts
    reconnectAttempts: 3,     // Maximum 3 reconnection attempts
    autoConnect: true,
    debug: false,             // Set to true for detailed WebSocket logging
  });

  // Process incoming WebSocket messages
  useEffect(() => {
    if (!lastMessage) return;

    const { type } = lastMessage;

    // Handle different message types
    switch (type) {
      case 'nft_minted':
        toast.toast({
          title: "New NFT Minted!",
          description: `${lastMessage.user || 'Someone'} minted a new NFT${lastMessage.nftName ? ': ' + lastMessage.nftName : ''}`,
          variant: "default",
        });
        break;

      case 'transaction_completed':
        toast.toast({
          title: "Transaction Completed",
          description: lastMessage.message || "Your transaction was processed successfully",
          variant: "default",
        });
        break;

      case 'notification':
        toast.toast({
          title: lastMessage.title || "Notification",
          description: lastMessage.message || "You have a new notification",
          variant: lastMessage.variant || "default",
        });
        break;

      case 'pong':
        // Connection is alive, no visible notification needed
        break;

      case 'connected':
        // Server sent a connected message, just log it
        console.log('Connected to WebSocket server:', lastMessage.message);
        break;

      default:
        // For unhandled message types, log to console if it's not a system message
        if (!['ping', 'pong', 'system'].includes(type)) {
          console.log('Received WebSocket message:', lastMessage);
        }
    }
  }, [lastMessage, toast]);

  // Calculate if connected based on status
  const connected = status === 'open';

  // Reset notification count when connection status changes to open
  useEffect(() => {
    if (status === 'open') {
      notificationCount.current = 0;
    }
  }, [status]);

  // Provide context value to children
  return (
    <WebSocketContext.Provider value={{ status, lastMessage, connected, sendMessage }}>
      {children}
    </WebSocketContext.Provider>
  );
}