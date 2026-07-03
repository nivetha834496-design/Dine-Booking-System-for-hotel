import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import bookingService from '../services/bookingService';
import waitlistService from '../services/waitlistService';
import { Calendar, Users, Clock, Trash2, ArrowUpRight, HelpCircle, Loader2, RefreshCw, Star } from 'lucide-react';
import { motion } from 'framer-motion';

export default function MyBookings() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('bookings');
  
  const [reservations, setReservations] = useState([]);
  const [waitlists, setWaitlists] = useState([]);
  
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [errorText, setErrorText] = useState('');

  const fetchDashboardData = async () => {
    setIsLoading(true);
    setErrorText('');
    try {
      const resData = await bookingService.getUserReservations();
      const waitData = await waitlistService.getUserWaitlists();
      
      setReservations(resData.data || []);
      setWaitlists(waitData.data || []);
    } catch (err) {
      setErrorText('Failed to sync dashboard updates.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleCancelReservation = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this reservation? All deposits will be simulated as refunded.')) return;
    setIsUpdating(true);
    try {
      const response = await bookingService.cancelReservation(id);
      if (response.success) {
        // Refresh local listings
        await fetchDashboardData();
        if (response.notifiedUser) {
          alert(`Reservation cancelled. Waitlisted user "${response.notifiedUser}" has been automatically notified of the vacancy!`);
        } else {
          alert('Reservation cancelled successfully.');
        }
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to cancel reservation');
    } finally {
      setIsUpdating(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Confirmed':
        return <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider">Confirmed</span>;
      case 'Pending':
        return <span className="bg-amber-500/10 text-amber-400 border border-amber-500/25 px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider">Pending Pay</span>;
      case 'Cancelled':
        return <span className="bg-red-500/10 text-red-400 border border-red-500/25 px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider">Cancelled</span>;
      default:
        return <span className="bg-ivory-muted/10 text-ivory-muted border border-ivory-muted/25 px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider">{status}</span>;
    }
  };

  const getWaitlistStatusBadge = (status) => {
    switch (status) {
      case 'Waiting':
        return <span className="bg-amber-500/10 text-amber-400 border border-amber-500/25 px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider">In Queue</span>;
      case 'Notified':
        return <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider animate-pulse">Table Ready</span>;
      case 'Cancelled':
        return <span className="bg-red-500/10 text-red-400 border border-red-500/25 px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider">Cancelled</span>;
      default:
        return <span className="bg-ivory-muted/10 text-ivory-muted border border-ivory-muted/25 px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider">{status}</span>;
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-6 py-10">
      
      {/* Header section */}
      <div className="flex items-center justify-between mb-8 pb-4 border-b border-obsidian-border">
        <div>
          <h1 className="font-playfair text-3xl font-bold text-ivory">My Dining Ledger</h1>
          <p className="text-xs text-ivory-muted tracking-wide mt-1">
            Monitor reservation codes, dynamic payment refunds, and waitlist queues
          </p>
        </div>
        
        <button
          onClick={fetchDashboardData}
          disabled={isLoading || isUpdating}
          className="bg-obsidian-light hover:bg-obsidian-border border border-obsidian-border p-2.5 rounded-lg text-gold cursor-pointer transition-colors"
        >
          <RefreshCw className={`h-4 w-4 ${isLoading || isUpdating ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {errorText && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-300 text-xs px-4 py-3 rounded-lg mb-6">
          {errorText}
        </div>
      )}

      {/* Tabs list */}
      <div className="flex gap-4 border-b border-obsidian-border mb-8">
        <button
          onClick={() => setActiveTab('bookings')}
          className={`pb-3 text-xs uppercase tracking-wider font-bold border-b-2 transition-all cursor-pointer ${
            activeTab === 'bookings' ? 'border-gold text-gold' : 'border-transparent text-ivory-muted hover:text-ivory'
          }`}
        >
          Active Reservations ({reservations.length})
        </button>
        <button
          onClick={() => setActiveTab('waitlist')}
          className={`pb-3 text-xs uppercase tracking-wider font-bold border-b-2 transition-all cursor-pointer ${
            activeTab === 'waitlist' ? 'border-gold text-gold' : 'border-transparent text-ivory-muted hover:text-ivory'
          }`}
        >
          Waitlist Slots ({waitlists.length})
        </button>
      </div>

      {/* Tab Contents */}
      {isLoading ? (
        <div className="h-60 flex items-center justify-center">
          <Loader2 className="h-10 w-10 animate-spin text-gold" />
        </div>
      ) : activeTab === 'bookings' ? (
        reservations.length === 0 ? (
          <div className="text-center py-16 glassmorphic rounded-2xl border border-obsidian-border flex flex-col items-center gap-2">
            <Calendar className="h-10 w-10 text-ivory-muted" />
            <h3 className="font-playfair text-lg text-ivory font-bold">No Active Bookings</h3>
            <p className="text-xs text-ivory-muted mb-4">Book your dining seat at our hotels now.</p>
            <button onClick={() => navigate('/')} className="btn-gold-gradient px-5 py-2.5 rounded-lg text-xs uppercase tracking-wider font-bold">
              Reserve a Table
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {reservations.map((res) => (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                key={res._id}
                className="glassmorphic rounded-2xl border border-obsidian-border overflow-hidden p-5 flex flex-col md:flex-row gap-6 hover:border-gold/20 transition-all duration-300"
              >
                {/* Image Cover */}
                <div className="h-28 md:w-44 rounded-xl overflow-hidden flex-shrink-0 bg-obsidian-light border border-obsidian-border">
                  <img
                    src={res.restaurantId?.images?.[0] || 'https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&q=80&w=1000'}
                    alt={res.restaurantId?.name}
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Details layout */}
                <div className="flex-grow flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-4 mb-2">
                      <div>
                        <h3 className="font-playfair text-xl font-bold text-ivory">{res.restaurantId?.name}</h3>
                        <p className="text-[10px] text-gold uppercase tracking-wider mt-0.5">{res.restaurantId?.cuisine}</p>
                      </div>
                      {getStatusBadge(res.bookingStatus)}
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs text-ivory-muted mt-4">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="h-4 w-4 text-gold/75" />
                        <span>{new Date(res.bookingDate).toLocaleDateString()}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Clock className="h-4 w-4 text-gold/75" />
                        <span>{res.bookingSlot}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Users className="h-4 w-4 text-gold/75" />
                        <span>{res.guests} Guests</span>
                      </div>
                      <div className="text-[11px] font-mono text-ivory-muted">
                        Table #{res.tableId?.tableNumber || 'Auto'} ({res.tableId?.capacity} Seater)
                      </div>
                    </div>
                  </div>

                  {res.specialRequests && (
                    <div className="mt-3.5 bg-obsidian-light/60 border border-obsidian-border rounded-lg p-2.5 text-[11px] text-ivory-muted italic">
                      " {res.specialRequests} "
                    </div>
                  )}

                  {/* Actions bar */}
                  <div className="mt-4 flex items-center justify-between pt-4 border-t border-obsidian-border/50 text-xs">
                    <div className="text-[10px] text-ivory-muted">
                      Reservation ID: <span className="font-mono">{res._id}</span>
                    </div>

                    {res.bookingStatus === 'Pending' && (
                      <button
                        onClick={() => navigate('/checkout', {
                          state: {
                            reservationId: res._id,
                            amount: res.guests * 500,
                            restaurantName: res.restaurantId.name,
                            date: res.bookingDate,
                            slot: res.bookingSlot,
                            guests: res.guests,
                          }
                        })}
                        className="btn-gold-gradient px-4 py-2 rounded-lg text-[10px] uppercase font-bold tracking-wider cursor-pointer"
                      >
                        Complete Payment
                      </button>
                    )}

                    {['Pending', 'Confirmed'].includes(res.bookingStatus) && (
                      <button
                        disabled={isUpdating}
                        onClick={() => handleCancelReservation(res._id)}
                        className="text-red-400 hover:text-red-300 font-bold flex items-center gap-1 cursor-pointer select-none text-[11px] tracking-wider uppercase"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Cancel Booking</span>
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )
      ) : (
        waitlists.length === 0 ? (
          <div className="text-center py-16 glassmorphic rounded-2xl border border-obsidian-border flex flex-col items-center gap-2">
            <HelpCircle className="h-10 w-10 text-ivory-muted" />
            <h3 className="font-playfair text-lg text-ivory font-bold">Queue Empty</h3>
            <p className="text-xs text-ivory-muted mb-4 font-sans">You are not registered on any waitlists currently.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {waitlists.map((wl) => (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                key={wl._id}
                className="glassmorphic rounded-2xl border border-obsidian-border overflow-hidden p-5 flex flex-col sm:flex-row gap-6 hover:border-gold/20 transition-all duration-300"
              >
                <div className="h-24 sm:w-36 rounded-xl overflow-hidden bg-obsidian-light border border-obsidian-border flex-shrink-0">
                  <img
                    src={wl.restaurantId?.images?.[0] || 'https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&q=80&w=1000'}
                    alt={wl.restaurantId?.name}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex-grow flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-4 mb-2">
                      <div>
                        <h3 className="font-playfair text-xl font-bold text-ivory">{wl.restaurantId?.name}</h3>
                        <p className="text-[10px] text-gold uppercase tracking-wider mt-0.5">{wl.restaurantId?.cuisine}</p>
                      </div>
                      {getWaitlistStatusBadge(wl.status)}
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs text-ivory-muted mt-3">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="h-4 w-4 text-gold/75" />
                        <span>{new Date(wl.bookingDate).toLocaleDateString()}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Clock className="h-4 w-4 text-gold/75" />
                        <span>{wl.bookingSlot}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Users className="h-4 w-4 text-gold/75" />
                        <span>{wl.guests} Guests</span>
                      </div>
                      
                      {wl.status === 'Waiting' && (
                        <div className="text-xs bg-goldmorphic border border-gold/20 px-3 py-1 rounded-md text-gold font-bold w-fit">
                          Queue Rank: #{wl.position}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions for Notified state */}
                  {wl.status === 'Notified' && (
                    <div className="mt-4 pt-4 border-t border-obsidian-border/50 flex items-center justify-between">
                      <span className="text-[11px] text-emerald-400 font-medium">
                        ★ A table slot has opened! Complete checkout to claim it.
                      </span>
                      <button
                        onClick={async () => {
                          // Trigger booking generation directly from the notified spot
                          setIsUpdating(true);
                          try {
                            const res = await bookingService.createReservation({
                              restaurantId: wl.restaurantId._id,
                              bookingDate: wl.bookingDate,
                              bookingSlot: wl.bookingSlot,
                              guests: wl.guests,
                            });
                            if (res.success && res.data) {
                              navigate('/checkout', {
                                state: {
                                  reservationId: res.data._id,
                                  amount: wl.guests * 500,
                                  restaurantName: wl.restaurantId.name,
                                  date: wl.bookingDate,
                                  slot: wl.bookingSlot,
                                  guests: wl.guests,
                                }
                              });
                            }
                          } catch (err) {
                            alert('Booking execution failed.');
                          } finally {
                            setIsUpdating(false);
                          }
                        }}
                        className="btn-gold-gradient px-4.5 py-2 rounded-lg text-xs uppercase font-bold tracking-wider flex items-center gap-1.5 cursor-pointer"
                      >
                        <span>Reserve Now</span>
                        <ArrowUpRight className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )
      )}

    </div>
  );
}
