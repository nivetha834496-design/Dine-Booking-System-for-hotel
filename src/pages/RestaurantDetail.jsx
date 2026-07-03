import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { getRestaurant } from '../redux/restaurantSlice';
import { useSocket } from '../hooks/useSocket';
import waitlistService from '../services/waitlistService';
import bookingService from '../services/bookingService';
import { Calendar, Users, MessageSquare, Info, Star, Compass, AlertTriangle, ArrowRight, Check, Loader2 } from 'lucide-react';
import axios from 'axios';
import { API_BASE_URL } from '../services/config';

// Get today's date formatted as YYYY-MM-DD
const getTodayString = () => {
  const today = new Date();
  return today.toISOString().split('T')[0];
};

export default function RestaurantDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { user } = useSelector((state) => state.auth);
  const { restaurant, isLoading: isRestLoading } = useSelector((state) => state.restaurants);

  const [date, setDate] = useState(getTodayString());
  const [slot, setSlot] = useState('');
  const [guests, setGuests] = useState(2);
  const [specialRequests, setSpecialRequests] = useState('');

  // Table Seating Map states
  const [tables, setTables] = useState([]);
  const [isTablesLoading, setIsTablesLoading] = useState(false);
  const [selectedTable, setSelectedTable] = useState(null);
  
  // Waitlist / Booking prompt states
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [waitlistSuccess, setWaitlistSuccess] = useState(null);

  // Fetch Restaurant Profile
  useEffect(() => {
    dispatch(getRestaurant(id));
  }, [dispatch, id]);

  // Set default slot once restaurant details load
  useEffect(() => {
    if (restaurant && restaurant.availableSlots?.length) {
      setSlot(restaurant.availableSlots[0]);
    }
  }, [restaurant]);

  // Fetch Tables dynamically whenever Date or Slot changes
  const fetchSeatingMap = async () => {
    if (!id || !date || !slot) return;
    setIsTablesLoading(true);
    try {
      const response = await axios.get(`${API_BASE_URL}/tables/restaurant/${id}?date=${date}&slot=${slot}`);
      setTables(response.data.data || []);
      setSelectedTable(null); // Reset selection
      setErrorMessage('');
    } catch (err) {
      console.error('Error fetching tables:', err);
    } finally {
      setIsTablesLoading(false);
    }
  };

  useEffect(() => {
    fetchSeatingMap();
  }, [id, date, slot]);

  // Live WebSocket update callback
  const handleTableSocketUpdate = (data) => {
    // If table status changes in our active room, merge it into state
    setTables((prevTables) =>
      prevTables.map((table) =>
        table._id === data.tableId ? { ...table, status: data.status } : table
      )
    );
  };

  const handleWaitlistFreed = (data) => {
    console.log('Realtime Waitlist freed notification:', data);
  };

  // Bind WebSockets
  useSocket(id, handleTableSocketUpdate, handleWaitlistFreed);

  // Core Booking Flow
  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }

    setErrorMessage('');
    setSuccessMessage('');

    try {
      const response = await bookingService.createReservation({
        restaurantId: id,
        bookingDate: date,
        bookingSlot: slot,
        guests: parseInt(guests),
        specialRequests,
      });

      if (response.success === false && response.code === 'NO_TABLES') {
        // Tables are full, prompt Waitlist
        setErrorMessage(response.message);
        return;
      }

      if (response.success && response.data) {
        // Redirect to Checkout page with reservation data
        navigate('/checkout', {
          state: {
            reservationId: response.data._id,
            amount: guests * 500, // ₹500 standard deposit fee per guest
            restaurantName: restaurant.name,
            date,
            slot,
            guests,
          },
        });
      }
    } catch (err) {
      setErrorMessage(err.response?.data?.error || 'Booking reservation failed');
    }
  };

  // Waitlist Flow
  const handleJoinWaitlist = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    setErrorMessage('');
    try {
      const response = await waitlistService.joinWaitlist({
        restaurantId: id,
        bookingDate: date,
        bookingSlot: slot,
        guests: parseInt(guests),
      });

      if (response.success) {
        setWaitlistSuccess({
          restaurantName: restaurant.name,
          slot,
          date,
          position: response.position,
        });
        setErrorMessage('');
      }
    } catch (err) {
      setErrorMessage(err.response?.data?.message || 'Failed to join waitlist');
    }
  };

  if (isRestLoading || !restaurant) {
    return (
      <div className="h-96 flex items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-gold" />
      </div>
    );
  }

  // Filter tables that can fit the party size
  const fitsParty = (capacity) => capacity >= guests;

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">
      {/* Back button */}
      <button
        onClick={() => navigate('/')}
        className="text-xs uppercase tracking-wider text-gold hover:text-gold-light mb-6 flex items-center gap-1.5 cursor-pointer font-bold"
      >
        ← Back to Restaurants
      </button>

      {/* Waitlist Success Modal overlay */}
      {waitlistSuccess && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-md w-full glassmorphic-gold p-8 rounded-2xl border border-gold/30 text-center shadow-gold-glow">
            <div className="bg-gold/20 h-14 w-14 rounded-full flex items-center justify-center mx-auto mb-5 text-gold border border-gold/40">
              <Check className="h-7 w-7" />
            </div>
            <h3 className="font-playfair text-2xl font-bold text-ivory mb-2">Waitlist Joined!</h3>
            <p className="text-xs text-ivory-muted leading-relaxed mb-6">
              You have joined the queue for <span className="text-gold font-semibold">{waitlistSuccess.restaurantName}</span> on {waitlistSuccess.date} for the <span className="text-gold font-semibold">{waitlistSuccess.slot}</span> slot.
            </p>
            
            <div className="bg-obsidian-light/80 border border-obsidian-border rounded-xl p-4 mb-6">
              <span className="block text-[10px] text-ivory-muted uppercase tracking-wider mb-1">Queue Position</span>
              <span className="font-playfair text-3xl font-extrabold text-gold">#{waitlistSuccess.position}</span>
            </div>

            <button
              onClick={() => {
                setWaitlistSuccess(null);
                navigate('/bookings');
              }}
              className="btn-gold-gradient w-full py-3.5 rounded-lg text-xs uppercase tracking-wider font-bold cursor-pointer"
            >
              Go to My Bookings
            </button>
          </div>
        </div>
      )}

      {/* Grid Restaurant Detail Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* Left Column: Gallery & Details */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glassmorphic rounded-2xl overflow-hidden border border-obsidian-border shadow-lg">
            <div className="h-[380px] relative">
              <img
                src={restaurant.images?.[0] || 'https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&q=80&w=1000'}
                alt={restaurant.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/40 to-transparent" />
              
              <div className="absolute bottom-6 left-6 right-6">
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  <span className="bg-gold text-obsidian px-2.5 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider">
                    {restaurant.cuisine}
                  </span>
                  <div className="bg-obsidian-light/90 border border-gold/45 px-2 py-0.5 rounded flex items-center gap-1 backdrop-blur-md">
                    <Star className="h-3 w-3 fill-gold text-gold" />
                    <span className="text-[10px] font-semibold text-gold">{restaurant.ratings.toFixed(1)}</span>
                  </div>
                </div>
                <h1 className="font-playfair text-3xl sm:text-5xl font-bold text-ivory mb-2">
                  {restaurant.name}
                </h1>
                <p className="text-xs text-ivory-muted tracking-wider flex items-center gap-1">
                  <Compass className="h-3.5 w-3.5 text-gold/75" />
                  {restaurant.location}
                </p>
              </div>
            </div>

            <div className="p-6">
              <h2 className="font-playfair text-xl font-bold text-ivory mb-3">About the Experience</h2>
              <p className="text-sm text-ivory-muted leading-relaxed mb-6">
                {restaurant.description}
              </p>
              <div className="h-px bg-obsidian-border mb-6" />
              
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-ivory-muted">
                <div>
                  <span className="block text-[10px] uppercase tracking-wider text-gold mb-1">Reservation Policy</span>
                  <p>Standard seating duration: 1 hour 45 minutes. A dynamic deposit of ₹500/head applies.</p>
                </div>
                <div>
                  <span className="block text-[10px] uppercase tracking-wider text-gold mb-1">Contact Concierge</span>
                  <p className="text-ivory font-medium">{restaurant.contactPhone}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Seating Map Container */}
          <div className="glassmorphic rounded-2xl p-6 border border-obsidian-border shadow-lg">
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-obsidian-border">
              <h3 className="font-playfair text-lg font-bold text-ivory flex items-center gap-2">
                <Compass className="h-4.5 w-4.5 text-gold" />
                <span>Seat Availability Map</span>
              </h3>
              <span className="text-[10px] uppercase text-ivory-muted tracking-widest font-mono">
                {date} ({slot})
              </span>
            </div>

            {isTablesLoading ? (
              <div className="h-48 flex items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-gold" />
              </div>
            ) : (
              <div>
                <div className="flex flex-wrap items-center gap-6 justify-center text-[10px] text-ivory-muted uppercase tracking-wider mb-6">
                  <div className="flex items-center gap-1.5">
                    <div className="h-3 w-3 rounded-full border border-gold/40" />
                    <span>Free</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="h-3 w-3 rounded-full bg-red-950 border border-red-500/35" />
                    <span>Reserved</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="h-3 w-3 rounded-full bg-gold/30 border border-gold" />
                    <span>Your Selection</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {tables.map((table) => {
                    const isReserved = table.status === 'Reserved' || table.status === 'Occupied';
                    const matchesGuests = fitsParty(table.capacity);
                    const isSelected = selectedTable?._id === table._id;
                    
                    return (
                      <button
                        key={table._id}
                        disabled={isReserved || !matchesGuests}
                        onClick={() => setSelectedTable(table)}
                        className={`p-4 rounded-xl border text-left transition-all duration-300 ${
                          isSelected
                            ? 'bg-gold/15 border-gold shadow-gold-glow'
                            : isReserved
                            ? 'bg-red-950/20 border-red-900/30 opacity-40 cursor-not-allowed'
                            : !matchesGuests
                            ? 'bg-obsidian border-obsidian-border opacity-20 cursor-not-allowed'
                            : 'bg-obsidian-light border-obsidian-border hover:border-gold/30 hover:shadow-gold-glow/5'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1.5">
                          <span className={`text-[10px] uppercase font-bold tracking-wider ${isSelected ? 'text-gold' : 'text-ivory-muted'}`}>
                            Table {table.tableNumber}
                          </span>
                          <span className={`text-[9px] px-1.5 py-0.5 rounded font-medium ${
                            isReserved ? 'bg-red-500/10 text-red-400' : 'bg-gold/15 text-gold'
                          }`}>
                            {isReserved ? 'Booked' : 'Available'}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 text-ivory">
                          <Users className="h-3.5 w-3.5 text-gold/60" />
                          <span className="text-xs font-semibold">{table.capacity} Seater</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Booking panel */}
        <div className="glassmorphic rounded-2xl p-6 border border-obsidian-border shadow-lg sticky top-24">
          <h3 className="font-playfair text-xl font-bold text-ivory mb-6 pb-2 border-b border-obsidian-border">
            Book a Seating
          </h3>

          {errorMessage && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-300 text-xs px-4 py-3 rounded-lg mb-6">
              <div className="flex gap-2 items-start mb-2">
                <AlertTriangle className="h-4.5 w-4.5 flex-shrink-0 text-red-400" />
                <span className="font-semibold text-ivory">Tables Full!</span>
              </div>
              <p className="leading-relaxed mb-3">All tables matching your guest size are currently fully reserved for this slot.</p>
              
              <button
                type="button"
                onClick={handleJoinWaitlist}
                className="w-full btn-gold-gradient py-2 rounded text-xs uppercase font-bold tracking-wider cursor-pointer"
              >
                Join Waitlist Queue
              </button>
            </div>
          )}

          <form onSubmit={handleBookingSubmit} className="space-y-5">
            {/* Date Selection */}
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-ivory-muted mb-2 font-medium">
                Select Dining Date
              </label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gold/75" />
                <input
                  type="date"
                  min={getTodayString()}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full bg-obsidian-light border border-obsidian-border rounded-lg pl-10 pr-4 py-2.5 text-xs text-ivory focus:outline-none focus:border-gold/50"
                  required
                />
              </div>
            </div>

            {/* Time slot pills */}
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-ivory-muted mb-2 font-medium">
                Available Slots
              </label>
              <div className="flex flex-wrap gap-2">
                {restaurant.availableSlots?.map((time) => (
                  <button
                    key={time}
                    type="button"
                    onClick={() => setSlot(time)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-all duration-300 cursor-pointer ${
                      slot === time
                        ? 'bg-gold border-gold text-obsidian shadow-gold-glow'
                        : 'bg-obsidian-light border-obsidian-border text-ivory-muted hover:border-gold/30'
                    }`}
                  >
                    {time}
                  </button>
                ))}
              </div>
            </div>

            {/* Guest Count */}
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-ivory-muted mb-2 font-medium">
                Guests / Party Size
              </label>
              <div className="relative">
                <Users className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gold/75" />
                <input
                  type="number"
                  min="1"
                  max="12"
                  value={guests}
                  onChange={(e) => {
                    setGuests(parseInt(e.target.value) || 1);
                    setSelectedTable(null); // Reset table selection as capacity needs change
                  }}
                  className="w-full bg-obsidian-light border border-obsidian-border rounded-lg pl-10 pr-4 py-2.5 text-xs text-ivory focus:outline-none focus:border-gold/50"
                  required
                />
              </div>
            </div>

            {/* Special Request */}
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-ivory-muted mb-2 font-medium">
                Special Requests (Optional)
              </label>
              <div className="relative">
                <MessageSquare className="absolute left-3 top-3 h-4 w-4 text-gold/50" />
                <textarea
                  value={specialRequests}
                  onChange={(e) => setSpecialRequests(e.target.value)}
                  className="w-full bg-obsidian-light border border-obsidian-border rounded-lg pl-10 pr-4 py-2.5 text-xs text-ivory focus:outline-none focus:border-gold/50 min-h-20"
                  placeholder="Diabetic dietary, anniversary arrangements, window table..."
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn-gold-gradient w-full py-3.5 rounded-lg flex items-center justify-center gap-2 text-xs tracking-wider uppercase font-bold cursor-pointer"
            >
              <span>Book dining slot</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="mt-6 flex gap-2 items-start text-[10px] text-ivory-muted bg-obsidian-light/50 border border-obsidian-border rounded-lg p-3">
            <Info className="h-4 w-4 text-gold flex-shrink-0" />
            <p className="leading-relaxed">
              Table number allocation is computed dynamically based on guest count optimization. A mock deposit fee of ₹500/head must be processed next.
            </p>
          </div>
        </div>
        
      </div>
    </div>
  );
}
