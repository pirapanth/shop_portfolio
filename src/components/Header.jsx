import React from 'react';
import { MapPin, Phone, Camera, Clock, Sparkles } from 'lucide-react';
import shopLogo from '../assets/logo.svg';

export function Header({ shopInfo }) {
  return (
    <header className="w-full pt-6 pb-4 px-4 sm:pt-10 sm:pb-6">
      <div className="max-w-5xl mx-auto">
        <div className="neon-card rounded-3xl px-5 py-7 sm:px-10 sm:py-9 text-center relative overflow-hidden">
          {/* Decorative subtle corner glow accents */}
          <div
            className="pointer-events-none absolute -top-14 -right-14 w-44 h-44 rounded-full opacity-45"
            style={{ background: 'radial-gradient(circle, #FBE39A 0%, transparent 70%)' }}
          />
          <div
            className="pointer-events-none absolute -bottom-16 -left-16 w-48 h-48 rounded-full opacity-35"
            style={{ background: 'radial-gradient(circle, #E5CD87 0%, transparent 70%)' }}
          />

          {/* Shop Logo (src/assets/logo.svg) */}
          <div className="relative z-10 flex justify-center mb-4">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl p-2 flex items-center justify-center overflow-hidden">
              <img
                src={shopLogo}
                alt={`${shopInfo.name} Logo`}
                className="w-full h-full object-contain"
              />
            </div>
          </div>

          <h1 className="relative z-10 font-display text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-[#0D0D07]">
            {shopInfo.name}
          </h1>

          {/* Shop Details */}
          <p className="relative z-10 mt-2 text-sm sm:text-base font-semibold text-[#0D0D07]">
            {shopInfo.tagline}
          </p>

          <p className="relative z-10 mt-2.5 max-w-2xl mx-auto text-xs sm:text-sm leading-relaxed text-[#0D0D07]/85">
            {shopInfo.description}
          </p>

          {/* Location & Contact Info Pills */}
          <div className="relative z-10 mt-5 flex flex-wrap items-center justify-center gap-2 sm:gap-3 text-xs sm:text-sm font-medium text-[#0D0D07]">
            {shopInfo.location && (
              <span className="neon-pill inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full">
                <MapPin className="w-3.5 h-3.5 shrink-0 text-[#0D0D07]" />
                <span>{shopInfo.location}</span>
              </span>
            )}
            {shopInfo.phone && (
              <a
                href={`tel:${shopInfo.phone.replace(/\s+/g, '')}`}
                className="neon-pill inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full hover:brightness-105 transition"
              >
                <Phone className="w-3.5 h-3.5 shrink-0 text-[#0D0D07]" />
                <span>{shopInfo.phone}</span>
              </a>
            )}
            {shopInfo.instagram && (
              <span className="neon-pill inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full">
                <Camera className="w-3.5 h-3.5 shrink-0 text-[#0D0D07]" />
                <span>{shopInfo.instagram}</span>
              </span>
            )}
            {shopInfo.hours && (
              <span className="neon-pill inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full">
                <Clock className="w-3.5 h-3.5 shrink-0 text-[#0D0D07]" />
                <span>{shopInfo.hours}</span>
              </span>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
