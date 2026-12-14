'use client';
import { MessageCircle } from 'lucide-react';
import { useSite } from './SiteContext';

export function WhatsAppButton() {
  const { t, settings } = useSite();
  if (!settings.whatsapp) return null;
  const text = encodeURIComponent(t('Hello, I want to ask about Mewati Ghee.', 'नमस्ते, मुझे मेवाती घी के बारे में पूछना है।'));
  return (
    <a href={`https://wa.me/91${settings.whatsapp}?text=${text}`} target="_blank" rel="noopener noreferrer"
      className="fixed bottom-5 left-5 z-30 inline-flex items-center gap-2 h-12 w-12 sm:w-auto justify-center sm:px-4 rounded-full bg-[#14703C] text-white text-sm font-semibold shadow-lg">
      <MessageCircle className="w-5 h-5" aria-hidden="true" /> <span className="sr-only sm:not-sr-only">{t('Ask on WhatsApp', 'WhatsApp पर पूछें')}</span>
    </a>
  );
}
