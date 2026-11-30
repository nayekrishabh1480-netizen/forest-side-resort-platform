import type { ReactNode } from 'react';
import { MessageCircle } from 'lucide-react';
import { buildWhatsAppUrl, generalWhatsAppMessage, isWhatsAppConfigured } from '../../utils/whatsapp';

export function WhatsAppLink({
  children = 'WhatsApp enquiry',
  message = generalWhatsAppMessage,
  contactNumber,
  className = '',
}: {
  children?: ReactNode;
  message?: string | (() => string);
  contactNumber?: string | null;
  className?: string;
}) {
  const configured = isWhatsAppConfigured() || Boolean(contactNumber && buildWhatsAppUrl(generalWhatsAppMessage, contactNumber));
  if (!configured) return null;

  const initial = buildWhatsAppUrl(
    typeof message === 'string' ? message : generalWhatsAppMessage,
    contactNumber ?? undefined,
  );
  if (!initial) return null;

  return (
    <a
      className={className}
      href={initial}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(event) => {
        const value = typeof message === 'function' ? message() : message;
        const url = buildWhatsAppUrl(value, contactNumber ?? undefined);
        if (!url) {
          event.preventDefault();
          return;
        }
        event.currentTarget.href = url;
      }}
    >
      <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </a>
  );
}
