import React from 'react';
import { Home, LayoutGrid, Layers, Phone, MessageCircle } from 'lucide-react';
import { buildTelUrl, buildWhatsappUrl } from '../lib/whatsapp';

export default function BottomNav({ route, onNavigate }) {
  const navItems = [
    { id: 'home', label: 'Home', icon: Home, type: 'route' },
    { id: 'portfolio', label: 'Portfolio', icon: LayoutGrid, type: 'route' },
    { id: 'services', label: 'Services', icon: Layers, type: 'route' },
    { id: 'call', label: 'Call', icon: Phone, type: 'tel', href: buildTelUrl() },
    {
      id: 'whatsapp',
      label: 'WhatsApp',
      icon: MessageCircle,
      type: 'external',
      href: buildWhatsappUrl()
    }
  ];

  return (
    <nav
      aria-label="Primary mobile navigation"
      className="fixed bottom-0 z-50 shell-fixed-bar bg-[#0B0D0F]/94 backdrop-blur-xl border-t border-[#C9A96E]/22"
      style={{ paddingBottom: 'var(--safe-bottom)' }}
    >
      <div className="grid grid-cols-5 items-stretch h-[64px]">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = item.type === 'route' && route === item.id;
          const isWhatsapp = item.id === 'whatsapp';

          const commonClasses =
            'relative flex flex-col items-center justify-center gap-1 text-[10px] tracking-[0.06em] font-medium transition-colors active:scale-95 focus:outline-none focus-visible:bg-[#C9A96E]/10';

          const content = (
            <>
              {isActive && (
                <span className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-[2px] bg-[#C9A96E] rounded-full" />
              )}
              <span
                className={`flex items-center justify-center rounded-full transition-colors ${
                  isWhatsapp
                    ? 'w-7 h-7 bg-[#C9A96E] text-[#0B0D0F]'
                    : isActive
                    ? 'text-[#C9A96E]'
                    : 'text-[#D8CBB8]/70'
                }`}
              >
                <Icon className="w-[18px] h-[18px]" strokeWidth={isWhatsapp ? 2 : 1.65} />
              </span>
              <span
                className={`leading-none ${
                  isActive
                    ? 'text-[#F5F1E8]'
                    : isWhatsapp
                    ? 'text-[#C9A96E]'
                    : 'text-[#D8CBB8]/65'
                }`}
              >
                {item.label}
              </span>
            </>
          );

          if (item.type === 'route') {
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={commonClasses}
                aria-current={isActive ? 'page' : undefined}
              >
                {content}
              </button>
            );
          }

          return (
            <a
              key={item.id}
              href={item.href}
              target={item.type === 'external' ? '_blank' : undefined}
              rel={item.type === 'external' ? 'noopener noreferrer' : undefined}
              className={commonClasses}
              aria-label={item.id === 'call' ? 'Call Royal Interior Decors' : 'Open WhatsApp chat'}
            >
              {content}
            </a>
          );
        })}
      </div>
    </nav>
  );
}
