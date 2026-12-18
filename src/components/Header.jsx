import React from 'react';
import { MapPin, Phone, Camera, Clock } from 'lucide-react';
import shopLogo from '../assets/logo.svg';
import { EgyptianCorners, EgyptianDivider } from './EgyptianOrnaments';

export function Header({ shopInfo }) {
  return (
    <header className="w-full pt-6 pb-4 px-4 sm:pt-10 sm:pb-6">
      <div className="max-w-5xl mx-auto">
        <div className="neon-card rounded-2xl px-5 py-7 sm:px-10 sm:py-9 text-center relative">
          

          {/* Top Carved Frieze Line */}
          <div className="egypt-frieze-border w-full max-w-md mx-auto mb-6 rounded-sm" />

          {/* Shop Logo (src/assets/logo.svg) in Cartouche Border Badge */}
          <div className="relative z-10 flex justify-center mb-4">
            <div className="neon-pill w-20 h-20 sm:w-24 sm:h-24 rounded-full p-2.5 flex items-center justify-center overflow-hidden outline outline-1 outline-[#9A7225]/45 outline-offset-4">
              <img
                src={shopLogo}
                alt={`${shopInfo.name} Logo`}
                className="w-full h-full object-contain"
              />
            </div>
          </div>

          {/* Monumental Egyptian Subtitle Pill */}
          <div className="relative z-10 inline-flex items-center gap-2 px-3.5 py-1 rounded-full neon-pill text-[11px] font-bold tracking-[0.18em] uppercase mb-3 text-[#5C4424]">
            <span>✦</span>
            <span>Custom Gift &amp; Print Atelier</span>
            <span>✦</span>
          </div>

          <h1 className="relative z-10 font-display text-3xl sm:text-4xl md:text-5xl font-bold tracking-[0.06em] uppercase text-[#1A120B]">
            {shopInfo.name}
          </h1>

          <EgyptianDivider className="my-3.5" />

          {/* Shop Details */}
          <p className="relative z-10 text-sm sm:text-base font-semibold tracking-wide text-[#5C4424]">
            {shopInfo.tagline}
          </p>

          <p className="relative z-10 mt-2.5 max-w-2xl mx-auto text-xs sm:text-sm leading-relaxed text-[#1A120B]/85">
            {shopInfo.description}
          </p>

          {/* Location & Contact Info Pills (border-only cartouche pills) */}
          <div className="relative z-10 mt-5 flex flex-wrap items-center justify-center gap-2 sm:gap-3 text-xs sm:text-sm font-medium text-[#1A120B]">
            {shopInfo.location && (
              <span className="neon-pill inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full">
                <MapPin className="w-3.5 h-3.5 shrink-0 text-[#9A7225]" />
                <span>{shopInfo.location}</span>
              </span>
            )}
            {shopInfo.phone && (
              <a
                href={`tel:${shopInfo.phone.replace(/\s+/g, '')}`}
                className="neon-pill inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full hover:border-[#ff4000] active:border-[#ff4000] transition"
              >
                <Phone className="w-3.5 h-3.5 shrink-0 text-[#9A7225]" />
                <span>{shopInfo.phone}</span>
              </a>
            )}
            {shopInfo.instagram && (
              <span className="neon-pill inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full">
                <Camera className="w-3.5 h-3.5 shrink-0 text-[#9A7225]" />
                <span>{shopInfo.instagram}</span>
              </span>
            )}
            {shopInfo.hours && (
              <span className="neon-pill inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full">
                <Clock className="w-3.5 h-3.5 shrink-0 text-[#9A7225]" />
                <span>{shopInfo.hours}</span>
              </span>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
