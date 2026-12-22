import React from 'react';
import {
  Phone,
  MessageCircle,
  MapPin,
  Clock,
  ExternalLink,
  Navigation,
  ShieldAlert
} from 'lucide-react';
import business from '../config/business.json';
import { EnquiryFormContent } from '../components/EnquiryFormModal';
import Reveal from '../components/Reveal';
import { buildTelUrl, buildWhatsappUrl } from '../lib/whatsapp';

export default function AboutPage() {
  const fullAddress = [
    business.address,
    business.city,
    business.state,
    business.postalCode
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <main className="flex-1 flex flex-col bg-[#0B0D0F] pt-[78px] pb-[96px]">
      {/* Brand Hero */}
      <section className="px-4 pb-6">
        <div className="relative rounded-3xl overflow-hidden border border-[#C9A96E]/25 bg-[#14171B] p-6">
          <img
            src="/media/portfolio/stage-06-480.webp"
            alt="Architectural living room concept"
            className="absolute inset-0 w-full h-full object-cover opacity-22"
          />
          <div className="relative z-10 flex flex-col gap-3">
            <span className="text-[10px] uppercase tracking-[0.28em] text-[#C9A96E]">
              About & Contact
            </span>
            <h1 className="font-serif text-[36px] leading-[1.06] text-[#F5F1E8]">
              {business.brandName}
            </h1>
            <p className="text-[12px] uppercase tracking-[0.2em] text-[#D8CBB8]/75">
              {business.tagline}
            </p>
            <p className="text-[13px] leading-relaxed text-[#D8CBB8]/88 mt-1">
              {business.introduction}
            </p>
          </div>
        </div>
      </section>

      {/* Prominent Phone + Direct Actions */}
      <section className="px-4 pb-6">
        <Reveal>
          <div className="rounded-3xl border border-[#C9A96E]/35 bg-gradient-to-br from-[#171B20] to-[#0F1215] p-5 text-center shadow-xl">
            <p className="text-[10px] uppercase tracking-[0.26em] text-[#C9A96E]">
              Direct Studio Line & WhatsApp
            </p>
            <a
              href={buildTelUrl()}
              className="block font-serif text-[34px] leading-none text-[#F5F1E8] tracking-wide mt-2 hover:text-[#C9A96E] transition-colors"
            >
              {business.phoneDisplay}
            </a>

            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <a
                href={buildTelUrl()}
                className="h-12 rounded-full border border-[#C9A96E]/55 bg-[#0B0D0F]/75 hover:bg-[#C9A96E]/15 text-[#F5F1E8] font-semibold text-[11px] uppercase tracking-[0.16em] inline-flex items-center justify-center gap-2 transition-colors"
              >
                <Phone className="w-4 h-4 text-[#C9A96E]" strokeWidth={1.85} />
                <span>Call Now</span>
              </a>
              <a
                href={buildWhatsappUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="h-12 rounded-full bg-[#C9A96E] hover:bg-[#DFC798] text-[#0B0D0F] font-semibold text-[11px] uppercase tracking-[0.16em] inline-flex items-center justify-center gap-2 transition-colors"
              >
                <MessageCircle className="w-4 h-4" strokeWidth={2.2} />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Design Philosophy */}
      <section className="px-4 py-4">
        <Reveal>
          <p className="text-[10px] uppercase tracking-[0.26em] text-[#C9A96E]">
            Design Philosophy
          </p>
          <h2 className="font-serif text-[29px] text-[#F5F1E8] leading-tight mt-1">
            Spaces crafted for stillness & craft.
          </h2>
          <p className="text-[13px] leading-relaxed text-[#D8CBB8]/82 mt-2">
            {business.designPhilosophy}
          </p>
          <div className="mt-4 flex flex-col gap-3">
            {business.philosophyPillars.map((pillar, i) => (
              <div
                key={pillar.title}
                className="rounded-2xl border border-[#C9A96E]/16 bg-[#14171B] p-4 flex gap-3.5"
              >
                <span className="font-serif text-[22px] text-[#C9A96E] leading-none pt-0.5">
                  0{i + 1}
                </span>
                <div>
                  <h3 className="font-serif text-[21px] text-[#F5F1E8] leading-tight">
                    {pillar.title}
                  </h3>
                  <p className="text-[12px] text-[#D8CBB8]/78 leading-relaxed mt-1">
                    {pillar.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      {/* Location, Hours & Google Profile */}
      <section className="px-4 py-5">
        <Reveal>
          <div className="rounded-3xl border border-[#C9A96E]/22 bg-[#14171B] p-5 flex flex-col gap-4">
            <h2 className="font-serif text-[26px] text-[#F5F1E8] leading-tight">
              Studio Profile & Directions
            </h2>

            <div className="flex gap-3">
              <MapPin className="w-4 h-4 text-[#C9A96E] shrink-0 mt-1" />
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#C9A96E]">
                  Business Address
                </p>
                <p className="text-[12.5px] text-[#D8CBB8]/85 leading-relaxed mt-0.5">
                  {fullAddress ||
                    'Address not yet verified — view the live address directly on our Google Business Profile or message us on WhatsApp for the exact pin.'}
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <Clock className="w-4 h-4 text-[#C9A96E] shrink-0 mt-1" />
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#C9A96E]">
                  Business Hours
                </p>
                <p className="text-[12.5px] text-[#D8CBB8]/85 leading-relaxed mt-0.5">
                  {business.businessHours ||
                    'Please check current opening hours on our Google Business Profile or call before visiting.'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              <a
                href={business.googleBusinessProfileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="h-11 px-4 rounded-full border border-[#C9A96E]/45 bg-[#0B0D0F]/70 hover:bg-[#C9A96E]/15 text-[#F5F1E8] text-[10.5px] uppercase tracking-[0.14em] inline-flex items-center justify-center gap-1.5"
              >
                <ExternalLink className="w-3.5 h-3.5 text-[#C9A96E]" />
                <span>Google Profile</span>
              </a>
              <a
                href={business.googleMapsDirectionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="h-11 px-4 rounded-full border border-[#D8CBB8]/25 bg-[#0B0D0F]/70 hover:border-[#C9A96E]/45 text-[#F5F1E8] text-[10.5px] uppercase tracking-[0.14em] inline-flex items-center justify-center gap-1.5"
              >
                <Navigation className="w-3.5 h-3.5 text-[#C9A96E]" />
                <span>Google Maps</span>
              </a>
            </div>

            {/* Verified Studio Photos Slot */}
            {business.studioPhotos?.length > 0 && (
              <div className="pt-2">
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#C9A96E] mb-2">
                  Verified Business Photographs
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {business.studioPhotos.map((photo, idx) => (
                    <img
                      key={idx}
                      src={photo.src}
                      alt={photo.alt || business.brandName}
                      loading="lazy"
                      className="w-full aspect-square object-cover rounded-xl border border-[#C9A96E]/20"
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Honest Profile Verification Note */}
            {business.verification?.showTransparencyNotes && (
              <div className="mt-1 rounded-2xl border border-[#C9A96E]/20 bg-[#0B0D0F]/75 p-3.5 flex gap-2.5">
                <ShieldAlert className="w-4 h-4 text-[#C9A96E] shrink-0 mt-0.5" />
                <p className="text-[10.5px] leading-relaxed text-[#D8CBB8]/72">
                  <strong className="text-[#F5F1E8]/90 font-medium">
                    Verification Status:
                  </strong>{' '}
                  {business.verification.profileAccessStatus} All fields can be updated inside{' '}
                  <code className="text-[#C9A96E]">src/config/business.json</code>.
                </p>
              </div>
            )}
          </div>
        </Reveal>
      </section>

      {/* Consultation Enquiry Form (Zero DB — opens WhatsApp directly) */}
      <section className="px-4 py-6">
        <div className="gold-hairline mb-8" />
        <Reveal>
          <div className="rounded-3xl border border-[#C9A96E]/24 bg-[#14171B]/90 p-5">
            <EnquiryFormContent />
          </div>
        </Reveal>
      </section>

      {/* Minimal Luxury Footer */}
      <footer className="px-5 pt-4 pb-6 text-center flex flex-col gap-2">
        <span className="font-serif text-[20px] text-[#F5F1E8]">
          {business.brandName}
        </span>
        <span className="text-[10px] uppercase tracking-[0.22em] text-[#C9A96E]/80">
          {business.industry} · {business.phoneDisplay}
        </span>
        <p className="text-[10px] text-[#D8CBB8]/45 leading-relaxed mt-1">
          © {new Date().getFullYear()} {business.brandName}. Static showcase website — no personal data is stored on any server.
        </p>
      </footer>
    </main>
  );
}
