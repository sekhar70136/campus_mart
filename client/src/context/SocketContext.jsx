import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext.jsx';

const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (isAuthenticated && user) {
      // Connect socket pointing to backend server base URL
      const serverUrl = import.meta.env.VITE_SERVER_URL || 'http://localhost:5000';
      const socketInstance = io(serverUrl, {
        withCredentials: true,
      });

      socketInstance.on('connect', () => {
        setConnected(true);
        console.log('[Socket] Connected to server:', socketInstance.id);
        
        // Auto-join personal notification room upon socket connection
        socketInstance.emit('joinRoom', `user_${user._id}`);
      });

      socketInstance.on('disconnect', () => {
        setConnected(false);
        console.log('[Socket] Disconnected from server');
      });

      setSocket(socketInstance);

      return () => {
        socketInstance.disconnect();
      };
    } else {
      setSocket(null);
      setConnected(false);
    }
  }, [isAuthenticated, user]);

  return (
    <SocketContext.Provider value={{ socket, connected }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};
export default SocketContext;
