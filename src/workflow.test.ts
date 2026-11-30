import { describe, expect, it, vi, afterEach } from 'vitest';
import { api } from './api';
import { bookingPayloadFromForm, nextDate, notificationDeliveryMessage, submitBookingForm } from './utils/booking';
import { countNights, formatReadableDate } from './components/ui/DateRangeCalendar';
import { detectMountainWeatherAlert } from './components/weather/WeatherWidget';
import { buildWhatsAppUrl } from './utils/whatsapp';
import type { WeatherPayload } from './types/resort';

describe('Forest Side Resort frontend workflow suite', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('calculates stay duration and formats readable dates', () => {
    expect(countNights('2027-02-10', '2027-02-13')).toBe(3);
    expect(countNights('2027-02-10', '2027-02-10')).toBe(0);
    expect(countNights('2027-02-13', '2027-02-10')).toBe(0);
    expect(nextDate('2027-02-10')).toBe('2027-02-11');
    expect(formatReadableDate('2027-02-10')).toContain('2027');
  });

  it('builds complete booking request payloads including roomTypeId and WhatsApp consent', () => {
    const data = new FormData();
    data.set('name', 'QA Guest');
    data.set('phone', '+91 98765 00001');
    data.set('email', 'qa@example.test');
    data.set('checkIn', '2027-03-01');
    data.set('checkOut', '2027-03-04');
    data.set('guests', '3');
    data.set('roomTypeId', '11111111-1111-4111-8111-111111111111');
    data.set('specialRequests', 'Mountain view room if available');
    data.set('whatsappOptIn', 'on');

    expect(bookingPayloadFromForm(data)).toEqual({
      name: 'QA Guest',
      phone: '+91 98765 00001',
      email: 'qa@example.test',
      checkIn: '2027-03-01',
      checkOut: '2027-03-04',
      guests: 3,
      roomTypeId: '11111111-1111-4111-8111-111111111111',
      specialRequests: 'Mountain view room if available',
      whatsappOptIn: true,
    });
  });

  it('handles booking submission lifecycle and translates backend error codes cleanly', async () => {
    const reset = vi.fn();
    const result = await submitBookingForm(
      (() => {
        const d = new FormData();
        d.set('name', 'QA Guest');
        d.set('phone', '+91 98765 00001');
        d.set('checkIn', '2027-03-01');
        d.set('checkOut', '2027-03-04');
        d.set('guests', '2');
        return d;
      })(),
      async () => ({
        reference: 'FSR-20270301-TEST1234',
        status: 'REQUESTED',
        ownerNotification: { sent: true },
      }),
      reset,
    );

    expect(result.reference).toBe('FSR-20270301-TEST1234');
    expect(reset).toHaveBeenCalledOnce();
    expect(notificationDeliveryMessage(result)).toContain('resort team has been notified');

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ error: { code: 'ROOM_DATE_CONFLICT' } }), {
          status: 409,
          headers: { 'content-type': 'application/json' },
        }),
      ),
    );

    await expect(api('/booking-requests', { method: 'POST', body: '{}' })).rejects.toMatchObject({
      code: 'ROOM_DATE_CONFLICT',
      status: 409,
    });
  });

  it('triggers mountain weather alerts only for severe or high-rain conditions', () => {
    const base: WeatherPayload = {
      available: true,
      location: 'Guptkashi',
      source: 'OpenWeatherMap',
      current: {
        temperatureC: 14,
        feelsLikeC: 13,
        condition: 'clear sky',
        icon: null,
        humidityPct: 50,
        precipitationMm: 0,
        windKph: 8,
        windDirection: null,
        pressureHpa: 1012,
        cloudPct: 5,
        visibilityKm: 10,
        uvIndex: null,
        gustKph: null,
        sunrise: null,
        sunset: null,
      },
      forecast: [
        {
          date: '2027-03-01',
          minC: 7,
          maxC: 16,
          avgC: 12,
          rainProbabilityPct: 15,
          precipitationMm: 0,
          condition: 'clear sky',
          icon: null,
          sunrise: null,
          sunset: null,
        },
      ],
      hourly: [],
      lastUpdated: '2027-03-01T06:00:00Z',
      observedAt: '2027-03-01T06:00:00Z',
      stale: false,
      providerStatus: 'ready',
    };

    expect(detectMountainWeatherAlert(base)).toBeNull();
    expect(
      detectMountainWeatherAlert({
        ...base,
        current: { ...base.current!, condition: 'heavy intensity rain', precipitationMm: 14 },
      }),
    ).toContain('mountain rain');
    expect(
      detectMountainWeatherAlert({
        ...base,
        current: { ...base.current!, condition: 'thunderstorm with rain' },
      }),
    ).toContain('Thunderstorm');
  });

  it('builds safe WhatsApp enquiry links with normalized Indian mobile numbers', () => {
    expect(buildWhatsAppUrl('Booking enquiry', '+91 98765 43210')).toBe(
      'https://wa.me/919876543210?text=Booking%20enquiry',
    );
  });

  it('uses a browser-compatible unicodeSets (v-flag) phone pattern regex', () => {
    const regex = new RegExp('\\+?[0-9\\s\\(\\)\\.\\-]{7,40}', 'v');
    expect(regex.test('+91 98765 00001')).toBe(true);
    expect(regex.test('(011) 2345-6789')).toBe(true);
    expect(regex.test('abc')).toBe(false);
  });
});
