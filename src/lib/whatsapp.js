import business from '../config/business.json';

export function buildWhatsappUrl(customMessage) {
  const text = (customMessage && customMessage.trim()) || business.defaultWhatsappMessage;
  const encoded = encodeURIComponent(text);
  return `${business.whatsappBaseUrl}?text=${encoded}`;
}

export function buildEnquiryWhatsappMessage(form) {
  const lines = [
    `Hello ${business.brandName},`,
    `I would like to request an interior design consultation.`
  ];

  if (form.name?.trim()) {
    lines.push(`Name: ${form.name.trim()}`);
  }
  if (form.propertyType?.trim()) {
    lines.push(`Property Type: ${form.propertyType.trim()}`);
  }
  if (form.services?.length) {
    lines.push(`Required Services: ${form.services.join(', ')}`);
  }
  if (form.location?.trim()) {
    lines.push(`Location: ${form.location.trim()}`);
  }
  if (form.budget?.trim()) {
    lines.push(`Approximate Budget: ${form.budget.trim()}`);
  }
  if (form.preferredDate?.trim()) {
    lines.push(`Preferred Consultation Date: ${form.preferredDate.trim()}`);
  }
  if (form.notes?.trim()) {
    lines.push(`Notes: ${form.notes.trim()}`);
  }

  lines.push(`Please share more details and confirm availability.`);
  return lines.join('\n');
}

export function buildTelUrl() {
  return `tel:${business.phoneE164}`;
}
