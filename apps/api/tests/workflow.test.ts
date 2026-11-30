import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import request from 'supertest';

vi.hoisted(() => {
  process.env.NODE_ENV = 'test';
  process.env.OWNER_NOTIFICATION_EMAIL = 'qa-owner@example.test';
  process.env.ADMIN_EMAIL = 'qa-admin@example.test';
  process.env.ADMIN_PASSWORD = 'synthetic-test-password-1234';
});

import { createApp } from '../src/app.js';

/**
 * Full end-to-end API workflow test using a stateful in-memory store
 * to verify that public bookings, enquiries, and meal preferences
 * reflect accurately on the authenticated admin portal endpoints.
 */
function createStatefulPrisma() {
  const guests: any[] = [];
  const bookings: any[] = [];
  const enquiries: any[] = [];
  const preferences: any[] = [];
  const roomTypes: any[] = [
    {
      id: '11111111-1111-4111-8111-111111111111',
      name: 'Himalayan Valley Room',
      slug: 'himalayan-valley-room',
      description: 'Window view of Guptkashi ridge',
      maxOccupancy: 3,
      amenities: ['Mountain View', 'Wi-Fi'],
      isActive: true,
    },
  ];
  const rooms: any[] = [
    {
      id: '22222222-2222-4222-8222-222222222222',
      roomNumber: '101',
      roomTypeId: roomTypes[0].id,
      isActive: true,
    },
  ];
  const seasonalRates: any[] = [
    {
      id: '33333333-3333-4333-8333-333333333333',
      roomTypeId: roomTypes[0].id,
      name: 'Spring Tariff',
      season: 'Spring',
      dayType: 'ANY',
      amount: { toString: () => '3500', add: (x: any) => x },
      currency: 'INR',
      validFrom: new Date('2027-01-01T00:00:00.000Z'),
      validTo: new Date('2027-12-31T00:00:00.000Z'),
      specialDate: null,
      extraCharges: [],
      isPublished: true,
      isActive: true,
      roomType: { id: roomTypes[0].id, name: roomTypes[0].name },
    },
  ];

  const adminSession = {
    id: 'session-workflow-1',
    tokenHash: 'workflow-token-hash',
    expiresAt: new Date(Date.now() + 60 * 60 * 1000),
    revokedAt: null,
    adminUser: {
      id: 'admin-workflow-1',
      email: 'qa-admin@forestside.test',
      role: 'MANAGER',
      isActive: true,
    },
  };

  const prisma: Record<string, any> = {
    $queryRaw: vi.fn().mockResolvedValue([{ ok: 1 }]),
    $transaction: vi.fn(async (op: any) => (typeof op === 'function' ? op(prisma) : Promise.all(op))),
    adminSession: {
      findUnique: vi.fn().mockResolvedValue(adminSession),
    },
    websiteSetting: {
      findMany: vi.fn().mockResolvedValue([]),
    },
    roomType: {
      findMany: vi.fn(async ({ where }: any = {}) => {
        return roomTypes
          .filter((rt) => (where?.isActive ? rt.isActive : true))
          .map((rt) => ({
            ...rt,
            rooms: rooms.filter((r) => r.roomTypeId === rt.id && r.isActive),
            _count: { rooms: rooms.filter((r) => r.roomTypeId === rt.id && r.isActive).length },
          }));
      }),
      findFirst: vi.fn(async ({ where }: any) =>
        roomTypes.find((rt) => rt.id === where?.id && (where?.isActive ? rt.isActive : true)) ?? null,
      ),
    },
    room: {
      findMany: vi.fn(async () =>
        rooms.map((r) => ({ ...r, roomType: roomTypes.find((rt) => rt.id === r.roomTypeId) })),
      ),
      findUnique: vi.fn(async ({ where }: any) => {
        const r = rooms.find((item) => item.id === where?.id);
        return r ? { ...r, roomType: roomTypes.find((rt) => rt.id === r.roomTypeId) } : null;
      }),
      count: vi.fn(async () => rooms.filter((r) => r.isActive).length),
    },
    seasonalRate: {
      findMany: vi.fn(async () => seasonalRates),
    },
    historicalRate: {
      findMany: vi.fn(async () => []),
    },
    guest: {
      create: vi.fn(async ({ data }: any) => {
        const record = {
          id: `guest-${guests.length + 1}`,
          ...data,
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        guests.push(record);
        return record;
      }),
      findMany: vi.fn(async () =>
        guests.map((g) => ({
          ...g,
          preferences: preferences.find((p) => p.guestId === g.id) ?? null,
          _count: {
            bookings: bookings.filter((b) => b.guestId === g.id).length,
            enquiries: enquiries.filter((e) => e.guestId === g.id).length,
          },
        })),
      ),
    },
    booking: {
      create: vi.fn(async ({ data }: any) => {
        const record = {
          id: `44444444-4444-4444-8444-44444444444${bookings.length + 1}`,
          ...data,
          roomId: data.roomId ?? null,
          totalAmount: null,
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        bookings.push(record);
        return record;
      }),
      findMany: vi.fn(async ({ where }: any = {}) => {
        return bookings
          .filter((b) => (!where?.status ? true : b.status === where.status))
          .map((b) => ({
            ...b,
            guest: guests.find((g) => g.id === b.guestId) ?? null,
            room: rooms.find((r) => r.id === b.roomId) ?? null,
            roomType: roomTypes.find((rt) => rt.id === b.roomTypeId) ?? null,
          }));
      }),
      findUnique: vi.fn(async ({ where }: any) => {
        const b = bookings.find((item) => item.id === where?.id);
        if (!b) return null;
        return {
          ...b,
          guest: guests.find((g) => g.id === b.guestId) ?? null,
          room: rooms.find((r) => r.id === b.roomId) ?? null,
          roomType: roomTypes.find((rt) => rt.id === b.roomTypeId) ?? null,
        };
      }),
      findFirst: vi.fn(async () => null),
      update: vi.fn(async ({ where, data }: any) => {
        const idx = bookings.findIndex((item) => item.id === where?.id);
        bookings[idx] = { ...bookings[idx], ...data };
        const b = bookings[idx];
        return {
          ...b,
          guest: guests.find((g) => g.id === b.guestId) ?? null,
          room: rooms.find((r) => r.id === b.roomId) ?? null,
          roomType: roomTypes.find((rt) => rt.id === b.roomTypeId) ?? null,
        };
      }),
      count: vi.fn(async ({ where }: any = {}) => {
        if (!where) return bookings.length;
        if (typeof where.status === 'string') return bookings.filter((b) => b.status === where.status).length;
        if (where.status?.in) return bookings.filter((b) => where.status.in.includes(b.status)).length;
        return bookings.length;
      }),
      aggregate: vi.fn(async () => ({ _sum: { totalAmount: null }, _avg: { totalAmount: null } })),
      groupBy: vi.fn(async () => []),
    },
    bookingGuest: {
      create: vi.fn(async ({ data }: any) => data),
    },
    enquiry: {
      create: vi.fn(async ({ data }: any) => {
        const record = {
          id: `55555555-5555-4555-8555-55555555555${enquiries.length + 1}`,
          status: 'NEW',
          respondedAt: null,
          createdAt: new Date(),
          updatedAt: new Date(),
          ...data,
        };
        enquiries.push(record);
        return record;
      }),
      findMany: vi.fn(async ({ where }: any = {}) =>
        enquiries.filter((e) => (!where?.status ? true : e.status === where.status)),
      ),
      update: vi.fn(async ({ where, data }: any) => {
        const idx = enquiries.findIndex((item) => item.id === where?.id);
        enquiries[idx] = { ...enquiries[idx], ...data };
        return enquiries[idx];
      }),
      count: vi.fn(async () => enquiries.length),
    },
    guestPreference: {
      create: vi.fn(async ({ data }: any) => {
        const record = {
          id: `66666666-6666-4666-8666-66666666666${preferences.length + 1}`,
          createdAt: new Date(),
          updatedAt: new Date(),
          ...data,
        };
        preferences.push(record);
        return record;
      }),
      findMany: vi.fn(async () =>
        preferences.map((p) => ({
          ...p,
          guest: guests.find((g) => g.id === p.guestId) ?? null,
        })),
      ),
    },
    mealOption: { findMany: vi.fn(async () => []) },
    attraction: { findMany: vi.fn(async () => []) },
    cafe: { findMany: vi.fn(async () => []) },
    review: { findMany: vi.fn(async () => []) },
  };

  return { prisma, roomTypes, rooms };
}

describe('End-to-end guest-to-admin workflow reflection', () => {
  beforeEach(() => vi.spyOn(console, 'info').mockImplementation(() => undefined));
  afterEach(() => vi.restoreAllMocks());

  it('reflects availability, booking requests, contact messages, and meal preferences on the admin portal', async () => {
    const { prisma, roomTypes, rooms } = createStatefulPrisma();
    const weather = {
      get: vi.fn().mockResolvedValue({
        available: true,
        location: 'Guptkashi',
        source: 'OpenWeatherMap',
        current: { temperatureC: 13, feelsLikeC: 12, condition: 'clear sky' },
        forecast: [{ date: '2027-04-10', minC: 8, maxC: 17, rainProbabilityPct: 10 }],
        hourly: [],
        lastUpdated: '2027-04-10T06:00:00Z',
        observedAt: '2027-04-10T06:00:00Z',
        stale: false,
        providerStatus: 'ready',
      }),
    };
    const notifications = {
      sendBookingAcknowledgement: vi.fn().mockResolvedValue({ sent: true }),
      sendOwnerBookingNotification: vi.fn().mockResolvedValue({ sent: true }),
      sendBookingStatusUpdate: vi.fn().mockResolvedValue({ sent: true }),
      sendWhatsAppTemplate: vi.fn().mockResolvedValue({ sent: false }),
    };

    const app = createApp({
      prisma: prisma as never,
      weather: weather as never,
      notifications: notifications as never,
    });
    const adminCookie = 'fsr_admin_session=synthetic-workflow-session-cookie-123456';

    // 1. Public availability & quote discovery
    const availRes = await request(app).post('/api/v1/availability').send({
      checkIn: '2027-04-10',
      checkOut: '2027-04-13',
      guests: 2,
      roomTypeId: roomTypes[0].id,
    });
    expect(availRes.status).toBe(200);
    expect(availRes.body.data.availabilityKnown).toBe(true);
    expect(availRes.body.data.roomTypes[0].availableCount).toBe(1);

    // 2. Public booking request submission
    const bookingRes = await request(app).post('/api/v1/booking-requests').send({
      name: 'QA Workflow Guest',
      phone: '+91 98765 43210',
      email: 'qa-guest@example.test',
      checkIn: '2027-04-10',
      checkOut: '2027-04-13',
      guests: 2,
      roomTypeId: roomTypes[0].id,
      specialRequests: 'Mountain facing window preferred',
      whatsappOptIn: false,
      source: 'website',
    });
    expect(bookingRes.status).toBe(201);
    const bookingRef = bookingRes.body.data.reference;
    expect(bookingRef).toMatch(/^FSR-/);
    expect(bookingRes.body.data.status).toBe('REQUESTED');

    // 3. Public message / dining enquiry submission
    const enquiryRes = await request(app).post('/api/v1/enquiries').send({
      name: 'QA Message Guest',
      phone: '+91 98765 43211',
      email: 'qa-msg@example.test',
      message: '[Restaurant Table / Dining Enquiry] Dinner for 2 at 8 PM',
      source: 'website',
    });
    expect(enquiryRes.status).toBe(201);
    const enquiryRef = enquiryRes.body.data.reference;
    expect(enquiryRef).toMatch(/^ENQ-/);

    // 4. Public meal preferences submission
    const mealRes = await request(app).post('/api/v1/meal-preferences').send({
      name: 'QA Meal Guest',
      phone: '+91 98765 43212',
      dietaryPreference: 'Vegetarian',
      allergies: 'No peanuts',
      arrivalMealTime: '19:30',
      whatsappOptIn: false,
    });
    expect(mealRes.status).toBe(201);
    expect(mealRes.body.data.saved).toBe(true);

    // 5. Verify bookings reflect in admin portal
    const adminBookingsRes = await request(app)
      .get('/api/v1/admin/bookings')
      .set('Cookie', adminCookie);
    expect(adminBookingsRes.status).toBe(200);
    const foundBooking = adminBookingsRes.body.data.find((b: any) => b.reference === bookingRef);
    expect(foundBooking).toBeDefined();
    expect(foundBooking.status).toBe('REQUESTED');
    expect(foundBooking.guest.fullName).toBe('QA Workflow Guest');

    // 6. Admin confirms booking with physical room assignment
    const confirmRes = await request(app)
      .put(`/api/v1/admin/bookings/${foundBooking.id}/status`)
      .set('Cookie', adminCookie)
      .send({ status: 'CONFIRMED', roomId: rooms[0].id });
    expect(confirmRes.status).toBe(200);
    expect(confirmRes.body.data.status).toBe('CONFIRMED');

    // 7. Verify enquiries / messages reflect in admin portal
    const adminEnquiriesRes = await request(app)
      .get('/api/v1/admin/enquiries')
      .set('Cookie', adminCookie);
    expect(adminEnquiriesRes.status).toBe(200);
    const foundEnquiry = adminEnquiriesRes.body.data.find((e: any) => e.reference === enquiryRef);
    expect(foundEnquiry).toBeDefined();
    expect(foundEnquiry.message).toContain('Dinner for 2 at 8 PM');
    expect(foundEnquiry.status).toBe('NEW');

    // 8. Admin resolves enquiry
    const resolveRes = await request(app)
      .put(`/api/v1/admin/enquiries/${foundEnquiry.id}/status`)
      .set('Cookie', adminCookie)
      .send({ status: 'RESOLVED' });
    expect(resolveRes.status).toBe(200);
    expect(resolveRes.body.data.status).toBe('RESOLVED');

    // 9. Verify meal preferences reflect in admin portal
    const adminPrefsRes = await request(app)
      .get('/api/v1/admin/preferences')
      .set('Cookie', adminCookie);
    expect(adminPrefsRes.status).toBe(200);
    expect(adminPrefsRes.body.data.some((p: any) => p.dietaryPreference === 'Vegetarian')).toBe(true);

    // 10. Verify admin dashboard metrics & weather endpoint
    const dashRes = await request(app).get('/api/v1/admin/dashboard').set('Cookie', adminCookie);
    expect(dashRes.status).toBe(200);
    expect(dashRes.body.data.totalEnquiries).toBe(1);
    expect(dashRes.body.data.confirmedBookings).toBe(1);

    const weatherRes = await request(app).get('/api/v1/weather');
    expect(weatherRes.status).toBe(200);
    expect(weatherRes.body.data.available).toBe(true);
  });
});
