import React, { useRef, useState } from 'react';
import { MoveHorizontal } from 'lucide-react';
import AssetBadge from './AssetBadge';

export default function BeforeAfterSlider({
  beforeImage,
  afterImage,
  beforeLabel = 'Before · Raw Shell',
  afterLabel = 'After · Completed Concept',
  title = 'Before & After',
  subtitle = '',
  isVerifiedProject = false,
  compact = false
}) {
  const [position, setPosition] = useState(50);
  const [dragging, setDragging] = useState(false);
  const containerRef = useRef(null);

  const updateFromClientX = (clientX) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.min(100, Math.max(0, pct)));
  };

  const handlePointerDown = (e) => {
    setDragging(true);
    e.currentTarget.setPointerCapture?.(e.pointerId);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e) => {
    if (!dragging) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = () => setDragging(false);

  return (
    <div className="flex flex-col gap-3">
      {(title || subtitle) && (
        <div className="px-4 flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[10px] uppercase tracking-[0.26em] text-[#C9A96E]">
              Interactive Comparison
            </p>
            <AssetBadge
              variant={isVerifiedProject ? 'verified_project' : 'ai_concept'}
              compact
            />
          </div>
          {title && (
            <h3 className={`font-serif text-[#F5F1E8] leading-tight ${compact ? 'text-[26px]' : 'text-[30px]'}`}>
              {title}
            </h3>
          )}
          {subtitle && (
            <p className="text-[12.5px] leading-relaxed text-[#D8CBB8]/78">
              {subtitle}
            </p>
          )}
        </div>
      )}

      <div className="px-4">
        <div
          ref={containerRef}
          className={`relative w-full overflow-hidden rounded-2xl border border-[#C9A96E]/25 bg-[#14171B] select-none touch-pan-y shadow-2xl ${
            compact ? 'aspect-[4/5]' : 'aspect-[9/14] max-h-[68dvh]'
          }`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          {/* After (Completed) base image */}
          <img
            src={afterImage}
            alt={afterLabel}
            draggable={false}
            loading="lazy"
            className="absolute inset-0 w-full h-full object-cover pointer-events-none"
          />

          {/* Before (Raw Shell) clipped overlay */}
          <div
            className="absolute inset-0 overflow-hidden pointer-events-none"
            style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
          >
            <img
              src={beforeImage}
              alt={beforeLabel}
              draggable={false}
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover"
            />
          </div>

          {/* Subtle top labels — zero overlap even at 320px */}
          <div className="absolute top-2.5 inset-x-2.5 z-10 flex items-center justify-between gap-2 pointer-events-none">
            <span className="px-2 py-1 rounded-full bg-[#0B0D0F]/78 backdrop-blur-md border border-[#F5F1E8]/20 text-[8px] min-[380px]:text-[9px] uppercase tracking-[0.12em] text-[#F5F1E8] truncate max-w-[46%]">
              <span className="min-[380px]:hidden">Before</span>
              <span className="hidden min-[380px]:inline">{beforeLabel}</span>
            </span>
            <span className="px-2 py-1 rounded-full bg-[#0B0D0F]/78 backdrop-blur-md border border-[#C9A96E]/45 text-[8px] min-[380px]:text-[9px] uppercase tracking-[0.12em] text-[#C9A96E] truncate max-w-[50%]">
              <span className="min-[380px]:hidden">After · Concept</span>
              <span className="hidden min-[380px]:inline">{afterLabel}</span>
            </span>
          </div>

          {/* Vertical gold divider + handle */}
          <div
            className="absolute top-0 bottom-0 z-20 w-[2px] bg-[#C9A96E] shadow-[0_0_16px_rgba(201,169,110,0.75)] pointer-events-none"
            style={{ left: `${position}%`, transform: 'translateX(-50%)' }}
          >
            <div
              className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-[#0B0D0F]/92 border-2 border-[#C9A96E] flex items-center justify-center text-[#C9A96E] shadow-[0_6px_24px_rgba(0,0,0,0.65)] transition-transform ${
                dragging ? 'scale-110' : 'scale-100'
              }`}
            >
              <MoveHorizontal className="w-5 h-5" strokeWidth={1.75} />
            </div>
          </div>

          {/* Accessible range input for keyboard & screen readers */}
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(position)}
            onChange={(e) => setPosition(Number(e.target.value))}
            aria-label="Compare raw room and completed interior concept"
            className="sr-only"
          />

          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 px-3 py-1 rounded-full bg-[#0B0D0F]/70 backdrop-blur-md border border-[#F5F1E8]/15 text-[9px] uppercase tracking-[0.2em] text-[#D8CBB8]/90 pointer-events-none whitespace-nowrap">
            Drag to compare
          </div>
        </div>
      </div>
    </div>
  );
}
