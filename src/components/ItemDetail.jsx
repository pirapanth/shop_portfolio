import React, { useState, useEffect } from 'react';
import { ArrowLeft, Expand, X, ChevronLeft, ChevronRight, Tag, Images } from 'lucide-react';
import { SafeImage } from './SafeImage';
import { formatLKR } from '../services/catalogService';
import { EgyptianCorners, EgyptianDivider } from './EgyptianOrnaments';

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
      <div className="mb-6">
        <button
          type="button"
          onClick={onBack}
          className="neon-btn inline-flex items-center gap-2 pr-4 pl-1.5 py-1.5 rounded-full text-sm font-semibold cursor-pointer"
        >
          <span className="arrow-circle-btn w-7 h-7 rounded-full flex items-center justify-center">
            <ArrowLeft className="w-4 h-4" />
          </span>
          <span>Back to {category?.name || 'Items'}</span>
        </button>
      </div>

      {/* Main Detail Card (border-only, no card background fill) */}
      <div className="neon-card rounded-2xl p-4 sm:p-8">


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
              className="neon-image-frame relative group rounded-xl overflow-hidden aspect-square cursor-zoom-in"
            >
              <SafeImage
                src={activeImage}
                alt={item.name}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
              />
            </div>

            {/* Sample Image Collection */}
            {galleryImages.length > 0 && (
              <div className="mt-5">
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[#5C4424] mb-2.5">
                  <Images className="w-3.5 h-3.5 text-[#9A7225]" />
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
                        className={`relative shrink-0 w-18 h-18 sm:w-20 sm:h-20 rounded-lg overflow-hidden transition-all cursor-pointer border-2 ${
                          isSelected
                            ? 'border-[#ff4000] ring-2 ring-[#ff4000] scale-[1.03]'
                            : 'border-[#9A7225]/70 opacity-80 hover:opacity-100'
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
                <Tag className="w-3 h-3 text-[#9A7225]" />
                <span>{category?.name || 'Custom Gift'}</span>
              </span>
            </div>

            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-wide text-[#1A120B] mt-3 leading-tight">
              {item.name}
            </h1>

            <div className="mt-4 inline-flex items-baseline gap-2.5 self-start neon-pill px-4 py-2 rounded-xl">
              <span className="text-xs font-bold uppercase tracking-wider text-[#5C4424]">
                Price
              </span>
              <span className="text-2xl sm:text-3xl font-extrabold text-[#1A120B]">
                {formatLKR(item.price)}
              </span>
            </div>

            <EgyptianDivider className="my-5" />

            <div>
              <h2 className="font-display text-xs font-bold uppercase tracking-[0.16em] text-[#5C4424] mb-2">
                Item Details &amp; Customization
              </h2>
              <div className="text-sm sm:text-base leading-relaxed text-[#1A120B]/90 whitespace-pre-line">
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
          className="fixed inset-0 z-50 bg-[#1A120B]/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLightboxOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="relative max-w-3xl w-full bg-[#F8EBC6] border-2 border-[#9A7225] outline outline-2 outline-[#9A7225]/50 outline-offset-4 rounded-2xl p-3 sm:p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              className="neon-btn absolute top-8 right-8 z-10 w-9 h-9 rounded-full bg-[#F8EBC6] arrow-circle-btn flex items-center justify-center cursor-pointer"
              aria-label="Close lightbox"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="relative rounded-xl overflow-hidden border border-[#9A7225] max-h-[75vh] flex items-center justify-center">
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
                    className="arrow-circle-btn bg-[#F8EBC6]/90 absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full flex items-center justify-center cursor-pointer"
                    aria-label="Previous image"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={showNextImage}
                    className="arrow-circle-btn bg-[#F8EBC6]/90 absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full flex items-center justify-center cursor-pointer"
                    aria-label="Next image"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>

            <div className="mt-3 px-2 flex items-center justify-between text-xs sm:text-sm font-semibold text-[#1A120B]">
              <span className="font-display truncate">{item.name}</span>
              <span className="text-[#5C4424]">
                {activeIndex + 1} / {galleryImages.length}
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
