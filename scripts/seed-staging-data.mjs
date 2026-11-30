#!/usr/bin/env node
/**
 * Idempotent staging data populator for Forest Side Resort.
 *
 * Usage (PowerShell):
 *   $env:ADMIN_EMAIL="admin@forestsideresort.in"
 *   $env:ADMIN_PASSWORD="your-password"
 *   node scripts/seed-staging-data.mjs
 */

const API_BASE = (
  process.env.STAGING_API_URL ||
  'https://forest-side-resort-nayek-staging-api-aehy.onrender.com/api/v1'
).replace(/\/+$/, '');
const ORIGIN = new URL(API_BASE).origin;
const ADMIN_EMAIL = process.env.ADMIN_EMAIL;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;

if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
  console.error('Set ADMIN_EMAIL and ADMIN_PASSWORD environment variables before running.');
  process.exit(1);
}

let sessionCookie = '';

async function request(path, { method = 'GET', body, auth = true } = {}) {
  const headers = {
    'content-type': 'application/json',
    origin: ORIGIN,
    ...(auth && sessionCookie ? { cookie: sessionCookie } : {}),
  };
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
  const text = await res.text();
  let json = {};
  try {
    json = text ? JSON.parse(text) : {};
  } catch {
    json = { raw: text };
  }
  if (!res.ok) {
    throw new Error(`${method} ${path} failed (${res.status}): ${JSON.stringify(json)}`);
  }
  return { res, data: json.data ?? json };
}

function futureIso(daysAhead) {
  const d = new Date(Date.now() + daysAhead * 86_400_000);
  return d.toISOString().slice(0, 10);
}

async function run() {
  // 1. Authenticate
  const login = await request('/admin/auth/login', {
    method: 'POST',
    auth: false,
    body: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD },
  });
  const setCookie = login.res.headers.get('set-cookie');
  if (!setCookie) throw new Error('No session cookie returned from login');
  sessionCookie = setCookie.split(';')[0];
  console.log(`Authenticated as ${login.data.email} (${login.data.role})`);

  // 2. Room Categories
  const { data: existingTypes } = await request('/rooms');
  const typeBySlug = new Map(existingTypes.map((t) => [t.slug, t]));
  const desiredTypes = [
    {
      name: 'Valley View Double Room',
      slug: 'valley-view-double-room',
      description:
        'Warm wood-finished guest room with a wide window overlooking the forested Guptkashi ridge and morning valley mist.',
      maxOccupancy: 2,
      amenities: ['Mountain View', 'Attached Bathroom', 'Hot Water', 'Wi-Fi', 'Electric Kettle'],
      isActive: true,
    },
    {
      name: 'Pinewood Balcony Room',
      slug: 'pinewood-balcony-room',
      description:
        'Upper-level bedroom opening onto a mountain-facing balcony, designed for crisp Himalayan mornings.',
      maxOccupancy: 3,
      amenities: ['Private Balcony', 'Valley View', 'Wood Flooring', 'Room Heater on Request', 'Wi-Fi'],
      isActive: true,
    },
    {
      name: 'Chaukhamba Family Suite',
      slug: 'chaukhamba-family-suite',
      description:
        'Spacious timber-panelled family room configured with a king bed, extra single bedding, and window seating.',
      maxOccupancy: 4,
      amenities: ['Panoramic Window', 'Extra Bedding', 'Seating Lounge', 'Hot Water', 'Wi-Fi'],
      isActive: true,
    },
  ];
  for (const rt of desiredTypes) {
    if (!typeBySlug.has(rt.slug)) {
      const { data: created } = await request('/admin/room-types', { method: 'POST', body: rt });
      typeBySlug.set(rt.slug, created);
      console.log(`Created room category: ${rt.name}`);
    }
  }

  // 3. Physical Rooms
  const { data: existingRooms } = await request('/admin/rooms');
  const roomByNum = new Map(existingRooms.map((r) => [r.roomNumber, r]));
  const desiredRooms = [
    { roomNumber: '101', slug: 'valley-view-double-room' },
    { roomNumber: '102', slug: 'valley-view-double-room' },
    { roomNumber: '201', slug: 'pinewood-balcony-room' },
    { roomNumber: '202', slug: 'pinewood-balcony-room' },
    { roomNumber: '301', slug: 'chaukhamba-family-suite' },
  ];
  for (const r of desiredRooms) {
    if (!roomByNum.has(r.roomNumber)) {
      const { data: created } = await request('/admin/rooms', {
        method: 'POST',
        body: {
          roomNumber: r.roomNumber,
          roomTypeId: typeBySlug.get(r.slug).id,
          isActive: true,
        },
      });
      roomByNum.set(r.roomNumber, created);
      console.log(`Created physical room: ${r.roomNumber}`);
    }
  }

  // 4. Seasonal & Historical Tariffs
  const { data: existingSeasonal } = await request('/admin/pricing/seasonal');
  const seasonalNames = new Set(existingSeasonal.map((s) => s.name));
  const desiredSeasonal = [
    {
      name: 'Winter Valley Rate',
      season: 'Winter',
      dayType: 'ANY',
      amount: 3200,
      slug: 'valley-view-double-room',
      validFrom: '2026-11-15',
      validTo: '2027-03-31',
    },
    {
      name: 'Winter Balcony Rate',
      season: 'Winter',
      dayType: 'ANY',
      amount: 3800,
      slug: 'pinewood-balcony-room',
      validFrom: '2026-11-15',
      validTo: '2027-03-31',
    },
    {
      name: 'Winter Family Suite Rate',
      season: 'Winter',
      dayType: 'ANY',
      amount: 4800,
      slug: 'chaukhamba-family-suite',
      validFrom: '2026-11-15',
      validTo: '2027-03-31',
    },
    {
      name: 'Spring Yatra Valley Rate',
      season: 'Spring Yatra',
      dayType: 'WEEKEND',
      amount: 4200,
      slug: 'valley-view-double-room',
      validFrom: '2027-04-01',
      validTo: '2027-06-30',
    },
  ];
  for (const rate of desiredSeasonal) {
    if (!seasonalNames.has(rate.name)) {
      await request('/admin/pricing/seasonal', {
        method: 'POST',
        body: {
          name: rate.name,
          season: rate.season,
          roomTypeId: typeBySlug.get(rate.slug).id,
          dayType: rate.dayType,
          amount: rate.amount,
          currency: 'INR',
          validFrom: rate.validFrom,
          validTo: rate.validTo,
          isPublished: true,
          isActive: true,
          extraCharges: [],
        },
      });
      console.log(`Created seasonal tariff: ${rate.name}`);
    }
  }

  const { data: existingHistory } = await request('/admin/pricing/history');
  const historyNames = new Set(existingHistory.map((h) => h.name));
  for (const hist of [
    {
      name: 'Autumn Yatra Tariff',
      season: 'Autumn',
      dayType: 'ANY',
      amount: 3600,
      effectiveFrom: '2026-09-15',
      effectiveTo: '2026-11-14',
    },
    {
      name: 'Monsoon Valley Tariff',
      season: 'Monsoon',
      dayType: 'ANY',
      amount: 2600,
      effectiveFrom: '2026-07-01',
      effectiveTo: '2026-09-14',
    },
  ]) {
    if (!historyNames.has(hist.name)) {
      await request('/admin/pricing/history', {
        method: 'POST',
        body: { ...hist, currency: 'INR', isPublished: true },
      });
      console.log(`Created historical tariff: ${hist.name}`);
    }
  }

  // 5. Meal Options
  const { data: existingMeals } = await request('/admin/meal-options');
  const mealNames = new Set(existingMeals.map((m) => m.name));
  for (const meal of [
    {
      name: 'Garhwali Home Thali',
      description: 'Steamed pahadi rice, local dal, seasonal mountain sabzi, chapatis, and homemade raita.',
      price: 320,
      sortOrder: 1,
    },
    {
      name: 'Morning Himalayan Breakfast',
      description: 'Stuffed aloo paratha, fresh curd, homemade pickle, and hot masala chai.',
      price: 220,
      sortOrder: 2,
    },
    {
      name: 'Evening Chai & Pakoras',
      description: 'Crisp onion-potato fritters served hot with ginger cardamom mountain tea.',
      price: 140,
      sortOrder: 3,
    },
    {
      name: 'Comforting Khichdi & Ghee Bowl',
      description: 'Slow-simmered moong dal khichdi tempered with roasted cumin and pure ghee.',
      price: 240,
      sortOrder: 4,
    },
  ]) {
    if (!mealNames.has(meal.name)) {
      await request('/admin/meal-options', {
        method: 'POST',
        body: { ...meal, currency: 'INR', isAvailable: true, isPublished: true },
      });
      console.log(`Created meal option: ${meal.name}`);
    }
  }

  // 6. Attractions & Cafes
  const { data: existingAttractions } = await request('/admin/attractions');
  const attractionNames = new Set(existingAttractions.map((a) => a.name));
  for (const attr of [
    {
      name: 'Shri Vishwanath Temple, Guptkashi',
      description: 'Ancient stone temple dedicated to Lord Shiva in the centre of Guptkashi town.',
      distanceKm: 1.8,
      address: 'Guptkashi, Rudraprayag, Uttarakhand',
      mapsUrl: 'https://maps.google.com/?q=Vishwanath+Temple+Guptkashi+Uttarakhand',
      isPublished: true,
    },
    {
      name: 'Omkareshwar Temple, Ukhimath',
      description: 'Historic winter seat of Kedarnath and Madmaheshwar shrines across the Mandakini valley.',
      distanceKm: 12.5,
      address: 'Ukhimath, Rudraprayag, Uttarakhand',
      mapsUrl: 'https://maps.google.com/?q=Omkareshwar+Temple+Ukhimath+Uttarakhand',
      isPublished: true,
    },
    {
      name: 'Kalimath Shakti Peeth',
      description: 'Serene riverside shrine nestled in the forested Saraswati valley above Guptkashi.',
      distanceKm: 18.0,
      address: 'Kalimath, Rudraprayag, Uttarakhand',
      mapsUrl: 'https://maps.google.com/?q=Kalimath+Temple+Rudraprayag+Uttarakhand',
      isPublished: true,
    },
    {
      name: 'Deoria Tal Trailhead (Sari Village)',
      description: 'Scenic oak and rhododendron forest trail leading to an alpine lake reflecting Chaukhamba peaks.',
      distanceKm: 24.0,
      address: 'Sari Village, Rudraprayag, Uttarakhand',
      mapsUrl: 'https://maps.google.com/?q=Deoria+Tal+Sari+Uttarakhand',
      isPublished: true,
    },
  ]) {
    if (!attractionNames.has(attr.name)) {
      await request('/admin/attractions', { method: 'POST', body: attr });
      console.log(`Created attraction: ${attr.name}`);
    }
  }

  const { data: existingCafes } = await request('/admin/cafes');
  const cafeNames = new Set(existingCafes.map((c) => c.name));
  for (const cafe of [
    {
      name: 'Mandakini Riverside Tea Point',
      description: 'Freshly brewed ginger tea and light mountain snacks overlooking the river bend.',
      distanceKm: 3.2,
      address: 'Guptkashi Road, Rudraprayag, Uttarakhand',
      openingHours: '7:00 AM – 7:00 PM',
      mapsUrl: 'https://maps.google.com/?q=Mandakini+River+Guptkashi+Uttarakhand',
      isPublished: true,
    },
    {
      name: 'Guptkashi Pahadi Kitchen',
      description: 'Traditional Garhwali thalis, rajma chawal, and hot tandoori rotis for valley travellers.',
      distanceKm: 2.0,
      address: 'Main Market, Guptkashi, Uttarakhand',
      openingHours: '8:00 AM – 9:30 PM',
      mapsUrl: 'https://maps.google.com/?q=Guptkashi+Market+Uttarakhand',
      isPublished: true,
    },
  ]) {
    if (!cafeNames.has(cafe.name)) {
      await request('/admin/cafes', { method: 'POST', body: cafe });
      console.log(`Created cafe: ${cafe.name}`);
    }
  }

  // 7. Marketing Sources
  const { data: existingSources } = await request('/admin/marketing-sources');
  const sourceSlugs = new Set(existingSources.map((s) => s.slug));
  for (const src of [
    { name: 'Direct Website', slug: 'direct-website' },
    { name: 'WhatsApp Enquiry', slug: 'whatsapp-enquiry' },
    { name: 'Google Maps', slug: 'google-maps' },
    { name: 'Word of Mouth', slug: 'word-of-mouth' },
  ]) {
    if (!sourceSlugs.has(src.slug)) {
      await request('/admin/marketing-sources', {
        method: 'POST',
        body: { ...src, isActive: true },
      });
      console.log(`Created marketing source: ${src.name}`);
    }
  }

  // 8. Bookings & Paid Revenue (for Dashboard & Analytics)
  const { data: existingBookings } = await request('/admin/bookings');
  const existingGuestNames = new Set(existingBookings.map((b) => b.guest?.fullName));

  const adminBookings = [
    {
      name: 'Ananya Rawat',
      phone: '+91 98112 45670',
      email: 'ananya.rawat@example.com',
      roomNumber: '101',
      checkIn: futureIso(2),
      checkOut: futureIso(4),
      guests: 2,
      specialRequests: 'Early check-in if room 101 is ready.',
      totalAmount: 6400,
      complete: true,
    },
    {
      name: 'Vikramaditya Joshi',
      phone: '+91 98203 41122',
      email: 'vikram.joshi@example.com',
      roomNumber: '102',
      checkIn: futureIso(5),
      checkOut: futureIso(8),
      guests: 2,
      specialRequests: 'Quiet valley-facing room requested.',
      totalAmount: 9600,
      complete: false,
    },
    {
      name: 'Meera Kulkarni',
      phone: '+91 98450 98711',
      email: 'meera.k@example.com',
      roomNumber: '201',
      checkIn: futureIso(9),
      checkOut: futureIso(12),
      guests: 2,
      specialRequests: 'Jain meals during dinner.',
      totalAmount: 11400,
      complete: false,
    },
    {
      name: 'Siddharth Negi',
      phone: '+91 97601 23456',
      email: 'siddharth.negi@example.com',
      roomNumber: '301',
      checkIn: futureIso(14),
      checkOut: futureIso(16),
      guests: 4,
      specialRequests: 'Family suite with extra blanket.',
      totalAmount: 9600,
      complete: false,
    },
  ];

  for (const item of adminBookings) {
    if (existingGuestNames.has(item.name)) continue;
    const { data: created } = await request('/admin/bookings', {
      method: 'POST',
      body: {
        name: item.name,
        phone: item.phone,
        email: item.email,
        roomId: roomByNum.get(item.roomNumber).id,
        checkIn: item.checkIn,
        checkOut: item.checkOut,
        guests: item.guests,
        specialRequests: item.specialRequests,
      },
    });
    await request(`/admin/bookings/${created.id}/payment-status`, {
      method: 'PUT',
      body: { paymentStatus: 'PAID', totalAmount: item.totalAmount },
    });
    if (item.complete) {
      await request(`/admin/bookings/${created.id}/status`, {
        method: 'PUT',
        body: { status: 'COMPLETED' },
      });
    }
    console.log(`Created & paid booking: ${created.reference} (${item.name})`);
  }

  // Public booking requests (website/whatsapp/direct) — keep count <= 3 per run
  const publicBookings = [
    {
      name: 'Rohan Verma',
      phone: '+91 98187 76655',
      email: 'rohan.verma@example.com',
      checkIn: futureIso(20),
      checkOut: futureIso(22),
      guests: 2,
      source: 'website',
      specialRequests: 'Morning chai before heading to Ukhimath.',
      confirmRoom: '202',
      paidAmount: 7600,
    },
    {
      name: 'Priya Deshmukh',
      phone: '+91 98223 34455',
      email: 'priya.d@example.com',
      checkIn: futureIso(25),
      checkOut: futureIso(28),
      guests: 3,
      source: 'whatsapp',
      specialRequests: 'Pinewood balcony room preferred.',
    },
    {
      name: 'Kabir Bisht',
      phone: '+91 97114 45566',
      email: 'kabir.bisht@example.com',
      checkIn: futureIso(31),
      checkOut: futureIso(33),
      guests: 2,
      source: 'direct',
      specialRequests: 'Evening dinner thali for 2 on arrival.',
    },
  ];

  for (const pb of publicBookings) {
    if (existingGuestNames.has(pb.name)) continue;
    const { data: created } = await request('/booking-requests', {
      method: 'POST',
      auth: false,
      body: {
        name: pb.name,
        phone: pb.phone,
        email: pb.email,
        checkIn: pb.checkIn,
        checkOut: pb.checkOut,
        guests: pb.guests,
        source: pb.source,
        specialRequests: pb.specialRequests,
        whatsappOptIn: false,
      },
    });
    if (pb.confirmRoom) {
      const { data: all } = await request('/admin/bookings');
      const match = all.find((b) => b.reference === created.reference);
      if (match) {
        await request(`/admin/bookings/${match.id}/status`, {
          method: 'PUT',
          body: { status: 'CONFIRMED', roomId: roomByNum.get(pb.confirmRoom).id },
        });
        await request(`/admin/bookings/${match.id}/payment-status`, {
          method: 'PUT',
          body: { paymentStatus: 'PAID', totalAmount: pb.paidAmount },
        });
      }
    }
    console.log(`Created public booking request: ${created.reference} (${pb.name})`);
  }

  // 9. Enquiries / Messages
  const { data: existingEnquiries } = await request('/admin/enquiries');
  const existingEnqNames = new Set(existingEnquiries.map((e) => e.name));
  const desiredEnquiries = [
    {
      name: 'Devika Pant',
      phone: '+91 98370 11223',
      email: 'devika.pant@example.com',
      message: 'Could you share road conditions between Rudraprayag and Guptkashi for an evening arrival?',
      status: 'RESOLVED',
    },
    {
      name: 'Arjun Malhotra',
      phone: '+91 98109 98877',
      email: 'arjun.m@example.com',
      message: 'Dinner table reservation for 4 guests around 8:00 PM with Garhwali thalis.',
      status: 'RESOLVED',
    },
    {
      name: 'Nisha Rawal',
      phone: '+91 98991 12233',
      email: 'nisha.rawal@example.com',
      message: 'Is covered or safe parking available for two vehicles during our 3-night stay?',
      status: 'IN_PROGRESS',
    },
    {
      name: 'Harish Chandra',
      phone: '+91 97564 43322',
      email: 'harish.c@example.com',
      message: 'Looking for family suite availability in late December with breakfast and dinner included.',
      status: 'NEW',
    },
  ];
  for (const enq of desiredEnquiries) {
    if (existingEnqNames.has(enq.name)) continue;
    const { data: created } = await request('/enquiries', {
      method: 'POST',
      auth: false,
      body: {
        name: enq.name,
        phone: enq.phone,
        email: enq.email,
        message: enq.message,
        source: 'website',
      },
    });
    if (enq.status !== 'NEW') {
      const { data: all } = await request('/admin/enquiries');
      const match = all.find((item) => item.reference === created.reference);
      if (match) {
        await request(`/admin/enquiries/${match.id}/status`, {
          method: 'PUT',
          body: { status: enq.status },
        });
      }
    }
    console.log(`Created enquiry: ${created.reference} (${enq.name}, ${enq.status})`);
  }

  // 10. Meal Preferences
  const { data: existingPrefs } = await request('/admin/preferences');
  const prefNames = new Set(existingPrefs.map((p) => p.guest?.fullName));
  for (const pref of [
    {
      name: 'Ananya Rawat',
      phone: '+91 98112 45670',
      email: 'ananya.rawat@example.com',
      dietaryPreference: 'Vegetarian',
      allergies: 'None',
      specialNeeds: 'Warm milk for child in the evening.',
      arrivalMealTime: '19:30',
      whatsappOptIn: false,
    },
    {
      name: 'Meera Kulkarni',
      phone: '+91 98450 98711',
      email: 'meera.k@example.com',
      dietaryPreference: 'Jain / No Onion-Garlic',
      allergies: 'No peanuts',
      specialNeeds: 'Early breakfast requested at 7:30 AM.',
      arrivalMealTime: '20:00',
      whatsappOptIn: false,
    },
  ]) {
    if (prefNames.has(pref.name)) continue;
    await request('/meal-preferences', { method: 'POST', auth: false, body: pref });
    console.log(`Created meal preference: ${pref.name}`);
  }

  // 11. Website Settings (only fill blank editorial defaults, preserve existing phone/WhatsApp)
  const { data: settings } = await request('/admin/settings');
  const currentSettings = Object.fromEntries(settings.map((s) => [s.key, s.value]));
  const updates = [];
  const defaults = {
    'resort.description':
      'Nestled in Guptkashi in the Rudraprayag district of Uttarakhand, Forest Side Resort offers tranquil mountain-view rooms and freshly prepared Himalayan dining.',
    'resort.tagline': 'Your Mountain Stay, Made Simpler.',
    'contact.address': 'Guptkashi, Rudraprayag District, Uttarakhand 246439',
    'contact.email': 'stay@forestsideresort.in',
    'contact.mapUrl': 'https://maps.google.com/?q=Guptkashi+Rudraprayag+Uttarakhand',
  };
  for (const [key, value] of Object.entries(defaults)) {
    if (!currentSettings[key]) {
      updates.push({ key, value, isPublic: true });
    }
  }
  if (updates.length > 0) {
    await request('/admin/settings', { method: 'PUT', body: { settings: updates } });
    console.log(`Updated ${updates.length} blank website settings.`);
  }

  const { data: summary } = await request('/admin/analytics');
  console.log('Analytics summary:', JSON.stringify(summary));
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
