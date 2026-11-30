import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CloudRain,
  CloudSun,
  Droplets,
  RefreshCw,
  Thermometer,
  Wind,
} from 'lucide-react';
import type { ResourceState } from '../../hooks/useResource';
import type { WeatherPayload } from '../../types/resort';
import { Badge, SectionKicker, Skeleton } from '../ui/primitives';

export function detectMountainWeatherAlert(weather: WeatherPayload | null): string | null {
  if (!weather?.available || !weather.current) return null;
  const condition = (weather.current.condition || '').toLowerCase();
  const rainPct = weather.forecast?.[0]?.rainProbabilityPct ?? 0;
  const windKph = weather.current.windKph ?? 0;
  const precip = weather.current.precipitationMm ?? 0;

  if (condition.includes('thunderstorm')) {
    return 'Thunderstorm activity reported in the area. Plan mountain travel with caution and verify local advisories.';
  }
  if (condition.includes('snow') || condition.includes('sleet')) {
    return 'Snow or wintry conditions reported. Expect colder mountain temperatures and check road clearance before driving.';
  }
  if (condition.includes('heavy') || precip >= 10 || rainPct >= 75) {
    return 'High chance of mountain rain. Check Rudraprayag road conditions and carry waterproof layers.';
  }
  if (windKph >= 40) {
    return 'Strong mountain winds reported. Allow extra travel time along exposed valley roads.';
  }
  return null;
}

export function WeatherSection({ weather }: { weather: ResourceState<WeatherPayload> }) {
  const data = weather.data;
  const current = data?.current;
  const forecast = data?.forecast ?? [];
  const nextRain = forecast[0]?.rainProbabilityPct;
  const alertMessage = detectMountainWeatherAlert(data);

  const updatedText = data?.lastUpdated
    ? new Date(data.lastUpdated).toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short',
        timeZone: 'Asia/Kolkata',
      })
    : null;

  return (
    <section
      className="relative overflow-hidden bg-[#183C32] py-20 text-[#F8F7F2] sm:py-24"
      aria-labelledby="home-weather-title"
    >
      <div
        className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#879B83]/10 blur-3xl"
        aria-hidden="true"
      />
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          {/* Left Narrative & Current Readout */}
          <div className="lg:col-span-6 space-y-6">
            <SectionKicker light>LIVE HIMALAYAN WEATHER</SectionKicker>
            <div className="space-y-3">
              <h2 id="home-weather-title" className="font-serif text-3xl font-normal leading-tight sm:text-4xl lg:text-5xl">
                Know the mountain sky{' '}
                <em className="italic text-[#D9C8A9]">before you set out.</em>
              </h2>
              <p className="max-w-lg text-sm leading-relaxed text-[#F8F7F2]/75">
                Mountain weather in Rudraprayag shifts quickly across elevations. View live readings for{' '}
                {data?.location || 'Guptkashi'} before planning your drive or trek.
              </p>
            </div>

            {weather.loading ? (
              <div className="space-y-3 rounded-2xl border border-[#FFFFFF]/15 bg-[#102B24]/60 p-6">
                <Skeleton className="h-10 w-36 bg-[#FFFFFF]/15" />
                <Skeleton className="h-4 w-64 bg-[#FFFFFF]/10" />
              </div>
            ) : weather.error || !data?.available ? (
              <div className="rounded-2xl border border-[#FFFFFF]/15 bg-[#102B24]/60 p-6 text-sm">
                <div className="flex items-center gap-3 text-[#D9C8A9]">
                  <CloudSun className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <p className="font-medium">
                    {weather.error
                      ? 'Live weather service is temporarily unreachable.'
                      : data?.providerStatus === 'not_configured'
                        ? 'Live weather feed is awaiting API key configuration.'
                        : 'Live weather conditions are currently unavailable.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={weather.reload}
                  className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#FFFFFF]/25 px-4 py-2 text-xs font-medium text-[#F8F7F2] transition hover:bg-[#FFFFFF]/10 cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Retry weather update</span>
                </button>
              </div>
            ) : (
              <div className="rounded-3xl border border-[#FFFFFF]/15 bg-[#102B24]/65 p-6 backdrop-blur-xs">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    {current?.icon ? (
                      <img
                        src={current.icon}
                        alt={current.condition || 'Current weather'}
                        width={64}
                        height={64}
                        className="h-16 w-16 rounded-2xl bg-[#FFFFFF]/10 object-contain p-1"
                      />
                    ) : (
                      <span className="grid h-16 w-16 place-items-center rounded-2xl bg-[#FFFFFF]/10 text-[#D9C8A9]">
                        <CloudSun className="h-8 w-8" />
                      </span>
                    )}
                    <div>
                      <div className="font-serif text-5xl font-normal tracking-tight text-[#FFFFFF]">
                        {current?.temperatureC != null ? `${Math.round(current.temperatureC)}°C` : '—'}
                      </div>
                      <p className="mt-1 text-sm capitalize text-[#D9C8A9]">
                        {current?.condition || 'Conditions unavailable'}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col items-start gap-1.5 sm:items-end">
                    <Badge variant="ivory" className="bg-[#FFFFFF]/12 text-[#F8F7F2] border-[#FFFFFF]/20">
                      {data.location}
                    </Badge>
                    {data.stale && (
                      <span className="text-[11px] text-[#D9C8A9]">Cached reading</span>
                    )}
                    {updatedText && (
                      <span className="text-[11px] text-[#F8F7F2]/60">Updated {updatedText}</span>
                    )}
                  </div>
                </div>

                {alertMessage && (
                  <div
                    role="alert"
                    className="mt-5 flex items-start gap-3 rounded-xl border border-[#B77B5B]/50 bg-[#B77B5B]/20 px-4 py-3 text-xs leading-relaxed text-[#F8F7F2]"
                  >
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#F2B89B]" aria-hidden="true" />
                    <span>{alertMessage}</span>
                  </div>
                )}

                <div className="mt-6 grid grid-cols-2 gap-3 border-t border-[#FFFFFF]/12 pt-5 sm:grid-cols-4">
                  <div className="rounded-xl bg-[#FFFFFF]/5 p-3">
                    <span className="flex items-center gap-1.5 text-[11px] text-[#879B83]">
                      <Thermometer className="h-3.5 w-3.5" aria-hidden="true" />
                      Feels like
                    </span>
                    <strong className="mt-1 block text-base font-semibold">
                      {current?.feelsLikeC != null ? `${Math.round(current.feelsLikeC)}°C` : '—'}
                    </strong>
                  </div>
                  <div className="rounded-xl bg-[#FFFFFF]/5 p-3">
                    <span className="flex items-center gap-1.5 text-[11px] text-[#879B83]">
                      <Droplets className="h-3.5 w-3.5" aria-hidden="true" />
                      Humidity
                    </span>
                    <strong className="mt-1 block text-base font-semibold">
                      {current?.humidityPct != null ? `${current.humidityPct}%` : '—'}
                    </strong>
                  </div>
                  <div className="rounded-xl bg-[#FFFFFF]/5 p-3">
                    <span className="flex items-center gap-1.5 text-[11px] text-[#879B83]">
                      <Wind className="h-3.5 w-3.5" aria-hidden="true" />
                      Wind
                    </span>
                    <strong className="mt-1 block text-base font-semibold">
                      {current?.windKph != null ? `${current.windKph} km/h` : '—'}
                    </strong>
                  </div>
                  <div className="rounded-xl bg-[#FFFFFF]/5 p-3">
                    <span className="flex items-center gap-1.5 text-[11px] text-[#879B83]">
                      <CloudRain className="h-3.5 w-3.5" aria-hidden="true" />
                      Rain chance
                    </span>
                    <strong className="mt-1 block text-base font-semibold">
                      {nextRain != null ? `${nextRain}%` : '—'}
                    </strong>
                  </div>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-5 pt-1">
              <Link
                to="/weather"
                className="inline-flex items-center gap-2 rounded-full bg-[#F8F7F2] px-6 py-3 text-xs font-semibold text-[#183C32] transition hover:bg-[#FFFFFF]"
              >
                <span>View Full 3-Day Forecast &amp; Advisories</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              {data?.source && (
                <span className="text-[11px] text-[#F8F7F2]/60">
                  Source: {data.source} · Not an emergency advisory
                </span>
              )}
            </div>
          </div>

          {/* Right 3-day outlook cards */}
          <div className="lg:col-span-6">
            <div className="rounded-3xl border border-[#FFFFFF]/12 bg-[#102B24]/55 p-6 sm:p-8">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#879B83]">
                    3-Day Outlook
                  </p>
                  <h3 className="mt-1 font-serif text-xl text-[#FFFFFF]">Mountain Forecast</h3>
                </div>
                <Link
                  to="/weather"
                  className="text-xs font-medium text-[#D9C8A9] underline underline-offset-4 hover:text-[#FFFFFF]"
                >
                  Hourly details
                </Link>
              </div>

              {weather.loading ? (
                <div className="space-y-3">
                  <Skeleton className="h-20 w-full bg-[#FFFFFF]/10" />
                  <Skeleton className="h-20 w-full bg-[#FFFFFF]/10" />
                  <Skeleton className="h-20 w-full bg-[#FFFFFF]/10" />
                </div>
              ) : forecast.length > 0 ? (
                <div className="space-y-3">
                  {forecast.map((day) => {
                    const label = new Date(`${day.date}T12:00:00+05:30`).toLocaleDateString('en-IN', {
                      weekday: 'short',
                      day: 'numeric',
                      month: 'short',
                      timeZone: 'Asia/Kolkata',
                    });
                    return (
                      <div
                        key={day.date}
                        className="flex items-center justify-between gap-4 rounded-2xl border border-[#FFFFFF]/10 bg-[#FFFFFF]/5 px-4 py-3.5"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {day.icon ? (
                            <img
                              src={day.icon}
                              alt={day.condition || 'Forecast'}
                              width={40}
                              height={40}
                              className="h-10 w-10 shrink-0 rounded-xl bg-[#FFFFFF]/10 object-contain"
                            />
                          ) : (
                            <CloudSun className="h-6 w-6 shrink-0 text-[#D9C8A9]" />
                          )}
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-[#FFFFFF]">{label}</p>
                            <p className="truncate text-xs capitalize text-[#F8F7F2]/70">
                              {day.condition || 'Forecast available'}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-5 shrink-0 text-right">
                          <div className="hidden sm:block">
                            <span className="block text-[10px] uppercase tracking-wider text-[#879B83]">
                              Rain
                            </span>
                            <span className="text-xs font-medium text-[#F8F7F2]">
                              {day.rainProbabilityPct != null ? `${day.rainProbabilityPct}%` : '—'}
                            </span>
                          </div>
                          <div>
                            <span className="block text-[10px] uppercase tracking-wider text-[#879B83]">
                              Min / Max
                            </span>
                            <span className="font-serif text-lg text-[#D9C8A9]">
                              {day.minC != null ? `${Math.round(day.minC)}°` : '—'} /{' '}
                              {day.maxC != null ? `${Math.round(day.maxC)}°` : '—'}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-2xl border border-[#FFFFFF]/10 bg-[#FFFFFF]/5 p-6 text-center text-sm text-[#F8F7F2]/70">
                  Daily forecast data will appear here once the weather service is active.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
