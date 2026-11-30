import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  BedDouble,
  Check,
  Clock,
  MapPin,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { useResource } from '../hooks/useResource';
import type { ResortInfo, RoomType, SeasonalRate } from '../types/resort';
import PropertyImage from '../components/PropertyImage';
import { TariffExplorer } from '../components/booking/TariffExplorer';
import { countNights, DateRangeCalendar, formatReadableDate } from '../components/ui/DateRangeCalendar';
import { Accordion, Badge, EmptyStateCard, Reveal, SectionKicker, Skeleton } from '../components/ui/primitives';

const PROPERTY_PHOTOS = [
  {
    asset: 'rooms/forest-side-room-03',
    title: 'Mountain-View Guest Room',
    caption: 'Owner-supplied room photograph with hillside panorama',
  },
  {
    asset: 'property/forest-side-window-view-01',
    title: 'The Ridge Through the Window',
    caption: 'Owner-supplied valley view photograph',
  },
  {
    asset: 'rooms/forest-side-room-02',
    title: 'Wood-Finished Bedroom & Terrace Door',
    caption: 'Owner-supplied room photograph',
  },
  {
    asset: 'rooms/forest-side-room-04',
    title: 'Spacious Family Room',
    caption: 'Owner-supplied room photograph',
  },
  {
    asset: 'rooms/forest-side-room-01',
    title: 'Timber-Panelled Suite',
    caption: 'Owner-supplied room photograph',
  },
  {
    asset: 'property/forest-side-window-view-02',
    title: 'Lawn & Mountain Horizon',
    caption: 'Owner-supplied property view photograph',
  },
];

const HOUSE_RULES = [
  {
    id: 'check-in-out',
    title: 'Check-in, Check-out & Arrival Coordination',
    content:
      'Mountain travel along the Rudraprayag–Guptkashi highway can be affected by road conditions and weather. Please share your approximate arrival time in your booking request so our hosts can welcome you warmly and prepare meals if requested.',
  },
  {
    id: 'confirmation',
    title: 'How Reservation Confirmation Works',
    content:
      'Every submission on our website creates an official booking request (REQUESTED status). Our team reviews room allocation, guest capacity, and published seasonal tariffs before confirming your stay.',
  },
  {
    id: 'quiet-hours',
    title: 'Tranquil Mountain Environment & Respect for Neighbours',
    content:
      'Forest Side Resort is designed as a peaceful retreat in the Garhwal hills. Guests are encouraged to enjoy the mountain stillness, especially during late evenings and early mornings.',
  },
  {
    id: 'dining-requests',
    title: 'Dietary Notes & Kitchen Timings',
    content:
      'Freshly cooked meals can be arranged with advance notice. Let us know your dietary preferences or allergies on the Meal Preferences page ahead of your arrival.',
  },
];

export function RoomsPage() {
  const [searchParams] = useSearchParams();
  const rooms = useResource<RoomType[]>('/rooms');
  const rates = useResource<SeasonalRate[]>('/tariffs');
  const resort = useResource<ResortInfo>('/resort');

  const [activePhoto, setActivePhoto] = useState(0);
  const [selectedRoomId, setSelectedRoomId] = useState(searchParams.get('category') || '');
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests, setGuests] = useState(2);

  const selectedRoom = rooms.data?.find(
    (r) => r.id === selectedRoomId || r.slug === selectedRoomId,
  ) ?? rooms.data?.[0];

  const nights = countNights(checkIn, checkOut);

  function ratesForRoom(roomId: string) {
    return (rates.data ?? []).filter((r) => r.roomType?.id === roomId || r.roomType === null);
  }

  function bookingUrl(roomId?: string) {
    const q = new URLSearchParams();
    if (checkIn) q.set('checkIn', checkIn);
    if (checkOut) q.set('checkOut', checkOut);
    if (guests) q.set('guests', String(guests));
    if (roomId) q.set('roomTypeId', roomId);
    const qs = q.toString();
    return qs ? `/book?${qs}` : '/book';
  }

  return (
    <div className="bg-[#F8F7F2] text-[#102B24]">
      {/* Property Header */}
      <section className="border-b border-[#183C32]/10 bg-[#FFFFFF] py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-3xl space-y-4">
              <SectionKicker>HOMESTAY &amp; ACCOMMODATION</SectionKicker>
              <h1 className="font-serif text-4xl font-normal leading-tight text-[#183C32] sm:text-5xl lg:text-6xl">
                Forest Side Resort,{' '}
                <em className="italic text-[#8B715D]">Guptkashi Homestay.</em>
              </h1>
              <div className="flex flex-wrap items-center gap-4 text-sm text-[#777D76]">
                <span className="inline-flex items-center gap-1.5 text-[#183C32] font-medium">
                  <MapPin className="h-4 w-4 text-[#B77B5B]" aria-hidden="true" />
                  {resort.data?.location || 'Guptkashi, Rudraprayag, Uttarakhand, India'}
                </span>
                <span>·</span>
                <span>Owner-verified rooms &amp; seasonal tariffs</span>
              </div>
            </div>
            <Link
              to={bookingUrl(selectedRoom?.id)}
              className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#183C32] px-6 py-3.5 text-xs font-semibold text-[#FFFFFF] shadow-sm transition hover:bg-[#102B24]"
            >
              <span>Request Your Stay</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {/* Airbnb-style Hero Photo Mosaic */}
          <div className="mt-8 grid gap-4 lg:grid-cols-12">
            <div className="lg:col-span-8 overflow-hidden rounded-3xl border border-[#183C32]/10 bg-[#F8F7F2]">
              <div className="relative aspect-[16/10] overflow-hidden">
                <PropertyImage
                  asset={PROPERTY_PHOTOS[activePhoto].asset}
                  alt={PROPERTY_PHOTOS[activePhoto].title}
                  loading="eager"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#102B24]/85 via-[#102B24]/25 to-transparent p-6 text-[#FFFFFF]">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#D9C8A9]">
                    {PROPERTY_PHOTOS[activePhoto].caption}
                  </span>
                  <h2 className="mt-1 font-serif text-2xl">{PROPERTY_PHOTOS[activePhoto].title}</h2>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3 lg:col-span-4 lg:grid-cols-2">
              {PROPERTY_PHOTOS.map((photo, idx) => (
                <button
                  key={photo.asset}
                  type="button"
                  onClick={() => setActivePhoto(idx)}
                  aria-label={`View ${photo.title}`}
                  className={`group relative overflow-hidden rounded-2xl border-2 transition cursor-pointer ${
                    activePhoto === idx
                      ? 'border-[#183C32] ring-2 ring-[#183C32]/20'
                      : 'border-transparent opacity-80 hover:opacity-100'
                  }`}
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#EAE6DC]">
                    <PropertyImage
                      asset={photo.asset}
                      alt={photo.title}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Main Content + Sticky Booking Summary */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
            {/* Left Details */}
            <div className="lg:col-span-7 space-y-12">
              {/* Property Intro */}
              <div className="space-y-4 border-b border-[#183C32]/12 pb-10">
                <SectionKicker>THE PROPERTY</SectionKicker>
                <h2 className="font-serif text-3xl text-[#183C32]">
                  A calm base in the Rudraprayag mountains
                </h2>
                <p className="text-base leading-relaxed text-[#777D76]">
                  {resort.data?.contacts?.['resort.description'] ||
                    'Designed with warm wood interiors and expansive windows opening onto the Garhwal hills, Forest Side Resort offers a peaceful mountain homestay experience with attentive local hospitality and home-cooked dining.'}
                </p>
              </div>

              {/* Room Categories */}
              <div className="space-y-6">
                <div>
                  <SectionKicker>ROOM CATEGORIES</SectionKicker>
                  <h2 className="mt-2 font-serif text-3xl text-[#183C32]">
                    Published rooms &amp; amenities
                  </h2>
                </div>

                {rooms.loading ? (
                  <div className="space-y-4">
                    <Skeleton className="h-44" />
                    <Skeleton className="h-44" />
                  </div>
                ) : rooms.error ? (
                  <EmptyStateCard
                    title="Room categories could not be loaded"
                    description={rooms.error}
                  />
                ) : rooms.data && rooms.data.length > 0 ? (
                  <div className="space-y-5">
                    {rooms.data.map((room) => {
                      const roomRates = ratesForRoom(room.id);
                      const isSelected = selectedRoom?.id === room.id;
                      return (
                        <article
                          key={room.id}
                          className={`rounded-3xl border bg-[#FFFFFF] p-6 transition ${
                            isSelected
                              ? 'border-[#183C32] shadow-md'
                              : 'border-[#183C32]/12 hover:border-[#183C32]/35'
                          }`}
                        >
                          <div className="flex flex-wrap items-start justify-between gap-4">
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <h3 className="font-serif text-2xl text-[#183C32]">{room.name}</h3>
                                <Badge variant={room.inventoryConfigured ? 'sage' : 'ivory'}>
                                  {room.inventoryConfigured
                                    ? 'Availability by request'
                                    : 'Inventory pending'}
                                </Badge>
                              </div>
                              <p className="flex items-center gap-2 text-xs text-[#777D76]">
                                <Users className="h-3.5 w-3.5 text-[#8B715D]" aria-hidden="true" />
                                Maximum occupancy: {room.maxOccupancy}{' '}
                                {room.maxOccupancy === 1 ? 'guest' : 'guests'}
                              </p>
                            </div>

                            {roomRates.length > 0 && (
                              <div className="text-right">
                                <span className="text-[10px] uppercase tracking-wider text-[#777D76]">
                                  Published from
                                </span>
                                <p className="font-serif text-2xl text-[#183C32]">
                                  {roomRates[0].currency} {roomRates[0].amount}
                                  <span className="font-sans text-xs font-normal text-[#777D76]">
                                    {' '}
                                    / night
                                  </span>
                                </p>
                              </div>
                            )}
                          </div>

                          <p className="mt-4 text-sm leading-relaxed text-[#777D76]">
                            {room.description ||
                              'Room description and bedding details will be confirmed by the resort upon enquiry.'}
                          </p>

                          {room.amenities && room.amenities.length > 0 && (
                            <div className="mt-5 flex flex-wrap gap-2">
                              {room.amenities.map((amenity) => (
                                <span
                                  key={amenity}
                                  className="inline-flex items-center gap-1.5 rounded-full border border-[#183C32]/10 bg-[#F8F7F2] px-3 py-1 text-xs text-[#102B24]"
                                >
                                  <Check className="h-3 w-3 text-[#879B83]" aria-hidden="true" />
                                  {amenity}
                                </span>
                              ))}
                            </div>
                          )}

                          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#183C32]/10 pt-4">
                            <button
                              type="button"
                              onClick={() => setSelectedRoomId(room.id)}
                              className="text-xs font-semibold text-[#8B715D] underline underline-offset-4 hover:text-[#183C32] cursor-pointer"
                            >
                              {isSelected ? 'Selected for summary' : 'Select in booking summary'}
                            </button>
                            <Link
                              to={bookingUrl(room.id)}
                              className="inline-flex items-center gap-2 rounded-full bg-[#183C32] px-5 py-2.5 text-xs font-semibold text-[#FFFFFF] transition hover:bg-[#102B24]"
                            >
                              <span>Request This Room</span>
                              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </Link>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                ) : (
                  <EmptyStateCard
                    title="Room categories have not been published yet"
                    description="The owner has not published room categories in the live catalog yet. Send a booking request with your dates and guest count for direct confirmation."
                    action={
                      <Link
                        to="/book"
                        className="inline-flex items-center gap-2 rounded-full bg-[#183C32] px-6 py-3 text-xs font-semibold text-[#FFFFFF]"
                      >
                        Send Booking Request <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    }
                  />
                )}
              </div>

              {/* Check-in Info & House Rules */}
              <div className="space-y-5 pt-4">
                <div>
                  <SectionKicker>STAY GUIDANCE</SectionKicker>
                  <h2 className="mt-2 font-serif text-3xl text-[#183C32]">
                    Check-in information &amp; house rules
                  </h2>
                </div>
                <Accordion items={HOUSE_RULES} />
              </div>
            </div>

            {/* Right Sticky Availability & Booking Summary Card */}
            <aside className="lg:col-span-5 lg:sticky lg:top-28">
              <div className="rounded-3xl border border-[#183C32]/15 bg-[#FFFFFF] p-6 shadow-xl sm:p-7">
                <div className="flex items-start justify-between gap-3 border-b border-[#183C32]/10 pb-4">
                  <div>
                    <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8B715D]">
                      Plan Your Dates
                    </span>
                    <h3 className="mt-1 font-serif text-2xl text-[#183C32]">
                      {selectedRoom ? selectedRoom.name : 'Forest Side Stay'}
                    </h3>
                  </div>
                  <BedDouble className="h-5 w-5 text-[#183C32]" aria-hidden="true" />
                </div>

                <div className="mt-5 rounded-2xl border border-[#183C32]/10 bg-[#F8F7F2] p-4">
                  <DateRangeCalendar
                    checkIn={checkIn}
                    checkOut={checkOut}
                    monthsToShow={1}
                    onSelectRange={(nextIn, nextOut) => {
                      setCheckIn(nextIn);
                      setCheckOut(nextOut);
                    }}
                  />
                </div>

                <div className="mt-5 space-y-3 text-sm">
                  <div className="flex items-center justify-between">
                    <label htmlFor="rooms-guest-select" className="text-[#777D76]">
                      Guests
                    </label>
                    <select
                      id="rooms-guest-select"
                      value={guests}
                      onChange={(e) => setGuests(Number(e.target.value))}
                      className="rounded-xl border border-[#183C32]/15 bg-[#F8F7F2] px-3 py-1.5 text-sm font-medium text-[#183C32]"
                    >
                      {[1, 2, 3, 4, 5, 6, 8, 10].map((n) => (
                        <option key={n} value={n}>
                          {n} {n === 1 ? 'guest' : 'guests'}
                        </option>
                      ))}
                    </select>
                  </div>

                  {checkIn && checkOut && (
                    <div className="flex items-center justify-between border-t border-[#183C32]/10 pt-3">
                      <span className="text-[#777D76]">Selected stay</span>
                      <strong className="text-[#183C32]">
                        {formatReadableDate(checkIn)} → {formatReadableDate(checkOut)} ({nights}N)
                      </strong>
                    </div>
                  )}
                </div>

                <div className="mt-6 space-y-3">
                  <Link
                    to={bookingUrl(selectedRoom?.id)}
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-[#183C32] px-6 py-3.5 text-xs font-semibold text-[#FFFFFF] shadow-sm transition hover:bg-[#102B24]"
                  >
                    <span>Continue to Booking Request</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <div className="flex items-center justify-center gap-4 pt-1 text-[11px] text-[#777D76]">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-[#8B715D]" aria-hidden="true" />
                      Confirmed by resort
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <ShieldCheck className="h-3.5 w-3.5 text-[#879B83]" aria-hidden="true" />
                      No prepayment required
                    </span>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* Tariff Explorer Section */}
      <section className="border-t border-[#183C32]/10 bg-[#EFECE3]/60 py-16 sm:py-24">
        <Reveal className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <TariffExplorer />
        </Reveal>
      </section>

      {/* Dining Cross-link Banner */}
      <section className="bg-[#183C32] py-14 text-[#F8F7F2]">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-5 sm:px-8 md:flex-row md:items-center lg:px-10">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-[#D9C8A9]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Enhance Your Stay</span>
            </div>
            <h2 className="font-serif text-3xl text-[#FFFFFF]">
              Planning meals during your visit?
            </h2>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/restaurant"
              className="inline-flex items-center gap-2 rounded-full bg-[#F8F7F2] px-6 py-3 text-xs font-semibold text-[#183C32]"
            >
              Explore Restaurant <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              to="/hospitality"
              className="inline-flex items-center gap-2 rounded-full border border-[#FFFFFF]/30 px-6 py-3 text-xs font-semibold text-[#FFFFFF]"
            >
              Share Meal Preferences
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
