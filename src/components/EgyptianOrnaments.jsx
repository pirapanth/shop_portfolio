import React from 'react';

/**
 * Four delicate Ancient Egyptian temple-carved corner brackets (border-only, transparent).
 */
export function EgyptianCorners({ className = '' }) {
  return (
    <>
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute top-1.5 left-1.5 w-3.5 h-3.5 border-t-2 border-l-2 border-[#ff4000] ${className}`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute top-1.5 right-1.5 w-3.5 h-3.5 border-t-2 border-r-2 border-[#ff4000] ${className}`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-1.5 left-1.5 w-3.5 h-3.5 border-b-2 border-l-2 border-[#ff4000] ${className}`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-1.5 right-1.5 w-3.5 h-3.5 border-b-2 border-r-2 border-[#ff4000] ${className}`}
      />
    </>
  );
}

/**
 * Minimalist Winged Sun Disk & Lotus geometric divider in antique bronze & lapis.
 */
export function EgyptianDivider({ className = '' }) {
  return (
    <div className={`flex items-center justify-center gap-3 ${className}`} aria-hidden="true">
      <span className="h-[1.5px] flex-1 max-w-24 bg-[#9A7225]/60" />
      <svg viewBox="0 0 120 24" className="w-24 h-5 shrink-0" fill="none">
        {/* Left Wing */}
        <path
          d="M46 12C35 12 24 8 10 6C19 10 28 13 44 14M44 15C33 16 24 16 15 14"
          stroke="#9A7225"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        {/* Right Wing */}
        <path
          d="M74 12C85 12 96 8 110 6C101 10 92 13 76 14M76 15C87 16 96 16 105 14"
          stroke="#9A7225"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        {/* Sun Disk & Scarab/Ankh Center */}
        <circle cx="60" cy="12" r="5.5" stroke="#9A7225" strokeWidth="1.8" />
        <circle cx="60" cy="12" r="2.2" fill="#ff4000" />
      </svg>
      <span className="h-[1.5px] flex-1 max-w-24 bg-[#9A7225]/60" />
    </div>
  );
}
