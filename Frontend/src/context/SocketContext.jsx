import React, { createContext, useEffect, useState } from 'react'
import io from 'socket.io-client'

export const SocketDataContext = createContext();

const SocketContext = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    const newSocket = io(import.meta.env.VITE_BASE_URL, {
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: 5,
      auth: {
        token: localStorage.getItem('token')
      }
    });

    newSocket.on('connect', () => {
      console.log('Socket connected:', newSocket.id);
      setIsConnected(true);

      // Determine user type and get user ID from localStorage
      const userId = localStorage.getItem('userId');
      const userType = localStorage.getItem('userType'); // 'user' or 'captain'

      // Emit join event to update socketId in database
      if (userId && userType) {
        newSocket.emit('join', {
          userId,
          userType
        });
        console.log(`${userType} joined with socket ID:`, newSocket.id);
      }
    });

    newSocket.on('disconnect', () => {
      console.log('Socket disconnected');
      setIsConnected(false);
    });

    newSocket.on('error', (error) => {
      console.log('Socket error:', error);
    });

    setSocket(newSocket);

    return () => {
      newSocket.disconnect();
    };
  }, []);

  const sendMessage = (eventName, messageData) => {
    if (socket && isConnected) {
        console.log(`Sending ${messageData} to ${eventName}`)
      socket.emit(eventName, messageData);
    } else {
      console.log('Socket not connected');
    }
  };

  const receiveMessage = (eventName, callback) => {
    if (socket) {
      socket.on(eventName, callback);
    }
  };

  return (
    <SocketDataContext.Provider value={{
      socket,
      isConnected,
      sendMessage,
      receiveMessage
    }}>
      {children}
    </SocketDataContext.Provider>
  );
};

export default SocketContext;
