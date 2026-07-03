import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getRestaurants } from '../redux/restaurantSlice';
import RestaurantCard from '../components/RestaurantCard';
import { Search, SlidersHorizontal, Loader2, Sparkles, Compass } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Home() {
  const dispatch = useDispatch();
  const { restaurants, isLoading, isError, message } = useSelector(
    (state) => state.restaurants
  );

  // Filters State
  const [search, setSearch] = useState('');
  const [cuisine, setCuisine] = useState('');
  const [location, setLocation] = useState('');
  const [rating, setRating] = useState('');

  useEffect(() => {
    dispatch(getRestaurants({ search, cuisine, location, rating }));
  }, [dispatch, search, cuisine, location, rating]);

  const handleClearFilters = () => {
    setSearch('');
    setCuisine('');
    setLocation('');
    setRating('');
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">
      {/* Hero Banner Section */}
      <div className="relative text-center mb-16 py-16 px-4 glassmorphic rounded-3xl overflow-hidden border border-obsidian-border shadow-2xl">
        <div className="absolute -top-32 -right-32 w-80 h-80 bg-gold/10 rounded-full blur-[100px]" />
        <div className="absolute -bottom-32 -left-32 w-80 h-80 bg-gold/5 rounded-full blur-[100px]" />

        <div className="max-w-3xl mx-auto relative z-10">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-goldmorphic border border-gold/30 text-gold text-xs font-semibold uppercase tracking-wider mb-6"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>The Grand Palace Dining Room</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="font-playfair text-4xl sm:text-6xl font-bold tracking-tight text-ivory mb-6 leading-tight"
          >
            Indulge in <span className="text-gold">Culinary</span> Excellence
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="text-sm sm:text-base text-ivory-muted max-w-xl mx-auto leading-relaxed mb-8"
          >
            Reserve premium tables at our award-winning hotel dining lounges. Monitor real-time seating charts and claim instant confirmations instantly.
          </motion.p>

          {/* Search bar */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative max-w-xl mx-auto"
          >
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-ivory-muted" />
            <input
              type="text"
              placeholder="Search by restaurant name, cuisine, or location..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-obsidian border border-obsidian-border rounded-xl pl-12 pr-4 py-4 text-sm text-ivory placeholder-ivory-muted focus:outline-none focus:border-gold/50 shadow-gold-glow/5"
            />
          </motion.div>
        </div>
      </div>

      {/* Grid Filter Options */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Left Sidebar Filter Panel */}
        <div className="glassmorphic rounded-2xl p-6 border border-obsidian-border h-fit">
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-obsidian-border">
            <h3 className="font-playfair text-lg font-bold text-ivory flex items-center gap-2">
              <SlidersHorizontal className="h-4.5 w-4.5 text-gold" />
              <span>Filters</span>
            </h3>
            {(cuisine || location || rating) && (
              <button
                onClick={handleClearFilters}
                className="text-[10px] uppercase font-bold text-gold hover:text-gold-light cursor-pointer"
              >
                Clear All
              </button>
            )}
          </div>

          <div className="space-y-6">
            {/* Cuisine Select */}
            <div>
              <label className="block text-xs uppercase tracking-wider text-ivory-muted mb-2 font-medium">
                Cuisine Type
              </label>
              <select
                value={cuisine}
                onChange={(e) => setCuisine(e.target.value)}
                className="w-full bg-obsidian-light border border-obsidian-border rounded-lg px-3 py-2.5 text-xs text-ivory focus:outline-none focus:border-gold/50 transition-colors"
              >
                <option value="">All Cuisines</option>
                <option value="French">French Fine Dining</option>
                <option value="Indian">Royal Indian Buffet</option>
                <option value="Asian">Fusion & Pan-Asian</option>
                <option value="Italian">Italian Cafe</option>
              </select>
            </div>

            {/* Location Select */}
            <div>
              <label className="block text-xs uppercase tracking-wider text-ivory-muted mb-2 font-medium">
                Floor / Location
              </label>
              <select
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full bg-obsidian-light border border-obsidian-border rounded-lg px-3 py-2.5 text-xs text-ivory focus:outline-none focus:border-gold/50 transition-colors"
              >
                <option value="">All Locations</option>
                <option value="East Wing">1st Floor East Wing</option>
                <option value="Lobby Level">Lobby Level</option>
                <option value="Rooftop">15th Floor Rooftop</option>
                <option value="Courtyard">Garden Courtyard</option>
              </select>
            </div>

            {/* Minimum Rating Select */}
            <div>
              <label className="block text-xs uppercase tracking-wider text-ivory-muted mb-2 font-medium">
                Minimum Rating
              </label>
              <select
                value={rating}
                onChange={(e) => setRating(e.target.value)}
                className="w-full bg-obsidian-light border border-obsidian-border rounded-lg px-3 py-2.5 text-xs text-ivory focus:outline-none focus:border-gold/50 transition-colors"
              >
                <option value="">Any Rating</option>
                <option value="4.5">★ 4.5 & Above</option>
                <option value="4.7">★ 4.7 & Above</option>
                <option value="4.9">★ 4.9 & Above</option>
              </select>
            </div>
          </div>
        </div>

        {/* Right Content Panel */}
        <div className="lg:col-span-3">
          {isLoading ? (
            <div className="h-60 flex items-center justify-center">
              <Loader2 className="h-10 w-10 animate-spin text-gold" />
            </div>
          ) : isError ? (
            <div className="text-center py-10 glassmorphic rounded-2xl border border-obsidian-border">
              <p className="text-sm text-red-400">Failed to load restaurants: {message}</p>
            </div>
          ) : restaurants.length === 0 ? (
            <div className="text-center py-16 glassmorphic rounded-2xl border border-obsidian-border flex flex-col items-center gap-3">
              <Compass className="h-12 w-12 text-ivory-muted" />
              <h3 className="font-playfair text-xl text-ivory">No Restaurants Found</h3>
              <p className="text-xs text-ivory-muted">Try adjusting your filters or search keywords.</p>
            </div>
          ) : (
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="show"
              className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6"
            >
              {restaurants.map((restaurant) => (
                <RestaurantCard key={restaurant._id} restaurant={restaurant} />
              ))}
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
