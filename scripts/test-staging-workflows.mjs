#!/usr/bin/env node
/**
 * Live staging/production workflow verification script.
 *
 * Usage:
 *   node scripts/test-staging-workflows.mjs
 *
 * Optional environment variables:
 *   STAGING_WEB_URL=https://forest-side-resort-nayek-staging-aehy.onrender.com
 *   STAGING_API_URL=https://<api-host>/api/v1   (auto-discovered from deployed bundle if omitted)
 *   ADMIN_EMAIL=...                              (optional: verifies admin login & record reflection)
 *   ADMIN_PASSWORD=...
 */

import assert from 'node:assert/strict';

const WEB_URL = (process.env.STAGING_WEB_URL || 'https://forest-side-resort-nayek-staging-aehy.onrender.com').replace(/\/+$/, '');
const EXPLICIT_API_URL = process.env.STAGING_API_URL?.replace(/\/+$/, '');
const ADMIN_EMAIL = process.env.ADMIN_EMAIL;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;

function nextFutureDate(daysAhead) {
  const d = new Date(Date.now() + daysAhead * 86_400_000);
  return d.toISOString().slice(0, 10);
}

async function discoverApiBase() {
  if (EXPLICIT_API_URL) {
    return EXPLICIT_API_URL.endsWith('/api/v1') ? EXPLICIT_API_URL : `${EXPLICIT_API_URL}/api/v1`;
  }
  const htmlRes = await fetch(WEB_URL);
  assert.equal(htmlRes.status, 200, `Expected ${WEB_URL} to return 200`);
  const html = await htmlRes.text();
  const match = html.match(/src="(\/assets\/index-[^"]+\.js)"/);
  assert.ok(match, 'Could not find main index bundle in deployed HTML');
  const bundleRes = await fetch(`${WEB_URL}${match[1]}`);
  assert.equal(bundleRes.status, 200, 'Expected deployed JS bundle to return 200');
  const bundle = await bundleRes.text();
  const apiMatch = bundle.match(/https:\/\/[a-z0-9-]+\.onrender\.com(?:\/api\/v1)?/i);
  assert.ok(apiMatch, 'Could not discover Render API URL from deployed JS bundle');
  const raw = apiMatch[0].replace(/\/+$/, '');
  return raw.endsWith('/api/v1') ? raw : `${raw}/api/v1`;
}

async function checkPublicRoutes() {
  const routes = ['/', '/rooms', '/restaurant', '/book', '/weather', '/pricing', '/attractions', '/experiences', '/gallery', '/contact', '/admin/login'];
  for (const route of routes) {
    const res = await fetch(`${WEB_URL}${route}`);
    assert.equal(res.status, 200, `Route ${route} failed with HTTP ${res.status}`);
  }
  console.log(`PASS: All ${routes.length} SPA routes returned HTTP 200.`);
}

async function run() {
  console.log(`Testing deployed frontend: ${WEB_URL}`);
  await checkPublicRoutes();

  const apiBase = await discoverApiBase();
  console.log(`Discovered API base: ${apiBase}`);

  const healthRes = await fetch(`${apiBase}/health`);
  assert.equal(healthRes.status, 200, `Health endpoint failed with ${healthRes.status}`);
  const health = await healthRes.json();
  assert.equal(health.data.database, 'ok');
  console.log('PASS: API health & database connectivity OK.');

  for (const path of ['/resort', '/rooms', '/weather', '/meal-options', '/attractions', '/cafes', '/reviews', '/contact', '/tariffs']) {
    const res = await fetch(`${apiBase}${path}`);
    assert.equal(res.status, 200, `GET ${path} failed with ${res.status}`);
  }
  console.log('PASS: All public read endpoints returned HTTP 200.');

  const checkIn = nextFutureDate(14);
  const checkOut = nextFutureDate(17);

  const availRes = await fetch(`${apiBase}/availability`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ checkIn, checkOut, guests: 2 }),
  });
  assert.equal(availRes.status, 200, `Availability check failed with ${availRes.status}`);
  console.log('PASS: Availability check succeeded.');

  const quoteRes = await fetch(`${apiBase}/price-quote`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ checkIn, checkOut }),
  });
  assert.equal(quoteRes.status, 200, `Price quote failed with ${quoteRes.status}`);
  console.log('PASS: Price quote endpoint succeeded.');

  const bookingMarker = `QA-TEST-${Date.now()}`;
  const bookingRes = await fetch(`${apiBase}/booking-requests`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      name: `Synthetic ${bookingMarker}`,
      phone: '+91 98765 00000',
      email: 'qa-staging@example.test',
      checkIn,
      checkOut,
      guests: 2,
      specialRequests: `Automated staging workflow verification (${bookingMarker})`,
      whatsappOptIn: false,
      source: 'website',
    }),
  });
  assert.equal(bookingRes.status, 201, `Booking creation failed with ${bookingRes.status}`);
  const bookingBody = await bookingRes.json();
  const bookingRef = bookingBody.data.reference;
  console.log(`PASS: Booking request created (${bookingRef}).`);

  const enquiryRes = await fetch(`${apiBase}/enquiries`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      name: `Synthetic ${bookingMarker}`,
      phone: '+91 98765 00000',
      email: 'qa-staging@example.test',
      message: `Automated staging message verification (${bookingMarker})`,
      source: 'website',
    }),
  });
  assert.equal(enquiryRes.status, 201, `Enquiry creation failed with ${enquiryRes.status}`);
  const enquiryBody = await enquiryRes.json();
  const enquiryRef = enquiryBody.data.reference;
  console.log(`PASS: Message/enquiry created (${enquiryRef}).`);

  // Verify unauthenticated access to admin is rejected
  const unauthRes = await fetch(`${apiBase}/admin/bookings`);
  assert.equal(unauthRes.status, 401, 'Admin bookings endpoint must require authentication');
  console.log('PASS: Unauthenticated /admin/bookings rejected with 401.');

  if (ADMIN_EMAIL && ADMIN_PASSWORD) {
    const loginRes = await fetch(`${apiBase}/admin/auth/login`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', origin: WEB_URL },
      body: JSON.stringify({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD }),
    });
    assert.equal(loginRes.status, 200, `Admin login failed with ${loginRes.status}`);
    const setCookie = loginRes.headers.get('set-cookie');
    assert.ok(setCookie, 'Expected session cookie from admin login');
    const cookie = setCookie.split(';')[0];

    const adminBookingsRes = await fetch(`${apiBase}/admin/bookings`, {
      headers: { cookie, origin: WEB_URL },
    });
    assert.equal(adminBookingsRes.status, 200);
    const adminBookings = (await adminBookingsRes.json()).data;
    assert.ok(
      adminBookings.some((b) => b.reference === bookingRef),
      `Booking ${bookingRef} did not reflect in /admin/bookings`,
    );
    console.log(`PASS: Booking ${bookingRef} reflected in /admin/bookings.`);

    const adminEnquiriesRes = await fetch(`${apiBase}/admin/enquiries`, {
      headers: { cookie, origin: WEB_URL },
    });
    assert.equal(adminEnquiriesRes.status, 200);
    const adminEnquiries = (await adminEnquiriesRes.json()).data;
    assert.ok(
      adminEnquiries.some((e) => e.reference === enquiryRef),
      `Enquiry ${enquiryRef} did not reflect in /admin/enquiries`,
    );
    console.log(`PASS: Message ${enquiryRef} reflected in /admin/enquiries.`);
  } else {
    console.log(
      'SKIPPED admin reflection assertion: set ADMIN_EMAIL and ADMIN_PASSWORD env vars to verify admin login and record reflection.',
    );
  }
}

run().catch((err) => {
  console.error('FAIL:', err);
  process.exit(1);
});
