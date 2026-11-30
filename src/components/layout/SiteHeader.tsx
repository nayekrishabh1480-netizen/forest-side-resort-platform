import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ArrowUpRight, Menu, Mountain, X } from 'lucide-react';
import { WhatsAppLink } from './WhatsAppButton';

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Stay', to: '/rooms' },
  { label: 'Restaurant', to: '/restaurant' },
  { label: 'Experiences', to: '/experiences' },
  { label: 'Gallery', to: '/gallery' },
  { label: 'Explore', to: '/attractions' },
  { label: 'Contact', to: '/contact' },
] as const;

export function SiteHeader({ transparent = false }: { transparent?: boolean }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 40);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const overHero = transparent && !scrolled;

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
          overHero
            ? 'bg-gradient-to-b from-[#102B24]/75 via-[#102B24]/35 to-transparent text-[#FFFFFF]'
            : 'border-b border-[#183C32]/10 bg-[#F8F7F2]/95 text-[#183C32] shadow-xs backdrop-blur-md'
        }`}
      >
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8 lg:px-10">
          <Link
            to="/"
            className="group flex items-center gap-3 focus-visible:rounded-lg"
            aria-label="Forest Side Resort home"
          >
            <span
              className={`grid h-10 w-10 place-items-center rounded-full border transition-colors duration-300 ${
                overHero
                  ? 'border-[#FFFFFF]/40 bg-[#FFFFFF]/10 text-[#FFFFFF] group-hover:bg-[#FFFFFF]/20'
                  : 'border-[#183C32]/25 bg-[#FFFFFF] text-[#183C32] group-hover:bg-[#183C32] group-hover:text-[#FFFFFF]'
              }`}
            >
              <Mountain className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="flex flex-col">
              <span className="font-serif text-sm font-semibold tracking-[0.06em] whitespace-nowrap sm:text-lg">
                FOREST SIDE
              </span>
              <span
                className={`text-[8.5px] font-medium uppercase tracking-[0.16em] whitespace-nowrap sm:text-[9px] sm:tracking-[0.22em] ${
                  overHero ? 'text-[#E7DFCE]/85' : 'text-[#777D76]'
                }`}
              >
                Guptkashi · Uttarakhand
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-6 lg:flex xl:gap-7" aria-label="Main navigation">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `relative py-1 text-[13px] font-medium tracking-wide transition-colors duration-200 ${
                    overHero
                      ? isActive
                        ? 'text-[#FFFFFF]'
                        : 'text-[#F8F7F2]/85 hover:text-[#FFFFFF]'
                      : isActive
                        ? 'text-[#183C32] font-semibold'
                        : 'text-[#777D76] hover:text-[#183C32]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span>{item.label}</span>
                    <span
                      className={`absolute inset-x-0 -bottom-0.5 h-px origin-left transition-transform duration-300 ${
                        isActive ? 'scale-x-100' : 'scale-x-0'
                      } ${overHero ? 'bg-[#E7DFCE]' : 'bg-[#183C32]'}`}
                    />
                  </>
                )}
              </NavLink>
            ))}

            <Link
              to="/book"
              className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold tracking-wide transition-all duration-200 hover:-translate-y-0.5 ${
                overHero
                  ? 'bg-[#F8F7F2] text-[#183C32] shadow-md hover:bg-[#FFFFFF]'
                  : 'bg-[#183C32] text-[#FFFFFF] shadow-sm hover:bg-[#102B24]'
              }`}
            >
              <span>Book Now</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </nav>

          <div className="flex items-center gap-2 shrink-0 lg:hidden">
            <Link
              to="/book"
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-2 text-xs font-semibold transition ${
                overHero
                  ? 'bg-[#F8F7F2] text-[#183C32]'
                  : 'bg-[#183C32] text-[#FFFFFF]'
              }`}
            >
              Book Now
            </Link>
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={open}
              className={`grid h-10 w-10 place-items-center rounded-full border transition cursor-pointer ${
                overHero
                  ? 'border-[#FFFFFF]/35 bg-[#102B24]/30 text-[#FFFFFF]'
                  : 'border-[#183C32]/20 bg-[#FFFFFF] text-[#183C32]'
              }`}
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Sheet */}
      {open && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div
            className="fixed inset-0 bg-[#102B24]/60 backdrop-blur-xs"
            onClick={() => setOpen(false)}
          />
          <aside className="fixed inset-y-0 right-0 flex w-full max-w-xs flex-col bg-[#F8F7F2] p-6 text-[#183C32] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#183C32]/10 pb-5">
              <div className="flex items-center gap-2.5">
                <span className="grid h-9 w-9 place-items-center rounded-full border border-[#183C32]/20 bg-[#FFFFFF]">
                  <Mountain className="h-4 w-4 text-[#183C32]" />
                </span>
                <div>
                  <p className="font-serif text-sm font-semibold tracking-wider">FOREST SIDE</p>
                  <p className="text-[9px] uppercase tracking-[0.2em] text-[#777D76]">
                    Rudraprayag · Uttarakhand
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close navigation menu"
                className="grid h-9 w-9 place-items-center rounded-full border border-[#183C32]/15 bg-[#FFFFFF] text-[#183C32] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <nav className="mt-6 flex flex-1 flex-col gap-1 overflow-y-auto" aria-label="Mobile menu">
              {NAV_LINKS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center justify-between rounded-xl px-4 py-3 text-base font-medium transition ${
                      isActive
                        ? 'bg-[#183C32] text-[#FFFFFF]'
                        : 'text-[#102B24] hover:bg-[#183C32]/8'
                    }`
                  }
                >
                  <span>{item.label}</span>
                  <ArrowUpRight className="h-4 w-4 opacity-50" aria-hidden="true" />
                </NavLink>
              ))}
              <NavLink
                to="/weather"
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between rounded-xl px-4 py-3 text-base font-medium transition ${
                    isActive
                      ? 'bg-[#183C32] text-[#FFFFFF]'
                      : 'text-[#102B24] hover:bg-[#183C32]/8'
                  }`
                }
              >
                <span>Mountain Weather</span>
                <ArrowUpRight className="h-4 w-4 opacity-50" aria-hidden="true" />
              </NavLink>
              <NavLink
                to="/pricing"
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between rounded-xl px-4 py-3 text-base font-medium transition ${
                    isActive
                      ? 'bg-[#183C32] text-[#FFFFFF]'
                      : 'text-[#102B24] hover:bg-[#183C32]/8'
                  }`
                }
              >
                <span>Seasonal Tariffs</span>
                <ArrowUpRight className="h-4 w-4 opacity-50" aria-hidden="true" />
              </NavLink>
            </nav>

            <div className="mt-6 space-y-3 border-t border-[#183C32]/10 pt-5">
              <Link
                to="/book"
                onClick={() => setOpen(false)}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#183C32] px-5 py-3.5 text-sm font-semibold text-[#FFFFFF] shadow-sm"
              >
                <span>Book Your Stay</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <WhatsAppLink className="flex w-full items-center justify-center gap-2 rounded-full border border-[#183C32]/25 bg-[#FFFFFF] px-5 py-3 text-sm font-medium text-[#183C32]">
                Enquire on WhatsApp
              </WhatsAppLink>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
