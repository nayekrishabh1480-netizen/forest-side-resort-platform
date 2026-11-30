import { Link } from 'react-router-dom';
import { ArrowUpRight, Mail, MapPin, Mountain, Phone } from 'lucide-react';
import { safeExternalUrl } from '../../api';
import { useResource } from '../../hooks/useResource';
import type { ContactInfo } from '../../types/resort';
import { WhatsAppLink } from './WhatsAppButton';

export function SiteFooter() {
  const { data } = useResource<ContactInfo>('/contact');
  const mapUrl = safeExternalUrl(data?.mapUrl, 'https://maps.google.com/?q=Guptkashi+Uttarakhand');

  return (
    <footer className="bg-[#102B24] text-[#F8F7F2]">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-10 lg:py-20">
        <div className="grid gap-12 border-b border-[#FFFFFF]/12 pb-12 lg:grid-cols-12">
          <div className="lg:col-span-4 space-y-5">
            <Link to="/" className="inline-flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-full border border-[#879B83]/50 bg-[#183C32] text-[#F8F7F2]">
                <Mountain className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="flex flex-col">
                <span className="font-serif text-lg font-semibold tracking-[0.06em]">FOREST SIDE</span>
                <span className="text-[10px] uppercase tracking-[0.2em] text-[#879B83]">
                  Guptkashi · Rudraprayag
                </span>
              </span>
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-[#F8F7F2]/75">
              A quiet Himalayan homestay and mountain kitchen nestled in the Rudraprayag district of
              Uttarakhand — crafted for unhurried mountain stays.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/book"
                className="inline-flex items-center gap-2 rounded-full bg-[#F8F7F2] px-5 py-2.5 text-xs font-semibold text-[#183C32] transition hover:bg-[#FFFFFF]"
              >
                <span>Request a Stay</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <WhatsAppLink
                contactNumber={data?.whatsappNumber}
                className="inline-flex items-center gap-2 rounded-full border border-[#FFFFFF]/25 px-4 py-2.5 text-xs font-medium text-[#F8F7F2] transition hover:bg-[#FFFFFF]/10"
              >
                WhatsApp
              </WhatsAppLink>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-8">
            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#879B83]">
                The Resort
              </h3>
              <ul className="mt-4 space-y-3 text-sm text-[#F8F7F2]/80">
                <li>
                  <Link to="/about" className="transition hover:text-[#FFFFFF]">
                    About Us
                  </Link>
                </li>
                <li>
                  <Link to="/rooms" className="transition hover:text-[#FFFFFF]">
                    Stay &amp; Rooms
                  </Link>
                </li>
                <li>
                  <Link to="/restaurant" className="transition hover:text-[#FFFFFF]">
                    Restaurant &amp; Dining
                  </Link>
                </li>
                <li>
                  <Link to="/experiences" className="transition hover:text-[#FFFFFF]">
                    Experiences
                  </Link>
                </li>
                <li>
                  <Link to="/gallery" className="transition hover:text-[#FFFFFF]">
                    Photo Gallery
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#879B83]">
                Plan &amp; Travel
              </h3>
              <ul className="mt-4 space-y-3 text-sm text-[#F8F7F2]/80">
                <li>
                  <Link to="/book" className="transition hover:text-[#FFFFFF]">
                    Book Your Stay
                  </Link>
                </li>
                <li>
                  <Link to="/pricing" className="transition hover:text-[#FFFFFF]">
                    Tariffs &amp; Quotes
                  </Link>
                </li>
                <li>
                  <Link to="/weather" className="transition hover:text-[#FFFFFF]">
                    Live Weather Forecast
                  </Link>
                </li>
                <li>
                  <Link to="/attractions" className="transition hover:text-[#FFFFFF]">
                    Explore Rudraprayag
                  </Link>
                </li>
                <li>
                  <Link to="/hospitality" className="transition hover:text-[#FFFFFF]">
                    Meal Preferences
                  </Link>
                </li>
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#879B83]">
                Location &amp; Contact
              </h3>
              <ul className="mt-4 space-y-3 text-sm text-[#F8F7F2]/80">
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#B77B5B]" aria-hidden="true" />
                  <span>{data?.address || data?.location || 'Guptkashi, Rudraprayag, Uttarakhand'}</span>
                </li>
                {data?.phone && (
                  <li className="flex items-center gap-2.5">
                    <Phone className="h-4 w-4 shrink-0 text-[#879B83]" aria-hidden="true" />
                    <a href={`tel:${data.phone}`} className="transition hover:text-[#FFFFFF]">
                      {data.phone}
                    </a>
                  </li>
                )}
                {data?.email && (
                  <li className="flex items-center gap-2.5">
                    <Mail className="h-4 w-4 shrink-0 text-[#879B83]" aria-hidden="true" />
                    <a href={`mailto:${data.email}`} className="break-all transition hover:text-[#FFFFFF]">
                      {data.email}
                    </a>
                  </li>
                )}
                <li>
                  <a
                    href={mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#D9C8A9] underline underline-offset-4 hover:text-[#FFFFFF]"
                  >
                    <span>Open in Google Maps</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-start justify-between gap-4 pt-8 text-xs text-[#F8F7F2]/60 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Forest Side Resort, Guptkashi, Rudraprayag, Uttarakhand.</p>
          <div className="flex flex-wrap items-center gap-6">
            <Link to="/privacy" className="transition hover:text-[#F8F7F2]">
              Privacy Policy
            </Link>
            <Link to="/terms" className="transition hover:text-[#F8F7F2]">
              Terms &amp; House Rules
            </Link>
            <Link to="/contact" className="transition hover:text-[#F8F7F2]">
              Contact
            </Link>
            <Link to="/admin/login" className="transition hover:text-[#F8F7F2]">
              Staff Portal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
