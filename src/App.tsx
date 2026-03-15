import { useEffect, useState, useCallback, useRef } from 'react';
import { Ball } from './components/Ball/Ball';
import { Toast } from './components/Toast/Toast';
import { useWebSocket } from './hooks/useWebSocket';
import { useDrag } from './hooks/useDrag';
import { getAuthToken } from './services/api';
import type { AuthResponse, Position } from './types/index';
import './App.css';

const BALL_SIZE = 60;

function getRoomIdFromUrl(): string | undefined {
  const params = new URLSearchParams(window.location.search);
  return params.get('room') || undefined;
}

function toPercent(position: Position): Position {
  const maxX = window.innerWidth - BALL_SIZE;
  const maxY = window.innerHeight - BALL_SIZE;
  return {
    x: (position.x / maxX) * 100,
    y: (position.y / maxY) * 100,
  };
}

function fromPercent(position: Position): Position {
  const maxX = window.innerWidth - BALL_SIZE;
  const maxY = window.innerHeight - BALL_SIZE;
  return {
    x: Math.max(0, Math.min(maxX, (position.x / 100) * maxX)),
    y: Math.max(0, Math.min(maxY, (position.y / 100) * maxY)),
  };
}

function App() {
  const [authData, setAuthData] = useState<AuthResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const { status, remotePosition, sendPosition, errorMessage, clearError } = useWebSocket(authData);

  const handleDrag = useCallback(
    (position: Position) => {
      const percentPosition = toPercent(position);
      sendPosition(percentPosition);
    },
    [sendPosition]
  );

  const { position, isDragging, setPosition, handlers } = useDrag({
    initialPosition: { x: (window.innerWidth - BALL_SIZE) / 2, y: (window.innerHeight - BALL_SIZE) / 2 },
    onDrag: handleDrag,
  });

  const isLocalDragging = useRef(false);

  useEffect(() => {
    isLocalDragging.current = isDragging;
  }, [isDragging]);

  useEffect(() => {
    if (remotePosition && !isLocalDragging.current) {
      const pixelPosition = fromPercent(remotePosition);
      setPosition(pixelPosition);
    }
  }, [remotePosition, setPosition]);

  useEffect(() => {
    const roomId = getRoomIdFromUrl();

    getAuthToken(roomId)
      .then((data) => {
        setAuthData(data);
        if (!roomId && data.room_id) {
          const url = new URL(window.location.href);
          url.searchParams.set('room', data.room_id);
          window.history.replaceState({}, '', url.toString());
        }
      })
      .catch((err) => {
        setError(err.message);
      });
  }, []);

  useEffect(() => {
    const handleResize = () => {
      setPosition((prev) => {
        const maxX = window.innerWidth - BALL_SIZE;
        const maxY = window.innerHeight - BALL_SIZE;
        return {
          x: Math.max(0, Math.min(maxX, prev.x)),
          y: Math.max(0, Math.min(maxY, prev.y)),
        };
      });
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [setPosition]);

  const statusText = {
    connecting: 'Подключение...',
    connected: 'Подключено',
    disconnected: 'Отключено',
    error: 'Ошибка',
  };

  const statusClass = {
    connecting: 'status--connecting',
    connected: 'status--connected',
    disconnected: 'status--disconnected',
    error: 'status--error',
  };

  if (error) {
    return (
      <div className="app">
        <div className="error">
          <h2>Ошибка</h2>
          <p>{error}</p>
          <button onClick={() => window.location.reload()}>Повторить</button>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <div className="header">
        <div className={`status ${statusClass[status]}`}>
          <span className="status__dot" />
          {statusText[status]}
        </div>
        {authData && (
          <div className="room-info">
            <span className="room-info__label">Комната:</span>
            <code className="room-info__id">{authData.room_id}</code>
          </div>
        )}
      </div>

      <Ball position={position} isLocal isDragging={isDragging} handlers={handlers} />

      <div className="instructions">
        <p>Перетащите шарик мышкой или пальцем</p>
        <p>Откройте эту страницу в другом окне для синхронизации</p>
      </div>

      {errorMessage && (
        <Toast message={errorMessage} type="error" onClose={clearError} />
      )}
    </div>
  );
}

export default App;
