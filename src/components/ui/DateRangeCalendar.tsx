import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { propertyTodayIso } from '../../hooks/useResource';

const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

function toIso(year: number, monthIndex: number, day: number): string {
  const m = String(monthIndex + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
}

function parseIso(iso: string): { year: number; month: number; day: number } | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [y, m, d] = iso.split('-').map(Number);
  return { year: y, month: m - 1, day: d };
}

export function formatReadableDate(iso: string): string {
  if (!iso) return 'Select date';
  const parsed = parseIso(iso);
  if (!parsed) return iso;
  return new Date(Date.UTC(parsed.year, parsed.month, parsed.day)).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function countNights(checkIn: string, checkOut: string): number {
  if (!checkIn || !checkOut || checkOut <= checkIn) return 0;
  const a = new Date(`${checkIn}T00:00:00Z`).getTime();
  const b = new Date(`${checkOut}T00:00:00Z`).getTime();
  return Math.max(0, Math.round((b - a) / 86_400_000));
}

export function DateRangeCalendar({
  checkIn,
  checkOut,
  onSelectRange,
  monthsToShow = 1,
}: {
  checkIn: string;
  checkOut: string;
  onSelectRange: (nextCheckIn: string, nextCheckOut: string) => void;
  monthsToShow?: 1 | 2;
}) {
  const today = propertyTodayIso();
  const initialDate = parseIso(checkIn) ?? parseIso(today)!;
  const [viewYear, setViewYear] = useState(initialDate.year);
  const [viewMonth, setViewMonth] = useState(initialDate.month);

  const months = useMemo(() => {
    const list: { year: number; month: number }[] = [{ year: viewYear, month: viewMonth }];
    if (monthsToShow === 2) {
      const nextMonth = viewMonth === 11 ? 0 : viewMonth + 1;
      const nextYear = viewMonth === 11 ? viewYear + 1 : viewYear;
      list.push({ year: nextYear, month: nextMonth });
    }
    return list;
  }, [viewYear, viewMonth, monthsToShow]);

  function stepMonth(delta: number) {
    const d = new Date(Date.UTC(viewYear, viewMonth + delta, 1));
    setViewYear(d.getUTCFullYear());
    setViewMonth(d.getUTCMonth());
  }

  function handleDayClick(iso: string) {
    if (iso < today) return;
    if (!checkIn || (checkIn && checkOut) || iso <= checkIn) {
      onSelectRange(iso, '');
    } else {
      onSelectRange(checkIn, iso);
    }
  }

  const todayParsed = parseIso(today)!;
  const canGoPrev =
    viewYear > todayParsed.year || (viewYear === todayParsed.year && viewMonth > todayParsed.month);

  return (
    <div className="select-none">
      <div className="mb-4 flex items-center justify-between">
        <button
          type="button"
          onClick={() => stepMonth(-1)}
          disabled={!canGoPrev}
          aria-label="Previous month"
          className="grid h-8 w-8 place-items-center rounded-full border border-[#183C32]/15 text-[#183C32] transition hover:bg-[#183C32] hover:text-[#FFFFFF] disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <div className="text-xs font-medium tracking-wide text-[#777D76]">
          {!checkIn
            ? 'Choose your check-in date'
            : !checkOut
              ? 'Now choose your check-out date'
              : `${countNights(checkIn, checkOut)} night${countNights(checkIn, checkOut) === 1 ? '' : 's'} selected`}
        </div>
        <button
          type="button"
          onClick={() => stepMonth(1)}
          aria-label="Next month"
          className="grid h-8 w-8 place-items-center rounded-full border border-[#183C32]/15 text-[#183C32] transition hover:bg-[#183C32] hover:text-[#FFFFFF] cursor-pointer"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      <div className={`grid gap-6 ${monthsToShow === 2 ? 'sm:grid-cols-2' : 'grid-cols-1'}`}>
        {months.map(({ year, month }) => {
          const monthLabel = new Date(Date.UTC(year, month, 1)).toLocaleDateString('en-IN', {
            month: 'long',
            year: 'numeric',
            timeZone: 'UTC',
          });
          const firstDay = new Date(Date.UTC(year, month, 1)).getUTCDay();
          const leadingBlanks = (firstDay + 6) % 7; // Monday start
          const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();

          const cells: (number | null)[] = [
            ...Array.from({ length: leadingBlanks }, () => null),
            ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
          ];

          return (
            <div key={`${year}-${month}`}>
              <p className="mb-3 text-center font-serif text-base font-medium text-[#183C32]">{monthLabel}</p>
              <div className="mb-1.5 grid grid-cols-7 text-center text-[11px] font-medium text-[#777D76]">
                {WEEKDAYS.map((w) => (
                  <span key={w} className="py-1">
                    {w}
                  </span>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-y-1 text-center">
                {cells.map((day, idx) => {
                  if (day === null) return <span key={`blank-${idx}`} />;
                  const iso = toIso(year, month, day);
                  const disabled = iso < today;
                  const isStart = iso === checkIn;
                  const isEnd = iso === checkOut;
                  const inRange = Boolean(checkIn && checkOut && iso > checkIn && iso < checkOut);

                  return (
                    <button
                      key={iso}
                      type="button"
                      disabled={disabled}
                      onClick={() => handleDayClick(iso)}
                      aria-label={formatReadableDate(iso)}
                      aria-pressed={isStart || isEnd}
                      className={`relative mx-auto grid h-9 w-9 place-items-center rounded-full text-xs font-medium transition-colors cursor-pointer ${
                        disabled
                          ? 'text-[#777D76]/35 line-through cursor-not-allowed'
                          : isStart || isEnd
                            ? 'bg-[#183C32] text-[#FFFFFF] shadow-xs'
                            : inRange
                              ? 'rounded-none w-full bg-[#879B83]/20 text-[#183C32]'
                              : 'text-[#102B24] hover:bg-[#183C32]/10'
                      }`}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {(checkIn || checkOut) && (
        <div className="mt-4 flex items-center justify-between border-t border-[#183C32]/10 pt-3 text-xs">
          <span className="text-[#777D76]">
            {checkIn ? formatReadableDate(checkIn) : '—'} → {checkOut ? formatReadableDate(checkOut) : '—'}
          </span>
          <button
            type="button"
            onClick={() => onSelectRange('', '')}
            className="font-medium text-[#8B715D] underline underline-offset-4 hover:text-[#183C32] cursor-pointer"
          >
            Clear dates
          </button>
        </div>
      )}
    </div>
  );
}
