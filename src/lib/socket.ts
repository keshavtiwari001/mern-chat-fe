import { io, Socket } from 'socket.io-client';
import type { ClientToServerEvents, ServerToClientEvents } from '../types';

let socket: Socket<ServerToClientEvents, ClientToServerEvents> | null = null;

const socketBaseUrl = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '');

export function getSocket(token: string): Socket<ServerToClientEvents, ClientToServerEvents> {
  if (socket) return socket;
  socket = io(socketBaseUrl || '/', {
    auth: { token },
    withCredentials: true,
  });
  return socket;
}

export function disconnectSocket() {
  socket?.disconnect();
  socket = null;
}
