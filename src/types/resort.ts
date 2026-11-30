export interface ResortInfo {
  name: string;
  tagline: string;
  location: string;
  contacts: Record<string, string | undefined>;
}

export interface ContactInfo {
  location: string;
  phone: string | null;
  email: string | null;
  address: string | null;
  mapUrl: string;
  whatsappNumber: string | null;
}

export interface RoomType {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  maxOccupancy: number;
  amenities: string[];
  isActive: boolean;
  inventoryConfigured: boolean;
}

export interface SeasonalRate {
  id: string;
  name: string;
  season: string;
  dayType: 'ANY' | 'WEEKDAY' | 'WEEKEND';
  amount: string;
  currency: string;
  validFrom: string;
  validTo: string;
  extraCharges?: unknown;
  roomType: { id: string; name: string } | null;
}

export interface HistoricalRate {
  id: string;
  name: string;
  season: string;
  dayType: 'ANY' | 'WEEKDAY' | 'WEEKEND';
  amount: string;
  currency: string;
  effectiveFrom: string;
  effectiveTo: string | null;
  roomType: { name: string } | null;
}

export interface PriceQuoteNight {
  date: string;
  rateId: string | null;
  rateName: string | null;
  amount: string | null;
  currency: string | null;
  extraCharges: unknown;
}

export interface PriceQuote {
  priceDiscoveryAvailable: boolean;
  status: 'QUOTE_READY' | 'PARTIALLY_CONFIGURED' | 'OWNER_TARIFF_PENDING';
  checkIn: string;
  checkOut: string;
  nights: number;
  currency: string;
  accommodationTotal: string | null;
  nightly: PriceQuoteNight[];
  missingNights: string[];
  additionalCharges: string;
}

export interface AvailabilityRoomResult {
  roomTypeId: string;
  roomType: string;
  availableCount: number;
}

export interface AvailabilityResponse {
  availabilityKnown: boolean;
  status: 'OWNER_CONFIRMATION_REQUIRED' | 'INFORMATIONAL_ONLY';
  roomTypes?: AvailabilityRoomResult[];
  message: string;
}

export interface WeatherCurrent {
  temperatureC: number | null;
  feelsLikeC: number | null;
  condition: string | null;
  icon: string | null;
  humidityPct: number | null;
  precipitationMm: number | null;
  windKph: number | null;
  windDirection: string | null;
  pressureHpa: number | null;
  cloudPct: number | null;
  visibilityKm: number | null;
  uvIndex: number | null;
  gustKph: number | null;
  sunrise: string | null;
  sunset: string | null;
}

export interface WeatherForecastDay {
  date: string;
  minC: number | null;
  maxC: number | null;
  avgC: number | null;
  rainProbabilityPct: number | null;
  precipitationMm: number | null;
  condition: string | null;
  icon: string | null;
  sunrise: string | null;
  sunset: string | null;
}

export interface WeatherForecastHour {
  time: string;
  temperatureC: number | null;
  condition: string | null;
  icon: string | null;
  rainProbabilityPct: number | null;
  precipitationMm: number | null;
  windKph: number | null;
  humidityPct: number | null;
}

export interface WeatherAdvisoryLink {
  name: string;
  url: string;
}

export interface WeatherPayload {
  available: boolean;
  location: string;
  source: string | null;
  current: WeatherCurrent | null;
  forecast: WeatherForecastDay[];
  hourly: WeatherForecastHour[];
  lastUpdated: string | null;
  observedAt: string | null;
  stale: boolean;
  providerStatus: 'ready' | 'not_configured' | 'invalid_key' | 'rate_limited' | 'unavailable' | 'error';
  advisories?: WeatherAdvisoryLink[];
  safetyNote?: string;
}

export interface Attraction {
  id: string;
  name: string;
  description: string | null;
  distanceKm: string | number | null;
  address: string | null;
  mapsUrl: string | null;
  photoUrl: string | null;
}

export interface Cafe {
  id: string;
  name: string;
  description: string | null;
  address: string | null;
  distanceKm: string | number | null;
  mapsUrl: string | null;
  openingHours: string | null;
}

export interface MealOption {
  id: string;
  name: string;
  description: string | null;
  price: string | number | null;
  currency: string;
  isAvailable: boolean;
  isPublished: boolean;
  sortOrder: number;
}

export interface GuestReview {
  id?: string;
  guestName: string | null;
  rating: number | null;
  body: string;
  stayDate: string | null;
  publishedAt: string | null;
}
