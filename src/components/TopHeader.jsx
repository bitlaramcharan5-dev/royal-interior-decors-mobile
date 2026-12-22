import React, { useEffect, useState } from 'react';
import { MessageCircle } from 'lucide-react';
import business from '../config/business.json';
import { buildWhatsappUrl } from '../lib/whatsapp';

const ROUTE_LABELS = {
  home: 'Studio',
  portfolio: 'Portfolio',
  services: 'Services',
  about: 'Contact'
};

export default function TopHeader({ route, onNavigate }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 z-40 shell-fixed-bar transition-all duration-300 ${
        scrolled
          ? 'bg-[#0B0D0F]/88 backdrop-blur-md border-b border-[#C9A96E]/18 py-2.5'
          : 'bg-gradient-to-b from-[#0B0D0F]/82 via-[#0B0D0F]/38 to-transparent py-3.5'
      }`}
      style={{ paddingTop: `calc(var(--safe-top) + ${scrolled ? '10px' : '14px'})` }}
    >
      <div className="px-4 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2.5 text-left min-w-0 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#C9A96E] rounded-sm"
          aria-label={`Go to ${business.brandName} homepage`}
        >
          <span className="w-8 h-8 rounded-full border border-[#C9A96E]/60 bg-[#0B0D0F]/65 flex items-center justify-center shrink-0">
            <span className="font-serif text-[13px] tracking-wider text-[#C9A96E] leading-none">
              {business.monogram}
            </span>
          </span>
          <span className="flex flex-col min-w-0">
            <span className="font-serif text-[17px] leading-none text-[#F5F1E8] tracking-[0.02em] truncate">
              {business.brandName}
            </span>
            <span className="text-[9px] uppercase tracking-[0.24em] text-[#C9A96E]/90 mt-1 leading-none">
              {ROUTE_LABELS[route] || 'Studio'}
            </span>
          </span>
        </button>

        <a
          href={buildWhatsappUrl()}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Enquire on WhatsApp"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#C9A96E]/45 bg-[#0B0D0F]/70 hover:bg-[#C9A96E]/15 text-[#F5F1E8] text-[10px] uppercase tracking-[0.16em] font-medium transition-colors shrink-0"
        >
          <MessageCircle className="w-3.5 h-3.5 text-[#C9A96E]" strokeWidth={1.8} />
          <span>Enquire</span>
        </a>
      </div>
    </header>
  );
}
