import { useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuthStore } from '../stores/authStore';
export const useSocket = () => {
  const socketRef = useRef<Socket | null>(null);
  const { token } = useAuthStore();
  useEffect(() => {
    if (!token) { if (socketRef.current) { socketRef.current.disconnect(); socketRef.current = null; } return; }
    const socket = io(import.meta.env.VITE_API_URL || 'http://localhost:3001', { auth: { token }, transports: ['websocket'], reconnection: true, reconnectionAttempts: 5 });
    socketRef.current = socket;
    socket.on('connect', () => console.log('Connected to ResQ real-time grid'));
    return () => { socket.disconnect(); };
  }, [token]);
  const subscribeToGrid = (gridId: string) => { socketRef.current?.emit('subscribe-grid', gridId); };
  return { socket: socketRef.current, subscribeToGrid, isConnected: !!socketRef.current?.connected };
};
