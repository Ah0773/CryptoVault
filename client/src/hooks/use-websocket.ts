import { useState, useEffect, useCallback, useRef } from 'react';

export type WebSocketStatus = 'connecting' | 'open' | 'closed' | 'error';

export interface UseWebSocketOptions {
  onOpen?: (event: Event) => void;
  onMessage?: (event: MessageEvent) => void;
  onClose?: (event: CloseEvent) => void;
  onError?: (event: Event) => void;
  reconnectInterval?: number;
  reconnectAttempts?: number;
  autoConnect?: boolean;
}

export interface WebSocketMessage {
  type: string;
  [key: string]: any;
}

/**
 * Custom hook for WebSocket connections with automatic reconnect
 */
export function useWebSocket(options: UseWebSocketOptions = {}) {
  const {
    onOpen,
    onMessage,
    onClose,
    onError,
    reconnectInterval = 3000,
    reconnectAttempts = 5,
    autoConnect = true
  } = options;

  const [status, setStatus] = useState<WebSocketStatus>('closed');
  const [lastMessage, setLastMessage] = useState<any>(null);
  const reconnectCount = useRef(0);
  const ws = useRef<WebSocket | null>(null);

  // Build WebSocket URL with correct protocol
  const getWebSocketUrl = useCallback(() => {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    return `${protocol}//${window.location.host}/ws`;
  }, []);

  // Connect to WebSocket
  const connect = useCallback(() => {
    // If already connected or connecting, don't try to connect again
    if (ws.current && (ws.current.readyState === WebSocket.OPEN || ws.current.readyState === WebSocket.CONNECTING)) {
      return;
    }
    
    try {
      const wsUrl = getWebSocketUrl();
      const socket = new WebSocket(wsUrl);
      
      socket.onopen = (event) => {
        setStatus('open');
        reconnectCount.current = 0;
        if (onOpen) onOpen(event);
      };
      
      socket.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          setLastMessage(data);
          if (onMessage) onMessage(event);
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      };
      
      socket.onclose = (event) => {
        // Only set status to closed if this is the current socket
        if (ws.current === socket) {
          setStatus('closed');
          if (onClose) onClose(event);
          
          // Attempt to reconnect if not closed intentionally and below max attempts
          if (reconnectCount.current < reconnectAttempts) {
            reconnectCount.current += 1;
            console.log(`WebSocket closed. Reconnecting (attempt ${reconnectCount.current}/${reconnectAttempts})...`);
            setTimeout(() => connect(), reconnectInterval);
          } else if (reconnectCount.current >= reconnectAttempts) {
            console.log(`WebSocket reconnection failed after ${reconnectAttempts} attempts.`);
          }
        }
      };
      
      socket.onerror = (event) => {
        // Only set status to error if this is the current socket
        if (ws.current === socket) {
          setStatus('error');
          if (onError) onError(event);
        }
      };
      
      ws.current = socket;
    } catch (error) {
      console.error('Error connecting to WebSocket:', error);
      setStatus('error');
    }
  }, [getWebSocketUrl, onOpen, onMessage, onClose, onError, reconnectAttempts, reconnectInterval]);

  // Disconnect from WebSocket
  const disconnect = useCallback(() => {
    if (ws.current) {
      try {
        // Only close if not already closing or closed
        if (ws.current.readyState !== WebSocket.CLOSING && ws.current.readyState !== WebSocket.CLOSED) {
          ws.current.onclose = null; // Remove our onclose handler to prevent reconnect attempts
          ws.current.onerror = null; // Remove error handler
          ws.current.close(1000, "Closed by client"); // 1000 is normal closure
        }
      } catch (error) {
        console.error("Error closing WebSocket:", error);
      } finally {
        ws.current = null;
        setStatus('closed');
      }
    }
  }, []);

  // Send message to WebSocket
  const sendMessage = useCallback((message: WebSocketMessage) => {
    if (ws.current?.readyState === WebSocket.OPEN) {
      ws.current.send(JSON.stringify(message));
      return true;
    }
    return false;
  }, []);

  // Ping the server to keep connection alive
  const ping = useCallback(() => {
    return sendMessage({ type: 'ping', timestamp: new Date().toISOString() });
  }, [sendMessage]);

  // Auto-connect on mount if specified
  useEffect(() => {
    let mounted = true;
    const connectOnce = () => {
      if (mounted && autoConnect) {
        // Only connect if no connection exists yet or closed
        if (!ws.current || (ws.current.readyState !== WebSocket.OPEN && ws.current.readyState !== WebSocket.CONNECTING)) {
          connect();
        }
      }
    };
    
    connectOnce();
    
    // Clean up on unmount
    return () => {
      mounted = false;
      disconnect();
    };
  }, [autoConnect, connect, disconnect]);

  // Setup keepalive ping every 30 seconds
  useEffect(() => {
    if (status === 'open') {
      const pingInterval = setInterval(() => {
        ping();
      }, 30000);
      
      return () => {
        clearInterval(pingInterval);
      };
    }
  }, [status, ping]);

  return {
    status,
    lastMessage,
    sendMessage,
    connect,
    disconnect,
    ping
  };
}