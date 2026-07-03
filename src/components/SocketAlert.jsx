import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import { SOCKET_URL } from '../services/config';
import { Bell, X, CalendarCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function SocketAlert() {
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const [alert, setAlert] = useState(null);

  useEffect(() => {
    if (!user) return;

    // Connect to Socket.io
    const socket = io(SOCKET_URL);

    // If waitlisted, join rooms for common restaurants or listen globally
    // For simplicity, we also listen to general waitlist_freed broadcasts.
    // If the payload's userId matches the current user's ID, show the alert.
    socket.on('waitlist_freed', (data) => {
      if (data.userId === user.id) {
        setAlert({
          message: data.message,
          restaurantId: data.restaurantId,
          slot: data.bookingSlot,
        });

        // Auto-dismiss after 15 seconds
        setTimeout(() => {
          setAlert(null);
        }, 15000);
      }
    });

    // Also listen to general table status updates if we want to show dynamic updates
    socket.on('table_status_updated', (data) => {
      console.log('Realtime table update received:', data);
    });

    return () => {
      socket.disconnect();
    };
  }, [user]);

  if (!alert) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 50, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.95 }}
        className="fixed bottom-6 right-6 z-50 max-w-sm w-full glassmorphic-gold p-4 rounded-xl shadow-gold-glow flex items-start gap-3.5"
      >
        <div className="bg-gold/25 p-2 rounded-lg text-gold flex-shrink-0 animate-bounce">
          <Bell className="h-5 w-5" />
        </div>
        <div className="flex-grow">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-semibold uppercase text-gold tracking-wider font-sans">
              Waitlist Alert
            </span>
            <button
              onClick={() => setAlert(null)}
              className="text-ivory-muted hover:text-ivory transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <p className="text-xs text-ivory leading-relaxed mb-3">{alert.message}</p>
          <button
            onClick={() => {
              setAlert(null);
              navigate('/bookings'); // Direct user to complete checkout or view bookings
            }}
            className="flex items-center gap-1.5 text-xs font-bold text-gold hover:text-gold-light transition-colors cursor-pointer"
          >
            <CalendarCheck className="h-3.5 w-3.5" />
            <span>Complete Reservation Now</span>
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
