import React from 'react';
import { ArrowRight, Layers } from 'lucide-react';
import { SafeImage } from './SafeImage';

export function CategoryGrid({ categories, items, onSelectCategory }) {
  const getCountForCategory = (categoryId) =>
    items.filter((item) => item.category_id === categoryId).length;

  return (
    <section className="max-w-5xl mx-auto px-4 pt-3 pb-14 animate-view-enter">
      <div className="flex items-center justify-between mb-4 sm:mb-6">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-[#DDBF6A]">
            Browse Collections
          </h2>
          <p className="text-xs sm:text-sm text-[#DDBF6A] mt-0.5">
            Tap any category to explore custom designs &amp; gift ideas
          </p>
        </div>
        <span className="neon-pill inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold">
          <Layers className="w-3.5 h-3.5 text-[#0D0D07]" />
          <span>{categories.length} Categories</span>
        </span>
      </div>

      {categories.length === 0 ? (
        <div className="neon-card rounded-2xl p-8 text-center">
          <p className="font-semibold text-base text-[#0D0D07]">No categories available yet.</p>
          <p className="text-sm text-[#0D0D07]/80 mt-1">Please check back soon!</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
          {categories.map((category) => {
            const count = getCountForCategory(category.id);
            return (
              <button
                key={category.id}
                type="button"
                onClick={() => onSelectCategory(category)}
                className="neon-card neon-card-interactive group rounded-2xl overflow-hidden text-left flex flex-col focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E5CD87]"
              >
                <div className="relative w-full aspect-[4/3] overflow-hidden border-b border-[#E5CD87]">
                  <SafeImage
                    src={category.cover_image}
                    alt={category.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background:
                        'linear-gradient(to top, rgba(13, 13, 7, 0.25) 0%, transparent 50%)',
                    }}
                  />
                  <span className="absolute top-2.5 right-2.5 neon-pill px-2.5 py-0.5 rounded-full text-[11px] font-bold">
                    {count} {count === 1 ? 'item' : 'items'}
                  </span>
                </div>

                <div className="p-3 sm:p-4 flex items-center justify-between gap-2 flex-1">
                  <h3 className="font-bold text-sm sm:text-base leading-snug text-[#0D0D07]">
                    {category.name}
                  </h3>
                  <span className="arrow-circle-btn w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:translate-x-0.5">
                    <ArrowRight className="w-3.5 h-3.5 text-[#0D0D07]" />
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
