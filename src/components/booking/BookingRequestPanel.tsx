import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  BedDouble,
  Calendar,
  CheckCircle2,
  Copy,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { ApiError, api } from '../../api';
import { propertyTodayIso, useResource } from '../../hooks/useResource';
import type { AvailabilityResponse, PriceQuote, RoomType } from '../../types/resort';
import {
  nextDate,
  notificationDeliveryMessage,
  submitBookingForm,
  type BookingRequestResult,
} from '../../utils/booking';
import { WhatsAppLink } from '../layout/WhatsAppButton';
import { countNights, DateRangeCalendar, formatReadableDate } from '../ui/DateRangeCalendar';
import { Badge, NoticeBanner, SectionKicker } from '../ui/primitives';

export function BookingRequestPanel() {
  const [searchParams] = useSearchParams();
  const dateMin = propertyTodayIso();

  const [checkInDate, setCheckInDate] = useState(searchParams.get('checkIn') || '');
  const [checkOutDate, setCheckOutDate] = useState(searchParams.get('checkOut') || '');
  const [guests, setGuests] = useState(() => {
    const g = Number(searchParams.get('guests') || '2');
    return Number.isFinite(g) && g >= 1 ? Math.min(20, g) : 2;
  });
  const [selectedRoomTypeId, setSelectedRoomTypeId] = useState(searchParams.get('roomTypeId') || '');
  const [showCalendar, setShowCalendar] = useState(true);

  const [busy, setBusy] = useState(false);
  const [checkingAvailability, setCheckingAvailability] = useState(false);
  const [availability, setAvailability] = useState<AvailabilityResponse | null>(null);
  const [availabilityError, setAvailabilityError] = useState('');
  const [quote, setQuote] = useState<PriceQuote | null>(null);

  const [error, setError] = useState('');
  const [reference, setReference] = useState('');
  const [status, setStatus] = useState('');
  const [delivery, setDelivery] = useState('');
  const [copyMessage, setCopyMessage] = useState('');

  const rooms = useResource<RoomType[]>('/rooms');
  const formRef = useRef<HTMLFormElement>(null);
  const submittingRef = useRef(false);

  const selectedRoom = rooms.data?.find((r) => r.id === selectedRoomTypeId);
  const capacityExceeded = Boolean(selectedRoom && guests > selectedRoom.maxOccupancy);
  const nights = countNights(checkInDate, checkOutDate);
  const checkOutMin = checkInDate ? nextDate(checkInDate) : dateMin;

  // Fetch indicative quote automatically when valid dates are picked
  useEffect(() => {
    if (!checkInDate || !checkOutDate || checkOutDate <= checkInDate) {
      setQuote(null);
      return;
    }
    let active = true;
    api<PriceQuote>('/price-quote', {
      method: 'POST',
      body: JSON.stringify({
        checkIn: checkInDate,
        checkOut: checkOutDate,
        ...(selectedRoomTypeId ? { roomTypeId: selectedRoomTypeId } : {}),
      }),
    })
      .then((res) => {
        if (active) setQuote(res);
      })
      .catch(() => {
        if (active) setQuote(null);
      });
    return () => {
      active = false;
    };
  }, [checkInDate, checkOutDate, selectedRoomTypeId]);

  async function checkAvailability() {
    if (submittingRef.current || checkingAvailability) return;
    if (!checkInDate || !checkOutDate || checkOutDate <= checkInDate) {
      setAvailabilityError('Select valid future check-in and check-out dates first.');
      return;
    }
    if (capacityExceeded) {
      setAvailabilityError(
        `${selectedRoom?.name} accommodates up to ${selectedRoom?.maxOccupancy} guests. Reduce guests or select No preference.`,
      );
      return;
    }
    setAvailability(null);
    setAvailabilityError('');
    setCheckingAvailability(true);
    try {
      const result = await api<AvailabilityResponse>('/availability', {
        method: 'POST',
        body: JSON.stringify({
          checkIn: checkInDate,
          checkOut: checkOutDate,
          guests,
          ...(selectedRoomTypeId ? { roomTypeId: selectedRoomTypeId } : {}),
        }),
      });
      setAvailability(result);
    } catch {
      setAvailabilityError(
        'We could not check those dates right now. You can still send a booking request for the resort to review.',
      );
    } finally {
      setCheckingAvailability(false);
    }
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submittingRef.current) return;
    const form = formRef.current;
    if (!form || !form.reportValidity()) return;

    if (!checkInDate || !checkOutDate || checkOutDate <= checkInDate) {
      setError('Check-out must be after check-in. Choose valid future dates and try again.');
      return;
    }
    if (capacityExceeded) {
      setError(
        `That room category accommodates up to ${selectedRoom?.maxOccupancy} guests. Please adjust guests or choose No preference.`,
      );
      return;
    }

    submittingRef.current = true;
    setBusy(true);
    setError('');
    setReference('');
    setStatus('');
    setDelivery('');
    setCopyMessage('');

    const data = new FormData(form);
    try {
      const result = await submitBookingForm(
        data,
        (payload) =>
          api<BookingRequestResult>('/booking-requests', {
            method: 'POST',
            body: JSON.stringify(payload),
          }),
        () => formRef.current?.reset(),
      );
      setReference(result.reference);
      setStatus(result.status);
      setDelivery(notificationDeliveryMessage(result));
      setError('');
      setAvailability(null);
      setCheckInDate('');
      setCheckOutDate('');
    } catch (x) {
      const safeMessages: Record<string, string> = {
        NETWORK_ERROR:
          'The resort service could not be reached. Your details are still here; please try again shortly.',
        INVALID_STAY_DATES:
          'Check-out must be after check-in. Choose valid future dates and try again.',
        VALIDATION_ERROR:
          'Please review the dates, guest count and contact details, then try again.',
        INVALID_ROOM_TYPE:
          'That room preference is no longer available. Choose another option or select no preference.',
        GUEST_COUNT_EXCEEDS_CAPACITY:
          'That room category cannot accommodate this guest count. Choose another category or select no preference.',
        ROOM_DATE_CONFLICT:
          'We could not accept that room request for those dates. Please change the dates or contact the resort.',
      };
      setError(
        x instanceof ApiError
          ? safeMessages[x.code] ||
              'We could not submit your request. Your details are still here; please try again or contact the resort.'
          : 'We could not submit your request. Your details are still here; please try again or contact the resort.',
      );
    } finally {
      submittingRef.current = false;
      setBusy(false);
    }
  }

  async function copyReference() {
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(reference);
      setCopyMessage('Copied to clipboard');
    } catch {
      setCopyMessage('Select the reference above to copy');
    }
  }

  const availabilityMessage =
    availability?.availabilityKnown === false
      ? 'The resort confirms room availability manually. Submit your request and our team will check your dates promptly.'
      : availability?.availabilityKnown === true
        ? availability.status === 'INFORMATIONAL_ONLY'
          ? 'Availability information is shown for your dates. The resort must confirm your request before a reservation is made.'
          : 'No suitable room inventory is currently listed for these dates. Contact the resort to discuss options.'
        : '';

  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
      {/* Left Column: Booking Form */}
      <div className="lg:col-span-7 space-y-6">
        <div className="rounded-3xl border border-[#183C32]/12 bg-[#FFFFFF] p-6 shadow-xs sm:p-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[#183C32]/10 pb-5">
            <div>
              <SectionKicker>STAY DATES</SectionKicker>
              <h2 className="mt-2 font-serif text-2xl text-[#183C32]">
                Choose your check-in &amp; check-out
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setShowCalendar((s) => !s)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#183C32]/15 bg-[#F8F7F2] px-3.5 py-2 text-xs font-medium text-[#183C32] hover:bg-[#183C32]/8 cursor-pointer"
            >
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{showCalendar ? 'Hide calendar' : 'Show calendar'}</span>
            </button>
          </div>

          {showCalendar && (
            <div className="mb-6 rounded-2xl border border-[#183C32]/10 bg-[#F8F7F2] p-4 sm:p-5">
              <DateRangeCalendar
                checkIn={checkInDate}
                checkOut={checkOutDate}
                monthsToShow={2}
                onSelectRange={(nextIn, nextOut) => {
                  setCheckInDate(nextIn);
                  setCheckOutDate(nextOut);
                  setAvailability(null);
                  setAvailabilityError('');
                }}
              />
            </div>
          )}

          <form ref={formRef} className="space-y-6" onSubmit={submit}>
            <div className="grid gap-4 sm:grid-cols-3">
              <label className="flex flex-col gap-1.5 text-xs font-medium text-[#777D76]">
                <span>Check-in *</span>
                <input
                  name="checkIn"
                  type="date"
                  required
                  min={dateMin}
                  value={checkInDate}
                  onChange={(e) => {
                    const v = e.target.value;
                    setCheckInDate(v);
                    if (checkOutDate && v >= checkOutDate) setCheckOutDate('');
                    setAvailability(null);
                    setAvailabilityError('');
                  }}
                  className="h-11 rounded-xl border border-[#183C32]/15 bg-[#F8F7F2] px-3 text-sm text-[#102B24]"
                />
              </label>
              <label className="flex flex-col gap-1.5 text-xs font-medium text-[#777D76]">
                <span>Check-out *</span>
                <input
                  name="checkOut"
                  type="date"
                  required
                  min={checkOutMin}
                  value={checkOutDate}
                  onChange={(e) => {
                    setCheckOutDate(e.target.value);
                    setAvailability(null);
                    setAvailabilityError('');
                  }}
                  className="h-11 rounded-xl border border-[#183C32]/15 bg-[#F8F7F2] px-3 text-sm text-[#102B24]"
                />
              </label>
              <label className="flex flex-col gap-1.5 text-xs font-medium text-[#777D76]">
                <span>Guests *</span>
                <input
                  name="guests"
                  type="number"
                  required
                  min={1}
                  max={20}
                  step={1}
                  value={guests}
                  onChange={(e) => {
                    setGuests(Math.max(1, Math.min(20, Number(e.target.value) || 1)));
                    setAvailability(null);
                  }}
                  className="h-11 rounded-xl border border-[#183C32]/15 bg-[#F8F7F2] px-3 text-sm text-[#102B24]"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1.5 text-xs font-medium text-[#777D76]">
              <span>Room preference</span>
              <select
                name="roomTypeId"
                value={selectedRoomTypeId}
                disabled={rooms.loading}
                onChange={(e) => {
                  setSelectedRoomTypeId(e.target.value);
                  setAvailability(null);
                }}
                className="h-11 rounded-xl border border-[#183C32]/15 bg-[#F8F7F2] px-3.5 text-sm text-[#102B24]"
              >
                <option value="">No preference (let the resort recommend)</option>
                {rooms.data?.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} · up to {r.maxOccupancy} guests
                  </option>
                ))}
              </select>
            </label>

            {capacityExceeded && (
              <NoticeBanner tone="warning">
                <strong>{selectedRoom?.name}</strong> accommodates up to {selectedRoom?.maxOccupancy}{' '}
                guests. Please reduce guest count or choose “No preference”.
              </NoticeBanner>
            )}

            <div className="border-t border-[#183C32]/10 pt-5">
              <h3 className="mb-4 font-serif text-xl text-[#183C32]">Your Contact Details</h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="flex flex-col gap-1.5 text-xs font-medium text-[#777D76]">
                  <span>Full name *</span>
                  <input
                    name="name"
                    type="text"
                    required
                    autoComplete="name"
                    minLength={2}
                    maxLength={180}
                    placeholder="e.g. Aarav Sharma"
                    className="h-11 rounded-xl border border-[#183C32]/15 bg-[#F8F7F2] px-3.5 text-sm text-[#102B24]"
                  />
                </label>
                <label className="flex flex-col gap-1.5 text-xs font-medium text-[#777D76]">
                  <span>Phone / Mobile number *</span>
                  <input
                    name="phone"
                    type="tel"
                    required
                    autoComplete="tel"
                    minLength={7}
                    maxLength={40}
                    pattern="\+?[0-9\s\(\).\-]{7,40}"
                    title="Use 7–40 characters containing a phone number, spaces or common phone punctuation."
                    placeholder="+91 98..."
                    className="h-11 rounded-xl border border-[#183C32]/15 bg-[#F8F7F2] px-3.5 text-sm text-[#102B24]"
                  />
                </label>
              </div>
              <label className="mt-4 flex flex-col gap-1.5 text-xs font-medium text-[#777D76]">
                <span>Email address (for booking reference copy)</span>
                <input
                  name="email"
                  type="email"
                  autoComplete="email"
                  maxLength={320}
                  placeholder="you@example.com"
                  className="h-11 rounded-xl border border-[#183C32]/15 bg-[#F8F7F2] px-3.5 text-sm text-[#102B24]"
                />
              </label>
              <label className="mt-4 flex flex-col gap-1.5 text-xs font-medium text-[#777D76]">
                <span>Special requests or arrival notes</span>
                <textarea
                  name="specialRequests"
                  rows={3}
                  maxLength={2000}
                  placeholder="Expected arrival time, dietary notes, valley-view preference, or elderly accessibility needs…"
                  className="rounded-xl border border-[#183C32]/15 bg-[#F8F7F2] p-3.5 text-sm text-[#102B24]"
                />
              </label>

              <label className="mt-4 flex items-start gap-3 text-xs leading-relaxed text-[#777D76] cursor-pointer">
                <input
                  name="whatsappOptIn"
                  type="checkbox"
                  className="mt-0.5 h-4 w-4 accent-[#183C32]"
                />
                <span>
                  I consent to receive booking status and mountain travel updates by WhatsApp.
                  (Optional)
                </span>
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="submit"
                disabled={busy || checkingAvailability}
                className="inline-flex items-center gap-2 rounded-full bg-[#183C32] px-7 py-3.5 text-xs font-semibold text-[#FFFFFF] shadow-sm transition hover:bg-[#102B24] disabled:opacity-60 cursor-pointer"
              >
                <span>{busy ? 'Sending request…' : 'Submit Booking Request'}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={checkAvailability}
                disabled={busy || checkingAvailability}
                className="inline-flex items-center gap-2 rounded-full border border-[#183C32]/25 bg-[#FFFFFF] px-6 py-3.5 text-xs font-semibold text-[#183C32] transition hover:bg-[#F8F7F2] disabled:opacity-60 cursor-pointer"
              >
                <span>{checkingAvailability ? 'Checking dates…' : 'Check Availability'}</span>
              </button>
              <WhatsAppLink
                message={() =>
                  `Hello, I would like to enquire about a stay${
                    checkInDate && checkOutDate ? ` from ${checkInDate} to ${checkOutDate}` : ''
                  }${guests ? ` for ${guests} guests` : ''} at Forest Side Resort, Guptkashi.`
                }
                className="inline-flex items-center gap-2 rounded-full border border-[#879B83]/50 bg-[#F8F7F2] px-5 py-3.5 text-xs font-semibold text-[#183C32] transition hover:bg-[#879B83]/15"
              >
                WhatsApp Enquiry
              </WhatsAppLink>
            </div>

            <p className="text-xs text-[#777D76]">
              Availability information is not a reservation. The resort confirms each booking request
              personally.
            </p>
          </form>
        </div>

        {error && <NoticeBanner tone="error">{error}</NoticeBanner>}
        {availabilityError && <NoticeBanner tone="warning">{availabilityError}</NoticeBanner>}

        {availability && (
          <div
            role="status"
            className="rounded-3xl border border-[#879B83]/40 bg-[#FFFFFF] p-6 shadow-xs"
          >
            <p className="text-sm font-medium text-[#183C32]">{availabilityMessage}</p>
            {availability.roomTypes && availability.roomTypes.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {availability.roomTypes.map((room) => (
                  <Badge key={room.roomTypeId} variant="sage">
                    {room.roomType}: {room.availableCount} room
                    {room.availableCount === 1 ? '' : 's'} shown available
                  </Badge>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Booking Confirmation Card */}
        {reference && (
          <section
            role="status"
            aria-labelledby="booking-success-title"
            className="rounded-3xl border border-[#183C32]/20 bg-[#FFFFFF] p-6 shadow-xl sm:p-8"
          >
            <div className="flex items-start gap-4">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#183C32]/10 text-[#183C32]">
                <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
              </span>
              <div>
                <SectionKicker>REQUEST RECEIVED</SectionKicker>
                <h2 id="booking-success-title" className="mt-2 font-serif text-3xl text-[#183C32]">
                  Your request has been received!
                </h2>
                <p className="mt-1 text-sm text-[#777D76]">
                  Thank you for choosing Forest Side Resort, Guptkashi.
                </p>
              </div>
            </div>

            <div className="mt-6 rounded-2xl border border-[#183C32]/15 bg-[#F8F7F2] p-5">
              <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#777D76]">
                Booking Reference
              </span>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                <code className="font-mono text-xl font-bold tracking-wider text-[#183C32]">
                  {reference}
                </code>
                <button
                  type="button"
                  onClick={copyReference}
                  className="inline-flex items-center gap-2 rounded-full border border-[#183C32]/20 bg-[#FFFFFF] px-4 py-2 text-xs font-medium text-[#183C32] transition hover:bg-[#183C32] hover:text-[#FFFFFF] cursor-pointer"
                >
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copy reference</span>
                </button>
              </div>
              {copyMessage && <small className="mt-2 block text-xs text-[#879B83]">{copyMessage}</small>}
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <Badge variant="forest">
                {status === 'REQUESTED'
                  ? 'REQUESTED · AWAITING REVIEW'
                  : status === 'CONFIRMED'
                    ? 'RESERVATION CONFIRMED'
                    : status || 'AWAITING RESORT REVIEW'}
              </Badge>
            </div>

            <p className="mt-4 text-sm text-[#777D76]">{delivery}</p>

            <div className="mt-6 border-t border-[#183C32]/10 pt-5">
              <h3 className="font-serif text-lg text-[#183C32]">What happens next?</h3>
              <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-[#777D76]">
                <li>The resort team reviews your requested dates and room preference.</li>
                <li>We contact you directly regarding room availability and applicable tariff.</li>
                <li>Your reservation is confirmed only after the resort accepts your request.</li>
              </ol>
            </div>

            <p className="mt-5 rounded-xl border-l-4 border-[#B77B5B] bg-[#FBF4EC] px-4 py-3 text-xs leading-relaxed text-[#6D4128]">
              Your booking request has been received, but your stay is not yet confirmed. The resort
              will contact you after reviewing availability.
            </p>
          </section>
        )}
      </div>

      {/* Right Column: Live Booking Summary */}
      <aside className="lg:col-span-5 lg:sticky lg:top-28 space-y-6">
        <div className="rounded-3xl border border-[#183C32]/12 bg-[#FFFFFF] p-6 shadow-md sm:p-7">
          <div className="border-b border-[#183C32]/10 pb-4">
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8B715D]">
              Stay Summary
            </span>
            <h3 className="mt-1 font-serif text-2xl text-[#183C32]">Forest Side Resort</h3>
            <p className="text-xs text-[#777D76]">Guptkashi, Rudraprayag · Uttarakhand</p>
          </div>

          <div className="mt-5 space-y-4 text-sm">
            <div className="grid grid-cols-2 gap-3 rounded-2xl bg-[#F8F7F2] p-4">
              <div>
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#777D76]">
                  Check-in
                </span>
                <strong className="mt-1 block text-sm text-[#102B24]">
                  {checkInDate ? formatReadableDate(checkInDate) : 'Not selected'}
                </strong>
              </div>
              <div>
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#777D76]">
                  Check-out
                </span>
                <strong className="mt-1 block text-sm text-[#102B24]">
                  {checkOutDate ? formatReadableDate(checkOutDate) : 'Not selected'}
                </strong>
              </div>
            </div>

            <div className="flex items-center justify-between border-b border-[#183C32]/10 py-2">
              <span className="flex items-center gap-2 text-[#777D76]">
                <Calendar className="h-4 w-4 text-[#8B715D]" aria-hidden="true" />
                Duration
              </span>
              <strong className="text-[#183C32]">
                {nights > 0 ? `${nights} night${nights === 1 ? '' : 's'}` : 'Select dates'}
              </strong>
            </div>

            <div className="flex items-center justify-between border-b border-[#183C32]/10 py-2">
              <span className="flex items-center gap-2 text-[#777D76]">
                <Users className="h-4 w-4 text-[#8B715D]" aria-hidden="true" />
                Guests
              </span>
              <strong className="text-[#183C32]">
                {guests} {guests === 1 ? 'guest' : 'guests'}
              </strong>
            </div>

            <div className="flex items-center justify-between border-b border-[#183C32]/10 py-2">
              <span className="flex items-center gap-2 text-[#777D76]">
                <BedDouble className="h-4 w-4 text-[#8B715D]" aria-hidden="true" />
                Room Category
              </span>
              <strong className="text-right text-[#183C32]">
                {selectedRoom ? selectedRoom.name : 'No preference'}
              </strong>
            </div>

            {/* Price Quote Box */}
            <div className="rounded-2xl border border-[#183C32]/10 bg-[#F8F7F2] p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#8B715D]">
                  Indicative Tariff
                </span>
                <span className="font-serif text-xl text-[#183C32]">
                  {quote?.status === 'QUOTE_READY' && quote.accommodationTotal
                    ? `${quote.currency} ${quote.accommodationTotal}`
                    : 'Confirmed on review'}
                </span>
              </div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-[#777D76]">
                {quote?.status === 'QUOTE_READY'
                  ? `Based on ${quote.nights} nights of published seasonal rates. Final taxes & extras confirmed by the resort.`
                  : 'Exact tariff is confirmed personally by the resort when reviewing your booking request.'}
              </p>
            </div>
          </div>

          <div className="mt-5 flex items-start gap-2.5 text-xs leading-relaxed text-[#777D76]">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#183C32]" aria-hidden="true" />
            <span>
              No online payment card is required here. Submitting creates an official{' '}
              <code className="font-mono text-[#183C32]">FSR</code> request for direct resort
              confirmation.
            </span>
          </div>
        </div>
      </aside>
    </div>
  );
}
