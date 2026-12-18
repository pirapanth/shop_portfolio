import React, { useState, useEffect } from 'react';
import { ArrowLeft, Expand, X, ChevronLeft, ChevronRight, Tag, Images } from 'lucide-react';
import { SafeImage } from './SafeImage';
import { formatLKR } from '../services/catalogService';

export function ItemDetail({ item, category, onBack }) {
  const galleryImages = React.useMemo(() => {
    const raw = Array.isArray(item.images) ? item.images.filter(Boolean) : [];
    return Array.from(new Set(raw));
  }, [item]);

  const [activeImage, setActiveImage] = useState(galleryImages[0] || '');
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    setActiveImage(galleryImages[0] || '');
    setLightboxOpen(false);
  }, [item, galleryImages]);

  const activeIndex = Math.max(0, galleryImages.indexOf(activeImage));

  const showPrevImage = (e) => {
    e.stopPropagation();
    const prevIdx = (activeIndex - 1 + galleryImages.length) % galleryImages.length;
    setActiveImage(galleryImages[prevIdx]);
  };

  const showNextImage = (e) => {
    e.stopPropagation();
    const nextIdx = (activeIndex + 1) % galleryImages.length;
    setActiveImage(galleryImages[nextIdx]);
  };

  return (
    <section className="max-w-4xl mx-auto px-4 pt-6 pb-16 animate-view-enter">
      {/* Back to Category Items */}
      <div className="mb-5">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 pr-4 pl-1.5 py-1.5 rounded-full text-sm font-semibold cursor-pointer bg-[#F8EBC6] border border-[#E5CD87] text-[#0D0D07] hover:brightness-95 transition"
        >
          <span className="arrow-circle-btn w-7 h-7 rounded-full flex items-center justify-center">
            <ArrowLeft className="w-4 h-4 text-[#0D0D07]" />
          </span>
          <span>Back to {category?.name || 'Items'}</span>
        </button>
      </div>

      {/* Main Detail Card */}
      <div className="neon-card rounded-3xl p-4 sm:p-7">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 items-start">
          {/* Left Column: Main Featured Image (images[0]) + Sample Gallery */}
          <div>
            <div
              onClick={() => setLightboxOpen(true)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setLightboxOpen(true);
                }
              }}
              aria-label="Open full screen image preview"
              className="neon-image-frame relative group rounded-2xl overflow-hidden bg-[#F8EBC6] aspect-[4/3] cursor-zoom-in"
            >
              <SafeImage
                src={activeImage}
                alt={item.name}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
              />
              <span className="absolute bottom-3 right-3 neon-pill inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold">
                <Expand className="w-3.5 h-3.5 text-[#0D0D07]" />
                <span>Zoom</span>
              </span>
            </div>

            {/* Sample Image Collection */}
            {galleryImages.length > 0 && (
              <div className="mt-4">
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0D0D07] mb-2.5">
                  <Images className="w-3.5 h-3.5" />
                  <span>Sample Image Collection ({galleryImages.length})</span>
                </div>
                <div className="flex gap-2.5 overflow-x-auto pb-2">
                  {galleryImages.map((imgUrl, idx) => {
                    const isSelected = imgUrl === activeImage;
                    return (
                      <button
                        key={`${imgUrl.slice(0, 32)}-${idx}`}
                        type="button"
                        onClick={() => setActiveImage(imgUrl)}
                        className={`relative shrink-0 w-18 h-18 sm:w-20 sm:h-20 rounded-xl overflow-hidden transition-all cursor-pointer border-2 border-[#E5CD87] ${
                          isSelected
                            ? 'ring-2 ring-[#0D0D07] shadow-[0_0_12px_#E5CD87] scale-[1.03]'
                            : 'opacity-80 hover:opacity-100'
                        }`}
                        aria-label={`View sample photo ${idx + 1}`}
                      >
                        <SafeImage
                          src={imgUrl}
                          alt={`${item.name} sample ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Item Info */}
          <div className="flex flex-col">
            <div>
              <span className="neon-pill inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold">
                <Tag className="w-3 h-3 text-[#0D0D07]" />
                <span>{category?.name || 'Custom Gift'}</span>
              </span>
            </div>

            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0D0D07] mt-3 leading-tight">
              {item.name}
            </h1>

            <div className="mt-4 inline-flex items-baseline gap-2 self-start neon-pill px-4 py-2 rounded-2xl">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#0D0D07]/75">
                Price
              </span>
              <span className="text-2xl sm:text-3xl font-extrabold text-[#0D0D07]">
                {formatLKR(item.price)}
              </span>
            </div>

            <div className="mt-6 pt-5 border-t border-[#E5CD87]">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#0D0D07] mb-2">
                Item Details &amp; Customization
              </h2>
              <div className="text-sm sm:text-base leading-relaxed text-[#0D0D07]/90 whitespace-pre-line">
                {item.details ||
                  'Custom handcrafted gift made to order with your personal photos and message.'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#0D0D07]/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLightboxOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="relative max-w-3xl w-full neon-card rounded-3xl p-3 sm:p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              className="absolute -top-3 -right-3 z-10 w-9 h-9 rounded-full arrow-circle-btn flex items-center justify-center cursor-pointer"
              aria-label="Close lightbox"
            >
              <X className="w-4 h-4 text-[#0D0D07]" />
            </button>

            <div className="relative rounded-2xl overflow-hidden bg-[#F8EBC6] border border-[#E5CD87] max-h-[75vh] flex items-center justify-center">
              <SafeImage
                src={activeImage}
                alt={item.name}
                className="max-h-[75vh] w-auto max-w-full object-contain"
              />

              {galleryImages.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={showPrevImage}
                    className="arrow-circle-btn absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full flex items-center justify-center cursor-pointer"
                    aria-label="Previous image"
                  >
                    <ChevronLeft className="w-5 h-5 text-[#0D0D07]" />
                  </button>
                  <button
                    type="button"
                    onClick={showNextImage}
                    className="arrow-circle-btn absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full flex items-center justify-center cursor-pointer"
                    aria-label="Next image"
                  >
                    <ChevronRight className="w-5 h-5 text-[#0D0D07]" />
                  </button>
                </>
              )}
            </div>

            <div className="mt-3 px-2 flex items-center justify-between text-xs sm:text-sm font-semibold text-[#0D0D07]">
              <span className="truncate">{item.name}</span>
              <span>
                {activeIndex + 1} / {galleryImages.length}
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
