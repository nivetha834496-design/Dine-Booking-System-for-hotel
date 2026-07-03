import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { SOCKET_URL } from '../services/config';

export const useSocket = (restaurantId, onTableUpdate, onWaitlistFreed, onWaitlistUpdate) => {
  const socketRef = useRef(null);

  useEffect(() => {
    // Connect to WebSocket server
    socketRef.current = io(SOCKET_URL);

    // Join room for this specific restaurant if provided
    if (restaurantId) {
      socketRef.current.emit('join_restaurant_room', restaurantId);
    }

    // Set up listeners for various live events
    if (onTableUpdate) {
      socketRef.current.on('table_status_updated', onTableUpdate);
    }

    if (onWaitlistFreed) {
      socketRef.current.on('waitlist_freed', onWaitlistFreed);
    }

    if (onWaitlistUpdate) {
      socketRef.current.on('waitlist_updated', onWaitlistUpdate);
    }

    // Cleanup connection on unmount or restaurant ID change
    return () => {
      if (socketRef.current) {
        if (restaurantId) {
          socketRef.current.emit('leave_restaurant_room', restaurantId);
        }
        socketRef.current.disconnect();
      }
    };
  }, [restaurantId, onTableUpdate, onWaitlistFreed, onWaitlistUpdate]);

  return socketRef.current;
};
