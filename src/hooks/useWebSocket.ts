import { useEffect, useRef, useState, useCallback } from 'react';
import type {
  Position,
  ServerMessage,
  ConnectionStatus,
  AuthResponse,
} from '../types/index';

const PING_INTERVAL = 30000;
const RECONNECT_DELAY = 3000;

interface UseWebSocketReturn {
  status: ConnectionStatus;
  remotePosition: Position | null;
  sendPosition: (position: Position) => void;
  errorMessage: string | null;
  clearError: () => void;
}

export function useWebSocket(authData: AuthResponse | null): UseWebSocketReturn {
  const [status, setStatus] = useState<ConnectionStatus>('disconnected');
  const [remotePosition, setRemotePosition] = useState<Position | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  
  const wsRef = useRef<WebSocket | null>(null);
  const pingIntervalRef = useRef<number | null>(null);
  const reconnectTimeoutRef = useRef<number | null>(null);
  const authDataRef = useRef<AuthResponse | null>(null);
  const isConnectingRef = useRef(false);

  authDataRef.current = authData;

  useEffect(() => {
    if (!authData) return;

    const clearTimers = () => {
      if (pingIntervalRef.current) {
        clearInterval(pingIntervalRef.current);
        pingIntervalRef.current = null;
      }
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
        reconnectTimeoutRef.current = null;
      }
    };

    const connect = () => {
      const currentAuth = authDataRef.current;
      if (!currentAuth || isConnectingRef.current) return;

      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        return;
      }

      clearTimers();
      
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }

      isConnectingRef.current = true;
      setStatus('connecting');
      
      const ws = new WebSocket(currentAuth.websocket_url);
      wsRef.current = ws;

      ws.onopen = () => {
        isConnectingRef.current = false;
        setStatus('connected');
        pingIntervalRef.current = window.setInterval(() => {
          if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ type: 'ping' }));
          }
        }, PING_INTERVAL);
      };

      ws.onmessage = (event) => {
        try {
          const message: ServerMessage = JSON.parse(event.data);
          const auth = authDataRef.current;

          switch (message.type) {
            case 'position':
              if (auth && message.user_id !== auth.user_id) {
                setRemotePosition({ x: message.x, y: message.y });
              }
              break;

            case 'user_joined':
            case 'user_left':
            case 'pong':
              break;

            case 'error':
              setErrorMessage(message.message);
              break;
          }
        } catch (e) {
          console.error('Failed to parse message:', e);
        }
      };

      ws.onclose = (event) => {
        isConnectingRef.current = false;
        clearTimers();
        wsRef.current = null;
        setStatus('disconnected');

        if (event.code !== 4001 && event.code !== 4002 && event.code !== 1000) {
          reconnectTimeoutRef.current = window.setTimeout(() => {
            connect();
          }, RECONNECT_DELAY);
        } else if (event.code === 4001 || event.code === 4002) {
          setStatus('error');
          const errorMsg = event.code === 4001 
            ? 'Невалидный или отсутствующий токен' 
            : 'Токен не соответствует комнате';
          setErrorMessage(errorMsg);
        }
      };

      ws.onerror = () => {
        isConnectingRef.current = false;
      };
    };

    connect();

    return () => {
      clearTimers();
      if (wsRef.current) {
        wsRef.current.close(1000, 'Component unmount');
        wsRef.current = null;
      }
    };
  }, [authData?.websocket_url]);

  const sendPosition = useCallback((position: Position) => {
    if (wsRef.current?.readyState !== WebSocket.OPEN) return;

    wsRef.current.send(
      JSON.stringify({
        type: 'position',
        x: Math.round(position.x),
        y: Math.round(position.y),
      })
    );
  }, []);

  const clearError = useCallback(() => {
    setErrorMessage(null);
  }, []);

  return {
    status,
    remotePosition,
    sendPosition,
    errorMessage,
    clearError,
  };
}
