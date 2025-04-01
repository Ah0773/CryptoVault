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
  debug?: boolean;
}

export interface WebSocketMessage {
  type: string;
  [key: string]: any;
}

/**
 * Custom hook for WebSocket connections with improved reliability and reconnect handling
 */
export function useWebSocket(options: UseWebSocketOptions = {}) {
  const {
    onOpen,
    onMessage,
    onClose,
    onError,
    reconnectInterval = 3000,
    reconnectAttempts = 5,
    autoConnect = true,
    debug = false
  } = options;

  // Connection state tracking
  const [status, setStatus] = useState<WebSocketStatus>('closed');
  const [lastMessage, setLastMessage] = useState<any>(null);
  const reconnectCount = useRef(0);
  const reconnectTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pingTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const ws = useRef<WebSocket | null>(null);
  const didConnectOnce = useRef(false);

  const log = useCallback((message: string, ...args: any[]) => {
    if (debug) {
      console.log(`[WebSocket] ${message}`, ...args);
    }
  }, [debug]);

  // Build WebSocket URL with correct protocol
  const getWebSocketUrl = useCallback(() => {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    return `${protocol}//${window.location.host}/ws`;
  }, []);

  // Clean up all timers
  const clearTimers = useCallback(() => {
    if (reconnectTimer.current) {
      clearTimeout(reconnectTimer.current);
      reconnectTimer.current = null;
    }
    
    if (pingTimer.current) {
      clearInterval(pingTimer.current);
      pingTimer.current = null;
    }
  }, []);

  // Connect to WebSocket with improved error handling
  const connect = useCallback(() => {
    // If already connected or connecting, don't try to connect again
    if (ws.current && (ws.current.readyState === WebSocket.OPEN || ws.current.readyState === WebSocket.CONNECTING)) {
      log('Already connected or connecting, skipping connection attempt');
      return;
    }
    
    try {
      log('Connecting to WebSocket server...');
      setStatus('connecting');
      
      const wsUrl = getWebSocketUrl();
      const socket = new WebSocket(wsUrl);
      
      socket.onopen = (event) => {
        log('WebSocket connection opened');
        setStatus('open');
        reconnectCount.current = 0;
        didConnectOnce.current = true;
        
        // Setup ping interval only after successful connection
        if (pingTimer.current) {
          clearInterval(pingTimer.current);
        }
        
        pingTimer.current = setInterval(() => {
          // Only send ping if socket is still open
          if (socket.readyState === WebSocket.OPEN) {
            try {
              socket.send(JSON.stringify({ 
                type: 'ping', 
                timestamp: new Date().toISOString() 
              }));
            } catch (err) {
              log('Error sending ping', err);
            }
          }
        }, 30000);
        
        if (onOpen) onOpen(event);
      };
      
      socket.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          
          // Don't log pings/pongs to avoid console spam
          if (data.type !== 'ping' && data.type !== 'pong') {
            log('Received message', data);
          }
          
          setLastMessage(data);
          if (onMessage) onMessage(event);
        } catch (error) {
          log('Error parsing WebSocket message:', error);
        }
      };
      
      socket.onclose = (event) => {
        // Only handle if this is still the current socket
        if (ws.current === socket) {
          log(`WebSocket closed with code ${event.code}, reason: ${event.reason || 'No reason provided'}`);
          setStatus('closed');
          
          if (onClose) onClose(event);
          
          // Clear any existing timers
          clearTimers();
          
          // Only attempt reconnect if closed unexpectedly and we haven't exceeded limits
          if (event.code !== 1000 && reconnectCount.current < reconnectAttempts) {
            reconnectCount.current += 1;
            log(`Scheduling reconnect attempt ${reconnectCount.current}/${reconnectAttempts} in ${reconnectInterval}ms`);
            
            // Schedule reconnect
            reconnectTimer.current = setTimeout(() => {
              // Only reconnect if still the current socket and still disconnected
              if (ws.current === socket) {
                log('Attempting reconnect...');
                connect();
              }
            }, reconnectInterval);
          } else if (reconnectCount.current >= reconnectAttempts) {
            log('Maximum reconnection attempts reached, giving up');
          }
        }
      };
      
      socket.onerror = (event) => {
        // Only handle if this is still the current socket
        if (ws.current === socket) {
          log('WebSocket error occurred');
          setStatus('error');
          if (onError) onError(event);
        }
      };
      
      // Save reference to the new socket
      ws.current = socket;
      
    } catch (error) {
      log('Error creating WebSocket connection:', error);
      setStatus('error');
    }
  }, [getWebSocketUrl, onOpen, onMessage, onClose, onError, reconnectAttempts, reconnectInterval, log, clearTimers]);

  // Disconnect from WebSocket with proper cleanup
  const disconnect = useCallback(() => {
    log('Disconnecting WebSocket...');
    
    // Clear all timers
    clearTimers();
    
    if (ws.current) {
      try {
        // Only close if not already closing or closed
        if (ws.current.readyState !== WebSocket.CLOSING && ws.current.readyState !== WebSocket.CLOSED) {
          // Remove handlers to prevent reconnect attempts
          ws.current.onclose = null;
          ws.current.onerror = null;
          ws.current.onmessage = null;
          ws.current.onopen = null;
          
          // Close with normal closure code
          ws.current.close(1000, "Closed by client");
          log('WebSocket closed successfully');
        }
      } catch (error) {
        log('Error closing WebSocket:', error);
      } finally {
        ws.current = null;
        setStatus('closed');
      }
    }
  }, [log, clearTimers]);

  // Send message to WebSocket with error handling
  const sendMessage = useCallback((message: WebSocketMessage): boolean => {
    if (!ws.current || ws.current.readyState !== WebSocket.OPEN) {
      log('Cannot send message, socket not open', message);
      return false;
    }
    
    try {
      ws.current.send(JSON.stringify(message));
      return true;
    } catch (error) {
      log('Error sending message:', error);
      return false;
    }
  }, [log]);

  // Ping the server to keep connection alive
  const ping = useCallback(() => {
    return sendMessage({ 
      type: 'ping', 
      timestamp: new Date().toISOString() 
    });
  }, [sendMessage]);

  // Connect once when the component mounts (if autoConnect is true)
  useEffect(() => {
    if (autoConnect && !didConnectOnce.current) {
      log('Auto-connecting on mount');
      connect();
    }
    
    // Clean up all connections and timers on unmount
    return () => {
      log('Cleaning up WebSocket connection on unmount');
      disconnect();
    };
  }, [autoConnect, connect, disconnect, log]);

  return {
    status,
    lastMessage,
    sendMessage,
    connect,
    disconnect,
    ping
  };
}