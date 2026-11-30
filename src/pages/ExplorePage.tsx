import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  CloudSun,
  Coffee,
  Compass,
  Flame,
  Mountain,
  Sun,
  TreePine,
  Utensils,
} from 'lucide-react';
import { safeExternalUrl } from '../api';
import { useResource } from '../hooks/useResource';
import type { Attraction, Cafe } from '../types/resort';
import LocalImage from '../components/LocalImage';
import { Badge, EmptyStateCard, Reveal, SectionKicker, Skeleton } from '../components/ui/primitives';

const DESTINATION_HIGHLIGHTS = [
  {
    asset: 'guptkashi-temple',
    title: 'Vishwanath & Ardhnarishwar Temple, Guptkashi',
    subtitle: 'Guptkashi Town · Rudraprayag',
    description:
      'An ancient stone temple complex dedicated to Lord Shiva in the heart of Guptkashi, overlooking the Mandakini valley.',
  },
  {
    asset: 'mandakini-near-guptakashi',
    title: 'Mandakini River Valley',
    subtitle: 'Near Guptkashi · Garhwal',
    description:
      'Emerald snow-fed river waters flowing through forested mountain gorges along the scenic Rudraprayag corridor.',
  },
  {
    asset: 'ukhimath',
    title: 'Omkareshwar Temple, Ukhimath',
    subtitle: 'Ukhimath · Rudraprayag',
    description:
      'Historic mountain shrine and gateway to Madmaheshwar, Deoria Tal, and the Chopta–Tungnath ridge.',
  },
  {
    asset: 'chaukhamba-peak',
    title: 'Chaukhamba Massif & Tungnath Ridge',
    subtitle: 'Seen from Tungnath · Garhwal Himalaya',
    description:
      'High-altitude alpine meadows and golden Himalayan sunrises across the Chaukhamba snow peaks.',
  },
];

const SEASONAL_GUIDE = [
  {
    season: 'Spring & Early Summer (Mar – Jun)',
    icon: Sun,
    notes:
      'Clear mornings, blooming rhododendron slopes, and comfortable daytime temperatures suited for temple visits and valley walks.',
  },
  {
    season: 'Monsoon (Jul – Sep)',
    icon: CloudSun,
    notes:
      'Lush emerald hillsides and mist-draped ridges. Check live weather and Rudraprayag road advisories closely before driving.',
  },
  {
    season: 'Autumn (Oct – Nov)',
    icon: Mountain,
    notes:
      'Crisp post-monsoon skies with some of the clearest views of snow-covered Garhwal peaks and cool starry nights.',
  },
  {
    season: 'Winter (Dec – Feb)',
    icon: TreePine,
    notes:
      'Quiet mountain season with cold evenings and winter views across higher ridges; pack warm layers and check local weather.',
  },
];

export function ExplorePage({ mode = 'explore' }: { mode?: 'explore' | 'experiences' }) {
  const attractions = useResource<Attraction[]>('/attractions');
  const cafes = useResource<Cafe[]>('/cafes');

  const isExp = mode === 'experiences';

  return (
    <div className="bg-[#F8F7F2] text-[#102B24]">
      {/* Hero */}
      <section className="relative overflow-hidden bg-[#102B24] py-20 text-[#FFFFFF] sm:py-28">
        <LocalImage
          asset={isExp ? 'chaukhamba-peak' : 'mandakini-near-guptakashi'}
          alt={
            isExp
              ? 'Chaukhamba Peak at sunrise in Uttarakhand'
              : 'Mandakini River flowing near Guptkashi'
          }
          priority
          className="absolute inset-0 block h-full w-full opacity-40 [&_img]:h-full [&_img]:w-full [&_img]:object-cover"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#102B24]/95 via-[#102B24]/70 to-[#102B24]/40"
          aria-hidden="true"
        />
        <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="max-w-2xl space-y-5">
            <SectionKicker light>
              {isExp ? 'MOUNTAIN EXPERIENCES' : 'EXPLORE RUDRAPRAYAG'}
            </SectionKicker>
            <h1 className="font-serif text-4xl font-normal leading-tight sm:text-5xl lg:text-6xl">
              {isExp ? (
                <>
                  Slow mornings,{' '}
                  <em className="italic text-[#D9C8A9]">deep Himalayan stillness.</em>
                </>
              ) : (
                <>
                  Take the scenic{' '}
                  <em className="italic text-[#D9C8A9]">way through Guptkashi.</em>
                </>
              )}
            </h1>
            <p className="text-base leading-relaxed text-[#F8F7F2]/80">
              {isExp
                ? 'From unhurried sunrise tea overlooking the valley to heritage trails across Rudraprayag, discover how guests spend their days at Forest Side Resort.'
                : 'Verified attractions, scenic valleys, local stops, and practical seasonal travel guidance across Guptkashi and Rudraprayag district.'}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/weather"
                className="inline-flex items-center gap-2 rounded-full bg-[#F8F7F2] px-6 py-3 text-xs font-semibold text-[#183C32] transition hover:bg-[#FFFFFF]"
              >
                <CloudSun className="h-4 w-4" aria-hidden="true" />
                <span>Check Live Mountain Weather</span>
              </Link>
              <Link
                to="/book"
                className="inline-flex items-center gap-2 rounded-full border border-[#FFFFFF]/30 px-6 py-3 text-xs font-semibold text-[#FFFFFF] transition hover:bg-[#FFFFFF]/10"
              >
                <span>Plan Your Stay</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Curated Experiences Highlight (when on /experiences or top overview) */}
      {isExp && (
        <section className="py-16 sm:py-24">
          <Reveal className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
            <div className="grid gap-6 md:grid-cols-3">
              <article className="overflow-hidden rounded-3xl border border-[#183C32]/10 bg-[#FFFFFF]">
                <div className="aspect-[4/3] overflow-hidden">
                  <picture className="block h-full w-full">
                    <source srcSet="/assets/images/property/mountain-terrace.avif" type="image/avif" />
                    <img
                      src="/assets/images/property/mountain-terrace.webp"
                      alt="Illustrative mountain terrace view"
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </picture>
                </div>
                <div className="p-6">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8B715D]">
                    Illustrative Reference
                  </span>
                  <h2 className="mt-2 font-serif text-2xl text-[#183C32]">Morning Valley Views</h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#777D76]">
                    Start early with warm chai as morning clouds lift across the Rudraprayag ridges.
                  </p>
                </div>
              </article>

              <article className="overflow-hidden rounded-3xl border border-[#183C32]/10 bg-[#FFFFFF]">
                <div className="aspect-[4/3] overflow-hidden">
                  <picture className="block h-full w-full">
                    <source srcSet="/assets/images/experiences/mountain-valley-bonfire.avif" type="image/avif" />
                    <img
                      src="/assets/images/experiences/mountain-valley-bonfire.webp"
                      alt="Illustrative evening bonfire in a mountain valley"
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </picture>
                </div>
                <div className="p-6">
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8B715D]">
                    <Flame className="h-3 w-3" /> Illustrative Reference
                  </span>
                  <h2 className="mt-2 font-serif text-2xl text-[#183C32]">Crisp Mountain Evenings</h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#777D76]">
                    Unwind after valley excursions with warm home-style dining and unhurried conversation.
                  </p>
                </div>
              </article>

              <article className="overflow-hidden rounded-3xl border border-[#183C32]/10 bg-[#FFFFFF]">
                <div className="aspect-[4/3] overflow-hidden">
                  <picture className="block h-full w-full">
                    <source srcSet="/assets/images/amenities/garden-seating.avif" type="image/avif" />
                    <img
                      src="/assets/images/amenities/garden-seating.webp"
                      alt="Illustrative outdoor garden seating"
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </picture>
                </div>
                <div className="p-6">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8B715D]">
                    Illustrative Reference
                  </span>
                  <h2 className="mt-2 font-serif text-2xl text-[#183C32]">Pre-Arrival Meal Care</h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#777D76]">
                    Share dietary needs and arrival times ahead of check-in so your meal is ready when you arrive.
                  </p>
                  <Link
                    to="/hospitality"
                    className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#183C32] underline underline-offset-4"
                  >
                    Share preferences <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </article>
            </div>
          </Reveal>
        </section>
      )}

      {/* Verified Destination Photography Grid */}
      <section className="py-16 sm:py-20">
        <Reveal className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="mb-10 max-w-2xl space-y-3">
            <SectionKicker>VERIFIED PLACES IN RUDRAPRAYAG</SectionKicker>
            <h2 className="font-serif text-3xl text-[#183C32] sm:text-4xl">
              Landscapes &amp; heritage <em className="italic text-[#8B715D]">around Guptkashi.</em>
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {DESTINATION_HIGHLIGHTS.map((place) => (
              <article
                key={place.asset}
                className="overflow-hidden rounded-3xl border border-[#183C32]/10 bg-[#FFFFFF] shadow-xs"
              >
                <div className="aspect-[16/10] overflow-hidden bg-[#EAE6DC]">
                  <LocalImage
                    asset={place.asset}
                    alt={place.title}
                    className="block h-full w-full [&_img]:h-full [&_img]:w-full [&_img]:object-cover"
                  />
                </div>
                <div className="p-6">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8B715D]">
                    {place.subtitle}
                  </span>
                  <h3 className="mt-1.5 font-serif text-2xl text-[#183C32]">{place.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#777D76]">{place.description}</p>
                </div>
              </article>
            ))}
          </div>
        </Reveal>
      </section>

      {/* Owner-Verified Attractions & Cafes from API */}
      <section className="border-y border-[#183C32]/10 bg-[#FFFFFF] py-16 sm:py-24">
        <Reveal className="mx-auto max-w-7xl space-y-14 px-5 sm:px-8 lg:px-10">
          <div>
            <div className="mb-6 flex items-center gap-3">
              <Compass className="h-5 w-5 text-[#8B715D]" aria-hidden="true" />
              <h2 className="font-serif text-3xl text-[#183C32]">Verified Local Attractions</h2>
            </div>

            {attractions.loading ? (
              <div className="grid gap-4 md:grid-cols-2">
                <Skeleton className="h-40" />
                <Skeleton className="h-40" />
              </div>
            ) : attractions.data && attractions.data.length > 0 ? (
              <div className="grid gap-5 md:grid-cols-2">
                {attractions.data.map((item) => {
                  const mapUrl = safeExternalUrl(
                    item.mapsUrl,
                    `https://maps.google.com/?q=${encodeURIComponent(`${item.name} ${item.address || 'Guptkashi Uttarakhand'}`)}`,
                  );
                  return (
                    <article
                      key={item.id}
                      className="flex flex-col justify-between rounded-3xl border border-[#183C32]/12 bg-[#F8F7F2] p-6"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <Badge variant="ivory">
                            {item.distanceKm != null ? `${item.distanceKm} km away` : 'Local attraction'}
                          </Badge>
                          <Mountain className="h-4 w-4 text-[#879B83]" aria-hidden="true" />
                        </div>
                        <h3 className="mt-3 font-serif text-2xl text-[#183C32]">{item.name}</h3>
                        <p className="mt-2 text-sm leading-relaxed text-[#777D76]">
                          {item.description || item.address || 'Details published by the resort.'}
                        </p>
                      </div>
                      <a
                        href={mapUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#183C32] underline underline-offset-4 hover:text-[#8B715D]"
                      >
                        <span>Explore on Google Maps</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </article>
                  );
                })}
              </div>
            ) : (
              <EmptyStateCard
                title="Owner-verified attractions are being added"
                description="Verified local sightseeing places and exact distances will appear here once published by the resort team."
              />
            )}
          </div>

          <div>
            <div className="mb-6 flex items-center gap-3">
              <Coffee className="h-5 w-5 text-[#8B715D]" aria-hidden="true" />
              <h2 className="font-serif text-3xl text-[#183C32]">Verified Cafés &amp; Restaurants</h2>
            </div>

            {cafes.loading ? (
              <div className="grid gap-4 md:grid-cols-2">
                <Skeleton className="h-40" />
                <Skeleton className="h-40" />
              </div>
            ) : cafes.data && cafes.data.length > 0 ? (
              <div className="grid gap-5 md:grid-cols-2">
                {cafes.data.map((item) => {
                  const mapUrl = safeExternalUrl(
                    item.mapsUrl,
                    `https://maps.google.com/?q=${encodeURIComponent(`${item.name} ${item.address || 'Guptkashi Uttarakhand'}`)}`,
                  );
                  return (
                    <article
                      key={item.id}
                      className="flex flex-col justify-between rounded-3xl border border-[#183C32]/12 bg-[#F8F7F2] p-6"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <Badge variant="ivory">
                            {item.distanceKm != null ? `${item.distanceKm} km away` : 'Local dining'}
                          </Badge>
                          <Utensils className="h-4 w-4 text-[#879B83]" aria-hidden="true" />
                        </div>
                        <h3 className="mt-3 font-serif text-2xl text-[#183C32]">{item.name}</h3>
                        <p className="mt-2 text-sm leading-relaxed text-[#777D76]">
                          {item.description || item.address || 'Details published by the resort.'}
                        </p>
                        {item.openingHours && (
                          <p className="mt-2 text-xs font-medium text-[#8B715D]">
                            Hours: {item.openingHours}
                          </p>
                        )}
                      </div>
                      <a
                        href={mapUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#183C32] underline underline-offset-4 hover:text-[#8B715D]"
                      >
                        <span>Open in Google Maps</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </article>
                  );
                })}
              </div>
            ) : (
              <EmptyStateCard
                title="Local cafés & dining stops pending publication"
                description="Verified local cafés and roadside dining recommendations will appear here when published."
              />
            )}
          </div>
        </Reveal>
      </section>

      {/* Seasonal Travel Guidance */}
      <section className="py-16 sm:py-20">
        <Reveal className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="mb-10 max-w-2xl space-y-3">
            <SectionKicker>SEASONAL TRAVEL GUIDANCE</SectionKicker>
            <h2 className="font-serif text-3xl text-[#183C32] sm:text-4xl">
              Planning your journey <em className="italic text-[#8B715D]">by season.</em>
            </h2>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {SEASONAL_GUIDE.map((item) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.season}
                  className="rounded-3xl border border-[#183C32]/10 bg-[#FFFFFF] p-6"
                >
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-[#183C32]/8 text-[#183C32]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 font-serif text-xl text-[#183C32]">{item.season}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#777D76]">{item.notes}</p>
                </article>
              );
            })}
          </div>
        </Reveal>
      </section>
    </div>
  );
}
