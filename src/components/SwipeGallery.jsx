import React, { useEffect, useRef, useState } from 'react';
import { X, MessageCircle, ChevronLeft, ChevronRight, Eye } from 'lucide-react';
import AssetBadge from './AssetBadge';
import { buildWhatsappUrl } from '../lib/whatsapp';

export default function SwipeGallery({ category, onClose, onOpenTour }) {
  const railRef = useRef(null);
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    setActiveIdx(0);
    if (railRef.current) railRef.current.scrollLeft = 0;
  }, [category?.id]);

  useEffect(() => {
    if (!category) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') goTo(activeIdx + 1);
      if (e.key === 'ArrowLeft') goTo(activeIdx - 1);
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [category, activeIdx]);

  if (!category) return null;

  const slides = category.gallery || [];

  const handleScroll = () => {
    const rail = railRef.current;
    if (!rail) return;
    const idx = Math.round(rail.scrollLeft / rail.clientWidth);
    if (idx !== activeIdx && idx >= 0 && idx < slides.length) {
      setActiveIdx(idx);
    }
  };

  const goTo = (idx) => {
    const rail = railRef.current;
    if (!rail) return;
    const clamped = Math.max(0, Math.min(slides.length - 1, idx));
    rail.scrollTo({ left: clamped * rail.clientWidth, behavior: 'smooth' });
    setActiveIdx(clamped);
  };

  const activeSlide = slides[activeIdx] || slides[0];

  return (
    <div
      className="fixed inset-0 z-[75] flex justify-center bg-[#060708]/96 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={`${category.title} gallery`}
    >
      <div className="relative w-full max-w-[430px] h-dvh bg-[#0B0D0F] flex flex-col overflow-hidden">
        {/* Top bar */}
        <div className="px-4 pt-4 pb-3 flex items-center justify-between gap-2 z-20 border-b border-[#C9A96E]/15">
          <div className="min-w-0">
            <p className="text-[9.5px] uppercase tracking-[0.22em] text-[#C9A96E]">
              {activeIdx + 1} / {slides.length} · Gallery
            </p>
            <h2 className="font-serif text-[22px] text-[#F5F1E8] leading-tight truncate">
              {category.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close gallery"
            className="w-10 h-10 rounded-full border border-[#C9A96E]/35 flex items-center justify-center text-[#F5F1E8] hover:border-[#C9A96E] shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Horizontal swipe carousel */}
        <div className="relative flex-1 min-h-0">
          <div
            ref={railRef}
            onScroll={handleScroll}
            className="w-full h-full flex overflow-x-auto snap-x snap-mandatory no-scrollbar"
          >
            {slides.map((slide, i) => (
              <div
                key={`${category.id}-${i}`}
                className="relative w-full h-full shrink-0 snap-center bg-[#0B0D0F] flex items-center justify-center"
              >
                <img
                  src={slide.src}
                  alt={slide.caption || category.title}
                  className="w-full h-full object-cover"
                  loading={i === 0 ? 'eager' : 'lazy'}
                />
                <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#0B0D0F] via-[#0B0D0F]/55 to-transparent pointer-events-none" />
                <div className="absolute top-3 left-3">
                  <AssetBadge
                    variant={
                      slide.isVerifiedProject
                        ? 'verified_project'
                        : slide.mediaOrigin === 'reference_concept'
                        ? 'reference_concept'
                        : 'ai_concept'
                    }
                  />
                </div>
              </div>
            ))}
          </div>

          {slides.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => goTo(activeIdx - 1)}
                disabled={activeIdx === 0}
                aria-label="Previous photograph"
                className="absolute left-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#0B0D0F]/65 border border-[#C9A96E]/30 flex items-center justify-center text-[#F5F1E8] disabled:opacity-25"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => goTo(activeIdx + 1)}
                disabled={activeIdx === slides.length - 1}
                aria-label="Next photograph"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#0B0D0F]/65 border border-[#C9A96E]/30 flex items-center justify-center text-[#F5F1E8] disabled:opacity-25"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </>
          )}
        </div>

        {/* Bottom metadata & CTAs */}
        <div className="px-4 pt-3 pb-6 bg-[#0B0D0F] border-t border-[#C9A96E]/15 flex flex-col gap-3">
          {slides.length > 1 && (
            <div className="flex items-center justify-center gap-1.5">
              {slides.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={`View slide ${i + 1}`}
                  className={`h-1.5 rounded-full transition-all ${
                    i === activeIdx ? 'w-6 bg-[#C9A96E]' : 'w-1.5 bg-[#D8CBB8]/35'
                  }`}
                />
              ))}
            </div>
          )}

          <p className="text-[12.5px] text-[#D8CBB8]/88 leading-relaxed">
            {activeSlide?.caption || category.description}
          </p>

          <div className="flex items-center gap-2">
            {category.tourRoomId && onOpenTour && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenTour(category.tourRoomId);
                }}
                className="h-11 px-4 rounded-full border border-[#C9A96E]/45 bg-[#14171B] text-[#F5F1E8] text-[11px] uppercase tracking-[0.14em] inline-flex items-center justify-center gap-1.5 shrink-0"
              >
                <Eye className="w-3.5 h-3.5 text-[#C9A96E]" />
                <span>Lookbook</span>
              </button>
            )}
            <a
              href={buildWhatsappUrl(category.whatsappMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 h-11 rounded-full bg-[#C9A96E] hover:bg-[#DFC798] text-[#0B0D0F] font-semibold text-[11px] uppercase tracking-[0.16em] inline-flex items-center justify-center gap-1.5"
            >
              <MessageCircle className="w-4 h-4" strokeWidth={2.2} />
              <span>Enquire on WhatsApp</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
