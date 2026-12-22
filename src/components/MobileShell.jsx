import React from 'react';
import business from '../config/business.json';

export default function MobileShell({ children }) {
  return (
    <div className="desktop-backdrop min-h-dvh w-full flex justify-center">
      {/* Subtle architectural frame lines visible only on larger screens */}
      <div className="hidden lg:flex fixed left-8 top-10 flex-col gap-2 max-w-[210px] pointer-events-none select-none opacity-65">
        <span className="text-[10px] uppercase tracking-[0.28em] text-[#C9A96E]">
          {business.industry}
        </span>
        <span className="font-serif text-xl text-[#F5F1E8] leading-tight">
          {business.brandName}
        </span>
        <span className="text-[11px] leading-relaxed text-[#D8CBB8]/70 mt-1">
          Designed exclusively for the smartphone experience.
        </span>
      </div>

      <div className="hidden lg:flex fixed right-8 bottom-10 flex-col items-end gap-1.5 pointer-events-none select-none opacity-60">
        <span className="text-[10px] uppercase tracking-[0.24em] text-[#D8CBB8]/70">
          Direct Enquiries
        </span>
        <span className="font-serif text-lg tracking-wider text-[#C9A96E]">
          {business.phoneDisplay}
        </span>
      </div>

      {/* Centered mobile-first viewport (320px–430px) */}
      <div className="relative w-full max-w-[430px] min-h-dvh bg-[#0B0D0F] text-[#F5F1E8] shadow-[0_0_90px_rgba(0,0,0,0.92)] lg:border-x lg:border-[#C9A96E]/15 overflow-x-clip flex flex-col">
        {children}
      </div>
    </div>
  );
}
