import React, { useState } from 'react';
import { MessageCircle, ExternalLink, X, Check } from 'lucide-react';
import servicesConfig from '../config/services.json';
import { buildEnquiryWhatsappMessage, buildWhatsappUrl } from '../lib/whatsapp';

const PROPERTY_TYPES = [
  '2 BHK Apartment',
  '3 BHK Apartment',
  '4+ BHK / Penthouse',
  'Independent Villa',
  'Single Room Upgrade',
  'Home Office / Commercial'
];

export function EnquiryFormContent({ preselectedService = '', compact = false, onClose }) {
  const [form, setForm] = useState({
    name: '',
    propertyType: '',
    services: preselectedService ? [preselectedService] : [],
    location: '',
    budget: '',
    preferredDate: '',
    notes: ''
  });
  const [error, setError] = useState('');

  const toggleService = (title) => {
    setForm((prev) => ({
      ...prev,
      services: prev.services.includes(title)
        ? prev.services.filter((s) => s !== title)
        : [...prev.services, title]
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setError('Please enter your name to prepare the WhatsApp message.');
      return;
    }
    if (!form.location.trim()) {
      setError('Please enter your property location or area.');
      return;
    }
    setError('');
    const message = buildEnquiryWhatsappMessage(form);
    const url = buildWhatsappUrl(message);
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[10px] uppercase tracking-[0.24em] text-[#C9A96E]">
            Direct WhatsApp Consultation
          </p>
          <h3 className={`font-serif text-[#F5F1E8] mt-1 ${compact ? 'text-2xl' : 'text-[26px] leading-tight'}`}>
            Share Your Brief
          </h3>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close consultation form"
            className="w-9 h-9 rounded-full border border-[#C9A96E]/30 flex items-center justify-center text-[#D8CBB8] hover:text-[#F5F1E8] hover:border-[#C9A96E] transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <p className="text-[12px] leading-relaxed text-[#D8CBB8]/78">
        No data is saved on any server or database. Clicking <strong className="text-[#F5F1E8] font-medium">Send Enquiry</strong> opens WhatsApp with your pre-filled message so you can review and send it directly.
      </p>

      <label className="flex flex-col gap-1.5">
        <span className="text-[11px] uppercase tracking-[0.16em] text-[#D8CBB8]/85">
          Your Name <span className="text-[#C9A96E]">*</span>
        </span>
        <input
          type="text"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          placeholder="e.g. Ananya Rao"
          className="w-full h-11 rounded-xl bg-[#14171B] border border-[#C9A96E]/22 px-3.5 text-[14px] text-[#F5F1E8] placeholder:text-[#D8CBB8]/35 focus:outline-none focus:border-[#C9A96E]"
        />
      </label>

      <label className="flex flex-col gap-1.5">
        <span className="text-[11px] uppercase tracking-[0.16em] text-[#D8CBB8]/85">
          Property Type
        </span>
        <select
          value={form.propertyType}
          onChange={(e) => setForm({ ...form, propertyType: e.target.value })}
          className="w-full h-11 rounded-xl bg-[#14171B] border border-[#C9A96E]/22 px-3.5 text-[14px] text-[#F5F1E8] focus:outline-none focus:border-[#C9A96E]"
        >
          <option value="">Select property type</option>
          {PROPERTY_TYPES.map((pt) => (
            <option key={pt} value={pt}>
              {pt}
            </option>
          ))}
        </select>
      </label>

      <div className="flex flex-col gap-2">
        <span className="text-[11px] uppercase tracking-[0.16em] text-[#D8CBB8]/85">
          Required Interior Services
        </span>
        <div className="flex flex-wrap gap-2">
          {servicesConfig.items.map((srv) => {
            const selected = form.services.includes(srv.title);
            return (
              <button
                key={srv.id}
                type="button"
                onClick={() => toggleService(srv.title)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] border transition-colors ${
                  selected
                    ? 'bg-[#C9A96E] border-[#C9A96E] text-[#0B0D0F] font-semibold'
                    : 'bg-[#14171B] border-[#C9A96E]/22 text-[#D8CBB8]/85 hover:border-[#C9A96E]/55'
                }`}
              >
                {selected && <Check className="w-3 h-3" strokeWidth={2.5} />}
                <span>{srv.title}</span>
              </button>
            );
          })}
        </div>
      </div>

      <label className="flex flex-col gap-1.5">
        <span className="text-[11px] uppercase tracking-[0.16em] text-[#D8CBB8]/85">
          Location / Area <span className="text-[#C9A96E]">*</span>
        </span>
        <input
          type="text"
          value={form.location}
          onChange={(e) => setForm({ ...form, location: e.target.value })}
          placeholder="City, neighbourhood or apartment name"
          className="w-full h-11 rounded-xl bg-[#14171B] border border-[#C9A96E]/22 px-3.5 text-[14px] text-[#F5F1E8] placeholder:text-[#D8CBB8]/35 focus:outline-none focus:border-[#C9A96E]"
        />
      </label>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <label className="flex flex-col gap-1.5">
          <span className="text-[11px] uppercase tracking-[0.16em] text-[#D8CBB8]/85">
            Budget <span className="text-[#D8CBB8]/45 normal-case">(optional)</span>
          </span>
          <input
            type="text"
            value={form.budget}
            onChange={(e) => setForm({ ...form, budget: e.target.value })}
            placeholder="e.g. ₹8L – ₹15L"
            className="w-full h-11 rounded-xl bg-[#14171B] border border-[#C9A96E]/22 px-3.5 text-[14px] text-[#F5F1E8] placeholder:text-[#D8CBB8]/35 focus:outline-none focus:border-[#C9A96E]"
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-[11px] uppercase tracking-[0.16em] text-[#D8CBB8]/85">
            Consultation Date <span className="text-[#D8CBB8]/45 normal-case">(optional)</span>
          </span>
          <input
            type="date"
            value={form.preferredDate}
            onChange={(e) => setForm({ ...form, preferredDate: e.target.value })}
            className="w-full h-11 rounded-xl bg-[#14171B] border border-[#C9A96E]/22 px-3.5 text-[14px] text-[#F5F1E8] focus:outline-none focus:border-[#C9A96E] [color-scheme:dark]"
          />
        </label>
      </div>

      {error && (
        <p role="alert" className="text-[12px] text-amber-300 bg-amber-950/35 border border-amber-500/35 rounded-xl px-3 py-2">
          {error}
        </p>
      )}

      <button
        type="submit"
        className="mt-1 w-full h-12 rounded-full bg-[#C9A96E] hover:bg-[#DFC798] active:scale-[0.98] text-[#0B0D0F] font-semibold text-[12px] uppercase tracking-[0.18em] inline-flex items-center justify-center gap-2 transition-all shadow-[0_10px_28px_rgba(201,169,110,0.28)]"
      >
        <MessageCircle className="w-4 h-4" strokeWidth={2.2} />
        <span>Send Enquiry on WhatsApp</span>
        <ExternalLink className="w-3.5 h-3.5 opacity-75" />
      </button>

      <p className="text-[10.5px] text-center text-[#D8CBB8]/55 leading-relaxed">
        Opens WhatsApp directly · You review and send the message yourself.
      </p>
    </form>
  );
}

export default function EnquiryFormModal({ open, onClose, preselectedService = '' }) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Consultation Enquiry"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[430px] max-h-[88dvh] overflow-y-auto bg-[#0B0D0F] border border-[#C9A96E]/30 rounded-t-[28px] sm:rounded-[28px] p-5 pb-8 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1 rounded-full bg-[#D8CBB8]/25 mx-auto mb-4 sm:hidden" />
        <EnquiryFormContent preselectedService={preselectedService} compact onClose={onClose} />
      </div>
    </div>
  );
}
