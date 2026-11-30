import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import { Tabs } from '../ui/primitives';

export type GalleryCategory =
  | 'All'
  | 'Mountain Views'
  | 'Property'
  | 'Rooms'
  | 'Restaurant'
  | 'Food'
  | 'Nature'
  | 'Experiences';

export interface GalleryShot {
  id: string;
  srcWebp: string;
  srcAvif?: string;
  title: string;
  category: Exclude<GalleryCategory, 'All'>;
  caption: string;
  note: string;
  featured?: boolean;
}

export const GALLERY_SHOTS: GalleryShot[] = [
  {
    id: 'room-03',
    srcWebp: '/assets/images/rooms/forest-side-room-03.webp',
    srcAvif: '/assets/images/rooms/forest-side-room-03.avif',
    title: 'Mountain-View Guest Room',
    category: 'Rooms',
    caption: 'Owner-supplied room photograph with direct valley window view.',
    note: 'Owner-supplied property photograph',
    featured: true,
  },
  {
    id: 'window-view-01',
    srcWebp: '/assets/images/property/forest-side-window-view-01.webp',
    srcAvif: '/assets/images/property/forest-side-window-view-01.avif',
    title: 'Himalayan Ridge from the Room Window',
    category: 'Mountain Views',
    caption: 'Framed mountain slopes and morning clouds seen from inside the property.',
    note: 'Owner-supplied property photograph',
    featured: true,
  },
  {
    id: 'mountain-view-01',
    srcWebp: '/assets/images/property/forest-side-mountain-view-01.webp',
    srcAvif: '/assets/images/property/forest-side-mountain-view-01.avif',
    title: 'Snow-Dusted Peaks & Mist',
    category: 'Mountain Views',
    caption: 'Open Himalayan vista overlooking the hillside road and valley mist.',
    note: 'Owner-supplied property photograph',
    featured: true,
  },
  {
    id: 'room-02',
    srcWebp: '/assets/images/rooms/forest-side-room-02.webp',
    srcAvif: '/assets/images/rooms/forest-side-room-02.avif',
    title: 'Warm Wood-Finished Bedroom',
    category: 'Rooms',
    caption: 'Double bed interior with terrace door and hillside views.',
    note: 'Owner-supplied property photograph',
  },
  {
    id: 'window-view-02',
    srcWebp: '/assets/images/property/forest-side-window-view-02.webp',
    srcAvif: '/assets/images/property/forest-side-window-view-02.avif',
    title: 'Garden & Ridge Outlook',
    category: 'Property',
    caption: 'Clear-sky view across the green lawn toward surrounding Garhwal hills.',
    note: 'Owner-supplied property photograph',
  },
  {
    id: 'room-01',
    srcWebp: '/assets/images/rooms/forest-side-room-01.webp',
    srcAvif: '/assets/images/rooms/forest-side-room-01.avif',
    title: 'Wood-Paneled Guest Suite',
    category: 'Rooms',
    caption: 'Quiet bedroom with timber wall panelling and warm lighting.',
    note: 'Owner-supplied property photograph',
  },
  {
    id: 'room-04',
    srcWebp: '/assets/images/rooms/forest-side-room-04.webp',
    srcAvif: '/assets/images/rooms/forest-side-room-04.avif',
    title: 'Family Room Configuration',
    category: 'Rooms',
    caption: 'Spacious guest room featuring main bed and additional sleeping space.',
    note: 'Owner-supplied property photograph',
  },
  {
    id: 'chaukhamba',
    srcWebp: '/assets/images/chaukhamba-peak-desktop.webp',
    srcAvif: '/assets/images/chaukhamba-peak-desktop.avif',
    title: 'Chaukhamba Peak at Sunrise',
    category: 'Mountain Views',
    caption: 'Golden alpenglow on Chaukhamba, photographed from Tungnath.',
    note: 'Verified destination photograph',
  },
  {
    id: 'mandakini',
    srcWebp: '/assets/images/mandakini-near-guptakashi-desktop.webp',
    srcAvif: '/assets/images/mandakini-near-guptakashi-desktop.avif',
    title: 'Mandakini River Valley',
    category: 'Nature',
    caption: 'Emerald glacial river waters flowing near Guptkashi.',
    note: 'Verified destination photograph',
  },
  {
    id: 'guptkashi-temple',
    srcWebp: '/assets/images/guptkashi-temple-desktop.webp',
    srcAvif: '/assets/images/guptkashi-temple-desktop.avif',
    title: 'Vishwanath Temple, Guptkashi',
    category: 'Experiences',
    caption: 'Historic stone temple complex in the heart of Guptkashi.',
    note: 'Verified destination photograph',
  },
  {
    id: 'ukhimath',
    srcWebp: '/assets/images/ukhimath-desktop.webp',
    srcAvif: '/assets/images/ukhimath-desktop.avif',
    title: 'Omkareshwar Temple, Ukhimath',
    category: 'Experiences',
    caption: 'Winter seat of Kedarnath in nearby Ukhimath, Rudraprayag.',
    note: 'Verified destination photograph',
  },
  {
    id: 'dining-room',
    srcWebp: '/assets/images/dining/indian-dining-room.webp',
    srcAvif: '/assets/images/dining/indian-dining-room.avif',
    title: 'Shared Table & Dining Ambience',
    category: 'Restaurant',
    caption: 'Warm indoor dining reference setting for quiet mountain meals.',
    note: 'Illustrative dining photograph',
  },
  {
    id: 'indian-thali',
    srcWebp: '/assets/images/dining/indian-vegetarian-thali.webp',
    srcAvif: '/assets/images/dining/indian-vegetarian-thali.avif',
    title: 'Home-Style Vegetarian Thali',
    category: 'Food',
    caption: 'Freshly prepared chapati, dal, seasonal sabzi, rice, and raita.',
    note: 'Illustrative food photograph; not a confirmed menu item',
  },
  {
    id: 'garden-seating',
    srcWebp: '/assets/images/amenities/garden-seating.webp',
    srcAvif: '/assets/images/amenities/garden-seating.avif',
    title: 'Outdoor Garden Seating',
    category: 'Property',
    caption: 'Peaceful outdoor seating amidst mountain greenery.',
    note: 'Illustrative amenity reference',
  },
  {
    id: 'mountain-terrace',
    srcWebp: '/assets/images/property/mountain-terrace.webp',
    srcAvif: '/assets/images/property/mountain-terrace.avif',
    title: 'Hillside Terrace',
    category: 'Nature',
    caption: 'Open-air terrace overlooking forested mountain slopes.',
    note: 'Illustrative architecture reference',
  },
  {
    id: 'bonfire',
    srcWebp: '/assets/images/experiences/mountain-valley-bonfire.webp',
    srcAvif: '/assets/images/experiences/mountain-valley-bonfire.avif',
    title: 'Evening Valley Bonfire',
    category: 'Experiences',
    caption: 'Warm evening fire under crisp Himalayan skies.',
    note: 'Illustrative experience reference',
  },
];

const CATEGORIES: GalleryCategory[] = [
  'All',
  'Mountain Views',
  'Property',
  'Rooms',
  'Restaurant',
  'Food',
  'Nature',
  'Experiences',
];

export function GalleryGridWithLightbox({
  shots = GALLERY_SHOTS,
  showFilters = true,
  limit,
}: {
  shots?: GalleryShot[];
  showFilters?: boolean;
  limit?: number;
}) {
  const [category, setCategory] = useState<GalleryCategory>('All');
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const filtered = useMemo(() => {
    const base = category === 'All' ? shots : shots.filter((s) => s.category === category);
    return limit ? base.slice(0, limit) : base;
  }, [shots, category, limit]);

  const tabItems = useMemo(
    () =>
      CATEGORIES.map((cat) => ({
        id: cat,
        label: cat,
        count: cat === 'All' ? shots.length : shots.filter((s) => s.category === cat).length,
      })).filter((t) => t.count > 0),
    [shots],
  );

  useEffect(() => {
    if (activeIndex === null) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setActiveIndex(null);
      if (e.key === 'ArrowRight') {
        setActiveIndex((idx) => (idx === null ? null : (idx + 1) % filtered.length));
      }
      if (e.key === 'ArrowLeft') {
        setActiveIndex((idx) => (idx === null ? null : (idx - 1 + filtered.length) % filtered.length));
      }
    }
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [activeIndex, filtered.length]);

  const currentShot = activeIndex !== null ? filtered[activeIndex] : null;

  return (
    <div className="space-y-8">
      {showFilters && (
        <div className="flex justify-center">
          <Tabs
            items={tabItems}
            active={category}
            onChange={(next) => {
              setCategory(next);
              setActiveIndex(null);
            }}
            ariaLabel="Gallery categories"
          />
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((shot, idx) => {
          const isWide = idx === 0 || (idx % 5 === 0 && filtered.length >= 6);
          return (
            <button
              key={shot.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`group relative overflow-hidden rounded-2xl border border-[#183C32]/10 bg-[#FFFFFF] text-left shadow-xs transition duration-300 hover:-translate-y-1 hover:shadow-lg cursor-pointer ${
                isWide ? 'sm:col-span-2 lg:col-span-2' : ''
              }`}
            >
              <div className={`overflow-hidden bg-[#EAE6DC] ${isWide ? 'aspect-[16/10]' : 'aspect-[4/3]'}`}>
                <picture className="block h-full w-full">
                  {shot.srcAvif && <source srcSet={shot.srcAvif} type="image/avif" />}
                  <img
                    src={shot.srcWebp}
                    alt={`${shot.title} — ${shot.note}`}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                </picture>
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-[#102B24]/85 via-[#102B24]/15 to-transparent opacity-90 transition-opacity group-hover:opacity-100" />
              <div className="absolute right-3.5 top-3.5 grid h-9 w-9 place-items-center rounded-full bg-[#FFFFFF]/15 text-[#FFFFFF] backdrop-blur-sm transition group-hover:bg-[#F8F7F2] group-hover:text-[#183C32]">
                <Expand className="h-4 w-4" aria-hidden="true" />
              </div>
              <div className="absolute inset-x-0 bottom-0 p-5 text-[#FFFFFF]">
                <span className="inline-block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#D9C8A9]">
                  {shot.category} · {shot.note}
                </span>
                <h3 className="mt-1 font-serif text-xl font-normal">{shot.title}</h3>
              </div>
            </button>
          );
        })}
      </div>

      {/* Fullscreen Lightbox */}
      {currentShot && activeIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex flex-col justify-between bg-[#102B24]/95 p-4 text-[#F8F7F2] backdrop-blur-md sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={`Viewing ${currentShot.title}`}
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveIndex(null);
          }}
        >
          <div className="flex items-center justify-between gap-4">
            <div>
              <span className="text-[11px] uppercase tracking-[0.2em] text-[#879B83]">
                {currentShot.category} · {activeIndex + 1} / {filtered.length}
              </span>
              <h3 className="font-serif text-xl text-[#FFFFFF] sm:text-2xl">{currentShot.title}</h3>
            </div>
            <button
              type="button"
              onClick={() => setActiveIndex(null)}
              aria-label="Close lightbox"
              className="grid h-10 w-10 place-items-center rounded-full border border-[#FFFFFF]/25 bg-[#FFFFFF]/10 text-[#FFFFFF] transition hover:bg-[#FFFFFF] hover:text-[#183C32] cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="relative my-4 flex flex-1 items-center justify-center overflow-hidden">
            <button
              type="button"
              onClick={() => setActiveIndex((activeIndex - 1 + filtered.length) % filtered.length)}
              aria-label="Previous photograph"
              className="absolute left-2 z-10 grid h-11 w-11 place-items-center rounded-full border border-[#FFFFFF]/25 bg-[#102B24]/70 text-[#FFFFFF] transition hover:bg-[#F8F7F2] hover:text-[#183C32] cursor-pointer sm:left-4"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <picture className="flex max-h-[72vh] max-w-5xl items-center justify-center">
              {currentShot.srcAvif && <source srcSet={currentShot.srcAvif} type="image/avif" />}
              <img
                src={currentShot.srcWebp}
                alt={currentShot.title}
                className="max-h-[72vh] w-auto rounded-2xl object-contain shadow-2xl"
              />
            </picture>

            <button
              type="button"
              onClick={() => setActiveIndex((activeIndex + 1) % filtered.length)}
              aria-label="Next photograph"
              className="absolute right-2 z-10 grid h-11 w-11 place-items-center rounded-full border border-[#FFFFFF]/25 bg-[#102B24]/70 text-[#FFFFFF] transition hover:bg-[#F8F7F2] hover:text-[#183C32] cursor-pointer sm:right-4"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>

          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm text-[#F8F7F2]/90">{currentShot.caption}</p>
            <p className="mt-1 text-[11px] uppercase tracking-[0.16em] text-[#D9C8A9]">
              {currentShot.note}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
