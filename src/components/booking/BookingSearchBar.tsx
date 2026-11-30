import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, BedDouble, Calendar, CheckCircle2, Minus, Plus, Search, Users } from 'lucide-react';
import { api } from '../../api';
import { propertyTodayIso } from '../../hooks/useResource';
import type { AvailabilityResponse, RoomType } from '../../types/resort';
import { nextDate } from '../../utils/booking';
import { countNights, DateRangeCalendar, formatReadableDate } from '../ui/DateRangeCalendar';

function summarizeAvailability(availability: AvailabilityResponse): string {
  if (availability.availabilityKnown === false) {
    return 'Availability is currently confirmed directly by our team. Submit a booking request and we will verify your dates promptly.';
  }
  if (availability.availabilityKnown === true && Array.isArray(availability.roomTypes)) {
    if (
      availability.roomTypes.length > 0 &&
      availability.roomTypes.every((room) => Number(room.availableCount) <= 0)
    ) {
      return 'No configured rooms appear available for these exact dates. Contact us to check alternative rooms or dates.';
    }
    return 'Indicative availability is shown below. Every stay is confirmed by the resort team after reviewing your request.';
  }
  return 'Availability could not be verified automatically. Continue with a booking request and our team will confirm.';
}

export function BookingSearchBar({ rooms }: { rooms: RoomType[] | null }) {
  const navigate = useNavigate();
  const dateMin = propertyTodayIso();

  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests, setGuests] = useState(2);
  const [roomTypeId, setRoomTypeId] = useState('');
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [guestsOpen, setGuestsOpen] = useState(false);

  const [checking, setChecking] = useState(false);
  const [availability, setAvailability] = useState<AvailabilityResponse | null>(null);
  const [availabilityError, setAvailabilityError] = useState('');

  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(event: MouseEvent) {
      if (barRef.current && !barRef.current.contains(event.target as Node)) {
        setCalendarOpen(false);
        setGuestsOpen(false);
      }
    }
    function handleEsc(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setCalendarOpen(false);
        setGuestsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const nights = countNights(checkIn, checkOut);

  function buildBookingQuery() {
    const q = new URLSearchParams();
    if (checkIn) q.set('checkIn', checkIn);
    if (checkOut) q.set('checkOut', checkOut);
    if (guests) q.set('guests', String(guests));
    if (roomTypeId) q.set('roomTypeId', roomTypeId);
    return q.toString();
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setCalendarOpen(false);
    setGuestsOpen(false);

    if (!checkIn || !checkOut || checkOut <= checkIn) {
      setAvailabilityError('Please select valid future check-in and check-out dates.');
      setCalendarOpen(true);
      return;
    }

    setChecking(true);
    setAvailability(null);
    setAvailabilityError('');
    try {
      const result = await api<AvailabilityResponse>('/availability', {
        method: 'POST',
        body: JSON.stringify({
          checkIn,
          checkOut,
          guests,
          ...(roomTypeId ? { roomTypeId } : {}),
        }),
      });
      setAvailability(result);
    } catch {
      setAvailabilityError(
        'We could not verify availability right now. You can still send a booking request for our team to review.',
      );
    } finally {
      setChecking(false);
    }
  }

  return (
    <div id="availability" ref={barRef} className="relative z-30 mx-auto -mt-12 max-w-6xl px-4 sm:px-6 lg:px-8">
      <form
        onSubmit={handleSubmit}
        className="rounded-3xl border border-[#183C32]/12 bg-[#FFFFFF] p-4 shadow-[0_24px_60px_-15px_rgba(16,43,36,0.16)] sm:p-5 lg:rounded-full lg:p-2.5 lg:pl-7"
        aria-label="Check stay availability"
      >
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_0.9fr_1fr_auto] lg:items-center lg:gap-0">
          {/* Check-in */}
          <div className="relative flex flex-col justify-center rounded-2xl px-3 py-2 transition hover:bg-[#F8F7F2] lg:rounded-l-full lg:border-r lg:border-[#183C32]/10 lg:pr-4">
            <button
              type="button"
              onClick={() => {
                setCalendarOpen((v) => !v);
                setGuestsOpen(false);
              }}
              className="flex w-full items-center gap-3 text-left cursor-pointer"
            >
              <Calendar className="h-4 w-4 shrink-0 text-[#8B715D]" aria-hidden="true" />
              <div className="min-w-0">
                <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#777D76]">
                  Check-in
                </span>
                <span className={`block truncate text-sm font-medium ${checkIn ? 'text-[#102B24]' : 'text-[#777D76]'}`}>
                  {checkIn ? formatReadableDate(checkIn) : 'Add date'}
                </span>
              </div>
            </button>
            <input
              type="date"
              name="checkIn"
              aria-label="Check-in date"
              min={dateMin}
              value={checkIn}
              onChange={(e) => {
                const val = e.target.value;
                setCheckIn(val);
                if (checkOut && val >= checkOut) setCheckOut('');
                setAvailability(null);
                setAvailabilityError('');
              }}
              className="sr-only"
              tabIndex={-1}
            />
          </div>

          {/* Check-out */}
          <div className="relative flex flex-col justify-center rounded-2xl px-3 py-2 transition hover:bg-[#F8F7F2] lg:border-r lg:border-[#183C32]/10 lg:px-5">
            <button
              type="button"
              onClick={() => {
                setCalendarOpen((v) => !v);
                setGuestsOpen(false);
              }}
              className="flex w-full items-center gap-3 text-left cursor-pointer"
            >
              <Calendar className="h-4 w-4 shrink-0 text-[#8B715D]" aria-hidden="true" />
              <div className="min-w-0">
                <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#777D76]">
                  Check-out {nights > 0 ? `· ${nights}N` : ''}
                </span>
                <span className={`block truncate text-sm font-medium ${checkOut ? 'text-[#102B24]' : 'text-[#777D76]'}`}>
                  {checkOut ? formatReadableDate(checkOut) : 'Add date'}
                </span>
              </div>
            </button>
            <input
              type="date"
              name="checkOut"
              aria-label="Check-out date"
              min={checkIn ? nextDate(checkIn) : dateMin}
              value={checkOut}
              onChange={(e) => {
                setCheckOut(e.target.value);
                setAvailability(null);
                setAvailabilityError('');
              }}
              className="sr-only"
              tabIndex={-1}
            />
          </div>

          {/* Guests */}
          <div className="relative flex flex-col justify-center rounded-2xl px-3 py-2 transition hover:bg-[#F8F7F2] lg:border-r lg:border-[#183C32]/10 lg:px-5">
            <button
              type="button"
              onClick={() => {
                setGuestsOpen((v) => !v);
                setCalendarOpen(false);
              }}
              className="flex w-full items-center gap-3 text-left cursor-pointer"
            >
              <Users className="h-4 w-4 shrink-0 text-[#8B715D]" aria-hidden="true" />
              <div className="min-w-0">
                <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#777D76]">
                  Guests
                </span>
                <span className="block truncate text-sm font-medium text-[#102B24]">
                  {guests} {guests === 1 ? 'Guest' : 'Guests'}
                </span>
              </div>
            </button>

            {guestsOpen && (
              <div className="absolute left-0 top-full z-40 mt-3 w-64 rounded-2xl border border-[#183C32]/12 bg-[#FFFFFF] p-4 shadow-xl">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-[#183C32]">Guests</p>
                    <p className="text-xs text-[#777D76]">Adults &amp; children</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      aria-label="Decrease guests"
                      onClick={() => {
                        setGuests((g) => Math.max(1, g - 1));
                        setAvailability(null);
                      }}
                      disabled={guests <= 1}
                      className="grid h-8 w-8 place-items-center rounded-full border border-[#183C32]/20 text-[#183C32] transition hover:bg-[#183C32] hover:text-[#FFFFFF] disabled:opacity-35 cursor-pointer"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-5 text-center text-sm font-semibold text-[#102B24]">{guests}</span>
                    <button
                      type="button"
                      aria-label="Increase guests"
                      onClick={() => {
                        setGuests((g) => Math.min(20, g + 1));
                        setAvailability(null);
                      }}
                      disabled={guests >= 20}
                      className="grid h-8 w-8 place-items-center rounded-full border border-[#183C32]/20 text-[#183C32] transition hover:bg-[#183C32] hover:text-[#FFFFFF] disabled:opacity-35 cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Room category */}
          <div className="flex flex-col justify-center rounded-2xl px-3 py-2 transition hover:bg-[#F8F7F2] lg:px-5">
            <label htmlFor="home-room-select" className="flex cursor-pointer items-center gap-3">
              <BedDouble className="h-4 w-4 shrink-0 text-[#8B715D]" aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#777D76]">
                  Room
                </span>
                <select
                  id="home-room-select"
                  value={roomTypeId}
                  onChange={(e) => {
                    setRoomTypeId(e.target.value);
                    setAvailability(null);
                  }}
                  className="w-full cursor-pointer bg-transparent text-sm font-medium text-[#102B24] focus:outline-none"
                >
                  <option value="">Any category</option>
                  {rooms?.map((room) => (
                    <option key={room.id} value={room.id}>
                      {room.name} (up to {room.maxOccupancy})
                    </option>
                  ))}
                </select>
              </div>
            </label>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={checking}
            className="inline-flex h-12 items-center justify-center gap-2.5 rounded-full bg-[#183C32] px-7 text-xs font-semibold tracking-wide text-[#FFFFFF] shadow-sm transition hover:bg-[#102B24] disabled:opacity-60 sm:col-span-2 lg:col-span-1 lg:h-13 cursor-pointer"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
            <span>{checking ? 'Checking…' : 'Check Availability'}</span>
          </button>
        </div>

        {/* Mobile / Accessible direct date inputs when user wants native picker */}
        {calendarOpen && (
          <div className="mt-4 rounded-2xl border border-[#183C32]/12 bg-[#F8F7F2] p-4 sm:p-6">
            <DateRangeCalendar
              checkIn={checkIn}
              checkOut={checkOut}
              monthsToShow={2}
              onSelectRange={(nextIn, nextOut) => {
                setCheckIn(nextIn);
                setCheckOut(nextOut);
                setAvailability(null);
                setAvailabilityError('');
                if (nextIn && nextOut) {
                  setCalendarOpen(false);
                }
              }}
            />
            <div className="mt-4 grid gap-3 border-t border-[#183C32]/10 pt-3 sm:grid-cols-2">
              <label className="flex flex-col gap-1 text-[11px] font-medium text-[#777D76]">
                <span>Or type Check-in date</span>
                <input
                  type="date"
                  min={dateMin}
                  value={checkIn}
                  onChange={(e) => {
                    const val = e.target.value;
                    setCheckIn(val);
                    if (checkOut && val >= checkOut) setCheckOut('');
                    setAvailability(null);
                    setAvailabilityError('');
                  }}
                  className="rounded-xl border border-[#183C32]/15 bg-[#FFFFFF] px-3 py-2 text-xs text-[#102B24]"
                />
              </label>
              <label className="flex flex-col gap-1 text-[11px] font-medium text-[#777D76]">
                <span>Or type Check-out date</span>
                <input
                  type="date"
                  min={checkIn ? nextDate(checkIn) : dateMin}
                  value={checkOut}
                  onChange={(e) => {
                    setCheckOut(e.target.value);
                    setAvailability(null);
                    setAvailabilityError('');
                  }}
                  className="rounded-xl border border-[#183C32]/15 bg-[#FFFFFF] px-3 py-2 text-xs text-[#102B24]"
                />
              </label>
            </div>
          </div>
        )}
      </form>

      {/* Availability Results / Error */}
      {(availabilityError || availability) && (
        <div
          role={availabilityError ? 'alert' : 'status'}
          className={`mt-3 flex flex-col gap-4 rounded-2xl border px-5 py-4 shadow-md sm:flex-row sm:items-center sm:justify-between ${
            availabilityError
              ? 'border-[#B77B5B]/45 bg-[#FBF4EC] text-[#6D4128]'
              : 'border-[#183C32]/15 bg-[#FFFFFF] text-[#102B24]'
          }`}
        >
          <div className="space-y-1.5 text-sm">
            {availabilityError ? (
              <p className="font-medium">{availabilityError}</p>
            ) : (
              <>
                <div className="flex items-center gap-2 font-semibold text-[#183C32]">
                  <CheckCircle2 className="h-4 w-4 text-[#879B83]" aria-hidden="true" />
                  <span>
                    Availability guidance · {formatReadableDate(checkIn)} → {formatReadableDate(checkOut)} ({nights}{' '}
                    night{nights === 1 ? '' : 's'})
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-[#777D76]">{summarizeAvailability(availability!)}</p>
                {availability?.roomTypes && availability.roomTypes.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {availability.roomTypes.map((room) => (
                      <span
                        key={room.roomTypeId}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#183C32]/15 bg-[#F8F7F2] px-3 py-1 text-xs font-medium text-[#183C32]"
                      >
                        <span>{room.roomType}:</span>
                        <strong className="font-semibold">
                          {room.availableCount} {room.availableCount === 1 ? 'room' : 'rooms'}
                        </strong>
                      </span>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
          <button
            type="button"
            onClick={() => navigate(`/book?${buildBookingQuery()}`)}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#183C32] px-5 py-2.5 text-xs font-semibold text-[#FFFFFF] transition hover:bg-[#102B24] cursor-pointer"
          >
            <span>Continue to Booking Request</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      <p className="mt-2.5 text-center text-[11px] text-[#777D76]">
        Checking dates does not reserve a room. Every booking request is reviewed and confirmed personally by the resort.
      </p>
    </div>
  );
}
