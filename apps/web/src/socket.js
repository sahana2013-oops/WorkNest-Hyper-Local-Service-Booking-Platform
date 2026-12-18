import { io } from 'socket.io-client';
import { useEffect, useState } from 'react';

let socketInstance = null;

export function getSocket() {
  if (!socketInstance) {
    const token = localStorage.getItem('wn_token');
    const socketUrl = import.meta.env.VITE_API_URL || 'http://localhost:4000';

    socketInstance = io(socketUrl, {
      auth: { token },
      autoConnect: true,
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    socketInstance.on('connect', () => {
      console.log('[SOCKET] Connected to WorkNest real-time gateway');
    });

    socketInstance.on('disconnect', (reason) => {
      console.log('[SOCKET] Disconnected:', reason);
    });
  }

  return socketInstance;
}

export function useSocket() {
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    const s = getSocket();
    setSocket(s);

    const onConnect = () => setConnected(true);
    const onDisconnect = () => setConnected(false);

    if (s.connected) setConnected(true);

    s.on('connect', onConnect);
    s.on('disconnect', onDisconnect);

    return () => {
      s.off('connect', onConnect);
      s.off('disconnect', onDisconnect);
    };
  }, []);

  return { socket, connected };
}
