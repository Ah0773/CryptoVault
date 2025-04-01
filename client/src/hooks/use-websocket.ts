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
    if (ws.current?.readyState === WebSocket.OPEN) return;
    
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
        setStatus('closed');
        if (onClose) onClose(event);
        
        // Attempt to reconnect if not closed intentionally
        if (reconnectCount.current < reconnectAttempts) {
          reconnectCount.current += 1;
          setTimeout(() => connect(), reconnectInterval);
        }
      };
      
      socket.onerror = (event) => {
        setStatus('error');
        if (onError) onError(event);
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
      ws.current.close();
      ws.current = null;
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
    if (autoConnect) {
      connect();
    }
    
    // Clean up on unmount
    return () => {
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