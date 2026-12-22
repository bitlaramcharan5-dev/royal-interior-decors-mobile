import React, { useEffect, useState } from 'react';
import { Images, MessageCircle, Eye, Info, Sparkles, X } from 'lucide-react';
import portfolioConfig from '../config/portfolio.json';
import AssetBadge from '../components/AssetBadge';
import SwipeGallery from '../components/SwipeGallery';
import ConceptLookbook from '../components/ConceptLookbook';
import BeforeAfterSlider from '../components/BeforeAfterSlider';
import Reveal from '../components/Reveal';
import { buildWhatsappUrl } from '../lib/whatsapp';

const FILTERS = [
  { id: 'all', label: 'All Spaces' },
  { id: 'ai_concept', label: 'Concept Designs' },
  { id: 'verified_project', label: 'Completed Projects' }
];

export default function PortfolioPage({ initialTourRoomId = 'entrance' }) {
  const [filter, setFilter] = useState('all');
  const [galleryCategory, setGalleryCategory] = useState(null);
  const [selectedConcept, setSelectedConcept] = useState(null);
  const [tourRoomId, setTourRoomId] = useState(initialTourRoomId || 'entrance');

  useEffect(() => {
    if (initialTourRoomId) setTourRoomId(initialTourRoomId);
  }, [initialTourRoomId]);

  const categories = portfolioConfig.categories.filter((cat) => {
    if (filter === 'all') return true;
    if (filter === 'verified_project') return Boolean(cat.isVerifiedProject);
    return !cat.isVerifiedProject;
  });

  const verifiedCount = portfolioConfig.categories.filter((c) => c.isVerifiedProject).length;

  const scrollToTour = (roomId) => {
    if (roomId) setTourRoomId(roomId);
    const el = document.getElementById('interior-tour');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <main className="flex-1 flex flex-col bg-[#0B0D0F] pt-[78px] pb-[92px]">
      {/* Page Intro */}
      <section className="px-4 pb-5">
        <p className="text-[10px] uppercase tracking-[0.28em] text-[#C9A96E]">
          Curated Archive · 12 Categories
        </p>
        <h1 className="font-serif text-[36px] leading-[1.06] text-[#F5F1E8] mt-1.5">
          Interior Portfolio
        </h1>
        <p className="text-[13px] leading-relaxed text-[#D8CBB8]/80 mt-2.5">
          Browse room-by-room concept photography, swipe full-screen galleries, step through the 10-room portrait lookbook, and drag the before-and-after transformation.
        </p>

        {/* Honest Origin Notice */}
        <div className="mt-4 rounded-2xl border border-[#C9A96E]/25 bg-[#14171B]/90 p-3.5 flex gap-2.5">
          <Info className="w-4 h-4 text-[#C9A96E] shrink-0 mt-0.5" />
          <p className="text-[11px] leading-relaxed text-[#D8CBB8]/82">
            {portfolioConfig.notice}
          </p>
        </div>

        {/* Filter Chips */}
        <div className="mt-4 flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {FILTERS.map((f) => {
            const active = filter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                className={`px-3.5 py-2 rounded-full text-[10.5px] uppercase tracking-[0.14em] border transition-colors shrink-0 ${
                  active
                    ? 'bg-[#C9A96E] border-[#C9A96E] text-[#0B0D0F] font-semibold'
                    : 'bg-[#14171B] border-[#C9A96E]/22 text-[#D8CBB8]/80 hover:border-[#C9A96E]/55'
                }`}
              >
                {f.label}
                {f.id === 'verified_project' && (
                  <span className="ml-1.5 opacity-75">({verifiedCount})</span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Portfolio Categories Grid */}
      <section className="px-4 pb-10">
        {categories.length === 0 ? (
          <div className="rounded-2xl border border-[#C9A96E]/22 bg-[#14171B] p-6 text-center flex flex-col items-center gap-3">
            <Sparkles className="w-6 h-6 text-[#C9A96E]" />
            <h2 className="font-serif text-[24px] text-[#F5F1E8]">
              Verified Project Photos Pending
            </h2>
            <p className="text-[12.5px] text-[#D8CBB8]/78 leading-relaxed">
              No actual completed site photographs have been uploaded yet. Request recent completed work photos directly on WhatsApp, or explore our conceptual interior designs.
            </p>
            <div className="flex flex-wrap gap-2 justify-center mt-1">
              <button
                type="button"
                onClick={() => setFilter('ai_concept')}
                className="h-10 px-4 rounded-full border border-[#C9A96E]/45 text-[10.5px] uppercase tracking-[0.14em] text-[#F5F1E8]"
              >
                View Concept Designs
              </button>
              <a
                href={buildWhatsappUrl(
                  'Hello, could you please share actual photographs of your recently completed interior projects?'
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="h-10 px-4 rounded-full bg-[#C9A96E] text-[#0B0D0F] font-semibold text-[10.5px] uppercase tracking-[0.14em] inline-flex items-center gap-1.5"
              >
                <MessageCircle className="w-3.5 h-3.5" strokeWidth={2.2} />
                <span>Request Photos</span>
              </a>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-5">
            {categories.map((cat, idx) => (
              <Reveal key={cat.id} delay={(idx % 3) * 60}>
                <article className="rounded-3xl overflow-hidden border border-[#C9A96E]/18 bg-[#14171B] shadow-xl">
                  <button
                    type="button"
                    onClick={() => setGalleryCategory(cat)}
                    className="relative block w-full aspect-[4/5] overflow-hidden text-left group focus:outline-none"
                    aria-label={`Open ${cat.title} gallery`}
                  >
                    <img
                      src={cat.coverImage}
                      alt={`${cat.title} — ${cat.subtitle}`}
                      loading={idx < 2 ? 'eager' : 'lazy'}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0B0D0F] via-[#0B0D0F]/18 to-transparent" />
                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                      <AssetBadge
                        variant={
                          cat.isVerifiedProject
                            ? 'verified_project'
                            : cat.mediaOrigin === 'reference_concept'
                            ? 'reference_concept'
                            : 'ai_concept'
                        }
                        compact
                      />
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#0B0D0F]/72 backdrop-blur-md text-[9px] uppercase tracking-[0.14em] text-[#F5F1E8]">
                        <Images className="w-3 h-3 text-[#C9A96E]" />
                        <span>{cat.gallery.length}</span>
                      </span>
                    </div>
                    <div className="absolute inset-x-4 bottom-4">
                      <p className="text-[10px] uppercase tracking-[0.22em] text-[#C9A96E]">
                        {cat.subtitle}
                      </p>
                      <h2 className="font-serif text-[28px] leading-tight text-[#F5F1E8] mt-0.5">
                        {cat.title}
                      </h2>
                    </div>
                  </button>

                  <div className="p-4 flex flex-col gap-3">
                    <p className="text-[12.5px] leading-relaxed text-[#D8CBB8]/82">
                      {cat.description}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {cat.highlights.map((h) => (
                        <span
                          key={h}
                          className="text-[10px] px-2.5 py-1 rounded-full bg-[#0B0D0F]/65 border border-[#D8CBB8]/14 text-[#D8CBB8]/82"
                        >
                          {h}
                        </span>
                      ))}
                    </div>
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setGalleryCategory(cat)}
                        className="h-10 px-3.5 rounded-full border border-[#C9A96E]/35 bg-[#0B0D0F]/55 text-[#F5F1E8] text-[10px] uppercase tracking-[0.14em] inline-flex items-center gap-1.5"
                      >
                        <Images className="w-3.5 h-3.5 text-[#C9A96E]" />
                        <span>Gallery</span>
                      </button>
                      {cat.tourRoomId && (
                        <button
                          type="button"
                          onClick={() => scrollToTour(cat.tourRoomId)}
                          className="h-10 px-3.5 rounded-full border border-[#C9A96E]/35 bg-[#0B0D0F]/55 text-[#F5F1E8] text-[10px] uppercase tracking-[0.14em] inline-flex items-center gap-1.5"
                        >
                          <Eye className="w-3.5 h-3.5 text-[#C9A96E]" />
                          <span>Lookbook</span>
                        </button>
                      )}
                      <a
                        href={buildWhatsappUrl(cat.whatsappMessage)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 h-10 px-3 rounded-full bg-[#C9A96E] hover:bg-[#DFC798] text-[#0B0D0F] font-semibold text-[10px] uppercase tracking-[0.14em] inline-flex items-center justify-center gap-1.5"
                      >
                        <MessageCircle className="w-3.5 h-3.5" strokeWidth={2.2} />
                        <span>Enquire</span>
                      </a>
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        )}
      </section>

      {/* Gold Divider */}
      <div className="px-4 my-4">
        <div className="gold-hairline" />
      </div>

      {/* Extended Concept Inspiration Grid (11 additional curated portrait concept photos) */}
      <section className="px-4 py-8 flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <p className="text-[10px] uppercase tracking-[0.26em] text-[#C9A96E]">
            Extended Moodboard · +{portfolioConfig.extendedConcepts.length} Photos
          </p>
          <h2 className="font-serif text-[30px] leading-tight text-[#F5F1E8]">
            More Concept Photography
          </h2>
          <p className="text-[12.5px] leading-relaxed text-[#D8CBB8]/78">
            Curated architectural inspiration photographs aligned with our warm obsidian, ivory, walnut, and champagne gold palette. Tap any photo to inspect full-screen.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {portfolioConfig.extendedConcepts.map((item, idx) => (
            <Reveal key={item.id} delay={(idx % 4) * 45}>
              <button
                type="button"
                onClick={() => setSelectedConcept(item)}
                className="relative block w-full aspect-[3/4] rounded-2xl overflow-hidden border border-[#C9A96E]/20 bg-[#14171B] text-left group focus:outline-none focus-visible:ring-1 focus-visible:ring-[#C9A96E]"
                aria-label={`View ${item.title} concept photo`}
              >
                <img
                  src={item.thumb}
                  alt={item.title}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B0D0F]/92 via-[#0B0D0F]/15 to-transparent" />
                <div className="absolute top-2 left-2">
                  <AssetBadge variant="reference_concept" compact />
                </div>
                <div className="absolute inset-x-2.5 bottom-2.5">
                  <p className="font-serif text-[17px] leading-tight text-[#F5F1E8]">
                    {item.title}
                  </p>
                </div>
              </button>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Gold Divider */}
      <div className="px-4 my-4">
        <div className="gold-hairline" />
      </div>

      {/* 10-Room Portrait Concept Photo Lookbook */}
      <section className="py-8">
        <ConceptLookbook selectedRoomId={tourRoomId} onRoomChange={setTourRoomId} />
      </section>

      {/* Gold Divider */}
      <div className="px-4 my-4">
        <div className="gold-hairline" />
      </div>

      {/* Interactive Before-and-After Experience */}
      <section className="py-8">
        <BeforeAfterSlider
          beforeImage={portfolioConfig.beforeAfter.beforeImage}
          afterImage={portfolioConfig.beforeAfter.afterImage}
          beforeLabel={portfolioConfig.beforeAfter.beforeLabel}
          afterLabel={portfolioConfig.beforeAfter.afterLabel}
          title={portfolioConfig.beforeAfter.title}
          subtitle={portfolioConfig.beforeAfter.subtitle}
          isVerifiedProject={portfolioConfig.beforeAfter.isVerifiedProject}
        />
      </section>

      {/* Fullscreen Swipeable Gallery Modal */}
      <SwipeGallery
        category={galleryCategory}
        onClose={() => setGalleryCategory(null)}
        onOpenTour={(roomId) => scrollToTour(roomId)}
      />

      {/* Fullscreen Extended Concept Photo Modal */}
      {selectedConcept && (
        <div
          className="fixed inset-0 z-[80] bg-black/95 flex items-center justify-center p-3"
          role="dialog"
          aria-modal="true"
          aria-label={`${selectedConcept.title} concept photo`}
          onClick={() => setSelectedConcept(null)}
        >
          <div
            className="relative w-full max-w-[430px] max-h-[94dvh] flex flex-col gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2 text-[#F5F1E8]">
              <div className="min-w-0">
                <AssetBadge variant="reference_concept" compact />
                <p className="font-serif text-[23px] leading-tight mt-1 truncate">
                  {selectedConcept.title}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedConcept(null)}
                aria-label="Close concept photo"
                className="w-10 h-10 rounded-full border border-[#C9A96E]/40 flex items-center justify-center text-[#F5F1E8] shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <img
              src={selectedConcept.src}
              alt={selectedConcept.caption}
              className="max-h-[72dvh] w-full rounded-2xl border border-[#C9A96E]/25 object-cover"
            />
            <p className="text-[12px] text-[#D8CBB8]/85 leading-relaxed">
              {selectedConcept.caption}
            </p>
            <a
              href={buildWhatsappUrl(selectedConcept.whatsappMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full h-11 rounded-full bg-[#C9A96E] hover:bg-[#DFC798] text-[#0B0D0F] font-semibold text-[11px] uppercase tracking-[0.16em] inline-flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4" strokeWidth={2.2} />
              <span>Enquire About This Look</span>
            </a>
          </div>
        </div>
      )}
    </main>
  );
}
