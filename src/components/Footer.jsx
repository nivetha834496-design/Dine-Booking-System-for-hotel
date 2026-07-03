import React from 'react';
import { ShieldCheck, MapPin, Phone } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-obsidian-light border-t border-obsidian-border py-8 mt-12 text-center text-xs text-ivory-muted tracking-wide">
      <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex flex-col items-center md:items-start text-center md:text-left">
          <p className="font-playfair text-sm text-ivory font-bold tracking-wider mb-1">
            DINE<span className="text-gold">EASE</span>
          </p>
          <p className="text-[10px]">© 2026 DineEase Reservation Portals. All Rights Reserved.</p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-6 text-[11px] my-2 md:my-0">
          <span className="flex items-center gap-1 text-gold"><Phone className="h-3 w-3" /> Concierge: +91 11 4455 6600</span>
          <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> Grand Palace Hotel, New Delhi</span>
          <span className="flex items-center gap-1 text-emerald-400"><ShieldCheck className="h-3.5 w-3.5" /> Razorpay Secure Payments</span>
        </div>
        <div className="text-[10px] text-gold-light opacity-80">
          Designed for Premium Dining & Real-Time Tables
        </div>
      </div>
    </footer>
  );
}
