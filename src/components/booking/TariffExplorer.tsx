import { useEffect, useState, type FormEvent } from 'react';
import { ArrowRight, Calendar, IndianRupee, Search } from 'lucide-react';
import { api } from '../../api';
import { propertyTodayIso, useResource } from '../../hooks/useResource';
import type { HistoricalRate, PriceQuote, RoomType, SeasonalRate } from '../../types/resort';
import { nextDate } from '../../utils/booking';
import { Badge, EmptyStateCard, NoticeBanner, SectionKicker, Skeleton } from '../ui/primitives';

export function TariffExplorer() {
  const dateMin = propertyTodayIso();
  const [effectiveDate, setEffectiveDate] = useState(dateMin);
  const [rates, setRates] = useState<SeasonalRate[] | null>(null);
  const [ratesBusy, setRatesBusy] = useState(false);

  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [roomTypeId, setRoomTypeId] = useState('');
  const [quote, setQuote] = useState<PriceQuote | null>(null);
  const [quoteBusy, setQuoteBusy] = useState(false);
  const [error, setError] = useState('');

  const rooms = useResource<RoomType[]>('/rooms');
  const initialRates = useResource<SeasonalRate[]>('/tariffs');
  const history = useResource<HistoricalRate[]>('/price-history');

  useEffect(() => {
    if (initialRates.data && rates === null) {
      setRates(initialRates.data);
    }
  }, [initialRates.data, rates]);

  async function handleQuote(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!checkIn || !checkOut || checkOut <= checkIn) {
      setError('Check-out must be after check-in.');
      return;
    }
    setQuoteBusy(true);
    setError('');
    setQuote(null);
    try {
      const result = await api<PriceQuote>('/price-quote', {
        method: 'POST',
        body: JSON.stringify({
          checkIn,
          checkOut,
          ...(roomTypeId ? { roomTypeId } : {}),
        }),
      });
      setQuote(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not calculate date quote.');
    } finally {
      setQuoteBusy(false);
    }
  }

  async function handleEffectiveRates(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setRatesBusy(true);
    setError('');
    try {
      const result = await api<SeasonalRate[]>(
        `/tariffs${effectiveDate ? `?date=${encodeURIComponent(effectiveDate)}` : ''}`,
      );
      setRates(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load tariffs for that date.');
    } finally {
      setRatesBusy(false);
    }
  }

  return (
    <section className="space-y-12" aria-labelledby="tariff-explorer-title">
      {/* Date-Based Quote Estimator */}
      <div className="rounded-3xl border border-[#183C32]/12 bg-[#FFFFFF] p-6 shadow-xs sm:p-8">
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <SectionKicker>DATE-BASED TARIFF QUOTE</SectionKicker>
            <h2 id="tariff-explorer-title" className="mt-3 font-serif text-3xl text-[#183C32]">
              Estimate your stay <em className="italic text-[#8B715D]">by exact dates.</em>
            </h2>
            <p className="mt-2 text-sm text-[#777D76]">
              Calculates nightly rates from owner-published seasonal and weekday/weekend tariffs.
            </p>
          </div>
          <IndianRupee className="hidden h-7 w-7 text-[#879B83] sm:block" aria-hidden="true" />
        </div>

        <form onSubmit={handleQuote} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:items-end">
          <label className="flex flex-col gap-1.5 text-xs font-medium text-[#777D76]">
            <span>Check-in *</span>
            <input
              type="date"
              required
              min={dateMin}
              value={checkIn}
              onChange={(e) => {
                const v = e.target.value;
                setCheckIn(v);
                if (checkOut && v >= checkOut) setCheckOut('');
                setQuote(null);
              }}
              className="h-11 rounded-xl border border-[#183C32]/15 bg-[#F8F7F2] px-3.5 text-sm text-[#102B24]"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-xs font-medium text-[#777D76]">
            <span>Check-out *</span>
            <input
              type="date"
              required
              min={checkIn ? nextDate(checkIn) : dateMin}
              value={checkOut}
              onChange={(e) => {
                setCheckOut(e.target.value);
                setQuote(null);
              }}
              className="h-11 rounded-xl border border-[#183C32]/15 bg-[#F8F7F2] px-3.5 text-sm text-[#102B24]"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-xs font-medium text-[#777D76]">
            <span>Room category</span>
            <select
              value={roomTypeId}
              onChange={(e) => {
                setRoomTypeId(e.target.value);
                setQuote(null);
              }}
              className="h-11 rounded-xl border border-[#183C32]/15 bg-[#F8F7F2] px-3.5 text-sm text-[#102B24]"
            >
              <option value="">Any configured rate</option>
              {rooms.data?.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </label>
          <button
            type="submit"
            disabled={quoteBusy}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#183C32] px-6 text-xs font-semibold text-[#FFFFFF] transition hover:bg-[#102B24] disabled:opacity-60 cursor-pointer"
          >
            <span>{quoteBusy ? 'Calculating…' : 'Get Date Quote'}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </form>

        {error && (
          <div className="mt-5">
            <NoticeBanner tone="error">{error}</NoticeBanner>
          </div>
        )}

        {quote && (
          <div
            role="status"
            className="mt-6 rounded-2xl border border-[#183C32]/15 bg-[#F8F7F2] p-5 sm:p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#183C32]/10 pb-4">
              <div>
                <Badge variant={quote.status === 'QUOTE_READY' ? 'forest' : 'terracotta'}>
                  {quote.status === 'QUOTE_READY'
                    ? 'Published Quote Ready'
                    : quote.status === 'PARTIALLY_CONFIGURED'
                      ? 'Partially Configured'
                      : 'Tariff Pending Owner Publication'}
                </Badge>
                <h3 className="mt-2 font-serif text-2xl text-[#183C32]">
                  {quote.status === 'QUOTE_READY' && quote.accommodationTotal
                    ? `Estimated Total: ${quote.currency} ${quote.accommodationTotal}`
                    : 'Tariff not yet published for all selected nights'}
                </h3>
                <p className="mt-1 text-xs text-[#777D76]">
                  {quote.nights} night{quote.nights === 1 ? '' : 's'} ({quote.checkIn} → {quote.checkOut}).{' '}
                  {quote.additionalCharges}
                </p>
              </div>
            </div>

            {quote.nightly?.length > 0 && (
              <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {quote.nightly.map((n) => (
                  <div
                    key={n.date}
                    className="flex items-center justify-between rounded-xl border border-[#183C32]/10 bg-[#FFFFFF] px-3.5 py-2.5 text-xs"
                  >
                    <div>
                      <span className="font-semibold text-[#102B24]">{n.date}</span>
                      <span className="block text-[11px] text-[#777D76]">
                        {n.rateName || 'No published tariff'}
                      </span>
                    </div>
                    <strong className="text-[#183C32]">
                      {n.amount ? `${n.currency} ${n.amount}` : 'Pending'}
                    </strong>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Published Tariffs Table */}
      <div className="rounded-3xl border border-[#183C32]/12 bg-[#FFFFFF] p-6 shadow-xs sm:p-8">
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <SectionKicker>PUBLISHED TARIFFS</SectionKicker>
            <h3 className="mt-2 font-serif text-2xl text-[#183C32]">
              Active seasonal rates
            </h3>
          </div>
          <form onSubmit={handleEffectiveRates} className="flex flex-wrap items-end gap-3">
            <label className="flex flex-col gap-1 text-[11px] font-medium text-[#777D76]">
              <span className="flex items-center gap-1">
                <Calendar className="h-3 w-3" aria-hidden="true" /> Effective on date
              </span>
              <input
                type="date"
                value={effectiveDate}
                onChange={(e) => setEffectiveDate(e.target.value)}
                className="h-10 rounded-xl border border-[#183C32]/15 bg-[#F8F7F2] px-3 text-xs text-[#102B24]"
              />
            </label>
            <button
              type="submit"
              disabled={ratesBusy}
              className="inline-flex h-10 items-center gap-2 rounded-full border border-[#183C32]/20 bg-[#F8F7F2] px-4 text-xs font-semibold text-[#183C32] transition hover:bg-[#183C32] hover:text-[#FFFFFF] cursor-pointer"
            >
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{ratesBusy ? 'Loading…' : 'Check Rates'}</span>
            </button>
          </form>
        </div>

        {initialRates.loading ? (
          <Skeleton className="h-32" />
        ) : rates && rates.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[540px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#183C32]/12 text-[11px] uppercase tracking-wider text-[#777D76]">
                  <th className="py-3 pr-4 font-semibold">Room Category</th>
                  <th className="py-3 px-4 font-semibold">Season</th>
                  <th className="py-3 px-4 font-semibold">Day Type</th>
                  <th className="py-3 px-4 font-semibold">Nightly Rate</th>
                  <th className="py-3 pl-4 font-semibold">Valid Window</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#183C32]/8">
                {rates.map((r) => (
                  <tr key={r.id} className="hover:bg-[#F8F7F2]/60">
                    <td className="py-3.5 pr-4 font-medium text-[#183C32]">
                      {r.roomType?.name || 'All room types'}
                    </td>
                    <td className="py-3.5 px-4 text-[#102B24]">{r.season}</td>
                    <td className="py-3.5 px-4">
                      <Badge variant="ivory">{r.dayType}</Badge>
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-[#183C32]">
                      {r.currency} {r.amount}
                    </td>
                    <td className="py-3.5 pl-4 text-xs text-[#777D76]">
                      {r.validFrom} – {r.validTo}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyStateCard
            title="No published tariffs for this date"
            description="Owner-approved seasonal rates will appear here once published. Contact the resort for current rate guidance."
          />
        )}
      </div>

      {/* Historical Rates */}
      <div className="rounded-3xl border border-[#183C32]/10 bg-[#FFFFFF] p-6 sm:p-8">
        <h3 className="font-serif text-xl text-[#183C32]">Published Price History</h3>
        <p className="mt-1 text-xs text-[#777D76]">
          Historical tariffs shared by the resort for seasonal planning transparency.
        </p>
        <div className="mt-4">
          {history.loading ? (
            <Skeleton className="h-24" />
          ) : history.data && history.data.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[500px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#183C32]/12 text-[11px] uppercase tracking-wider text-[#777D76]">
                    <th className="py-2.5 pr-4 font-semibold">Category</th>
                    <th className="py-2.5 px-4 font-semibold">Season · Day</th>
                    <th className="py-2.5 px-4 font-semibold">Rate</th>
                    <th className="py-2.5 pl-4 font-semibold">Effective Dates</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#183C32]/8">
                  {history.data.map((r) => (
                    <tr key={r.id}>
                      <td className="py-3 pr-4 font-medium text-[#183C32]">
                        {r.roomType?.name || 'All categories'}
                      </td>
                      <td className="py-3 px-4 text-xs text-[#777D76]">
                        {r.season} · {r.dayType}
                      </td>
                      <td className="py-3 px-4 font-semibold text-[#183C32]">
                        {r.currency} {r.amount}
                      </td>
                      <td className="py-3 pl-4 text-xs text-[#777D76]">
                        {r.effectiveFrom} – {r.effectiveTo || 'Present'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="mt-2 text-sm text-[#777D76]">No historical tariffs have been published yet.</p>
          )}
        </div>
      </div>
    </section>
  );
}
