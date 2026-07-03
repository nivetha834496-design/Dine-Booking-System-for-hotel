import React from 'react';
import { Link } from 'react-router-dom';
import { Star, MapPin, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

export default function RestaurantCard({ restaurant }) {
  const { _id, name, cuisine, location, ratings, description, images } = restaurant;
  const image = images?.[0] || 'https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&q=80&w=1000';

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -6, transition: { duration: 0.2 } }}
      className="glassmorphic rounded-xl overflow-hidden hover:shadow-gold-glow hover:border-gold/30 transition-all duration-300 flex flex-col h-[420px]"
    >
      {/* Image Gallery Header */}
      <div className="relative h-48 overflow-hidden group">
        <img
          src={image}
          alt={name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-transparent to-transparent opacity-80" />
        
        {/* Rating Tag */}
        <div className="absolute top-4 right-4 bg-obsidian-light/90 border border-gold/45 px-2.5 py-1 rounded-md flex items-center gap-1.5 backdrop-blur-md">
          <Star className="h-3.5 w-3.5 fill-gold text-gold" />
          <span className="text-xs font-semibold text-gold tracking-wide">{ratings.toFixed(1)}</span>
        </div>

        {/* Cuisine Badge */}
        <div className="absolute bottom-4 left-4 bg-gold/90 text-obsidian px-2.5 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider">
          {cuisine}
        </div>
      </div>

      {/* Content Details */}
      <div className="p-5 flex flex-col justify-between flex-grow">
        <div>
          <h3 className="font-playfair text-xl font-bold text-ivory mb-2 group-hover:text-gold transition-colors duration-300">
            {name}
          </h3>
          
          <div className="flex items-center gap-1.5 text-xs text-ivory-muted mb-3">
            <MapPin className="h-3.5 w-3.5 text-gold/75" />
            <span>{location}</span>
          </div>

          <p className="text-xs text-ivory-muted line-clamp-3 leading-relaxed mb-4">
            {description}
          </p>
        </div>

        <Link
          to={`/restaurant/${_id}`}
          className="btn-gold-gradient w-full py-2.5 rounded-lg text-center flex items-center justify-center gap-2 group text-xs tracking-wider uppercase font-bold"
        >
          <span>Book Table</span>
          <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform duration-300" />
        </Link>
      </div>
    </motion.div>
  );
}
