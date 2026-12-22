import React, { useState } from 'react';
import { MessageCircle, ChevronDown, ChevronUp, Info, ClipboardList } from 'lucide-react';
import servicesConfig from '../config/services.json';
import AssetBadge from '../components/AssetBadge';
import EnquiryFormModal from '../components/EnquiryFormModal';
import Reveal from '../components/Reveal';
import { buildWhatsappUrl } from '../lib/whatsapp';

export default function ServicesPage() {
  const [expandedId, setExpandedId] = useState(servicesConfig.items[0]?.id || null);
  const [modalService, setModalService] = useState(null);

  return (
    <main className="flex-1 flex flex-col bg-[#0B0D0F] pt-[78px] pb-[92px]">
      <section className="px-4 pb-5">
        <p className="text-[10px] uppercase tracking-[0.28em] text-[#C9A96E]">
          Tailored Design Disciplines
        </p>
        <h1 className="font-serif text-[36px] leading-[1.06] text-[#F5F1E8] mt-1.5">
          Interior Services
        </h1>
        <p className="text-[13px] leading-relaxed text-[#D8CBB8]/80 mt-2.5">
          From space planning and 3D concepts to custom joinery and lighting — enquire directly on WhatsApp to confirm availability and pricing for your project.
        </p>

        <div className="mt-4 rounded-2xl border border-[#C9A96E]/25 bg-[#14171B]/90 p-3.5 flex gap-2.5">
          <Info className="w-4 h-4 text-[#C9A96E] shrink-0 mt-0.5" />
          <p className="text-[11px] leading-relaxed text-[#D8CBB8]/82">
            {servicesConfig.confirmationNote}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalService('')}
          className="mt-4 w-full h-11 rounded-full border border-[#C9A96E]/55 bg-[#C9A96E]/10 hover:bg-[#C9A96E]/20 text-[#F5F1E8] text-[11px] uppercase tracking-[0.16em] inline-flex items-center justify-center gap-2 transition-colors"
        >
          <ClipboardList className="w-4 h-4 text-[#C9A96E]" />
          <span>Open Consultation Enquiry Form</span>
        </button>
      </section>

      <section className="px-4 flex flex-col gap-4">
        {servicesConfig.items.map((service, idx) => {
          const isOpen = expandedId === service.id;
          return (
            <Reveal key={service.id} delay={(idx % 3) * 50}>
              <article className="rounded-3xl overflow-hidden border border-[#C9A96E]/18 bg-[#14171B] shadow-lg">
                <div className="relative aspect-[16/11] w-full overflow-hidden">
                  <img
                    src={service.image}
                    alt={service.title}
                    loading={idx < 2 ? 'eager' : 'lazy'}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B0D0F] via-[#0B0D0F]/25 to-transparent" />
                  <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                    {!service.isConfirmed && (
                      <AssetBadge variant="unconfirmed_service" compact />
                    )}
                    <AssetBadge variant="ai_concept" compact />
                  </div>
                  <div className="absolute inset-x-4 bottom-3">
                    <p className="text-[9.5px] uppercase tracking-[0.22em] text-[#C9A96E]">
                      {String(idx + 1).padStart(2, '0')} · {service.subtitle}
                    </p>
                    <h2 className="font-serif text-[25px] leading-tight text-[#F5F1E8]">
                      {service.title}
                    </h2>
                  </div>
                </div>

                <div className="p-4 flex flex-col gap-3">
                  <p className="text-[12.5px] leading-relaxed text-[#D8CBB8]/82">
                    {service.description}
                  </p>

                  <button
                    type="button"
                    onClick={() => setExpandedId(isOpen ? null : service.id)}
                    aria-expanded={isOpen}
                    className="flex items-center justify-between py-2 border-y border-[#C9A96E]/15 text-[10.5px] uppercase tracking-[0.18em] text-[#C9A96E]"
                  >
                    <span>Key Scope Highlights</span>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </button>

                  {isOpen && (
                    <ul className="flex flex-col gap-1.5 pl-1">
                      {service.deliverables.map((item) => (
                        <li
                          key={item}
                          className="text-[12px] text-[#F5F1E8]/88 flex items-center gap-2"
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-[#C9A96E] shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setModalService(service.title)}
                      className="h-10 px-3.5 rounded-full border border-[#C9A96E]/35 bg-[#0B0D0F]/60 text-[#F5F1E8] text-[10px] uppercase tracking-[0.14em]"
                    >
                      Custom Brief
                    </button>
                    <a
                      href={buildWhatsappUrl(service.whatsappMessage)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 h-10 px-3 rounded-full bg-[#C9A96E] hover:bg-[#DFC798] text-[#0B0D0F] font-semibold text-[10px] uppercase tracking-[0.14em] inline-flex items-center justify-center gap-1.5"
                    >
                      <MessageCircle className="w-3.5 h-3.5" strokeWidth={2.2} />
                      <span>WhatsApp Enquiry</span>
                    </a>
                  </div>
                </div>
              </article>
            </Reveal>
          );
        })}
      </section>

      <EnquiryFormModal
        open={modalService !== null}
        preselectedService={modalService || ''}
        onClose={() => setModalService(null)}
      />
    </main>
  );
}
