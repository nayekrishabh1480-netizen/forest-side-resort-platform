import { useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  CloudRain,
  CloudSun,
  Compass,
  Droplets,
  Eye,
  Gauge,
  RefreshCw,
  Sunrise,
  Sunset,
  Wind,
} from 'lucide-react';
import { useResource } from '../hooks/useResource';
import type { WeatherPayload } from '../types/resort';
import LocalImage from '../components/LocalImage';
import { detectMountainWeatherAlert } from '../components/weather/WeatherWidget';
import { WhatsAppLink } from '../components/layout/WhatsAppButton';
import { Badge, NoticeBanner, SectionKicker, Skeleton } from '../components/ui/primitives';

export function WeatherPage() {
  const [refreshTick, setRefreshTick] = useState(0);
  const { data, error, loading } = useResource<WeatherPayload>('/weather', refreshTick);

  const days = data?.forecast ?? [];
  const hourly = data?.hourly ?? [];
  const current = data?.current;
  const alertMessage = detectMountainWeatherAlert(data);

  const rainLabel = (value: unknown) => (typeof value === 'number' ? `${value}%` : 'Not available');
  const timeLabel = (value: string | null | undefined) =>
    value
      ? new Date(value).toLocaleTimeString('en-IN', {
          hour: '2-digit',
          minute: '2-digit',
          timeZone: 'Asia/Kolkata',
        })
      : 'Not available';

  const failureText =
    data?.providerStatus === 'not_configured'
      ? 'Live weather is not configured on the hosting service yet.'
      : data?.providerStatus === 'invalid_key'
        ? 'The weather provider rejected its key. The resort operator can update it in hosting settings.'
        : data?.providerStatus === 'rate_limited'
          ? 'The weather provider rate limit was reached. Showing cached conditions if available.'
          : 'Weather data could not be refreshed right now. Please try again shortly.';

  return (
    <div className="bg-[#F8F7F2] text-[#102B24]">
      {/* Page Hero */}
      <section className="relative overflow-hidden bg-[#102B24] py-20 text-[#FFFFFF] sm:py-24">
        <LocalImage
          asset="mandakini-near-guptakashi"
          alt="Mandakini River flowing near Guptkashi, Uttarakhand"
          priority
          className="absolute inset-0 block h-full w-full opacity-35 [&_img]:h-full [&_img]:w-full [&_img]:object-cover"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#102B24]/95 via-[#102B24]/75 to-[#102B24]/45"
          aria-hidden="true"
        />
        <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="max-w-2xl space-y-4">
            <SectionKicker light>MOUNTAIN WEATHER &amp; TRAVEL</SectionKicker>
            <h1 className="font-serif text-4xl font-normal leading-tight sm:text-5xl lg:text-6xl">
              Live conditions for{' '}
              <em className="italic text-[#D9C8A9]">{data?.location || 'Guptkashi'}.</em>
            </h1>
            <p className="text-sm leading-relaxed text-[#F8F7F2]/80 sm:text-base">
              Real-time weather readings and a 3-day outlook for Rudraprayag district. Mountain
              conditions shift rapidly across elevations; always consult official advisories before
              travel.
            </p>
          </div>
        </div>
      </section>

      <section className="py-14 sm:py-20">
        <div className="mx-auto max-w-7xl space-y-10 px-5 sm:px-8 lg:px-10">
          {loading ? (
            <div className="space-y-6">
              <Skeleton className="h-64 w-full rounded-3xl" />
              <div className="grid gap-4 md:grid-cols-3">
                <Skeleton className="h-44 rounded-3xl" />
                <Skeleton className="h-44 rounded-3xl" />
                <Skeleton className="h-44 rounded-3xl" />
              </div>
            </div>
          ) : error ? (
            <NoticeBanner
              tone="error"
              title="Weather service unreachable"
              action={
                <button
                  type="button"
                  onClick={() => setRefreshTick((v) => v + 1)}
                  className="inline-flex items-center gap-2 rounded-full bg-[#183C32] px-4 py-2 text-xs font-semibold text-[#FFFFFF] cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" /> Retry
                </button>
              }
            >
              {error}
            </NoticeBanner>
          ) : !data?.available ? (
            <NoticeBanner
              tone="warning"
              title="Live weather unavailable"
              action={
                <button
                  type="button"
                  onClick={() => setRefreshTick((v) => v + 1)}
                  className="inline-flex items-center gap-2 rounded-full bg-[#183C32] px-4 py-2 text-xs font-semibold text-[#FFFFFF] cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" /> Try again
                </button>
              }
            >
              {failureText}
            </NoticeBanner>
          ) : (
            <>
              {alertMessage && (
                <div
                  role="alert"
                  className="flex items-start gap-3 rounded-2xl border border-[#B77B5B]/50 bg-[#FBF4EC] px-5 py-4 text-sm text-[#6D4128]"
                >
                  <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#B77B5B]" aria-hidden="true" />
                  <div>
                    <strong className="block font-semibold">Mountain Weather Travel Notice</strong>
                    <p className="mt-0.5 text-xs leading-relaxed">{alertMessage}</p>
                  </div>
                </div>
              )}

              {/* Current Weather Hero Card */}
              <div className="rounded-3xl bg-[#183C32] p-6 text-[#F8F7F2] shadow-xl sm:p-10">
                <div className="flex flex-wrap items-start justify-between gap-6">
                  <div className="space-y-2">
                    <SectionKicker light>{data.location || 'GUPTKASHI, UTTARAKHAND'}</SectionKicker>
                    <div className="flex items-center gap-4 pt-2">
                      {current?.icon ? (
                        <img
                          src={current.icon}
                          alt={current.condition || 'Weather condition'}
                          width={80}
                          height={80}
                          className="h-20 w-20 rounded-2xl bg-[#FFFFFF]/10 object-contain p-1"
                        />
                      ) : (
                        <CloudSun className="h-14 w-14 text-[#D9C8A9]" />
                      )}
                      <div>
                        <div className="font-serif text-6xl font-normal text-[#FFFFFF] sm:text-7xl">
                          {current?.temperatureC != null ? `${Math.round(current.temperatureC)}°C` : '—'}
                        </div>
                        <p className="mt-1 text-base capitalize text-[#D9C8A9]">
                          {current?.condition || 'Current conditions'} · Feels like{' '}
                          {current?.feelsLikeC != null ? `${Math.round(current.feelsLikeC)}°C` : '—'}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col items-start gap-2 sm:items-end">
                    <div className="flex items-center gap-2">
                      <Badge variant="ivory" className="bg-[#FFFFFF]/15 text-[#FFFFFF] border-[#FFFFFF]/20">
                        {data.source || 'Weather provider'}
                      </Badge>
                      {data.stale && <Badge variant="terracotta">Cached data</Badge>}
                    </div>
                    {data.observedAt && (
                      <p className="text-xs text-[#F8F7F2]/75">Observed {timeLabel(data.observedAt)}</p>
                    )}
                    {data.lastUpdated && (
                      <p className="text-xs text-[#F8F7F2]/60">
                        Updated{' '}
                        {new Date(data.lastUpdated).toLocaleString('en-IN', {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                          timeZone: 'Asia/Kolkata',
                        })}
                      </p>
                    )}
                    <button
                      type="button"
                      onClick={() => setRefreshTick((v) => v + 1)}
                      className="mt-1 inline-flex items-center gap-1.5 rounded-full border border-[#FFFFFF]/25 px-3.5 py-1.5 text-xs font-medium text-[#FFFFFF] transition hover:bg-[#FFFFFF]/10 cursor-pointer"
                    >
                      <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Refresh</span>
                    </button>
                  </div>
                </div>

                <div className="mt-8 grid grid-cols-2 gap-3 border-t border-[#FFFFFF]/15 pt-6 sm:grid-cols-3 lg:grid-cols-6">
                  <div className="rounded-2xl bg-[#FFFFFF]/6 p-4">
                    <span className="flex items-center gap-1.5 text-[11px] text-[#879B83]">
                      <CloudRain className="h-3.5 w-3.5" /> Rain chance
                    </span>
                    <strong className="mt-1.5 block text-lg">
                      {rainLabel(days[0]?.rainProbabilityPct)}
                    </strong>
                  </div>
                  <div className="rounded-2xl bg-[#FFFFFF]/6 p-4">
                    <span className="flex items-center gap-1.5 text-[11px] text-[#879B83]">
                      <Wind className="h-3.5 w-3.5" /> Wind
                    </span>
                    <strong className="mt-1.5 block text-lg">
                      {current?.windKph != null ? `${current.windKph} km/h` : '—'}
                    </strong>
                  </div>
                  <div className="rounded-2xl bg-[#FFFFFF]/6 p-4">
                    <span className="flex items-center gap-1.5 text-[11px] text-[#879B83]">
                      <Droplets className="h-3.5 w-3.5" /> Humidity
                    </span>
                    <strong className="mt-1.5 block text-lg">
                      {current?.humidityPct != null ? `${current.humidityPct}%` : '—'}
                    </strong>
                  </div>
                  <div className="rounded-2xl bg-[#FFFFFF]/6 p-4">
                    <span className="flex items-center gap-1.5 text-[11px] text-[#879B83]">
                      <Eye className="h-3.5 w-3.5" /> Visibility
                    </span>
                    <strong className="mt-1.5 block text-lg">
                      {current?.visibilityKm != null ? `${current.visibilityKm} km` : '—'}
                    </strong>
                  </div>
                  <div className="rounded-2xl bg-[#FFFFFF]/6 p-4">
                    <span className="flex items-center gap-1.5 text-[11px] text-[#879B83]">
                      <Gauge className="h-3.5 w-3.5" /> Pressure
                    </span>
                    <strong className="mt-1.5 block text-lg">
                      {current?.pressureHpa != null ? `${current.pressureHpa} hPa` : '—'}
                    </strong>
                  </div>
                  <div className="rounded-2xl bg-[#FFFFFF]/6 p-4">
                    <span className="flex items-center gap-1.5 text-[11px] text-[#879B83]">
                      <Sunrise className="h-3.5 w-3.5" /> Sun
                    </span>
                    <strong className="mt-1.5 block text-xs leading-relaxed">
                      {current?.sunrise ? `↑ ${timeLabel(current.sunrise)}` : '—'}
                      <br />
                      {current?.sunset ? `↓ ${timeLabel(current.sunset)}` : ''}
                    </strong>
                  </div>
                </div>
              </div>

              {/* 3-Day Forecast */}
              {days.length > 0 && (
                <div className="space-y-5">
                  <div>
                    <SectionKicker>3-DAY FORECAST</SectionKicker>
                    <h2 className="mt-2 font-serif text-3xl text-[#183C32]">Look ahead</h2>
                  </div>

                  <div className="grid gap-4 md:grid-cols-3">
                    {days.map((day) => (
                      <article
                        key={day.date}
                        className="flex flex-col justify-between rounded-3xl border border-[#183C32]/12 bg-[#FFFFFF] p-6 shadow-xs"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-xs font-semibold uppercase tracking-wider text-[#8B715D]">
                              {new Date(`${day.date}T12:00:00+05:30`).toLocaleDateString('en-IN', {
                                weekday: 'long',
                                day: 'numeric',
                                month: 'short',
                                timeZone: 'Asia/Kolkata',
                              })}
                            </p>
                            <h3 className="mt-1 font-serif text-2xl capitalize text-[#183C32]">
                              {day.condition || 'Forecast'}
                            </h3>
                          </div>
                          {day.icon && (
                            <img
                              src={day.icon}
                              alt={day.condition || 'Forecast'}
                              width={52}
                              height={52}
                              className="h-13 w-13 rounded-2xl bg-[#F8F7F2] object-contain"
                            />
                          )}
                        </div>

                        <div className="my-5 flex items-baseline justify-between border-y border-[#183C32]/10 py-4">
                          <span className="font-serif text-3xl text-[#183C32]">
                            {day.minC != null ? `${Math.round(day.minC)}°` : '—'}
                            <span className="mx-1.5 text-base font-sans text-[#777D76]">to</span>
                            {day.maxC != null ? `${Math.round(day.maxC)}°C` : '—'}
                          </span>
                          <Badge variant="sage">Rain: {rainLabel(day.rainProbabilityPct)}</Badge>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#777D76]">
                          <span>
                            Average: {day.avgC != null ? `${Math.round(day.avgC)}°C` : 'N/A'}
                          </span>
                          {day.sunrise && day.sunset && (
                            <span className="inline-flex items-center gap-2">
                              <Sunrise className="h-3.5 w-3.5 text-[#B77B5B]" />
                              {timeLabel(day.sunrise)} ·
                              <Sunset className="h-3.5 w-3.5 text-[#8B715D]" />
                              {timeLabel(day.sunset)}
                            </span>
                          )}
                        </div>
                      </article>
                    ))}
                  </div>

                  {/* Rain probability visual bar chart */}
                  <div className="rounded-3xl border border-[#183C32]/12 bg-[#FFFFFF] p-6 sm:p-8">
                    <div className="grid gap-6 md:grid-cols-12 md:items-center">
                      <div className="md:col-span-4 space-y-2">
                        <SectionKicker>PRECIPITATION OUTLOOK</SectionKicker>
                        <h3 className="font-serif text-2xl text-[#183C32]">Rain chance by day</h3>
                        <p className="text-xs leading-relaxed text-[#777D76]">
                          Maximum 3-hour precipitation probability reported per day.
                        </p>
                      </div>
                      <div
                        className="md:col-span-8 flex h-40 items-end justify-around gap-4 rounded-2xl bg-[#F8F7F2] p-5"
                        role="img"
                        aria-label="Daily forecast rain probability bars"
                      >
                        {days.map((day) => {
                          const pct = Math.max(0, Math.min(100, day.rainProbabilityPct ?? 0));
                          return (
                            <div
                              key={day.date}
                              className="flex h-full flex-1 flex-col items-center justify-end gap-2"
                            >
                              <span className="text-xs font-semibold text-[#183C32]">
                                {rainLabel(day.rainProbabilityPct)}
                              </span>
                              <div className="flex h-24 w-10 items-end overflow-hidden rounded-t-xl bg-[#E3E6DC]">
                                <span
                                  className="w-full rounded-t-xl bg-[#183C32] transition-all duration-500"
                                  style={{ height: `${Math.max(4, pct)}%` }}
                                />
                              </div>
                              <span className="text-[11px] text-[#777D76]">{day.date.slice(5)}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Hourly 3-hour blocks */}
              {hourly.length > 0 && (
                <div className="space-y-4">
                  <div>
                    <SectionKicker>NEAR-TERM OUTLOOK</SectionKicker>
                    <h2 className="mt-2 font-serif text-2xl text-[#183C32]">Next 24 hours (3-hour intervals)</h2>
                  </div>
                  <div className="grid grid-flow-col auto-cols-[minmax(112px,1fr)] gap-3 overflow-x-auto pb-2">
                    {hourly.slice(0, 8).map((hour) => (
                      <article
                        key={hour.time}
                        className="flex flex-col items-center gap-2 rounded-2xl border border-[#183C32]/10 bg-[#FFFFFF] p-4 text-center"
                      >
                        <time className="text-xs font-medium text-[#777D76]">
                          {timeLabel(hour.time)}
                        </time>
                        {hour.icon ? (
                          <img
                            src={hour.icon}
                            alt={hour.condition || 'Weather'}
                            width={42}
                            height={42}
                            className="h-10 w-10 object-contain"
                          />
                        ) : (
                          <CloudSun className="h-6 w-6 text-[#8B715D]" />
                        )}
                        <strong className="font-serif text-xl text-[#183C32]">
                          {hour.temperatureC != null ? `${Math.round(hour.temperatureC)}°C` : '—'}
                        </strong>
                        <span className="text-[11px] text-[#777D76]">
                          {rainLabel(hour.rainProbabilityPct)} rain
                        </span>
                      </article>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {/* Official Travel Advisories */}
          <div className="rounded-3xl border border-[#183C32]/12 bg-[#EFECE3] p-6 sm:p-8">
            <div className="grid gap-6 md:grid-cols-12 md:items-center">
              <div className="md:col-span-6 space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#8B715D]">
                  <Compass className="h-4 w-4" aria-hidden="true" />
                  <span>Official Travel Advisories</span>
                </div>
                <h2 className="font-serif text-2xl text-[#183C32]">
                  Verify official road &amp; weather bulletins
                </h2>
                <p className="text-xs leading-relaxed text-[#777D76]">
                  Provider weather forecasts are a travel aid only and do not predict landslides,
                  road closures, or emergencies. Check official government bulletins before setting
                  out.
                </p>
              </div>
              <div className="md:col-span-6 flex flex-col gap-3">
                <a
                  href="https://mausam.imd.gov.in/responsive/pilgrimage_sector_nowcast.php"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between rounded-2xl border border-[#183C32]/12 bg-[#FFFFFF] px-5 py-3.5 text-sm font-medium text-[#183C32] transition hover:bg-[#183C32] hover:text-[#FFFFFF]"
                >
                  <span>IMD Char Dham Pilgrimage Nowcast</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <a
                  href="https://mausam.imd.gov.in/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between rounded-2xl border border-[#183C32]/12 bg-[#FFFFFF] px-5 py-3.5 text-sm font-medium text-[#183C32] transition hover:bg-[#183C32] hover:text-[#FFFFFF]"
                >
                  <span>India Meteorological Department (IMD)</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <a
                  href="https://rudraprayag.gov.in/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between rounded-2xl border border-[#183C32]/12 bg-[#FFFFFF] px-5 py-3.5 text-sm font-medium text-[#183C32] transition hover:bg-[#183C32] hover:text-[#FFFFFF]"
                >
                  <span>Rudraprayag District Administration</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <WhatsAppLink
                  message="Hello, I would like to ask about current travel and weather conditions around Guptkashi."
                  className="inline-flex items-center gap-2 pt-1 text-xs font-semibold text-[#183C32] underline underline-offset-4"
                >
                  Ask the resort on WhatsApp
                </WhatsAppLink>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
