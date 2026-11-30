import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Coffee,
  MapPin,
  Phone,
  Sparkles,
  Utensils,
} from 'lucide-react';
import { api, safeExternalUrl } from '../api';
import { useResource } from '../hooks/useResource';
import type { Cafe, ContactInfo, MealOption } from '../types/resort';
import { WhatsAppLink } from '../components/layout/WhatsAppButton';
import { Badge, EmptyStateCard, NoticeBanner, Reveal, SectionKicker, Skeleton, Tabs } from '../components/ui/primitives';

export function RestaurantPage() {
  const meals = useResource<MealOption[]>('/meal-options');
  const cafes = useResource<Cafe[]>('/cafes');
  const contact = useResource<ContactInfo>('/contact');

  const [enquiryTab, setEnquiryTab] = useState<'table' | 'dietary'>('table');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  async function submitDiningForm(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setFeedback('');
    setError('');
    const form = e.currentTarget;
    const f = new FormData(form);
    try {
      if (enquiryTab === 'dietary') {
        const res = await api<{ message: string }>('/meal-preferences', {
          method: 'POST',
          body: JSON.stringify({
            name: f.get('name'),
            phone: f.get('phone') || undefined,
            email: f.get('email') || undefined,
            dietaryPreference: f.get('dietaryPreference') || undefined,
            allergies: f.get('allergies') || undefined,
            specialNeeds: f.get('specialNeeds') || undefined,
            arrivalMealTime: f.get('arrivalMealTime') || undefined,
            whatsappOptIn: f.get('whatsappOptIn') === 'on',
          }),
        });
        setFeedback(res.message);
      } else {
        const res = await api<{ reference: string }>('/enquiries', {
          method: 'POST',
          body: JSON.stringify({
            name: f.get('name'),
            phone: f.get('phone'),
            email: f.get('email') || '',
            guests: f.get('guests') ? Number(f.get('guests')) : undefined,
            message: `[Restaurant Table / Dining Enquiry] ${String(f.get('message') || '')}`,
            source: 'website',
          }),
        });
        setFeedback(`Dining enquiry received. Reference: ${res.reference}.`);
      }
      form.reset();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send dining enquiry.');
    } finally {
      setBusy(false);
    }
  }

  const mapUrl = safeExternalUrl(
    contact.data?.mapUrl,
    'https://maps.google.com/?q=Guptkashi+Uttarakhand',
  );

  return (
    <div className="bg-[#F8F7F2] text-[#102B24]">
      {/* Restaurant Hero */}
      <section className="relative overflow-hidden bg-[#102B24] py-20 text-[#FFFFFF] sm:py-28">
        <picture className="absolute inset-0 block h-full w-full opacity-35">
          <source srcSet="/assets/images/dining/indian-dining-room.avif" type="image/avif" />
          <img
            src="/assets/images/dining/indian-dining-room.webp"
            alt="Illustrative dining room ambience"
            className="h-full w-full object-cover"
          />
        </picture>
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#102B24]/95 via-[#102B24]/75 to-[#102B24]/45"
          aria-hidden="true"
        />
        <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="max-w-2xl space-y-5">
            <SectionKicker light>DINING AT FOREST SIDE</SectionKicker>
            <h1 className="font-serif text-4xl font-normal leading-tight sm:text-5xl lg:text-6xl">
              A warm mountain table in{' '}
              <em className="italic text-[#D9C8A9]">Guptkashi.</em>
            </h1>
            <p className="text-base leading-relaxed text-[#F8F7F2]/80">
              Thoughtful, freshly prepared mountain dining at Forest Side Resort. Explore published
              meal options, share dietary preferences before arrival, or send a table enquiry to
              our kitchen team.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href="#dining-enquiry"
                className="inline-flex items-center gap-2 rounded-full bg-[#F8F7F2] px-6 py-3 text-xs font-semibold text-[#183C32] transition hover:bg-[#FFFFFF]"
              >
                <span>Table &amp; Meal Enquiry</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <Link
                to="/hospitality"
                className="inline-flex items-center gap-2 rounded-full border border-[#FFFFFF]/30 px-6 py-3 text-xs font-semibold text-[#FFFFFF] transition hover:bg-[#FFFFFF]/10"
              >
                <span>Pre-Arrival Dietary Form</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Editorial Ambience & Food Gallery */}
      <section className="py-16 sm:py-24">
        <Reveal className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5 space-y-5">
              <SectionKicker>THE KITCHEN PHILOSOPHY</SectionKicker>
              <h2 className="font-serif text-3xl font-normal text-[#183C32] sm:text-4xl">
                Unhurried meals, <em className="italic text-[#8B715D]">made to order.</em>
              </h2>
              <p className="text-sm leading-relaxed text-[#777D76] sm:text-base">
                After a day on winding mountain roads or high Himalayan trails, nothing matters more
                than warm, nourishing food served with care. Menu items, meal availability, and
                prices below reflect only what the resort has published.
              </p>

              <div className="space-y-3 rounded-2xl border border-[#183C32]/10 bg-[#FFFFFF] p-5 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#B77B5B]" aria-hidden="true" />
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8B715D]">
                      Location
                    </span>
                    <p className="text-[#102B24]">
                      {contact.data?.address || contact.data?.location || 'Guptkashi, Rudraprayag, Uttarakhand'}
                    </p>
                  </div>
                </div>
                {contact.data?.phone && (
                  <div className="flex items-center gap-3 border-t border-[#183C32]/8 pt-3">
                    <Phone className="h-4 w-4 shrink-0 text-[#183C32]" aria-hidden="true" />
                    <a href={`tel:${contact.data.phone}`} className="font-medium text-[#183C32] hover:underline">
                      {contact.data.phone}
                    </a>
                  </div>
                )}
                <div className="flex flex-wrap items-center gap-4 border-t border-[#183C32]/8 pt-3">
                  <a
                    href={mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#183C32] hover:text-[#8B715D]"
                  >
                    <span>Directions on Google Maps</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                  <WhatsAppLink
                    contactNumber={contact.data?.whatsappNumber}
                    message="Hello, I would like to ask about dining and meal timings at Forest Side Resort, Guptkashi."
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#183C32] hover:text-[#8B715D]"
                  >
                    Ask on WhatsApp
                  </WhatsAppLink>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 grid gap-4 sm:grid-cols-2">
              <figure className="overflow-hidden rounded-3xl border border-[#183C32]/10 bg-[#FFFFFF] shadow-sm">
                <div className="aspect-[4/3] overflow-hidden">
                  <picture className="block h-full w-full">
                    <source srcSet="/assets/images/dining/indian-vegetarian-thali.avif" type="image/avif" />
                    <img
                      src="/assets/images/dining/indian-vegetarian-thali.webp"
                      alt="Illustrative Indian vegetarian thali photograph"
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </picture>
                </div>
                <figcaption className="px-4 py-3 text-xs text-[#777D76]">
                  <strong className="block font-medium text-[#183C32]">Indian Comfort Thali</strong>
                  Illustrative food photograph; not a confirmed resort dish.
                </figcaption>
              </figure>

              <figure className="overflow-hidden rounded-3xl border border-[#183C32]/10 bg-[#FFFFFF] shadow-sm">
                <div className="aspect-[4/3] overflow-hidden">
                  <picture className="block h-full w-full">
                    <source srcSet="/assets/images/dining/indian-dining-room.avif" type="image/avif" />
                    <img
                      src="/assets/images/dining/indian-dining-room.webp"
                      alt="Illustrative dining room interior photograph"
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </picture>
                </div>
                <figcaption className="px-4 py-3 text-xs text-[#777D76]">
                  <strong className="block font-medium text-[#183C32]">Dining Ambience</strong>
                  Illustrative interior photograph; dining room reference.
                </figcaption>
              </figure>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Published Meal Options */}
      <section className="border-y border-[#183C32]/10 bg-[#FFFFFF] py-16 sm:py-24" aria-labelledby="restaurant-menu-title">
        <Reveal className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <SectionKicker>RESORT MENU &amp; MEAL OPTIONS</SectionKicker>
              <h2 id="restaurant-menu-title" className="mt-2 font-serif text-3xl text-[#183C32] sm:text-4xl">
                Published dishes &amp; <em className="italic text-[#8B715D]">meal plans.</em>
              </h2>
            </div>
            <Badge variant="ivory">
              <Utensils className="h-3.5 w-3.5" aria-hidden="true" />
              Live Resort Data
            </Badge>
          </div>

          {meals.loading ? (
            <div className="grid gap-4 md:grid-cols-2">
              <Skeleton className="h-28" />
              <Skeleton className="h-28" />
              <Skeleton className="h-28" />
              <Skeleton className="h-28" />
            </div>
          ) : meals.error ? (
            <NoticeBanner tone="error">Meal options could not be loaded right now.</NoticeBanner>
          ) : meals.data && meals.data.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2">
              {meals.data.map((meal) => (
                <article
                  key={meal.id}
                  className="flex items-start justify-between gap-4 rounded-2xl border border-[#183C32]/12 bg-[#F8F7F2] p-6"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-serif text-xl text-[#183C32]">{meal.name}</h3>
                      <Badge variant={meal.isAvailable ? 'sage' : 'outline'}>
                        {meal.isAvailable ? 'Available' : 'Ask resort'}
                      </Badge>
                    </div>
                    {meal.description && (
                      <p className="text-sm leading-relaxed text-[#777D76]">{meal.description}</p>
                    )}
                  </div>
                  {meal.price != null && (
                    <div className="shrink-0 text-right">
                      <strong className="font-serif text-xl text-[#183C32]">
                        {meal.currency} {meal.price}
                      </strong>
                    </div>
                  )}
                </article>
              ))}
            </div>
          ) : (
            <EmptyStateCard
              title="Menu items are being updated by the resort"
              description="The team has not published individual dishes or prices online yet. Use the enquiry form below to ask about seasonal meals, group dining, or dietary preferences."
            />
          )}

          {/* Published local cafes */}
          {cafes.data && cafes.data.length > 0 && (
            <div className="mt-14 border-t border-[#183C32]/10 pt-10">
              <div className="mb-6 flex items-center gap-2.5">
                <Coffee className="h-5 w-5 text-[#8B715D]" aria-hidden="true" />
                <h3 className="font-serif text-2xl text-[#183C32]">Nearby Cafés &amp; Stops</h3>
              </div>
              <div className="grid gap-4 md:grid-cols-3">
                {cafes.data.map((cafe) => (
                  <article
                    key={cafe.id}
                    className="rounded-2xl border border-[#183C32]/10 bg-[#F8F7F2] p-5"
                  >
                    <h4 className="font-serif text-lg text-[#183C32]">{cafe.name}</h4>
                    {cafe.description && (
                      <p className="mt-1 text-xs leading-relaxed text-[#777D76]">{cafe.description}</p>
                    )}
                    {cafe.openingHours && (
                      <p className="mt-2 text-[11px] font-medium text-[#8B715D]">{cafe.openingHours}</p>
                    )}
                  </article>
                ))}
              </div>
            </div>
          )}
        </Reveal>
      </section>

      {/* Table Enquiry & Meal Preferences Form */}
      <section id="dining-enquiry" className="py-16 sm:py-24">
        <div className="mx-auto max-w-4xl px-5 sm:px-8 lg:px-10">
          <div className="rounded-3xl border border-[#183C32]/12 bg-[#FFFFFF] p-6 shadow-md sm:p-10">
            <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <SectionKicker>RESERVE OR SHARE PREFERENCES</SectionKicker>
                <h2 className="mt-2 font-serif text-3xl text-[#183C32]">
                  {enquiryTab === 'table' ? 'Table & Dining Enquiry' : 'Pre-Arrival Meal Preferences'}
                </h2>
              </div>
              <Tabs
                ariaLabel="Dining enquiry type"
                active={enquiryTab}
                onChange={(next) => {
                  setEnquiryTab(next);
                  setFeedback('');
                  setError('');
                }}
                items={[
                  { id: 'table', label: 'Table Enquiry' },
                  { id: 'dietary', label: 'Meal Preferences' },
                ]}
              />
            </div>

            <form onSubmit={submitDiningForm} className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="flex flex-col gap-1.5 text-xs font-medium text-[#777D76]">
                  <span>Your name *</span>
                  <input
                    name="name"
                    type="text"
                    required
                    placeholder="Full name"
                    className="h-11 rounded-xl border border-[#183C32]/15 bg-[#F8F7F2] px-3.5 text-sm text-[#102B24]"
                  />
                </label>
                <label className="flex flex-col gap-1.5 text-xs font-medium text-[#777D76]">
                  <span>Phone number {enquiryTab === 'table' ? '*' : ''}</span>
                  <input
                    name="phone"
                    type="tel"
                    required={enquiryTab === 'table'}
                    placeholder="+91 98..."
                    className="h-11 rounded-xl border border-[#183C32]/15 bg-[#F8F7F2] px-3.5 text-sm text-[#102B24]"
                  />
                </label>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="flex flex-col gap-1.5 text-xs font-medium text-[#777D76]">
                  <span>Email address {enquiryTab === 'dietary' ? '*' : ''}</span>
                  <input
                    name="email"
                    type="email"
                    required={enquiryTab === 'dietary'}
                    placeholder="you@example.com"
                    className="h-11 rounded-xl border border-[#183C32]/15 bg-[#F8F7F2] px-3.5 text-sm text-[#102B24]"
                  />
                </label>

                {enquiryTab === 'table' ? (
                  <label className="flex flex-col gap-1.5 text-xs font-medium text-[#777D76]">
                    <span>Party size (guests)</span>
                    <input
                      name="guests"
                      type="number"
                      min={1}
                      max={20}
                      defaultValue={2}
                      className="h-11 rounded-xl border border-[#183C32]/15 bg-[#F8F7F2] px-3.5 text-sm text-[#102B24]"
                    />
                  </label>
                ) : (
                  <label className="flex flex-col gap-1.5 text-xs font-medium text-[#777D76]">
                    <span>Expected meal arrival time</span>
                    <input
                      name="arrivalMealTime"
                      type="time"
                      className="h-11 rounded-xl border border-[#183C32]/15 bg-[#F8F7F2] px-3.5 text-sm text-[#102B24]"
                    />
                  </label>
                )}
              </div>

              {enquiryTab === 'table' ? (
                <label className="flex flex-col gap-1.5 text-xs font-medium text-[#777D76]">
                  <span>Preferred date, time &amp; dining notes *</span>
                  <textarea
                    name="message"
                    required
                    rows={4}
                    placeholder="Tell us when you would like to dine, preferred meal (breakfast, lunch, dinner), and any special requests…"
                    className="rounded-xl border border-[#183C32]/15 bg-[#F8F7F2] p-3.5 text-sm text-[#102B24]"
                  />
                </label>
              ) : (
                <>
                  <label className="flex flex-col gap-1.5 text-xs font-medium text-[#777D76]">
                    <span>Meal or dietary preference</span>
                    <select
                      name="dietaryPreference"
                      className="h-11 rounded-xl border border-[#183C32]/15 bg-[#F8F7F2] px-3.5 text-sm text-[#102B24]"
                    >
                      <option value="">Please discuss with the resort</option>
                      {meals.data?.map((m) => (
                        <option key={m.id} value={m.name}>
                          {m.name}
                        </option>
                      ))}
                      <option value="Vegetarian">Vegetarian</option>
                      <option value="Vegan">Vegan</option>
                      <option value="Jain / No Onion-Garlic">Jain / No Onion-Garlic</option>
                      <option value="Other">Other preference</option>
                    </select>
                  </label>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="flex flex-col gap-1.5 text-xs font-medium text-[#777D76]">
                      <span>Allergies or dietary restrictions</span>
                      <textarea
                        name="allergies"
                        rows={3}
                        className="rounded-xl border border-[#183C32]/15 bg-[#F8F7F2] p-3.5 text-sm text-[#102B24]"
                      />
                    </label>
                    <label className="flex flex-col gap-1.5 text-xs font-medium text-[#777D76]">
                      <span>Special requirements</span>
                      <textarea
                        name="specialNeeds"
                        rows={3}
                        className="rounded-xl border border-[#183C32]/15 bg-[#F8F7F2] p-3.5 text-sm text-[#102B24]"
                      />
                    </label>
                  </div>
                  <label className="flex items-start gap-3 text-xs text-[#777D76] cursor-pointer">
                    <input
                      name="whatsappOptIn"
                      type="checkbox"
                      className="mt-0.5 h-4 w-4 accent-[#183C32]"
                    />
                    <span>I consent to receive pre-arrival meal updates via WhatsApp (optional).</span>
                  </label>
                </>
              )}

              <button
                type="submit"
                disabled={busy}
                className="inline-flex items-center gap-2 rounded-full bg-[#183C32] px-7 py-3.5 text-xs font-semibold text-[#FFFFFF] transition hover:bg-[#102B24] disabled:opacity-60 cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {busy
                    ? 'Submitting…'
                    : enquiryTab === 'table'
                      ? 'Send Dining Enquiry'
                      : 'Save Meal Preferences'}
                </span>
              </button>

              {error && <NoticeBanner tone="error">{error}</NoticeBanner>}
              {feedback && <NoticeBanner tone="success">{feedback}</NoticeBanner>}
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
