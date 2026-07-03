import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import bookingService from '../services/bookingService';
import waitlistService from '../services/waitlistService';
import { useSocket } from '../hooks/useSocket';
import { LayoutDashboard, Users, IndianRupee, TableProperties, CalendarDays, Hourglass, Trash2, CheckSquare, Coffee, Bell, Loader2 } from 'lucide-react';
import axios from 'axios';
import { API_BASE_URL } from '../services/config';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  // Dash state variables
  const [restaurants, setRestaurants] = useState([]);
  const [selectedRestId, setSelectedRestId] = useState('');
  
  const [tables, setTables] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [waitlist, setWaitlist] = useState([]);
  
  const [isLoading, setIsLoading] = useState(false);
  const [actionLoadingId, setActionLoadingId] = useState('');

  // Restrict access to staff roles only
  useEffect(() => {
    if (!user || !['Admin', 'Manager', 'Receptionist'].includes(user.role)) {
      navigate('/');
    }
  }, [user, navigate]);

  // Fetch initial restaurant list
  const fetchRestaurants = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/restaurants`);
      setRestaurants(response.data.data || []);
      if (response.data.data?.length) {
        setSelectedRestId(response.data.data[0]._id);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchRestaurants();
  }, []);

  // Fetch restaurant specific dashboards (Tables, Reservations, Waitlists)
  const fetchDashboardData = async () => {
    if (!selectedRestId) return;
    setIsLoading(true);
    try {
      const tRes = await axios.get(`${API_BASE_URL}/tables/restaurant/${selectedRestId}`);
      const rRes = await bookingService.getRestaurantReservations(selectedRestId);
      const wRes = await waitlistService.getRestaurantWaitlist(selectedRestId);

      setTables(tRes.data.data || []);
      setReservations(rRes.data.data || []);
      setWaitlist(wRes.data.data || []);
    } catch (err) {
      console.error('Error fetching admin data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [selectedRestId]);

  // Sockets hook implementation for real-time changes
  const handleTableSocketUpdate = (data) => {
    setTables((prevTables) =>
      prevTables.map((t) => (t._id === data.tableId ? { ...t, status: data.status } : t))
    );
  };

  const handleWaitlistSocketUpdate = () => {
    // Refresh waitlist
    fetchDashboardData();
  };

  useSocket(selectedRestId, handleTableSocketUpdate, null, handleWaitlistSocketUpdate);

  // Table Status controller
  const handleUpdateTableStatus = async (tableId, status) => {
    try {
      const res = await axios.put(`${API_BASE_URL}/tables/${tableId}/status`, { status }, {
        headers: { Authorization: `Bearer ${localStorage.getItem('userToken')}` },
      });
      if (res.data.success) {
        // Redundant since Socket will broadcast it, but serves as fallback
        setTables((prevTables) =>
          prevTables.map((t) => (t._id === tableId ? { ...t, status } : t))
        );
      }
    } catch (err) {
      alert('Failed to update table status');
    }
  };

  // Reservation Status controller
  const handleUpdateReservationStatus = async (id, status) => {
    setActionLoadingId(id);
    try {
      const response = await bookingService.updateReservationStatus(id, status);
      if (response.success) {
        setReservations((prevRes) =>
          prevRes.map((r) => (r._id === id ? { ...r, bookingStatus: status } : r))
        );
        fetchDashboardData(); // Refresh tables as well
      }
    } catch (err) {
      alert('Failed to change reservation status');
    } finally {
      setActionLoadingId('');
    }
  };

  // Manual waitlist notifier
  const handleNotifyWaitlist = async (id) => {
    setActionLoadingId(id);
    try {
      const response = await waitlistService.notifyWaitlistedUser(id);
      if (response.success) {
        alert('Waitlisted guest notified successfully.');
        fetchDashboardData();
      }
    } catch (err) {
      alert('Failed to notify waitlisted guest');
    } finally {
      setActionLoadingId('');
    }
  };

  // Analytics helper metrics
  const totalRevenue = reservations
    .filter((r) => r.bookingStatus === 'Confirmed' || r.bookingStatus === 'Completed')
    .reduce((sum, r) => sum + r.guests * 500, 0);

  const activeReservationsCount = reservations.filter((r) => r.bookingStatus === 'Confirmed').length;
  const activeWaitlistCount = waitlist.filter((w) => w.status === 'Waiting').length;

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">
      
      {/* Upper Selector Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-4 border-b border-obsidian-border">
        <div>
          <h1 className="font-playfair text-3xl font-bold text-ivory flex items-center gap-2">
            <LayoutDashboard className="h-7 w-7 text-gold" />
            <span>Staff Administration Panel</span>
          </h1>
          <p className="text-xs text-ivory-muted tracking-wide mt-1">
            Manage table seat occupancies, reservation codes, and guest queues in real-time
          </p>
        </div>

        <div>
          <label className="block text-[10px] uppercase tracking-wider text-gold mb-1 font-medium">Select Restaurant Outlet</label>
          <select
            value={selectedRestId}
            onChange={(e) => setSelectedRestId(e.target.value)}
            className="bg-obsidian-light border border-obsidian-border rounded-lg px-4 py-2.5 text-xs text-ivory focus:outline-none focus:border-gold/50"
          >
            {restaurants.map((r) => (
              <option key={r._id} value={r._id}>
                {r.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Analytics KPI grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-10">
        <div className="glassmorphic rounded-xl p-5 border border-obsidian-border flex items-center gap-4">
          <div className="bg-gold/15 p-3 rounded-lg text-gold">
            <IndianRupee className="h-6 w-6" />
          </div>
          <div>
            <span className="block text-[10px] uppercase tracking-wider text-ivory-muted">Simulated Revenue</span>
            <span className="font-playfair text-2xl font-bold text-gold">₹{totalRevenue}.00</span>
          </div>
        </div>

        <div className="glassmorphic rounded-xl p-5 border border-obsidian-border flex items-center gap-4">
          <div className="bg-emerald-500/15 p-3 rounded-lg text-emerald-400">
            <CalendarDays className="h-6 w-6" />
          </div>
          <div>
            <span className="block text-[10px] uppercase tracking-wider text-ivory-muted">Active Bookings</span>
            <span className="font-playfair text-2xl font-bold text-emerald-400">{activeReservationsCount}</span>
          </div>
        </div>

        <div className="glassmorphic rounded-xl p-5 border border-obsidian-border flex items-center gap-4">
          <div className="bg-amber-500/15 p-3 rounded-lg text-amber-400">
            <Hourglass className="h-6 w-6" />
          </div>
          <div>
            <span className="block text-[10px] uppercase tracking-wider text-ivory-muted">Waitlist Queue</span>
            <span className="font-playfair text-2xl font-bold text-amber-400">{activeWaitlistCount} in queue</span>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="h-60 flex items-center justify-center">
          <Loader2 className="h-10 w-10 animate-spin text-gold" />
        </div>
      ) : (
        <div className="space-y-10">
          
          {/* 1. Live Table Occupancy Map */}
          <div className="glassmorphic rounded-2xl p-6 border border-obsidian-border">
            <h3 className="font-playfair text-lg font-bold text-ivory mb-6 pb-2 border-b border-obsidian-border flex items-center gap-2">
              <TableProperties className="h-5 w-5 text-gold" />
              <span>Real-Time Table Occupancies</span>
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {tables.map((table) => (
                <div
                  key={table._id}
                  className={`p-4 rounded-xl border flex flex-col justify-between h-32 transition-all duration-300 ${
                    table.status === 'Occupied'
                      ? 'bg-red-950/20 border-red-800/40 shadow-red-900/5'
                      : table.status === 'Reserved'
                      ? 'bg-amber-950/20 border-amber-800/40 shadow-amber-900/5'
                      : 'bg-obsidian-light border-obsidian-border'
                  }`}
                >
                  <div>
                    <span className="block text-[10px] uppercase tracking-wider text-ivory-muted">Table {table.tableNumber}</span>
                    <span className="text-xs font-semibold text-ivory">{table.capacity} Seater</span>
                  </div>

                  <div className="space-y-1">
                    <span className={`block text-[9px] font-bold uppercase ${
                      table.status === 'Occupied' ? 'text-red-400' : table.status === 'Reserved' ? 'text-amber-400' : 'text-emerald-400'
                    }`}>
                      {table.status}
                    </span>
                    
                    <select
                      value={table.status}
                      onChange={(e) => handleUpdateTableStatus(table._id, e.target.value)}
                      className="w-full bg-obsidian border border-obsidian-border rounded px-1.5 py-0.5 text-[10px] text-ivory focus:outline-none"
                    >
                      <option value="Available">Available</option>
                      <option value="Reserved">Reserved</option>
                      <option value="Occupied">Occupied</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 2. Reservations List */}
          <div className="glassmorphic rounded-2xl p-6 border border-obsidian-border overflow-hidden">
            <h3 className="font-playfair text-lg font-bold text-ivory mb-6 pb-2 border-b border-obsidian-border flex items-center gap-2">
              <CalendarDays className="h-5 w-5 text-gold" />
              <span>Dining Reservations Log</span>
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-obsidian-border text-gold uppercase tracking-wider text-[10px]">
                    <th className="py-3 px-4">Booking ID</th>
                    <th className="py-3 px-4">Customer Details</th>
                    <th className="py-3 px-4">Date & Slot</th>
                    <th className="py-3 px-4">Party Size</th>
                    <th className="py-3 px-4">Seating No.</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-obsidian-border/50 text-ivory-muted">
                  {reservations.map((res) => (
                    <tr key={res._id} className="hover:bg-obsidian-light/30 transition-colors">
                      <td className="py-4 px-4 font-mono text-[10px] select-all">{res._id}</td>
                      <td className="py-4 px-4">
                        <div className="font-semibold text-ivory">{res.userId?.name || 'Walk-in'}</div>
                        <div className="text-[10px]">{res.userId?.email || 'N/A'}</div>
                        <div className="text-[10px]">{res.userId?.phone || 'N/A'}</div>
                      </td>
                      <td className="py-4 px-4">
                        <div>{new Date(res.bookingDate).toLocaleDateString()}</div>
                        <div className="font-semibold text-gold">{res.bookingSlot}</div>
                      </td>
                      <td className="py-4 px-4 font-semibold text-ivory">{res.guests} Guests</td>
                      <td className="py-4 px-4">Table #{res.tableId?.tableNumber}</td>
                      <td className="py-4 px-4">
                        <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase ${
                          res.bookingStatus === 'Confirmed'
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/25'
                            : res.bookingStatus === 'Pending'
                            ? 'bg-amber-500/10 text-amber-400 border border-amber-500/25'
                            : 'bg-red-500/10 text-red-400 border border-red-500/25'
                        }`}>
                          {res.bookingStatus}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-right">
                        <div className="flex justify-end gap-2">
                          {res.bookingStatus === 'Pending' && (
                            <button
                              disabled={actionLoadingId === res._id}
                              onClick={() => handleUpdateReservationStatus(res._id, 'Confirmed')}
                              className="bg-emerald-600/20 hover:bg-emerald-600 border border-emerald-600/30 text-emerald-400 hover:text-white p-1 rounded transition-colors cursor-pointer"
                            >
                              <CheckSquare className="h-4 w-4" />
                            </button>
                          )}
                          
                          {res.bookingStatus === 'Confirmed' && (
                            <button
                              disabled={actionLoadingId === res._id}
                              onClick={() => handleUpdateReservationStatus(res._id, 'Completed')}
                              className="bg-blue-600/20 hover:bg-blue-600 border border-blue-600/30 text-blue-400 hover:text-white px-2 py-1 rounded text-[10px] font-semibold transition-colors cursor-pointer"
                            >
                              Complete
                            </button>
                          )}

                          {['Pending', 'Confirmed'].includes(res.bookingStatus) && (
                            <button
                              disabled={actionLoadingId === res._id}
                              onClick={() => handleUpdateReservationStatus(res._id, 'Cancelled')}
                              className="bg-red-600/20 hover:bg-red-600 border border-red-600/30 text-red-400 hover:text-white p-1 rounded transition-colors cursor-pointer"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                  {reservations.length === 0 && (
                    <tr>
                      <td colSpan="7" className="text-center py-6 text-xs">No active reservations recorded.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* 3. Waitlist Queue Section */}
          <div className="glassmorphic rounded-2xl p-6 border border-obsidian-border overflow-hidden">
            <h3 className="font-playfair text-lg font-bold text-ivory mb-6 pb-2 border-b border-obsidian-border flex items-center gap-2">
              <Coffee className="h-5 w-5 text-gold" />
              <span>Waitlist Customer Queue</span>
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-obsidian-border text-gold uppercase tracking-wider text-[10px]">
                    <th className="py-3 px-4">Guest Details</th>
                    <th className="py-3 px-4">Slot Details</th>
                    <th className="py-3 px-4">Party Size</th>
                    <th className="py-3 px-4">Registered On</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-obsidian-border/50 text-ivory-muted">
                  {waitlist.map((wl) => (
                    <tr key={wl._id} className="hover:bg-obsidian-light/30 transition-colors">
                      <td className="py-4 px-4">
                        <div className="font-semibold text-ivory">{wl.userId?.name}</div>
                        <div className="text-[10px]">{wl.userId?.email}</div>
                        <div className="text-[10px]">{wl.userId?.phone}</div>
                      </td>
                      <td className="py-4 px-4">
                        <div>{new Date(wl.bookingDate).toLocaleDateString()}</div>
                        <div className="font-semibold text-gold">{wl.bookingSlot}</div>
                      </td>
                      <td className="py-4 px-4 font-semibold text-ivory">{wl.guests} Guests</td>
                      <td className="py-4 px-4">{new Date(wl.createdAt).toLocaleString()}</td>
                      <td className="py-4 px-4">
                        <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase ${
                          wl.status === 'Waiting'
                            ? 'bg-amber-500/10 text-amber-400 border border-amber-500/25'
                            : wl.status === 'Notified'
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/25'
                            : 'bg-ivory-muted/10 text-ivory-muted border border-ivory-muted/25'
                        }`}>
                          {wl.status}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-right">
                        {wl.status === 'Waiting' && (
                          <button
                            disabled={actionLoadingId === wl._id}
                            onClick={() => handleNotifyWaitlist(wl._id)}
                            className="bg-gold/15 hover:bg-gold border border-gold/30 text-gold hover:text-obsidian px-3 py-1.5 rounded text-[10px] uppercase font-bold tracking-wider transition-colors cursor-pointer flex items-center gap-1.5 ml-auto"
                          >
                            <Bell className="h-3.5 w-3.5" />
                            <span>Notify Vacancy</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                  {waitlist.length === 0 && (
                    <tr>
                      <td colSpan="6" className="text-center py-6 text-xs">Waitlist queue is empty.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}
    </div>
  );
}
