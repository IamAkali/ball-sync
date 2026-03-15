export interface AuthResponse {
  token: string;
  room_id: string;
  user_id: string;
  websocket_url: string;
}

export interface Position {
  x: number;
  y: number;
}

export interface PositionMessage {
  type: 'position';
  x: number;
  y: number;
}

export interface PositionFromServer {
  type: 'position';
  x: number;
  y: number;
  user_id: string;
}

export interface UserJoinedMessage {
  type: 'user_joined';
  user_id: string;
}

export interface UserLeftMessage {
  type: 'user_left';
  user_id: string;
}

export interface PingMessage {
  type: 'ping';
}

export interface PongMessage {
  type: 'pong';
}

export interface ErrorMessage {
  type: 'error';
  message: string;
}

export type ClientMessage = PositionMessage | PingMessage;

export type ServerMessage =
  | PositionFromServer
  | UserJoinedMessage
  | UserLeftMessage
  | PongMessage
  | ErrorMessage;

export type ConnectionStatus = 'connecting' | 'connected' | 'disconnected' | 'error';
