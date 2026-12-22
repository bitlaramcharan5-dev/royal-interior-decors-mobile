import React from 'react';
import { Sparkles, BadgeCheck, Clock, Camera } from 'lucide-react';

export default function AssetBadge({ variant = 'ai_concept', compact = false }) {
  const sizeClass = compact ? 'px-2 py-0.5 text-[8.5px]' : 'px-2.5 py-1 text-[9px]';

  if (variant === 'verified_project') {
    return (
      <span className={`inline-flex items-center gap-1 rounded-full border border-emerald-400/35 bg-[#0B0D0F]/75 backdrop-blur-md text-emerald-200 uppercase tracking-[0.16em] ${sizeClass}`}>
        <BadgeCheck className="w-2.5 h-2.5 shrink-0" />
        <span>Completed Project</span>
      </span>
    );
  }

  if (variant === 'unconfirmed_service') {
    return (
      <span className={`inline-flex items-center gap-1 rounded-full border border-[#C9A96E]/35 bg-[#0B0D0F]/75 backdrop-blur-md text-[#D8CBB8] uppercase tracking-[0.14em] ${sizeClass}`}>
        <Clock className="w-2.5 h-2.5 shrink-0 text-[#C9A96E]" />
        <span>Confirm Scope</span>
      </span>
    );
  }

  if (variant === 'reference_concept') {
    return (
      <span className={`inline-flex items-center gap-1 rounded-full border border-[#D8CBB8]/38 bg-[#0B0D0F]/78 backdrop-blur-md text-[#F5F1E8] uppercase tracking-[0.13em] ${sizeClass}`}>
        <Camera className="w-2.5 h-2.5 shrink-0 text-[#C9A96E]" />
        <span>Concept · Inspiration</span>
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center gap-1 rounded-full border border-[#C9A96E]/40 bg-[#0B0D0F]/78 backdrop-blur-md text-[#C9A96E] uppercase tracking-[0.14em] ${sizeClass}`}>
      <Sparkles className="w-2.5 h-2.5 shrink-0" />
      <span>Concept · AI Visual</span>
    </span>
  );
}
