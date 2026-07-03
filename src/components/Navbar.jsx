import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout, reset } from '../redux/authSlice';
import { Utensils, User, LogOut, LayoutDashboard, CalendarRange } from 'lucide-react';

export default function Navbar() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  const handleLogout = () => {
    dispatch(logout());
    dispatch(reset());
    navigate('/');
  };

  const isAdmin = user && ['Admin', 'Manager', 'Receptionist'].includes(user.role);

  return (
    <nav className="glassmorphic sticky top-0 z-50 px-6 py-4 shadow-lg border-b border-obsidian-border">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-2 group">
          <div className="bg-gradient-to-br from-gold to-gold-dark p-2 rounded-lg group-hover:scale-105 transition-transform duration-300">
            <Utensils className="h-5 w-5 text-obsidian" />
          </div>
          <div>
            <span className="font-playfair text-xl font-bold tracking-wider text-ivory group-hover:text-gold transition-colors duration-300">
              DINE<span className="text-gold font-sans font-light">EASE</span>
            </span>
            <span className="block text-[10px] tracking-[0.2em] uppercase font-sans text-ivory-muted -mt-1">
              Luxury Hotel Dining
            </span>
          </div>
        </Link>

        {/* Action Links */}
        <div className="flex items-center gap-6">
          <Link to="/" className="text-sm tracking-wide text-ivory hover:text-gold transition-colors duration-300">
            Restaurants
          </Link>

          {user ? (
            <div className="flex items-center gap-6">
              {isAdmin ? (
                <Link
                  to="/admin"
                  className="flex items-center gap-1.5 text-sm tracking-wide text-gold hover:text-ivory transition-colors duration-300"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  Staff Dashboard ({user.role})
                </Link>
              ) : (
                <Link
                  to="/bookings"
                  className="flex items-center gap-1.5 text-sm tracking-wide text-ivory hover:text-gold transition-colors duration-300"
                >
                  <CalendarRange className="h-4 w-4" />
                  My Bookings
                </Link>
              )}

              <div className="h-4 w-px bg-obsidian-border" />

              <div className="flex items-center gap-2">
                <div className="bg-obsidian-light border border-obsidian-border h-8 w-8 rounded-full flex items-center justify-center">
                  <User className="h-4 w-4 text-gold" />
                </div>
                <span className="text-sm font-medium text-ivory hidden sm:inline">{user.name}</span>
              </div>

              <button
                onClick={handleLogout}
                className="flex items-center gap-1.5 text-sm tracking-wide text-red-400 hover:text-red-300 transition-colors duration-300 cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <Link
                to="/login"
                className="text-sm tracking-wide text-ivory hover:text-gold transition-colors duration-300"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="btn-gold-gradient px-4 py-2 rounded-md text-xs tracking-wider uppercase font-semibold"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
