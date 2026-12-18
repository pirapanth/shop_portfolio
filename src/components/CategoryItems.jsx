import React from 'react';
import { ArrowLeft, ChevronRight, PackageOpen } from 'lucide-react';
import { SafeImage } from './SafeImage';
import { formatLKR } from '../services/catalogService';
import { EgyptianCorners } from './EgyptianOrnaments';

export function CategoryItems({ category, items, onBack, onSelectItem }) {
  return (
    <section className="max-w-3xl mx-auto px-4 pt-6 pb-16 animate-view-enter">
      {/* Top Bar with Back Button + Selected Category Title */}
      <div className="flex flex-wrap items-center gap-3 mb-7 pb-4 border-b border-[#9A7225]/50">
        <button
          type="button"
          onClick={onBack}
          className="neon-btn inline-flex items-center gap-2 pr-4 pl-1.5 py-1.5 rounded-full text-sm font-semibold cursor-pointer"
        >
          <span className="arrow-circle-btn w-7 h-7 rounded-full flex items-center justify-center">
            <ArrowLeft className="w-4 h-4" />
          </span>
          <span>Back</span>
        </button>

        <div className="flex-1 min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#9A7225]">
            Collection
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-wide text-[#1A120B] truncate">
            {category.name}
          </h2>
        </div>

        <span className="neon-pill px-3 py-1 rounded-full text-xs font-bold">
          {items.length} {items.length === 1 ? 'design' : 'designs'}
        </span>
      </div>

      {/* Stacked Single-Column Vertical Card List (border-only, transparent center) */}
      {items.length === 0 ? (
        <div className="neon-card rounded-2xl p-10 text-center">
          <EgyptianCorners />
          <PackageOpen className="w-10 h-10 mx-auto mb-3 text-[#9A7225]" />
          <h3 className="font-display font-bold text-lg text-[#1A120B]">
            No items in {category.name} yet
          </h3>
          <p className="text-sm text-[#5C4424] mt-1">
            New custom creations are being added soon.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-5 sm:gap-6">
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectItem(item)}
              className="neon-card neon-card-interactive group w-full rounded-xl p-2.5 text-left flex flex-col sm:flex-row items-stretch focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff4000]"
            >
              

              {/* Main Item Image (images[0]) */}
              <div className="w-full sm:w-52 md:w-56 aspect-square shrink-0 overflow-hidden rounded-lg border border-[#9A7225]">
                <SafeImage
                  src={item.images?.[0]}
                  alt={item.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>

              {/* Item Name & Price */}
              <div className="p-3.5 sm:p-5 flex-1 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <h3 className="font-display font-bold text-lg sm:text-xl leading-snug text-[#1A120B]">
                    {item.name}
                  </h3>
                  <p className="mt-2 inline-block neon-pill px-3 py-0.5 rounded-full text-xs font-bold text-[#5C4424]">
                    {formatLKR(item.price)}
                  </p>
                </div>

                <span className="arrow-circle-btn w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:translate-x-1">
                  <ChevronRight className="w-5 h-5" />
                </span>
              </div>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
