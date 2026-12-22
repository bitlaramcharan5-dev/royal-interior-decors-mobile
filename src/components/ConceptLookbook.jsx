import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  X,
  MessageCircle,
  Camera
} from 'lucide-react';
import tourConfig from '../config/tour.json';
import AssetBadge from './AssetBadge';
import { buildWhatsappUrl } from '../lib/whatsapp';

export default function ConceptLookbook({ selectedRoomId, onRoomChange }) {
  const rooms = tourConfig.rooms;
  const activeIdx = Math.max(
    0,
    rooms.findIndex((r) => r.id === selectedRoomId)
  );
  const activeRoom = rooms[activeIdx] || rooms[0];
  const [isFullscreen, setIsFullscreen] = useState(false);

  const goPrev = () => {
    const prev = (activeIdx - 1 + rooms.length) % rooms.length;
    onRoomChange?.(rooms[prev].id);
  };

  const goNext = () => {
    const next = (activeIdx + 1) % rooms.length;
    onRoomChange?.(rooms[next].id);
  };

  return (
    <div id="interior-tour" className="flex flex-col gap-4">
      <div className="px-4 flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[10px] uppercase tracking-[0.26em] text-[#C9A96E]">
            Portrait 9:16 Concept Gallery
          </p>
          <span className="inline-flex items-center gap-1 text-[9.5px] uppercase tracking-[0.16em] text-[#D8CBB8]/75">
            <Camera className="w-3 h-3 text-[#C9A96E]" />
            <span>10 Rooms</span>
          </span>
        </div>
        <h3 className="font-serif text-[30px] text-[#F5F1E8] leading-tight">
          {tourConfig.title}
        </h3>
        <p className="text-[12.5px] text-[#D8CBB8]/78 leading-relaxed">
          {tourConfig.subtitle}
        </p>
      </div>

      {/* Main 9:16 Portrait Concept Photo Frame */}
      <div className="px-4">
        <div className="relative w-full aspect-[9/16] max-h-[68dvh] rounded-2xl overflow-hidden border border-[#C9A96E]/28 bg-[#14171B] shadow-2xl">
          <img
            key={activeRoom.id}
            src={activeRoom.photoSrc}
            alt={`${activeRoom.title} — ${activeRoom.subtitle}`}
            loading="lazy"
            className="w-full h-full object-cover animate-fade-up"
          />

          {/* Top badges */}
          <div className="absolute inset-x-0 top-0 p-3 bg-gradient-to-b from-[#0B0D0F]/80 via-[#0B0D0F]/22 to-transparent flex items-center justify-between gap-2">
            <AssetBadge
              variant={activeRoom.isVerifiedProject ? 'verified_project' : 'ai_concept'}
              compact
            />
            <span className="px-2 py-0.5 rounded-full bg-[#0B0D0F]/72 backdrop-blur-md text-[9px] uppercase tracking-[0.18em] text-[#F5F1E8] tabular-nums">
              {String(activeRoom.order).padStart(2, '0')} / {rooms.length}
            </span>
          </div>

          {/* Side prev / next tap controls */}
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous concept room"
            className="absolute left-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#0B0D0F]/68 backdrop-blur-sm border border-[#C9A96E]/35 flex items-center justify-center text-[#F5F1E8] hover:border-[#C9A96E] active:scale-95 transition-all"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label="Next concept room"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#0B0D0F]/68 backdrop-blur-sm border border-[#C9A96E]/35 flex items-center justify-center text-[#F5F1E8] hover:border-[#C9A96E] active:scale-95 transition-all"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          {/* Bottom info + actions */}
          <div className="absolute inset-x-0 bottom-0 p-3.5 pt-14 bg-gradient-to-t from-[#0B0D0F]/95 via-[#0B0D0F]/62 to-transparent flex flex-col gap-3">
            <div>
              <p className="text-[9.5px] uppercase tracking-[0.22em] text-[#C9A96E]">
                {activeRoom.subtitle}
              </p>
              <h4 className="font-serif text-[25px] leading-tight text-[#F5F1E8]">
                {activeRoom.title}
              </h4>
              <p className="text-[11.5px] text-[#D8CBB8]/84 leading-relaxed mt-1 line-clamp-2">
                {activeRoom.description}
              </p>
            </div>

            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1 flex-1 overflow-hidden">
                {rooms.map((r, i) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => onRoomChange?.(r.id)}
                    aria-label={`View ${r.title} concept photo`}
                    className={`h-1 rounded-full transition-all ${
                      i === activeIdx ? 'w-5 bg-[#C9A96E]' : 'w-1.5 bg-[#F5F1E8]/30'
                    }`}
                  />
                ))}
              </div>
              <a
                href={buildWhatsappUrl(
                  `Hello, I liked the ${activeRoom.title.toLowerCase()} concept photo and would like to discuss interior design options and estimated pricing.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="h-9 px-3 rounded-full bg-[#C9A96E] hover:bg-[#DFC798] text-[#0B0D0F] text-[9.5px] font-semibold uppercase tracking-[0.14em] inline-flex items-center gap-1 shrink-0"
              >
                <MessageCircle className="w-3.5 h-3.5" strokeWidth={2.2} />
                <span>Enquire</span>
              </a>
              <button
                type="button"
                onClick={() => setIsFullscreen(true)}
                aria-label="Open full-screen concept photo"
                className="w-9 h-9 rounded-full bg-[#1A1D22]/85 border border-[#C9A96E]/35 flex items-center justify-center text-[#F5F1E8] shrink-0"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Room selector horizontal swipe rail */}
      <div className="flex gap-2.5 overflow-x-auto no-scrollbar px-4 pb-1 snap-x">
        {rooms.map((room) => {
          const active = room.id === activeRoom.id;
          return (
            <button
              key={room.id}
              type="button"
              onClick={() => onRoomChange?.(room.id)}
              className="snap-start shrink-0 w-[96px] flex flex-col gap-1.5 text-left group focus:outline-none"
            >
              <div
                className={`relative w-full aspect-[9/14] rounded-xl overflow-hidden border transition-all ${
                  active
                    ? 'border-[#C9A96E] ring-1 ring-[#C9A96E]/55'
                    : 'border-[#F5F1E8]/12 opacity-75 group-hover:opacity-100'
                }`}
              >
                <img
                  src={room.thumbSrc}
                  alt={room.title}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
                <span className="absolute inset-0 bg-gradient-to-t from-[#0B0D0F]/80 via-transparent to-transparent" />
                <span className="absolute top-1.5 left-1.5 text-[8.5px] font-medium px-1.5 py-0.5 rounded bg-[#0B0D0F]/75 text-[#C9A96E]">
                  {String(room.order).padStart(2, '0')}
                </span>
              </div>
              <span
                className={`text-[10.5px] leading-tight truncate ${
                  active ? 'text-[#C9A96E] font-semibold' : 'text-[#D8CBB8]/80'
                }`}
              >
                {room.title}
              </span>
            </button>
          );
        })}
      </div>

      <p className="px-4 text-[10.5px] text-[#D8CBB8]/55 leading-relaxed">
        {tourConfig.disclaimer}
      </p>

      {/* Fullscreen concept photo modal */}
      {isFullscreen && (
        <div
          className="fixed inset-0 z-[80] bg-black/95 flex items-center justify-center p-3"
          role="dialog"
          aria-modal="true"
          aria-label={`${activeRoom.title} full-screen concept photograph`}
          onClick={() => setIsFullscreen(false)}
        >
          <div
            className="relative w-full max-w-[430px] max-h-[94dvh] flex flex-col items-center gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-full flex items-center justify-between text-[#F5F1E8]">
              <div>
                <p className="text-[9.5px] uppercase tracking-[0.22em] text-[#C9A96E]">
                  {String(activeRoom.order).padStart(2, '0')} / {rooms.length} · Concept Photo
                </p>
                <p className="font-serif text-[22px] leading-tight">{activeRoom.title}</p>
              </div>
              <button
                type="button"
                onClick={() => setIsFullscreen(false)}
                aria-label="Close full-screen photo"
                className="w-10 h-10 rounded-full border border-[#C9A96E]/40 flex items-center justify-center text-[#F5F1E8]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <img
              src={activeRoom.photoSrc}
              alt={`${activeRoom.title} — ${activeRoom.subtitle}`}
              className="max-h-[78dvh] w-auto rounded-2xl border border-[#C9A96E]/25 object-contain"
            />
            <div className="w-full flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={goPrev}
                className="h-10 px-4 rounded-full border border-[#C9A96E]/35 text-[10.5px] uppercase tracking-[0.14em] text-[#F5F1E8] inline-flex items-center gap-1"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Prev</span>
              </button>
              <a
                href={buildWhatsappUrl(
                  `Hello, I liked the ${activeRoom.title.toLowerCase()} concept photo and would like to discuss interior design options and estimated pricing.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 h-10 rounded-full bg-[#C9A96E] text-[#0B0D0F] font-semibold text-[10.5px] uppercase tracking-[0.14em] inline-flex items-center justify-center gap-1.5"
              >
                <MessageCircle className="w-3.5 h-3.5" strokeWidth={2.2} />
                <span>Enquire</span>
              </a>
              <button
                type="button"
                onClick={goNext}
                className="h-10 px-4 rounded-full border border-[#C9A96E]/35 text-[10.5px] uppercase tracking-[0.14em] text-[#F5F1E8] inline-flex items-center gap-1"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
