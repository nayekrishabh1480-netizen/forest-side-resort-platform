import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Coffee,
  Compass,
  Mail,
  MapPin,
  Mountain,
  Phone,
  Sparkles,
  Star,
  Users,
  Utensils,
} from 'lucide-react';
import { safeExternalUrl } from './api';
import { useResource } from './hooks/useResource';
import type {
  Attraction,
  Cafe,
  ContactInfo,
  GuestReview,
  MealOption,
  ResortInfo,
  RoomType,
  SeasonalRate,
  WeatherPayload,
} from './types/resort';
import LocalImage from './components/LocalImage';
import PropertyImage from './components/PropertyImage';
import { BookingSearchBar } from './components/booking/BookingSearchBar';
import { WeatherSection } from './components/weather/WeatherWidget';
import { GalleryGridWithLightbox } from './components/gallery/GalleryLightbox';
import { WhatsAppLink } from './components/layout/WhatsAppButton';
import { Badge, EmptyStateCard, Reveal, SectionKicker, Skeleton } from './components/ui/primitives';

export default function HomePage() {
  const resort = useResource<ResortInfo>('/resort');
  const contact = useResource<ContactInfo>('/contact');
  const rooms = useResource<RoomType[]>('/rooms');
  const mealOptions = useResource<MealOption[]>('/meal-options');
  const weather = useResource<WeatherPayload>('/weather');
  const attractions = useResource<Attraction[]>('/attractions');
  const cafes = useResource<Cafe[]>('/cafes');
  const reviews = useResource<GuestReview[]>('/reviews');
  const rates = useResource<SeasonalRate[]>('/tariffs');

  const resortContacts = resort.data?.contacts || {};
  const mapUrl = safeExternalUrl(
    contact.data?.mapUrl || resortContacts['contact.mapUrl'],
    'https://maps.google.com/?q=Guptkashi+Rudraprayag+Uttarakhand',
  );
  const phone = contact.data?.phone || resortContacts['contact.phone'];
  const email = contact.data?.email || resortContacts['contact.email'];
  const address = contact.data?.address || resortContacts['contact.address'];
  const verifiedReviews = reviews.data ?? [];

  function lowestRateForRoom(roomTypeId: string): SeasonalRate | undefined {
    const list = (rates.data ?? []).filter(
      (r) => r.roomType?.id === roomTypeId || r.roomType === null,
    );
    if (list.length === 0) return undefined;
    return [...list].sort((a, b) => Number(a.amount) - Number(b.amount))[0];
  }

  return (
    <div className="bg-[#F8F7F2] text-[#102B24]">
      {/* SECTION 2: CINEMATIC HIMALAYAN HERO */}
      <section className="relative flex min-h-[86svh] max-h-[960px] items-center overflow-hidden bg-[#102B24] pb-24 pt-28 text-[#FFFFFF] sm:pb-28">
        <LocalImage
          asset="chaukhamba-peak"
          alt="Chaukhamba Peak glowing at sunrise in the Garhwal Himalayas, Uttarakhand"
          priority
          className="absolute inset-0 block h-full w-full [&_img]:h-full [&_img]:w-full [&_img]:object-cover [&_img]:object-center"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#102B24]/88 via-[#102B24]/58 to-[#102B24]/20"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#102B24]/80 via-transparent to-[#102B24]/30"
          aria-hidden="true"
        />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="max-w-3xl space-y-6">
            <div className="hero-animate inline-flex items-center gap-2 rounded-full border border-[#FFFFFF]/25 bg-[#102B24]/45 px-4 py-1.5 text-[11px] font-medium uppercase tracking-[0.2em] text-[#E7DFCE] backdrop-blur-sm">
              <MapPin className="h-3.5 w-3.5 text-[#B77B5B]" aria-hidden="true" />
              <span>Rudraprayag, Uttarakhand</span>
            </div>

            <h1 className="hero-animate-delay-1 font-serif text-4xl font-normal leading-[1.06] tracking-tight text-[#FFFFFF] sm:text-6xl lg:text-[4.25rem]">
              Escape to the Mountains.{' '}
              <em className="italic text-[#E2D4B7]">Discover a Different Kind of Stay.</em>
            </h1>

            <p className="hero-animate-delay-2 max-w-xl text-base leading-relaxed text-[#F8F7F2]/88 sm:text-lg">
              Experience the tranquillity of the Himalayas, warm hospitality and memorable dining in
              the heart of Uttarakhand.
            </p>

            <div className="hero-animate-delay-2 flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                to="/rooms"
                className="inline-flex items-center gap-2.5 rounded-full bg-[#F8F7F2] px-6 py-3.5 text-xs font-semibold tracking-wide text-[#183C32] shadow-lg transition hover:-translate-y-0.5 hover:bg-[#FFFFFF]"
              >
                <span>Explore Stay</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/restaurant"
                className="inline-flex items-center gap-2.5 rounded-full border border-[#FFFFFF]/40 bg-[#102B24]/35 px-6 py-3.5 text-xs font-semibold tracking-wide text-[#FFFFFF] backdrop-blur-sm transition hover:-translate-y-0.5 hover:bg-[#FFFFFF]/15"
              >
                <Utensils className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Explore Restaurant</span>
              </Link>
              <WhatsAppLink
                contactNumber={contact.data?.whatsappNumber}
                className="hidden sm:inline-flex items-center gap-2 rounded-full border border-[#FFFFFF]/25 px-5 py-3.5 text-xs font-medium text-[#E7DFCE] transition hover:bg-[#FFFFFF]/10"
              >
                WhatsApp Enquiry
              </WhatsAppLink>
            </div>
          </div>
        </div>

        <div className="absolute bottom-16 right-8 hidden items-center gap-3 text-[11px] uppercase tracking-[0.18em] text-[#E7DFCE]/80 lg:flex">
          <span>Chaukhamba Peak · Garhwal Himalaya</span>
        </div>
      </section>

      {/* SECTION 3: AIRBNB-INSPIRED BOOKING SEARCH */}
      <BookingSearchBar rooms={rooms.data} />

      {/* SECTION 4: INTRODUCING OUR HOSPITALITY */}
      <section className="py-20 sm:py-28">
        <Reveal className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-16">
            <div className="lg:col-span-6 space-y-6">
              <SectionKicker>HIMALAYAN HOSPITALITY</SectionKicker>
              <h2 className="font-serif text-3xl font-normal leading-tight text-[#183C32] sm:text-4xl lg:text-5xl">
                Where crisp mountain air meets{' '}
                <em className="italic text-[#8B715D]">thoughtful stillness.</em>
              </h2>
              <p className="text-base leading-relaxed text-[#777D76]">
                {resortContacts['resort.description'] ||
                  'Set in Guptkashi in the Rudraprayag district of Uttarakhand, Forest Side Resort is an intimate mountain homestay and kitchen designed for travellers seeking calm, authenticity, and unhurried Himalayan views.'}
              </p>

              <div className="grid gap-4 border-y border-[#183C32]/12 py-6 sm:grid-cols-2">
                <div className="flex items-start gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#183C32]/8 text-[#183C32]">
                    <Mountain className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="font-serif text-base font-medium text-[#183C32]">
                      Himalayan Surroundings
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#777D76]">
                      Wake to forested slopes, crisp valley mornings, and high-ridge horizons.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#183C32]/8 text-[#183C32]">
                    <Utensils className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="font-serif text-base font-medium text-[#183C32]">
                      Warm Kitchen &amp; Culture
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#777D76]">
                      Honest mountain hospitality, comforting meals, and local Garhwali warmth.
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-6">
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 border-b border-[#8B715D] pb-1 text-xs font-semibold uppercase tracking-[0.15em] text-[#183C32] transition hover:gap-3"
                >
                  <span>Discover Our Story</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <Link
                  to="/experiences"
                  className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.15em] text-[#8B715D] transition hover:text-[#183C32]"
                >
                  <span>Mountain Experiences</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="grid grid-cols-12 gap-4">
                <figure className="col-span-7 overflow-hidden rounded-3xl border border-[#183C32]/10 bg-[#FFFFFF] shadow-md">
                  <div className="aspect-[4/5] overflow-hidden">
                    <PropertyImage
                      asset="property/forest-side-window-view-01"
                      alt="Himalayan mountain ridge viewed through a Forest Side Resort window"
                      className="h-full w-full object-cover transition duration-700 hover:scale-105"
                    />
                  </div>
                  <figcaption className="px-4 py-3 text-[11px] font-medium text-[#777D76]">
                    Valley view from a guest room window
                  </figcaption>
                </figure>
                <figure className="col-span-5 mt-10 overflow-hidden rounded-3xl border border-[#183C32]/10 bg-[#FFFFFF] shadow-md">
                  <div className="aspect-[3/4] overflow-hidden">
                    <PropertyImage
                      asset="property/forest-side-mountain-view-01"
                      alt="Snow-capped Himalayan peaks and mist from Forest Side Resort"
                      className="h-full w-full object-cover transition duration-700 hover:scale-105"
                    />
                  </div>
                  <figcaption className="px-4 py-3 text-[11px] font-medium text-[#777D76]">
                    Morning mist &amp; peaks
                  </figcaption>
                </figure>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* SECTION 5: STAY — PREMIUM HOMESTAY EXPERIENCE */}
      <section className="border-y border-[#183C32]/10 bg-[#FFFFFF] py-20 sm:py-28">
        <Reveal className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl space-y-4">
              <SectionKicker>THE HOMESTAY</SectionKicker>
              <h2 className="font-serif text-3xl font-normal leading-tight text-[#183C32] sm:text-4xl lg:text-5xl">
                Rooms crafted for <em className="italic text-[#8B715D]">quiet mountain rest.</em>
              </h2>
              <p className="text-sm leading-relaxed text-[#777D76] sm:text-base">
                Owner-supplied photographs of our rooms in Guptkashi. Room categories, guest
                capacities, amenities, and seasonal tariffs update directly from the resort.
              </p>
            </div>
            <Link
              to="/rooms"
              className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[#183C32]/20 bg-[#F8F7F2] px-6 py-3 text-xs font-semibold text-[#183C32] transition hover:bg-[#183C32] hover:text-[#FFFFFF]"
            >
              <span>View All Rooms &amp; Details</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          {/* Curated Property Photography Showcase */}
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                asset: 'rooms/forest-side-room-03',
                label: 'Mountain-View Bedroom',
                alt: 'Forest Side Resort guest room with panoramic hillside window',
              },
              {
                asset: 'rooms/forest-side-room-02',
                label: 'Wood-Finished Suite & Balcony',
                alt: 'Forest Side Resort bedroom with warm wood flooring and balcony door',
              },
              {
                asset: 'rooms/forest-side-room-04',
                label: 'Spacious Family Room',
                alt: 'Forest Side Resort guest room with double and single bedding',
              },
            ].map((photo) => (
              <figure
                key={photo.asset}
                className="group overflow-hidden rounded-3xl border border-[#183C32]/10 bg-[#F8F7F2]"
              >
                <div className="aspect-[4/3] overflow-hidden">
                  <PropertyImage
                    asset={photo.asset}
                    alt={photo.alt}
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                  />
                </div>
                <figcaption className="flex items-center justify-between px-5 py-3.5 text-xs">
                  <span className="font-medium text-[#183C32]">{photo.label}</span>
                  <span className="text-[10px] uppercase tracking-wider text-[#777D76]">
                    Resort Photo
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>

          {/* Live Room Categories from API */}
          <div className="mt-10">
            {rooms.loading ? (
              <div className="grid gap-6 md:grid-cols-3">
                <Skeleton className="h-64" />
                <Skeleton className="h-64" />
                <Skeleton className="h-64" />
              </div>
            ) : rooms.error ? (
              <EmptyStateCard
                title="Room categories are temporarily unavailable"
                description="You can still submit a stay enquiry with your dates and guest count."
                action={
                  <Link
                    to="/book"
                    className="inline-flex items-center gap-2 rounded-full bg-[#183C32] px-5 py-2.5 text-xs font-semibold text-[#FFFFFF]"
                  >
                    Request a Booking <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                }
              />
            ) : rooms.data && rooms.data.length > 0 ? (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {rooms.data.map((room, index) => {
                  const rate = lowestRateForRoom(room.id);
                  return (
                    <article
                      key={room.id}
                      className="flex flex-col justify-between rounded-3xl border border-[#183C32]/12 bg-[#F8F7F2] p-6 transition hover:-translate-y-0.5 hover:shadow-md"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8B715D]">
                            Room {String(index + 1).padStart(2, '0')}
                          </span>
                          <Badge variant={room.inventoryConfigured ? 'sage' : 'ivory'}>
                            {room.inventoryConfigured ? 'Confirmed by request' : 'Enquiry only'}
                          </Badge>
                        </div>

                        <h3 className="mt-3 font-serif text-2xl font-normal text-[#183C32]">
                          {room.name}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-[#777D76]">
                          {room.description || 'Details and bedding configuration available upon enquiry.'}
                        </p>

                        <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-[#102B24]">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFFFFF] px-3 py-1 border border-[#183C32]/10">
                            <Users className="h-3.5 w-3.5 text-[#8B715D]" aria-hidden="true" />
                            Up to {room.maxOccupancy} {room.maxOccupancy === 1 ? 'guest' : 'guests'}
                          </span>
                          {rate && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#183C32]/8 px-3 py-1 font-semibold text-[#183C32]">
                              From {rate.currency} {rate.amount} / night
                            </span>
                          )}
                        </div>

                        {room.amenities?.length > 0 && (
                          <div className="mt-4 flex flex-wrap gap-1.5">
                            {room.amenities.slice(0, 4).map((amenity) => (
                              <span
                                key={amenity}
                                className="rounded-full bg-[#FFFFFF] px-2.5 py-1 text-[11px] text-[#777D76] border border-[#183C32]/8"
                              >
                                {amenity}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="mt-6 flex items-center justify-between gap-3 border-t border-[#183C32]/10 pt-4">
                        <Link
                          to={`/rooms?category=${encodeURIComponent(room.slug || room.id)}`}
                          className="text-xs font-semibold text-[#183C32] underline underline-offset-4 hover:text-[#8B715D]"
                        >
                          View Details
                        </Link>
                        <Link
                          to={`/book?roomTypeId=${room.id}`}
                          className="inline-flex items-center gap-1.5 rounded-full bg-[#183C32] px-4 py-2 text-xs font-semibold text-[#FFFFFF] transition hover:bg-[#102B24]"
                        >
                          <span>Book Your Stay</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <EmptyStateCard
                title="Room categories are being published"
                description="The resort team is updating live room inventory and tariffs. Send a booking request with your dates and we will reply personally."
                action={
                  <Link
                    to="/book"
                    className="inline-flex items-center gap-2 rounded-full bg-[#183C32] px-6 py-3 text-xs font-semibold text-[#FFFFFF]"
                  >
                    Request a Stay <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                }
              />
            )}
          </div>
        </Reveal>
      </section>

      {/* SECTION 6: DINE — RESTAURANT EXPERIENCE */}
      <section className="py-20 sm:py-28">
        <Reveal className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6 grid grid-cols-12 gap-4">
              <figure className="col-span-7 overflow-hidden rounded-3xl border border-[#183C32]/10 bg-[#FFFFFF] shadow-md">
                <div className="aspect-[4/5] overflow-hidden">
                  <picture className="block h-full w-full">
                    <source srcSet="/assets/images/dining/indian-vegetarian-thali.avif" type="image/avif" />
                    <img
                      src="/assets/images/dining/indian-vegetarian-thali.webp"
                      alt="Illustrative Indian vegetarian thali meal photograph"
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-700 hover:scale-105"
                    />
                  </picture>
                </div>
                <figcaption className="px-4 py-2.5 text-[11px] text-[#777D76]">
                  Illustrative food photograph
                </figcaption>
              </figure>
              <figure className="col-span-5 mt-12 overflow-hidden rounded-3xl border border-[#183C32]/10 bg-[#FFFFFF] shadow-md">
                <div className="aspect-[3/4] overflow-hidden">
                  <picture className="block h-full w-full">
                    <source srcSet="/assets/images/dining/indian-dining-room.avif" type="image/avif" />
                    <img
                      src="/assets/images/dining/indian-dining-room.webp"
                      alt="Illustrative indoor dining room setting"
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-700 hover:scale-105"
                    />
                  </picture>
                </div>
                <figcaption className="px-4 py-2.5 text-[11px] text-[#777D76]">
                  Illustrative dining ambience
                </figcaption>
              </figure>
            </div>

            <div className="lg:col-span-6 space-y-6">
              <SectionKicker>MOUNTAIN DINING</SectionKicker>
              <h2 className="font-serif text-3xl font-normal leading-tight text-[#183C32] sm:text-4xl lg:text-5xl">
                Honest meals, <em className="italic text-[#8B715D]">fresh from the hills.</em>
              </h2>
              <p className="text-base leading-relaxed text-[#777D76]">
                Whether you are returning from a morning trek or arriving late along the Mandakini
                valley road, our kitchen serves comforting, freshly prepared food tailored to your
                dietary needs.
              </p>

              {/* Published Meal Options from API */}
              <div className="rounded-3xl border border-[#183C32]/12 bg-[#FFFFFF] p-6 shadow-xs">
                <div className="mb-4 flex items-center justify-between border-b border-[#183C32]/10 pb-3">
                  <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8B715D]">
                    Published Dining Options
                  </span>
                  <span className="text-[11px] text-[#777D76]">Guptkashi Kitchen</span>
                </div>

                {mealOptions.loading ? (
                  <div className="space-y-3">
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                  </div>
                ) : mealOptions.error ? (
                  <p className="text-sm text-[#777D76]">
                    Dining options could not be loaded right now. Ask our team on arrival or share
                    your meal preferences ahead of time.
                  </p>
                ) : mealOptions.data && mealOptions.data.length > 0 ? (
                  <ul className="divide-y divide-[#183C32]/10">
                    {mealOptions.data.slice(0, 4).map((meal) => (
                      <li key={meal.id} className="flex items-start justify-between gap-4 py-3">
                        <div>
                          <p className="font-serif text-lg text-[#183C32]">{meal.name}</p>
                          {meal.description && (
                            <p className="mt-0.5 text-xs text-[#777D76]">{meal.description}</p>
                          )}
                        </div>
                        <div className="shrink-0 text-right">
                          {meal.price != null ? (
                            <span className="text-sm font-semibold text-[#183C32]">
                              {meal.currency} {meal.price}
                            </span>
                          ) : (
                            <span className="text-xs text-[#8B715D]">
                              {meal.isAvailable ? 'Available' : 'On request'}
                            </span>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm leading-relaxed text-[#777D76]">
                    Full menu items and prices are being updated by the resort team. Guests can
                    share dietary preferences and arrival meal times before check-in.
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <Link
                  to="/restaurant"
                  className="inline-flex items-center gap-2 rounded-full bg-[#183C32] px-6 py-3.5 text-xs font-semibold text-[#FFFFFF] transition hover:bg-[#102B24]"
                >
                  <span>Explore Restaurant</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <Link
                  to="/hospitality"
                  className="inline-flex items-center gap-2 rounded-full border border-[#183C32]/20 bg-[#FFFFFF] px-6 py-3.5 text-xs font-semibold text-[#183C32] transition hover:bg-[#F8F7F2]"
                >
                  <span>Share Meal Preferences</span>
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* SECTION 7: LIVE HIMALAYAN WEATHER */}
      <WeatherSection weather={weather} />

      {/* SECTION 8: EXPLORE THE HIMALAYAS */}
      <section className="py-20 sm:py-28">
        <Reveal className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl space-y-4">
              <SectionKicker>RUDRAPRAYAG &amp; GUPTKASHI</SectionKicker>
              <h2 className="font-serif text-3xl font-normal leading-tight text-[#183C32] sm:text-4xl lg:text-5xl">
                Explore the sacred valleys <em className="italic text-[#8B715D]">around you.</em>
              </h2>
              <p className="text-sm leading-relaxed text-[#777D76] sm:text-base">
                From ancient stone temples in Guptkashi and Ukhimath to high Himalayan ridgelines
                and emerald rivers, discover verified destinations across Rudraprayag district.
              </p>
            </div>
            <Link
              to="/attractions"
              className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[#183C32]/20 bg-[#FFFFFF] px-6 py-3 text-xs font-semibold text-[#183C32] transition hover:bg-[#183C32] hover:text-[#FFFFFF]"
            >
              <span>Explore All Destinations</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          {/* Asymmetric Editorial Grid of Verified Destination Photography */}
          <div className="mt-12 grid gap-4 md:grid-cols-12">
            <Link
              to="/attractions"
              className="group relative overflow-hidden rounded-3xl bg-[#102B24] md:col-span-7 md:row-span-2"
            >
              <div className="aspect-[16/11] h-full w-full md:aspect-auto md:min-h-[440px]">
                <LocalImage
                  asset="mandakini-near-guptakashi"
                  alt="Mandakini River flowing near Guptkashi, Uttarakhand"
                  className="block h-full w-full [&_img]:h-full [&_img]:w-full [&_img]:object-cover [&_img]:transition [&_img]:duration-700 group-hover:[&_img]:scale-105"
                />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-[#102B24]/85 via-[#102B24]/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8 text-[#FFFFFF]">
                <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#D9C8A9]">
                  Verified Valley Landscape
                </span>
                <h3 className="mt-1.5 font-serif text-2xl sm:text-3xl">
                  Mandakini River Valley · Guptkashi
                </h3>
                <p className="mt-2 max-w-md text-xs leading-relaxed text-[#F8F7F2]/80">
                  Glacial waters winding past forested gorges along the historic Kedarnath route.
                </p>
              </div>
            </Link>

            <Link
              to="/attractions"
              className="group relative overflow-hidden rounded-3xl bg-[#102B24] md:col-span-5"
            >
              <div className="aspect-[16/10] w-full">
                <LocalImage
                  asset="guptkashi-temple"
                  alt="Ancient Vishwanath temple in Guptkashi, Uttarakhand"
                  className="block h-full w-full [&_img]:h-full [&_img]:w-full [&_img]:object-cover [&_img]:transition [&_img]:duration-700 group-hover:[&_img]:scale-105"
                />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-[#102B24]/85 via-[#102B24]/15 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5 text-[#FFFFFF]">
                <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#D9C8A9]">
                  Heritage · Guptkashi
                </span>
                <h3 className="mt-1 font-serif text-xl">Vishwanath Temple Complex</h3>
              </div>
            </Link>

            <Link
              to="/attractions"
              className="group relative overflow-hidden rounded-3xl bg-[#102B24] md:col-span-5"
            >
              <div className="aspect-[16/10] w-full">
                <LocalImage
                  asset="ukhimath"
                  alt="Omkareshwar temple complex in Ukhimath, Rudraprayag"
                  className="block h-full w-full [&_img]:h-full [&_img]:w-full [&_img]:object-cover [&_img]:transition [&_img]:duration-700 group-hover:[&_img]:scale-105"
                />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-[#102B24]/85 via-[#102B24]/15 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5 text-[#FFFFFF]">
                <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#D9C8A9]">
                  Rudraprayag District
                </span>
                <h3 className="mt-1 font-serif text-xl">Ukhimath &amp; Tungnath Trailhead</h3>
              </div>
            </Link>
          </div>

          {/* Verified Attractions & Cafes from API */}
          <div className="mt-10 grid gap-6 lg:grid-cols-2">
            <div className="rounded-3xl border border-[#183C32]/10 bg-[#FFFFFF] p-6 sm:p-7">
              <div className="mb-5 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Compass className="h-5 w-5 text-[#8B715D]" aria-hidden="true" />
                  <h3 className="font-serif text-xl text-[#183C32]">Nearby Attractions</h3>
                </div>
                <Link
                  to="/attractions"
                  className="text-xs font-medium text-[#8B715D] hover:text-[#183C32]"
                >
                  See guide →
                </Link>
              </div>
              {attractions.loading ? (
                <Skeleton className="h-32" />
              ) : attractions.data && attractions.data.length > 0 ? (
                <div className="divide-y divide-[#183C32]/10">
                  {attractions.data.slice(0, 3).map((item) => {
                    const url = safeExternalUrl(
                      item.mapsUrl,
                      `https://maps.google.com/?q=${encodeURIComponent(`${item.name} ${item.address || 'Guptkashi Uttarakhand'}`)}`,
                    );
                    return (
                      <div key={item.id} className="flex items-start justify-between gap-4 py-4">
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="font-serif text-lg text-[#183C32]">{item.name}</h4>
                            {item.distanceKm != null && (
                              <Badge variant="ivory">{item.distanceKm} km</Badge>
                            )}
                          </div>
                          {item.description && (
                            <p className="mt-1 text-xs leading-relaxed text-[#777D76]">
                              {item.description}
                            </p>
                          )}
                        </div>
                        <a
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="shrink-0 text-xs font-semibold text-[#183C32] hover:text-[#8B715D]"
                        >
                          Map ↗
                        </a>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-sm text-[#777D76]">
                  Owner-verified sightseeing spots and distances will appear here as they are
                  published.
                </p>
              )}
            </div>

            <div className="rounded-3xl border border-[#183C32]/10 bg-[#FFFFFF] p-6 sm:p-7">
              <div className="mb-5 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Coffee className="h-5 w-5 text-[#8B715D]" aria-hidden="true" />
                  <h3 className="font-serif text-xl text-[#183C32]">Local Cafés &amp; Stops</h3>
                </div>
                <Link
                  to="/attractions"
                  className="text-xs font-medium text-[#8B715D] hover:text-[#183C32]"
                >
                  See guide →
                </Link>
              </div>
              {cafes.loading ? (
                <Skeleton className="h-32" />
              ) : cafes.data && cafes.data.length > 0 ? (
                <div className="divide-y divide-[#183C32]/10">
                  {cafes.data.slice(0, 3).map((item) => {
                    const url = safeExternalUrl(
                      item.mapsUrl,
                      `https://maps.google.com/?q=${encodeURIComponent(`${item.name} ${item.address || 'Guptkashi Uttarakhand'}`)}`,
                    );
                    return (
                      <div key={item.id} className="flex items-start justify-between gap-4 py-4">
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="font-serif text-lg text-[#183C32]">{item.name}</h4>
                            {item.distanceKm != null && (
                              <Badge variant="ivory">{item.distanceKm} km</Badge>
                            )}
                          </div>
                          {item.description && (
                            <p className="mt-1 text-xs leading-relaxed text-[#777D76]">
                              {item.description}
                            </p>
                          )}
                          {item.openingHours && (
                            <p className="mt-1 text-[11px] text-[#8B715D]">{item.openingHours}</p>
                          )}
                        </div>
                        <a
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="shrink-0 text-xs font-semibold text-[#183C32] hover:text-[#8B715D]"
                        >
                          Map ↗
                        </a>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-sm text-[#777D76]">
                  Verified nearby cafés and roadside dining stops will appear here when published.
                </p>
              )}
            </div>
          </div>
        </Reveal>
      </section>

      {/* SECTION 9: GUEST EXPERIENCES (TESTIMONIALS) */}
      <section className="border-y border-[#183C32]/10 bg-[#FFFFFF] py-20 sm:py-24">
        <Reveal className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="mx-auto max-w-2xl text-center space-y-4">
            <SectionKicker centered>GUEST EXPERIENCES</SectionKicker>
            <h2 className="font-serif text-3xl font-normal text-[#183C32] sm:text-4xl lg:text-5xl">
              {verifiedReviews.length > 0 ? (
                <>
                  Words from <em className="italic text-[#8B715D]">our guests.</em>
                </>
              ) : (
                <>
                  Guest stories, <em className="italic text-[#8B715D]">when verified.</em>
                </>
              )}
            </h2>
          </div>

          <div className="mt-12">
            {reviews.loading ? (
              <div className="grid gap-6 md:grid-cols-2">
                <Skeleton className="h-44" />
                <Skeleton className="h-44" />
              </div>
            ) : verifiedReviews.length > 0 ? (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {verifiedReviews.slice(0, 3).map((review, idx) => (
                  <blockquote
                    key={String(review.id || review.publishedAt || idx)}
                    className="flex flex-col justify-between rounded-3xl border border-[#183C32]/10 bg-[#F8F7F2] p-7"
                  >
                    <div>
                      {review.rating != null && (
                        <div className="mb-4 flex items-center gap-1 text-[#B77B5B]" aria-label={`${review.rating} out of 5 stars`}>
                          {Array.from({ length: Math.min(5, Math.max(1, review.rating)) }).map((_, i) => (
                            <Star key={i} className="h-4 w-4 fill-current" aria-hidden="true" />
                          ))}
                        </div>
                      )}
                      <p className="font-serif text-lg italic leading-relaxed text-[#102B24]">
                        “{review.body}”
                      </p>
                    </div>
                    <footer className="mt-6 flex items-center justify-between border-t border-[#183C32]/10 pt-4 text-xs text-[#777D76]">
                      <span className="font-semibold text-[#183C32]">
                        {review.guestName || 'Verified Guest'}
                      </span>
                      {(review.stayDate || review.publishedAt) && (
                        <span>
                          {new Date(review.stayDate || review.publishedAt!).toLocaleDateString('en-IN', {
                            month: 'short',
                            year: 'numeric',
                            timeZone: 'Asia/Kolkata',
                          })}
                        </span>
                      )}
                    </footer>
                  </blockquote>
                ))}
              </div>
            ) : (
              <div className="mx-auto max-w-xl rounded-3xl border border-[#183C32]/10 bg-[#F8F7F2] px-8 py-10 text-center">
                <Sparkles className="mx-auto mb-3 h-5 w-5 text-[#8B715D]" aria-hidden="true" />
                <p className="text-sm leading-relaxed text-[#777D76]">
                  We only publish verified guest reviews after moderation. Verified stays and guest
                  reflections will appear here as they are approved.
                </p>
              </div>
            )}
          </div>
        </Reveal>
      </section>

      {/* SECTION 10: IMMERSIVE PHOTO GALLERY */}
      <section className="py-20 sm:py-28">
        <Reveal className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl space-y-4">
              <SectionKicker>PHOTO GALLERY</SectionKicker>
              <h2 className="font-serif text-3xl font-normal text-[#183C32] sm:text-4xl lg:text-5xl">
                Moments across <em className="italic text-[#8B715D]">peaks, rooms &amp; table.</em>
              </h2>
              <p className="text-sm leading-relaxed text-[#777D76]">
                Click any photograph to open the full-screen gallery. Every image states clearly
                whether it depicts the resort, a nearby Himalayan landmark, or an illustrative dining
                reference.
              </p>
            </div>
            <Link
              to="/gallery"
              className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#183C32] px-6 py-3 text-xs font-semibold text-[#FFFFFF] transition hover:bg-[#102B24]"
            >
              <span>Open Full Gallery</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <GalleryGridWithLightbox showFilters={false} limit={5} />
        </Reveal>
      </section>

      {/* SECTION 11: LOCATION & CONNECTIVITY */}
      <section className="border-t border-[#183C32]/10 bg-[#EFECE3] py-20 sm:py-24">
        <Reveal className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6 space-y-6">
              <SectionKicker>LOCATION &amp; CONNECTIVITY</SectionKicker>
              <h2 className="font-serif text-3xl font-normal leading-tight text-[#183C32] sm:text-4xl lg:text-5xl">
                Find your way to <em className="italic text-[#8B715D]">Guptkashi.</em>
              </h2>
              <p className="text-sm leading-relaxed text-[#777D76] sm:text-base">
                Located in the Rudraprayag district of Uttarakhand along the Garhwal mountain
                corridor, Forest Side Resort is a tranquil base for valley stays, temple visits, and
                high-altitude journeys.
              </p>

              <div className="space-y-3 rounded-3xl border border-[#183C32]/10 bg-[#FFFFFF] p-6">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#B77B5B]" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#8B715D]">
                      Property Address
                    </p>
                    <p className="mt-1 text-sm text-[#102B24]">
                      {address || contact.data?.location || 'Guptkashi, Rudraprayag, Uttarakhand, India'}
                    </p>
                  </div>
                </div>
                {phone && (
                  <div className="flex items-center gap-3 border-t border-[#183C32]/8 pt-3">
                    <Phone className="h-4 w-4 shrink-0 text-[#183C32]" aria-hidden="true" />
                    <a href={`tel:${phone}`} className="text-sm font-medium text-[#183C32] hover:underline">
                      {phone}
                    </a>
                  </div>
                )}
                {email && (
                  <div className="flex items-center gap-3 border-t border-[#183C32]/8 pt-3">
                    <Mail className="h-4 w-4 shrink-0 text-[#183C32]" aria-hidden="true" />
                    <a href={`mailto:${email}`} className="text-sm font-medium text-[#183C32] hover:underline">
                      {email}
                    </a>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <a
                  href={mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[#183C32] px-6 py-3.5 text-xs font-semibold text-[#FFFFFF] transition hover:bg-[#102B24]"
                >
                  <span>Open in Google Maps</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 rounded-full border border-[#183C32]/20 bg-[#FFFFFF] px-6 py-3.5 text-xs font-semibold text-[#183C32] transition hover:bg-[#F8F7F2]"
                >
                  <span>Contact &amp; Travel Enquiries</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <a
                href={mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative flex min-h-[340px] flex-col justify-between overflow-hidden rounded-3xl border border-[#183C32]/15 bg-[#183C32] p-8 text-[#FFFFFF] shadow-xl"
              >
                <LocalImage
                  asset="guptkashi-temple"
                  alt="Guptkashi in Rudraprayag, Uttarakhand"
                  className="absolute inset-0 block h-full w-full opacity-35 transition duration-700 group-hover:scale-105 group-hover:opacity-45 [&_img]:h-full [&_img]:w-full [&_img]:object-cover"
                />
                <div className="relative z-10 flex items-center justify-between">
                  <Badge variant="ivory" className="bg-[#FFFFFF]/15 text-[#FFFFFF] border-[#FFFFFF]/25">
                    30.52° N · 79.07° E
                  </Badge>
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-[#F8F7F2] text-[#183C32] transition group-hover:scale-110">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </div>
                <div className="relative z-10 space-y-2">
                  <span className="text-[11px] uppercase tracking-[0.2em] text-[#D9C8A9]">
                    Rudraprayag District · Garhwal Himalaya
                  </span>
                  <h3 className="font-serif text-3xl font-normal">Forest Side Resort</h3>
                  <p className="max-w-md text-xs leading-relaxed text-[#F8F7F2]/85">
                    Tap to open directions via Google Maps. Seasonal tariff &amp; live mountain
                    weather tools are available before your drive.
                  </p>
                </div>
              </a>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
