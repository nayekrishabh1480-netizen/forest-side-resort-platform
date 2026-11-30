import type { ReactNode } from 'react';
import { SiteHeader } from './SiteHeader';
import { SiteFooter } from './SiteFooter';
import { WhatsAppLink } from './WhatsAppButton';

export function PageShell({
  children,
  transparentHeader = false,
}: {
  children: ReactNode;
  transparentHeader?: boolean;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-[#F8F7F2] text-[#102B24]">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <SiteHeader transparent={transparentHeader} />
      <main id="main" className={transparentHeader ? 'flex-1' : 'flex-1 pt-20'}>
        {children}
      </main>
      <SiteFooter />
      <WhatsAppLink className="fixed bottom-4 right-4 z-30 inline-flex items-center gap-2 rounded-full bg-[#183C32] px-4 py-3 text-xs font-semibold text-[#FFFFFF] shadow-xl md:hidden">
        WhatsApp
      </WhatsAppLink>
    </div>
  );
}
