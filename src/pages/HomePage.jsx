import React from 'react';
import { ArrowRight, MessageCircle, Camera, Sparkles } from 'lucide-react';
import TransformCanvas from '../components/TransformCanvas';
import BeforeAfterSlider from '../components/BeforeAfterSlider';
import Reveal from '../components/Reveal';
import business from '../config/business.json';
import portfolioConfig from '../config/portfolio.json';
import transformConfig from '../config/transform.json';
import { buildWhatsappUrl } from '../lib/whatsapp';

export default function HomePage({ onNavigate, onOpenTour }) {
  const featured = portfolioConfig.categories.slice(0, 8);

  return (
    <main className="flex-1 flex flex-col bg-[#0B0D0F] pb-[78px]">
      {/* Scroll-controlled 6-Stage Transformation */}
      <TransformCanvas />

      {/* Narrative Transition & Signature Preview */}
      <section className="relative px-5 pt-14 pb-10 bg-gradient-to-b from-[#0B0D0F] via-[#0F1216] to-[#0B0D0F]">
        <div className="gold-hairline mb-10" />
        <Reveal>
          <p className="text-[10px] uppercase tracking-[0.28em] text-[#C9A96E]">
            {business.brandName} · Philosophy
          </p>
          <h2 className="font-serif text-[32px] leading-[1.12] text-[#F5F1E8] mt-2">
            Warm minimalism shaped for Indian residences.
          </h2>
          <p className="text-[13.5px] leading-[1.7] text-[#D8CBB8]/82 mt-3">
            {business.designPhilosophy}
          </p>
        </Reveal>

        <Reveal delay={100} className="mt-6 grid grid-cols-3 gap-2.5">
          {[
            { num: '06', label: 'Transform Stages' },
            { num: '12', label: 'Interior Spaces' },
            { num: '24', label: 'Concept Photos' }
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-[#C9A96E]/20 bg-[#14171B]/80 px-2.5 py-3.5 text-center"
            >
              <span className="font-serif text-[26px] leading-none text-[#C9A96E]">
                {stat.num}
              </span>
              <span className="block text-[9px] uppercase tracking-[0.14em] text-[#D8CBB8]/72 mt-1.5 leading-snug">
                {stat.label}
              </span>
            </div>
          ))}
        </Reveal>

        <Reveal delay={150} className="mt-6 text-[10.5px] text-[#D8CBB8]/58 leading-relaxed border-l-2 border-[#C9A96E]/45 pl-3">
          {transformConfig.disclaimer}
        </Reveal>
      </section>

      {/* Curated Portfolio Teaser Rail */}
      <section className="py-8 flex flex-col gap-4">
        <div className="px-5 flex items-end justify-between gap-3">
          <div>
            <p className="text-[10px] uppercase tracking-[0.26em] text-[#C9A96E]">
              Curated Concepts
            </p>
            <h2 className="font-serif text-[28px] leading-tight text-[#F5F1E8] mt-1">
              Explore Every Space
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('portfolio')}
            className="text-[10.5px] uppercase tracking-[0.16em] text-[#C9A96E] inline-flex items-center gap-1 pb-1 shrink-0"
          >
            <span>All 12</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex gap-3 overflow-x-auto no-scrollbar px-5 pb-2 snap-x">
          {featured.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => onNavigate('portfolio')}
              className="snap-start shrink-0 w-[190px] text-left group focus:outline-none"
            >
              <div className="relative aspect-[3/4] rounded-2xl overflow-hidden border border-[#C9A96E]/18 bg-[#14171B]">
                <img
                  src={cat.coverThumb}
                  alt={cat.title}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B0D0F]/90 via-transparent to-transparent" />
                <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#0B0D0F]/75 backdrop-blur-md border border-[#C9A96E]/35 text-[8px] uppercase tracking-[0.14em] text-[#C9A96E]">
                  <Sparkles className="w-2.5 h-2.5" />
                  <span>Concept</span>
                </span>
                <div className="absolute inset-x-3 bottom-3">
                  <p className="font-serif text-[20px] leading-tight text-[#F5F1E8]">
                    {cat.title}
                  </p>
                  <p className="text-[10.5px] text-[#D8CBB8]/75 mt-0.5 truncate">
                    {cat.subtitle}
                  </p>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Interactive Before & After Preview */}
      <section className="py-10">
        <Reveal>
          <BeforeAfterSlider
            beforeImage={portfolioConfig.beforeAfter.beforeImage}
            afterImage={portfolioConfig.beforeAfter.afterImage}
            beforeLabel={portfolioConfig.beforeAfter.beforeLabel}
            afterLabel={portfolioConfig.beforeAfter.afterLabel}
            title={portfolioConfig.beforeAfter.title}
            subtitle={portfolioConfig.beforeAfter.subtitle}
            isVerifiedProject={portfolioConfig.beforeAfter.isVerifiedProject}
            compact
          />
        </Reveal>
      </section>

      {/* Cinematic Tour Callout Card */}
      <section className="px-4 py-6">
        <Reveal>
          <div className="relative rounded-3xl overflow-hidden border border-[#C9A96E]/28 bg-[#14171B] p-6">
            <img
              src="/media/portfolio/tour-01-entrance-480.webp"
              alt="Entrance foyer preview"
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover opacity-28"
            />
            <div className="relative z-10 flex flex-col gap-3">
              <span className="text-[10px] uppercase tracking-[0.26em] text-[#C9A96E]">
                10-Room Concept Lookbook
              </span>
              <h3 className="font-serif text-[30px] leading-[1.1] text-[#F5F1E8]">
                Explore a 10-room portrait interior gallery.
              </h3>
              <p className="text-[12.5px] text-[#D8CBB8]/85 leading-relaxed">
                From the fluted walnut entrance to the twilight balcony lounge — browse curated concept photography room by room.
              </p>
              <button
                type="button"
                onClick={() => {
                  onOpenTour?.('entrance');
                  onNavigate('portfolio', '#interior-tour');
                }}
                className="mt-2 self-start h-11 px-5 rounded-full bg-[#F5F1E8] text-[#0B0D0F] font-semibold text-[11px] uppercase tracking-[0.16em] inline-flex items-center gap-2 hover:bg-[#C9A96E] transition-colors"
              >
                <Camera className="w-3.5 h-3.5" />
                <span>Open Concept Lookbook</span>
              </button>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Final Conversion CTA */}
      <section className="px-5 pt-8 pb-10 text-center">
        <div className="gold-hairline mb-10" />
        <Reveal>
          <p className="text-[10px] uppercase tracking-[0.28em] text-[#C9A96E]">
            Private Consultation
          </p>
          <h2 className="font-serif text-[34px] leading-[1.08] text-[#F5F1E8] mt-2">
            Begin Your Transformation
          </h2>
          <p className="text-[13px] text-[#D8CBB8]/78 leading-relaxed mt-3 max-w-[300px] mx-auto">
            Connect directly on WhatsApp to discuss floor plans, materials, timelines, and bespoke design possibilities.
          </p>
          <a
            href={buildWhatsappUrl(transformConfig.finalCtaWhatsappMessage)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 w-full h-12 rounded-full bg-[#C9A96E] hover:bg-[#DFC798] text-[#0B0D0F] font-semibold text-[12px] uppercase tracking-[0.18em] inline-flex items-center justify-center gap-2 shadow-[0_12px_32px_rgba(201,169,110,0.28)]"
          >
            <MessageCircle className="w-4 h-4" strokeWidth={2.2} />
            <span>{transformConfig.finalCtaLabel}</span>
          </a>
          <p className="mt-4 text-[11px] tracking-[0.18em] text-[#D8CBB8]/65">
            {business.phoneDisplay}
          </p>
        </Reveal>
      </section>
    </main>
  );
}
