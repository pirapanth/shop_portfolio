import React from 'react';
import { ArrowRight, Layers } from 'lucide-react';
import { SafeImage } from './SafeImage';
import { EgyptianCorners } from './EgyptianOrnaments';

export function CategoryGrid({ categories, items, onSelectCategory }) {
  const getCountForCategory = (categoryId) =>
    items.filter((item) => item.category_id === categoryId).length;

  return (
    <section className="max-w-5xl mx-auto px-4 pt-3 pb-14 animate-view-enter">
      <div className="flex items-center justify-between gap-3 mb-5 sm:mb-7 pb-3 border-b border-[#9A7225]/50">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-bold tracking-wider uppercase text-[#1A120B]">
            Royal Collections
          </h2>
          <p className="text-xs sm:text-sm text-[#5C4424] mt-0.5">
            Tap any collection to explore handcrafted designs &amp; keepsakes
          </p>
        </div>
        <span className="neon-pill inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold shrink-0">
          <Layers className="w-3.5 h-3.5 text-[#9A7225]" />
          <span>{categories.length} Categories</span>
        </span>
      </div>

      {categories.length === 0 ? (
        <div className="neon-card rounded-2xl p-8 text-center">
          <EgyptianCorners />
          <p className="font-semibold text-base text-[#1A120B]">No categories available yet.</p>
          <p className="text-sm text-[#5C4424] mt-1">Please check back soon!</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {categories.map((category) => {
            const count = getCountForCategory(category.id);
            return (
              <button
                key={category.id}
                type="button"
                onClick={() => onSelectCategory(category)}
                className="neon-card neon-card-interactive group rounded-xl p-2 text-left flex flex-col focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff4000]"
              >
                

                <div className="relative w-full aspect-square overflow-hidden rounded-lg border border-[#9A7225]">
                  <SafeImage
                    src={category.cover_image}
                    alt={category.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="absolute top-2 right-2 bg-[#F8EBC6]/90 border border-[#9A7225] text-[#1A120B] px-2 py-0.5 rounded-full text-[11px] font-bold">
                    {count} {count === 1 ? 'item' : 'items'}
                  </span>
                </div>

                <div className="pt-3 pb-1 px-1.5 flex items-center justify-between gap-2 flex-1">
                  <h3 className="font-display font-bold text-sm sm:text-base tracking-wide leading-snug text-[#1A120B]">
                    {category.name}
                  </h3>
                  <span className="arrow-circle-btn w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:translate-x-0.5">
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
