import { useState, type FormEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Leaf,
  Mail,
  MapPin,
  Mountain,
  Phone,
  Sparkles,
} from 'lucide-react';
import { api, safeExternalUrl } from '../api';
import { useResource } from '../hooks/useResource';
import type { ContactInfo, MealOption, ResortInfo } from '../types/resort';
import PropertyImage from '../components/PropertyImage';
import { BookingRequestPanel } from '../components/booking/BookingRequestPanel';
import { TariffExplorer } from '../components/booking/TariffExplorer';
import { GalleryGridWithLightbox } from '../components/gallery/GalleryLightbox';
import { WhatsAppLink } from '../components/layout/WhatsAppButton';
import { NoticeBanner, SectionKicker } from '../components/ui/primitives';

function PageBanner({
  kicker,
  title,
  body,
}: {
  kicker: string;
  title: ReactNode;
  body: string;
}) {
  return (
    <section className="border-b border-[#183C32]/10 bg-[#FFFFFF] py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="max-w-3xl space-y-4">
          <SectionKicker>{kicker}</SectionKicker>
          <h1 className="font-serif text-4xl font-normal leading-tight text-[#183C32] sm:text-5xl lg:text-6xl">
            {title}
          </h1>
          <p className="text-base leading-relaxed text-[#777D76]">{body}</p>
        </div>
      </div>
    </section>
  );
}

export function BookingPage() {
  return (
    <div className="bg-[#F8F7F2] text-[#102B24]">
      <PageBanner
        kicker="BOOKING REQUEST"
        title={
          <>
            Reserve your calm in{' '}
            <em className="italic text-[#8B715D]">the Himalayas.</em>
          </>
        }
        body="Choose your stay dates, check indicative room availability, and submit an official booking request. Our team reviews every request personally before confirming."
      />
      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <BookingRequestPanel />
        </div>
      </section>
    </div>
  );
}

export function PricingPage() {
  return (
    <div className="bg-[#F8F7F2] text-[#102B24]">
      <PageBanner
        kicker="SEASONAL TARIFFS"
        title={
          <>
            Transparent rates,{' '}
            <em className="italic text-[#8B715D]">published by season.</em>
          </>
        }
        body="Tariffs and date quotes reflect only owner-approved rates published by Forest Side Resort."
      />
      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <TariffExplorer />
        </div>
      </section>
    </div>
  );
}

export function GalleryPage() {
  return (
    <div className="bg-[#F8F7F2] text-[#102B24]">
      <PageBanner
        kicker="PHOTO GALLERY"
        title={
          <>
            A closer look at{' '}
            <em className="italic text-[#8B715D]">Forest Side &amp; Guptkashi.</em>
          </>
        }
        body="Explore property rooms, valley window views, verified Rudraprayag landscapes, and illustrative dining references. Click any photograph for a full-screen view."
      />
      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <GalleryGridWithLightbox showFilters />
          <p className="mt-10 text-center text-xs leading-relaxed text-[#777D76]">
            Owner-supplied photographs show actual rooms and valley views at Forest Side Resort.
            Dining, garden, bathroom, and bonfire imagery are labeled as illustrative references.
          </p>
        </div>
      </section>
    </div>
  );
}

export function AboutPage() {
  const { data } = useResource<ResortInfo>('/resort');
  return (
    <div className="bg-[#F8F7F2] text-[#102B24]">
      <PageBanner
        kicker="OUR STORY"
        title={
          <>
            A quiet mountain stay{' '}
            <em className="italic text-[#8B715D]">rooted in Garhwal.</em>
          </>
        }
        body={
          data?.contacts?.['resort.description'] ||
          'Forest Side Resort is a tranquil homestay and mountain dining kitchen located in Guptkashi, Rudraprayag district, Uttarakhand.'
        }
      />

      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6 space-y-6">
              <SectionKicker>FOREST SIDE RESORT</SectionKicker>
              <h2 className="font-serif text-3xl text-[#183C32] sm:text-4xl">
                {data?.tagline || 'Your Mountain Stay, Made Simpler.'}
              </h2>
              <p className="text-base leading-relaxed text-[#777D76]">
                Whether you are pausing along the Char Dham route, exploring the trails around
                Ukhimath and Tungnath, or simply seeking stillness in the Rudraprayag hills, our
                focus is warm, unhurried hospitality.
              </p>
              <div className="space-y-4 border-t border-[#183C32]/10 pt-6">
                <div className="flex items-start gap-3">
                  <Mountain className="mt-1 h-5 w-5 text-[#8B715D]" aria-hidden="true" />
                  <div>
                    <h3 className="font-serif text-lg text-[#183C32]">Location</h3>
                    <p className="text-sm text-[#777D76]">
                      {data?.location || 'Guptkashi, Rudraprayag, Uttarakhand, India'}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Leaf className="mt-1 h-5 w-5 text-[#879B83]" aria-hidden="true" />
                  <div>
                    <h3 className="font-serif text-lg text-[#183C32]">Honest Communication</h3>
                    <p className="text-sm text-[#777D76]">
                      All room tariffs, availability, weather readings, and local recommendations
                      are grounded in live resort records.
                    </p>
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  to="/rooms"
                  className="inline-flex items-center gap-2 rounded-full bg-[#183C32] px-6 py-3 text-xs font-semibold text-[#FFFFFF]"
                >
                  Explore Rooms <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  to="/book"
                  className="inline-flex items-center gap-2 rounded-full border border-[#183C32]/20 bg-[#FFFFFF] px-6 py-3 text-xs font-semibold text-[#183C32]"
                >
                  Request a Stay
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6 grid gap-4 sm:grid-cols-2">
              <figure className="overflow-hidden rounded-3xl border border-[#183C32]/10 bg-[#FFFFFF]">
                <div className="aspect-[4/5] overflow-hidden">
                  <PropertyImage
                    asset="property/forest-side-window-view-01"
                    alt="Mountain ridge seen from a Forest Side Resort window"
                    className="h-full w-full object-cover"
                  />
                </div>
              </figure>
              <figure className="overflow-hidden rounded-3xl border border-[#183C32]/10 bg-[#FFFFFF] sm:mt-8">
                <div className="aspect-[4/5] overflow-hidden">
                  <PropertyImage
                    asset="rooms/forest-side-room-03"
                    alt="Guest room at Forest Side Resort"
                    className="h-full w-full object-cover"
                  />
                </div>
              </figure>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export function HospitalityPage() {
  const meals = useResource<MealOption[]>('/meal-options');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setMessage('');
    setError('');
    const form = e.currentTarget;
    const f = new FormData(form);
    try {
      const result = await api<{ message: string }>('/meal-preferences', {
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
      setMessage(result.message);
      form.reset();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save meal preferences.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="bg-[#F8F7F2] text-[#102B24]">
      <PageBanner
        kicker="PRE-ARRIVAL HOSPITALITY"
        title={
          <>
            A little care,{' '}
            <em className="italic text-[#8B715D]">before you arrive.</em>
          </>
        }
        body="Share dietary requirements, allergies, or expected arrival meal times directly with our kitchen team."
      />
      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-3xl px-5 sm:px-8 lg:px-10">
          <div className="rounded-3xl border border-[#183C32]/12 bg-[#FFFFFF] p-6 shadow-sm sm:p-10">
            {meals.data && meals.data.length > 0 && (
              <div className="mb-6 rounded-2xl bg-[#F8F7F2] p-5">
                <h2 className="font-serif text-lg text-[#183C32]">Published Meal Options</h2>
                <ul className="mt-2 space-y-1 text-xs text-[#777D76]">
                  {meals.data.map((m) => (
                    <li key={m.id}>
                      <strong className="text-[#183C32]">{m.name}</strong>
                      {m.price != null ? ` · ${m.currency} ${m.price}` : ''}
                      {m.description ? ` — ${m.description}` : ''}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <form onSubmit={submit} className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="flex flex-col gap-1.5 text-xs font-medium text-[#777D76]">
                  <span>Your name *</span>
                  <input
                    name="name"
                    type="text"
                    required
                    autoComplete="name"
                    className="h-11 rounded-xl border border-[#183C32]/15 bg-[#F8F7F2] px-3.5 text-sm text-[#102B24]"
                  />
                </label>
                <label className="flex flex-col gap-1.5 text-xs font-medium text-[#777D76]">
                  <span>Phone number</span>
                  <input
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    className="h-11 rounded-xl border border-[#183C32]/15 bg-[#F8F7F2] px-3.5 text-sm text-[#102B24]"
                  />
                </label>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="flex flex-col gap-1.5 text-xs font-medium text-[#777D76]">
                  <span>Email address *</span>
                  <input
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    className="h-11 rounded-xl border border-[#183C32]/15 bg-[#F8F7F2] px-3.5 text-sm text-[#102B24]"
                  />
                </label>
                <label className="flex flex-col gap-1.5 text-xs font-medium text-[#777D76]">
                  <span>Expected arrival meal time</span>
                  <input
                    name="arrivalMealTime"
                    type="time"
                    className="h-11 rounded-xl border border-[#183C32]/15 bg-[#F8F7F2] px-3.5 text-sm text-[#102B24]"
                  />
                </label>
              </div>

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
                  <option value="Other">Other preference</option>
                </select>
              </label>

              <label className="flex flex-col gap-1.5 text-xs font-medium text-[#777D76]">
                <span>Allergies or dietary needs</span>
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

              <label className="flex items-start gap-3 text-xs text-[#777D76] cursor-pointer">
                <input name="whatsappOptIn" type="checkbox" className="mt-0.5 h-4 w-4 accent-[#183C32]" />
                <span>I consent to WhatsApp pre-arrival messages. (Optional)</span>
              </label>

              <button
                type="submit"
                disabled={busy}
                className="inline-flex items-center gap-2 rounded-full bg-[#183C32] px-7 py-3.5 text-xs font-semibold text-[#FFFFFF] transition hover:bg-[#102B24] disabled:opacity-60 cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{busy ? 'Submitting…' : 'Share Meal Preferences'}</span>
              </button>

              {error && <NoticeBanner tone="error">{error}</NoticeBanner>}
              {message && <NoticeBanner tone="success">{message}</NoticeBanner>}
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}

export function ContactPage() {
  const { data, error: loadError, loading } = useResource<ContactInfo>('/contact');
  const [busy, setBusy] = useState(false);
  const [sentMessage, setSentMessage] = useState('');
  const [formError, setFormError] = useState('');

  const mapUrl = safeExternalUrl(
    data?.mapUrl,
    'https://maps.google.com/?q=Guptkashi+Rudraprayag+Uttarakhand',
  );

  async function submitEnquiry(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setSentMessage('');
    setFormError('');
    const form = e.currentTarget;
    const f = new FormData(form);
    try {
      const result = await api<{ reference: string }>('/enquiries', {
        method: 'POST',
        body: JSON.stringify({
          name: f.get('name'),
          phone: f.get('phone'),
          email: f.get('email') || '',
          message: f.get('message'),
        }),
      });
      setSentMessage(`Enquiry received. Reference: ${result.reference}.`);
      form.reset();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Could not send enquiry.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="bg-[#F8F7F2] text-[#102B24]">
      <PageBanner
        kicker="CONTACT & DIRECTIONS"
        title={
          <>
            We’re here{' '}
            <em className="italic text-[#8B715D]">to help you plan.</em>
          </>
        }
        body="Send an enquiry directly to the Forest Side Resort team or reach us using the verified contact details below."
      />

      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-6">
              <div className="rounded-3xl border border-[#183C32]/12 bg-[#FFFFFF] p-7 space-y-5">
                <h2 className="font-serif text-2xl text-[#183C32]">Verified Property Details</h2>
                {loading ? (
                  <p className="text-sm text-[#777D76]">Loading contact details…</p>
                ) : loadError ? (
                  <NoticeBanner tone="error">{loadError}</NoticeBanner>
                ) : (
                  <div className="space-y-4 text-sm">
                    <div className="flex items-start gap-3">
                      <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#B77B5B]" aria-hidden="true" />
                      <div>
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8B715D]">
                          Location
                        </span>
                        <p className="mt-0.5 text-[#102B24]">
                          {data?.address || data?.location || 'Guptkashi, Rudraprayag, Uttarakhand, India'}
                        </p>
                      </div>
                    </div>
                    {data?.phone && (
                      <div className="flex items-center gap-3 border-t border-[#183C32]/10 pt-4">
                        <Phone className="h-4 w-4 shrink-0 text-[#183C32]" aria-hidden="true" />
                        <a href={`tel:${data.phone}`} className="font-medium text-[#183C32] hover:underline">
                          {data.phone}
                        </a>
                      </div>
                    )}
                    {data?.email && (
                      <div className="flex items-center gap-3 border-t border-[#183C32]/10 pt-4">
                        <Mail className="h-4 w-4 shrink-0 text-[#183C32]" aria-hidden="true" />
                        <a href={`mailto:${data.email}`} className="font-medium text-[#183C32] hover:underline">
                          {data.email}
                        </a>
                      </div>
                    )}
                  </div>
                )}

                <div className="flex flex-wrap gap-3 border-t border-[#183C32]/10 pt-5">
                  <a
                    href={mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-[#183C32] px-5 py-2.5 text-xs font-semibold text-[#FFFFFF]"
                  >
                    <span>Open in Maps</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                  <WhatsAppLink
                    contactNumber={data?.whatsappNumber}
                    className="inline-flex items-center gap-2 rounded-full border border-[#183C32]/20 px-5 py-2.5 text-xs font-semibold text-[#183C32]"
                  >
                    WhatsApp Resort
                  </WhatsAppLink>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-3xl border border-[#183C32]/12 bg-[#FFFFFF] p-7 sm:p-9">
                <SectionKicker>SEND AN ENQUIRY</SectionKicker>
                <h2 className="mt-2 font-serif text-3xl text-[#183C32]">What can we help with?</h2>
                <form onSubmit={submitEnquiry} className="mt-6 space-y-5">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="flex flex-col gap-1.5 text-xs font-medium text-[#777D76]">
                      <span>Your name *</span>
                      <input
                        name="name"
                        type="text"
                        required
                        autoComplete="name"
                        className="h-11 rounded-xl border border-[#183C32]/15 bg-[#F8F7F2] px-3.5 text-sm text-[#102B24]"
                      />
                    </label>
                    <label className="flex flex-col gap-1.5 text-xs font-medium text-[#777D76]">
                      <span>Phone number *</span>
                      <input
                        name="phone"
                        type="tel"
                        required
                        autoComplete="tel"
                        className="h-11 rounded-xl border border-[#183C32]/15 bg-[#F8F7F2] px-3.5 text-sm text-[#102B24]"
                      />
                    </label>
                  </div>
                  <label className="flex flex-col gap-1.5 text-xs font-medium text-[#777D76]">
                    <span>Email address</span>
                    <input
                      name="email"
                      type="email"
                      autoComplete="email"
                      className="h-11 rounded-xl border border-[#183C32]/15 bg-[#F8F7F2] px-3.5 text-sm text-[#102B24]"
                    />
                  </label>
                  <label className="flex flex-col gap-1.5 text-xs font-medium text-[#777D76]">
                    <span>How can we help? *</span>
                    <textarea
                      name="message"
                      rows={4}
                      required
                      placeholder="Ask about rooms, dining, road conditions, or group stays…"
                      className="rounded-xl border border-[#183C32]/15 bg-[#F8F7F2] p-3.5 text-sm text-[#102B24]"
                    />
                  </label>

                  <button
                    type="submit"
                    disabled={busy}
                    className="inline-flex items-center gap-2 rounded-full bg-[#183C32] px-7 py-3.5 text-xs font-semibold text-[#FFFFFF] transition hover:bg-[#102B24] disabled:opacity-60 cursor-pointer"
                  >
                    <span>{busy ? 'Sending…' : 'Send Enquiry'}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>

                  {formError && <NoticeBanner tone="error">{formError}</NoticeBanner>}
                  {sentMessage && <NoticeBanner tone="success">{sentMessage}</NoticeBanner>}
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export function LegalPage({ type }: { type: 'privacy' | 'terms' }) {
  const isPrivacy = type === 'privacy';
  return (
    <div className="bg-[#F8F7F2] text-[#102B24]">
      <PageBanner
        kicker="RESORT POLICIES"
        title={isPrivacy ? 'Privacy Policy' : 'Terms & House Rules'}
        body={
          isPrivacy
            ? 'How Forest Side Resort handles booking requests, guest enquiries, and optional WhatsApp preferences.'
            : 'Important guidance on booking requests, availability checks, and mountain travel notices.'
        }
      />
      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-3xl space-y-6 rounded-3xl border border-[#183C32]/12 bg-[#FFFFFF] p-8 text-sm leading-relaxed text-[#777D76]">
          {isPrivacy ? (
            <>
              <p>
                Contact details submitted through booking requests, general enquiries, or meal
                preference forms are used solely by Forest Side Resort to review availability,
                coordinate your stay, and respond to your questions.
              </p>
              <p>
                WhatsApp notifications are optional and sent only when you explicitly opt in.
                Administrator workspaces are protected by authenticated server sessions and are not
                accessible publicly.
              </p>
            </>
          ) : (
            <>
              <p>
                Checking availability or submitting a booking request on this website does not
                create an automatic reservation. Every booking request remains in{' '}
                <strong className="text-[#183C32]">REQUESTED</strong> status until reviewed and
                confirmed directly by the Forest Side Resort team.
              </p>
              <p>
                Weather readings and forecasts shown on the website are sourced from third-party
                providers for travel planning convenience and are not emergency or road-safety
                advisories.
              </p>
            </>
          )}
          <div className="pt-2">
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 text-xs font-semibold text-[#183C32] underline underline-offset-4"
            >
              Contact the resort with any questions →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
