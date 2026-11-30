import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Leaf, Menu, Mountain, X } from 'lucide-react';
import { api, API_URL } from '../../api';
import { useResource } from '../../hooks/useResource';

type Row = Record<string, any>;

const adminLinks = [
  ['Overview', '/admin'],
  ['Enquiries', '/admin/enquiries'],
  ['Bookings', '/admin/bookings'],
  ['Guests', '/admin/guests'],
  ['Rooms', '/admin/rooms'],
  ['Guest preferences', '/admin/preferences'],
  ['Local listings', '/admin/local-listings'],
  ['Reviews', '/admin/reviews'],
  ['Pricing', '/admin/pricing'],
  ['Notifications', '/admin/notifications'],
  ['Traveller imports', '/admin/imports'],
  ['Marketing sources', '/admin/marketing'],
  ['Website settings', '/admin/settings'],
  ['Administrators', '/admin/users'],
  ['Analytics', '/admin/analytics'],
] as const;

function useAdminList(path: string, query = '') {
  return useResource<Row[]>(`${path}${query ? `?${query}` : ''}`);
}

function AdminLoading({ label = 'Loading…' }: { label?: string }) {
  return (
    <p className="text-sm text-[#777D76]" role="status" aria-live="polite">
      {label}
    </p>
  );
}

function AdminError({ message }: { message: string }) {
  return (
    <div className="rounded-xl border border-[#B77B5B]/40 bg-[#FBF4EC] px-4 py-3 text-xs text-[#6D4128]" role="alert">
      {message}
    </div>
  );
}

function AdminEmpty({ children }: { children: string }) {
  return (
    <div className="flex min-h-[200px] flex-col items-center justify-center rounded-2xl border border-[#183C32]/10 bg-[#F8F7F2] p-6 text-center">
      <span className="mb-3 grid h-10 w-10 place-items-center rounded-full border border-[#879B83]/40 text-[#183C32]">
        <Leaf className="h-4 w-4" />
      </span>
      <h3 className="font-serif text-lg text-[#183C32]">{children}</h3>
    </div>
  );
}

function AdminField({
  label,
  name,
  type = 'text',
  required = false,
  as = 'input',
  ...props
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  as?: 'input' | 'textarea';
  [key: string]: any;
}) {
  const id = `admin-field-${name}`;
  return (
    <label htmlFor={id} className="flex flex-col gap-1.5 text-xs font-medium text-[#777D76]">
      <span>
        {label}
        {required && ' *'}
      </span>
      {as === 'textarea' ? (
        <textarea
          id={id}
          name={name}
          rows={3}
          required={required}
          className="rounded-xl border border-[#183C32]/15 bg-[#F8F7F2] p-3 text-sm text-[#102B24]"
          {...props}
        />
      ) : (
        <input
          id={id}
          name={name}
          type={type}
          required={required}
          className="h-10 rounded-xl border border-[#183C32]/15 bg-[#F8F7F2] px-3 text-sm text-[#102B24]"
          {...props}
        />
      )}
    </label>
  );
}

function AdminButton({
  children,
  variant = 'primary',
  ...props
}: {
  children: ReactNode;
  variant?: 'primary' | 'outline';
  [key: string]: any;
}) {
  return (
    <button
      className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold transition cursor-pointer disabled:opacity-60 ${
        variant === 'primary'
          ? 'bg-[#183C32] text-[#FFFFFF] hover:bg-[#102B24]'
          : 'border border-[#183C32]/20 bg-[#FFFFFF] text-[#183C32] hover:bg-[#F8F7F2]'
      }`}
      {...props}
    >
      {children}
    </button>
  );
}

function Pagination({
  page,
  setPage,
  count,
}: {
  page: number;
  setPage: (p: number) => void;
  count: number;
}) {
  const pages = Math.ceil(count / 10);
  return (
    <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-[#777D76]">
      <span>
        {count} records · page {pages ? page + 1 : 0} of {pages}
      </span>
      <AdminButton variant="outline" disabled={page <= 0} onClick={() => setPage(page - 1)}>
        Previous
      </AdminButton>
      <AdminButton variant="outline" disabled={page + 1 >= pages} onClick={() => setPage(page + 1)}>
        Next
      </AdminButton>
    </div>
  );
}

export function AdminLogin() {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError('');
    const f = new FormData(e.currentTarget);
    try {
      await api('/admin/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: f.get('email'), password: f.get('password') }),
      });
      navigate('/admin');
    } catch (x) {
      setError((x as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid min-h-screen bg-[#F8F7F2] lg:grid-cols-2">
      <div className="flex flex-col justify-between bg-[#102B24] p-8 text-[#F8F7F2] sm:p-12">
        <Link to="/" className="inline-flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-full border border-[#879B83]/50 bg-[#183C32]">
            <Mountain className="h-5 w-5" />
          </span>
          <span className="flex flex-col">
            <span className="font-serif text-base font-semibold tracking-[0.06em]">FOREST SIDE</span>
            <span className="text-[10px] uppercase tracking-[0.2em] text-[#879B83]">
              Guptkashi · Uttarakhand
            </span>
          </span>
        </Link>
        <div className="my-12 space-y-4">
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#879B83]">
            Staff Access Only
          </span>
          <h1 className="font-serif text-4xl font-normal leading-tight sm:text-5xl">
            A quieter way to <em className="italic text-[#D9C8A9]">stay organised.</em>
          </h1>
          <p className="text-sm text-[#F8F7F2]/75">Forest Side Resort administration</p>
        </div>
        <Link to="/" className="text-xs font-medium text-[#D9C8A9] underline underline-offset-4">
          ← Back to public website
        </Link>
      </div>

      <main className="grid place-items-center p-6 sm:p-12">
        <div className="w-full max-w-md space-y-6 rounded-3xl border border-[#183C32]/12 bg-[#FFFFFF] p-8 shadow-sm">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8B715D]">
              Welcome Back
            </span>
            <h2 className="mt-2 font-serif text-3xl text-[#183C32]">
              Sign in to your <em className="italic text-[#8B715D]">workspace.</em>
            </h2>
          </div>
          <form className="space-y-4" onSubmit={submit}>
            <AdminField
              label="Email address"
              name="email"
              type="email"
              required
              autoComplete="username"
            />
            <AdminField
              label="Password"
              name="password"
              type="password"
              required
              autoComplete="current-password"
            />
            <AdminButton type="submit" disabled={busy}>
              <span>{busy ? 'Signing in…' : 'Sign in'}</span>
              <ArrowRight className="h-4 w-4" />
            </AdminButton>
            {error && <AdminError message={error} />}
          </form>
        </div>
      </main>
    </div>
  );
}

function LoginRedirect() {
  const nav = useNavigate();
  useEffect(() => {
    nav('/admin/login', { replace: true });
  }, [nav]);
  return <AdminLoading />;
}

export function AdminGate() {
  const { data, loading, error } = useResource<Row>('/admin/auth/session');
  if (loading) {
    return (
      <main className="p-8">
        <AdminLoading label="Checking administrator session…" />
      </main>
    );
  }
  if (error || !data) return <LoginRedirect />;
  return <AdminWorkspace user={data} />;
}

function AdminWorkspace({ user }: { user: Row }) {
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const path = location.pathname;
  const page = path === '/admin' ? 'overview' : path.split('/')[2] || 'overview';
  const titleMap: Record<string, string> = {
    overview: 'A clear view of the stay.',
    enquiries: 'Enquiries',
    bookings: 'Booking requests',
    guests: 'Guest records',
    rooms: 'Room inventory',
    preferences: 'Guest preferences',
    pricing: 'Tariff management',
    analytics: 'Analytics & reports',
    'local-listings': 'Local listings',
    reviews: 'Reviews',
    settings: 'Website settings',
    notifications: 'Notifications',
    imports: 'Traveller imports',
    marketing: 'Marketing sources',
    users: 'Administrator accounts',
  };

  async function logout() {
    try {
      await api('/admin/auth/logout', { method: 'POST' });
    } finally {
      window.location.assign('/admin/login');
    }
  }

  return (
    <div className="min-h-screen bg-[#F8F7F2] lg:grid lg:grid-cols-[260px_1fr]">
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-[#102B24] p-5 text-[#F8F7F2] transition-transform lg:static lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-[#FFFFFF]/15 pb-5">
          <Link to="/" className="flex items-center gap-2.5">
            <Mountain className="h-5 w-5 text-[#879B83]" />
            <span>
              <strong className="block font-serif text-sm tracking-wider">FOREST SIDE</strong>
              <small className="block text-[9px] uppercase tracking-[0.2em] text-[#879B83]">
                Staff Space
              </small>
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="lg:hidden text-[#F8F7F2]"
            aria-label="Close menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="mt-5 flex-1 space-y-1 overflow-y-auto" aria-label="Administration">
          {adminLinks.map(([label, to]) => (
            <NavLink
              end={to === '/admin'}
              to={to}
              key={to}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `block rounded-xl px-3.5 py-2.5 text-xs font-medium transition ${
                  isActive
                    ? 'bg-[#183C32] text-[#FFFFFF] border-l-2 border-[#D9C8A9]'
                    : 'text-[#F8F7F2]/75 hover:bg-[#FFFFFF]/8 hover:text-[#FFFFFF]'
                }`
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="mt-4 space-y-2 border-t border-[#FFFFFF]/15 pt-4 text-xs">
          <Link to="/" className="block py-1 text-[#D9C8A9] hover:underline">
            ↗ View website
          </Link>
          <button type="button" onClick={logout} className="block py-1 text-[#F8F7F2]/80 hover:text-[#FFFFFF] cursor-pointer">
            Sign out
          </button>
          <p className="truncate text-[10px] text-[#879B83]">
            {user.email} · {user.role}
          </p>
        </div>
      </aside>

      <div className="min-w-0">
        <header className="flex h-16 items-center justify-between border-b border-[#183C32]/10 bg-[#FFFFFF] px-5 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setOpen(!open)}
              aria-label="Toggle dashboard menu"
              className="grid h-9 w-9 place-items-center rounded-lg border border-[#183C32]/15 text-[#183C32] lg:hidden cursor-pointer"
            >
              <Menu className="h-4 w-4" />
            </button>
            <span className="text-xs text-[#777D76]">
              Forest Side / <strong className="text-[#183C32]">{titleMap[page]}</strong>
            </span>
          </div>
          <span className="grid h-8 w-8 place-items-center rounded-full bg-[#183C32] text-[10px] font-semibold text-[#FFFFFF]">
            FS
          </span>
        </header>

        <main className="p-5 sm:p-8">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8B715D]">
                Resort Management
              </span>
              <h1 className="mt-1 font-serif text-3xl text-[#183C32]">
                {titleMap[page] || 'Resort management'}
              </h1>
            </div>
            <span className="text-xs text-[#777D76]">{user.email}</span>
          </div>
          <AdminPage type={page} />
        </main>
      </div>
    </div>
  );
}

function AdminPage({ type }: { type: string }) {
  if (type === 'overview' || type === 'analytics') return <AdminDashboard analytics={type === 'analytics'} />;
  if (type === 'enquiries') return <AdminEnquiries />;
  if (type === 'bookings') return <AdminBookings />;
  if (type === 'guests') return <AdminGuests />;
  if (type === 'rooms') return <AdminRooms />;
  if (type === 'preferences') return <AdminPreferences />;
  if (type === 'local-listings') return <AdminLocalListings />;
  if (type === 'reviews') return <AdminReviews />;
  if (type === 'settings') return <AdminSettings />;
  if (type === 'notifications') return <AdminNotifications />;
  if (type === 'imports') return <AdminImports />;
  if (type === 'marketing') return <AdminMarketing />;
  if (type === 'users') return <AdminUsers />;
  if (type === 'pricing') return <AdminPricing />;
  return <AdminDashboard analytics={false} />;
}

function AdminDashboard({ analytics }: { analytics: boolean }) {
  const { data, error, loading } = useResource<Row>(analytics ? '/admin/analytics' : '/admin/dashboard');
  const labels: Record<string, string> = {
    totalEnquiries: 'Total enquiries',
    confirmedBookings: 'Confirmed bookings',
    pendingBookings: 'Pending bookings',
    directBookingSharePct: 'Direct booking share',
    bookingConversionPct: 'Booking conversion',
    averageBookingValue: 'Average booking value',
    occupancyPct: 'Occupancy rate',
    customerAcquisitionCost: 'Customer acquisition cost',
    repeatBookingRatePct: 'Repeat booking rate',
    averageEnquiryResponseMinutes: 'Avg response time',
    monthlyRevenue: 'Monthly paid revenue',
  };
  const [feed, setFeed] = useState<Row[] | null>(null);
  useEffect(() => {
    api<Row[]>('/admin/bookings')
      .then(setFeed)
      .catch(() => setFeed([]));
  }, []);

  const kpis = data ? Object.entries(labels).map(([key, label]) => ({ key, label, value: data[key] })) : [];

  return (
    <div className="space-y-6">
      {error && <AdminError message={error} />}
      {loading ? (
        <AdminLoading label="Loading verified dashboard data…" />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {kpis.map(({ key, label, value }) => (
              <article key={key} className="rounded-2xl border border-[#183C32]/10 bg-[#FFFFFF] p-5">
                <span className="text-xs text-[#777D76]">{label}</span>
                <strong className="mt-2 block font-serif text-3xl text-[#183C32]">
                  {value == null
                    ? '—'
                    : key.endsWith('Pct')
                      ? `${value}%`
                      : key === 'monthlyRevenue' || key === 'averageBookingValue'
                        ? `₹${value}`
                        : key === 'averageEnquiryResponseMinutes'
                          ? `${value} min`
                          : value}
                </strong>
                <small className="mt-1 block text-[11px] text-[#777D76]">
                  {value == null
                    ? data?.customerAcquisitionCostReason || 'Not available from recorded data'
                    : `Database records · ${data?.month || 'all time'}`}
                </small>
              </article>
            ))}
          </div>

          {analytics && (
            <section className="rounded-2xl border border-[#183C32]/10 bg-[#FFFFFF] p-6 space-y-4">
              <h2 className="font-serif text-xl text-[#183C32]">Recorded channel distribution</h2>
              {data?.bookingSources?.length ? (
                <div className="space-y-2 text-sm">
                  {data.bookingSources.map((s: Row) => (
                    <p key={s.source}>
                      {s.source}: <strong>{s.bookings}</strong> bookings
                    </p>
                  ))}
                </div>
              ) : (
                <AdminEmpty>No confirmed source records yet</AdminEmpty>
              )}
              <div className="flex flex-wrap gap-3">
                <a
                  className="inline-flex items-center gap-2 rounded-full border border-[#183C32]/20 px-4 py-2 text-xs font-semibold text-[#183C32]"
                  href={`${API_URL}/admin/reports/bookings.csv`}
                  target="_blank"
                  rel="noreferrer"
                >
                  Export bookings CSV <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                <a
                  className="inline-flex items-center gap-2 rounded-full border border-[#183C32]/20 px-4 py-2 text-xs font-semibold text-[#183C32]"
                  href={`${API_URL}/admin/reports/enquiries.csv`}
                  target="_blank"
                  rel="noreferrer"
                >
                  Export enquiries CSV <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </section>
          )}

          <section className="rounded-2xl border border-[#183C32]/10 bg-[#FFFFFF] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl text-[#183C32]">Latest booking requests</h2>
              <Link className="text-xs font-semibold text-[#183C32] underline" to="/admin/bookings">
                View all
              </Link>
            </div>
            {feed?.length ? (
              <div className="divide-y divide-[#183C32]/10">
                {feed.slice(0, 8).map((b) => (
                  <div key={b.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                    <div>
                      <strong className="text-[#183C32]">{b.reference}</strong>
                      <p className="text-xs text-[#777D76]">
                        {b.guest?.fullName} · {String(b.checkIn).slice(0, 10)} → {String(b.checkOut).slice(0, 10)}
                      </p>
                    </div>
                    <span className="rounded-full bg-[#F8F7F2] px-3 py-1 text-[11px] font-semibold text-[#183C32]">
                      {b.status}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <AdminEmpty>No booking records yet</AdminEmpty>
            )}
          </section>
        </>
      )}
    </div>
  );
}

function AdminEnquiries() {
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const { data, error, loading } = useAdminList('/admin/enquiries', status ? `status=${status}` : '');
  const rows = useMemo(
    () =>
      data?.filter((r) =>
        `${r.reference} ${r.name} ${r.phone} ${r.message}`.toLowerCase().includes(search.toLowerCase()),
      ) || [],
    [data, search],
  );
  const shown = rows.slice(page * 10, page * 10 + 10);

  async function change(id: string, next: string) {
    try {
      await api(`/admin/enquiries/${id}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status: next }),
      });
      window.location.reload();
    } catch (e) {
      alert((e as Error).message);
    }
  }

  return (
    <section className="rounded-2xl border border-[#183C32]/10 bg-[#FFFFFF] p-6 space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <input
          aria-label="Search enquiries"
          placeholder="Search name, reference, phone"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(0);
          }}
          className="h-10 rounded-xl border border-[#183C32]/15 bg-[#F8F7F2] px-3 text-sm"
        />
        <select
          aria-label="Filter enquiry status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="h-10 rounded-xl border border-[#183C32]/15 bg-[#F8F7F2] px-3 text-sm"
        >
          <option value="">All statuses</option>
          {['NEW', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      </div>
      {loading ? (
        <AdminLoading />
      ) : error ? (
        <AdminError message={error} />
      ) : shown.length ? (
        <>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#183C32]/10 text-[#777D76]">
                  <th className="py-3">Reference</th>
                  <th className="py-3">Guest</th>
                  <th className="py-3">Message</th>
                  <th className="py-3">Received</th>
                  <th className="py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#183C32]/8">
                {shown.map((r) => (
                  <tr key={r.id}>
                    <td className="py-3 font-medium">{r.reference}</td>
                    <td className="py-3">
                      {r.name}
                      <br />
                      {r.phone}
                      <br />
                      {r.email}
                    </td>
                    <td className="py-3 max-w-xs">{r.message}</td>
                    <td className="py-3">{new Date(r.createdAt).toLocaleDateString()}</td>
                    <td className="py-3">
                      <select
                        aria-label={`Status for ${r.reference}`}
                        value={r.status}
                        onChange={(e) => void change(r.id, e.target.value)}
                        className="rounded-lg border border-[#183C32]/15 bg-[#F8F7F2] px-2 py-1"
                      >
                        {['NEW', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'].map((x) => (
                          <option key={x}>{x}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={page} setPage={setPage} count={rows.length} />
        </>
      ) : (
        <AdminEmpty>No enquiries match this view</AdminEmpty>
      )}
    </section>
  );
}

function AdminBookings() {
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [roomChoice, setRoomChoice] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState('');
  const [actionError, setActionError] = useState('');
  const { data, error, loading } = useAdminList('/admin/bookings', status ? `status=${status}` : '');
  const rooms = useAdminList('/admin/rooms');
  const rows = useMemo(
    () =>
      data?.filter((r) =>
        `${r.reference} ${r.guest?.fullName} ${r.guest?.phone}`
          .toLowerCase()
          .includes(search.toLowerCase()),
      ) || [],
    [data, search],
  );
  const shown = rows.slice(page * 10, page * 10 + 10);

  async function change(id: string, next: string) {
    setFeedback('');
    setActionError('');
    if (next === 'CONFIRMED' && !roomChoice[id]) {
      setActionError('Choose an active physical room before confirming this request.');
      return;
    }
    try {
      const result = await api<Row>(`/admin/bookings/${id}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status: next, ...(next === 'CONFIRMED' ? { roomId: roomChoice[id] } : {}) }),
      });
      setFeedback(
        `${result.reference} updated to ${result.status}.${
          result.notification?.sent
            ? ' Guest email sent.'
            : result.notification
              ? ' Guest email not sent; review notification settings.'
              : ''
        }`,
      );
      window.location.reload();
    } catch (e) {
      setActionError((e as Error).message);
    }
  }

  return (
    <section className="rounded-2xl border border-[#183C32]/10 bg-[#FFFFFF] p-6 space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <input
          aria-label="Search bookings"
          placeholder="Search reference, guest or phone"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(0);
          }}
          className="h-10 rounded-xl border border-[#183C32]/15 bg-[#F8F7F2] px-3 text-sm"
        />
        <select
          aria-label="Filter booking status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="h-10 rounded-xl border border-[#183C32]/15 bg-[#F8F7F2] px-3 text-sm"
        >
          <option value="">All statuses</option>
          {['REQUESTED', 'CONFIRMED', 'CANCELLED', 'COMPLETED'].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      </div>
      {actionError && <AdminError message={actionError} />}
      {feedback && (
        <p role="status" className="rounded-xl bg-[#EBF2EC] px-4 py-2 text-xs text-[#183C32]">
          {feedback}
        </p>
      )}
      {loading ? (
        <AdminLoading />
      ) : error ? (
        <AdminError message={error} />
      ) : shown.length ? (
        <>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#183C32]/10 text-[#777D76]">
                  <th className="py-3">Reference</th>
                  <th className="py-3">Guest</th>
                  <th className="py-3">Stay</th>
                  <th className="py-3">Room assignment</th>
                  <th className="py-3">Guests</th>
                  <th className="py-3">Status action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#183C32]/8">
                {shown.map((r) => (
                  <tr key={r.id}>
                    <td className="py-3 font-medium">
                      {r.reference}
                      <br />
                      <small className="text-[#777D76]">{r.source}</small>
                    </td>
                    <td className="py-3">
                      {r.guest?.fullName}
                      <br />
                      {r.guest?.phone}
                    </td>
                    <td className="py-3">
                      {String(r.checkIn).slice(0, 10)} → {String(r.checkOut).slice(0, 10)}
                    </td>
                    <td className="py-3">
                      {r.room?.roomNumber || r.roomType?.name || 'Unassigned'}
                      {r.status === 'REQUESTED' && (
                        <select
                          aria-label={`Room for ${r.reference}`}
                          value={roomChoice[r.id] || ''}
                          onChange={(e) => setRoomChoice((x) => ({ ...x, [r.id]: e.target.value }))}
                          className="mt-1 block rounded-lg border border-[#183C32]/15 bg-[#F8F7F2] px-2 py-1"
                        >
                          <option value="">Assign active room</option>
                          {rooms.data
                            ?.filter((room) => room.isActive && (!r.roomTypeId || room.roomTypeId === r.roomTypeId))
                            .map((room) => (
                              <option key={room.id} value={room.id}>
                                {room.roomNumber} · {room.roomType?.name}
                              </option>
                            ))}
                        </select>
                      )}
                    </td>
                    <td className="py-3">{r.guestCount}</td>
                    <td className="py-3">
                      {r.status === 'REQUESTED' ? (
                        <div className="flex flex-wrap gap-2">
                          <AdminButton onClick={() => void change(r.id, 'CONFIRMED')}>Confirm</AdminButton>
                          <AdminButton variant="outline" onClick={() => void change(r.id, 'CANCELLED')}>
                            Decline
                          </AdminButton>
                        </div>
                      ) : r.status === 'CONFIRMED' ? (
                        <div className="flex flex-wrap gap-2">
                          <AdminButton variant="outline" onClick={() => void change(r.id, 'COMPLETED')}>
                            Complete
                          </AdminButton>
                          <AdminButton variant="outline" onClick={() => void change(r.id, 'CANCELLED')}>
                            Cancel
                          </AdminButton>
                        </div>
                      ) : (
                        r.status
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={page} setPage={setPage} count={rows.length} />
        </>
      ) : (
        <AdminEmpty>No bookings match this view</AdminEmpty>
      )}
    </section>
  );
}

function AdminGuests() {
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Row | null>(null);
  const { data, error, loading } = useAdminList(
    '/admin/guests',
    search ? `search=${encodeURIComponent(search)}` : '',
  );

  return (
    <section className="rounded-2xl border border-[#183C32]/10 bg-[#FFFFFF] p-6 space-y-4">
      <input
        aria-label="Search guests"
        placeholder="Search by name, phone or email"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="h-10 w-full max-w-md rounded-xl border border-[#183C32]/15 bg-[#F8F7F2] px-3 text-sm"
      />
      {loading ? (
        <AdminLoading />
      ) : error ? (
        <AdminError message={error} />
      ) : data?.length ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[540px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#183C32]/10 text-[#777D76]">
                <th className="py-3">Guest</th>
                <th className="py-3">Contact</th>
                <th className="py-3">Bookings</th>
                <th className="py-3">Enquiries</th>
                <th className="py-3">Record</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#183C32]/8">
              {data.map((g) => (
                <tr key={g.id}>
                  <td className="py-3 font-medium">{g.fullName || 'Guest'}</td>
                  <td className="py-3">
                    {g.phone}
                    <br />
                    {g.email}
                  </td>
                  <td className="py-3">{g._count?.bookings || 0}</td>
                  <td className="py-3">{g._count?.enquiries || 0}</td>
                  <td className="py-3">
                    <button
                      type="button"
                      className="font-semibold text-[#183C32] underline cursor-pointer"
                      onClick={async () => setSelected(await api<Row>(`/admin/guests/${g.id}`))}
                    >
                      View details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <AdminEmpty>No guest records match your search</AdminEmpty>
      )}
      {selected && (
        <div className="rounded-2xl border border-[#183C32]/20 bg-[#F8F7F2] p-5 space-y-2 text-sm" role="dialog" aria-modal="true">
          <button type="button" className="text-xs font-semibold underline cursor-pointer" onClick={() => setSelected(null)}>
            Close
          </button>
          <h2 className="font-serif text-xl text-[#183C32]">{selected.fullName}</h2>
          <p className="text-xs text-[#777D76]">
            {selected.phone} · {selected.email}
          </p>
          <h3 className="font-semibold pt-2">Bookings</h3>
          {selected.bookings?.map((b: Row) => (
            <p key={b.id} className="text-xs">
              {b.reference} · {b.status} · {String(b.checkIn).slice(0, 10)}–{String(b.checkOut).slice(0, 10)}
            </p>
          ))}
          <h3 className="font-semibold pt-2">Preferences</h3>
          <p className="text-xs">{selected.preferences?.dietaryPreference || 'No meal preference on file'}</p>
        </div>
      )}
    </section>
  );
}

function AdminRooms() {
  const rooms = useAdminList('/admin/rooms');
  const types = useAdminList('/rooms');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function addRoom(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError('');
    const f = new FormData(e.currentTarget);
    try {
      await api('/admin/rooms', {
        method: 'POST',
        body: JSON.stringify({
          roomNumber: f.get('roomNumber'),
          roomTypeId: f.get('roomTypeId'),
          isActive: true,
        }),
      });
      window.location.reload();
    } catch (x) {
      setError((x as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function addType(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    const f = new FormData(e.currentTarget);
    const name = String(f.get('name'));
    try {
      await api('/admin/room-types', {
        method: 'POST',
        body: JSON.stringify({
          name,
          slug: name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
          description: f.get('description') || null,
          maxOccupancy: Number(f.get('maxOccupancy')),
          amenities: String(f.get('amenities') || '')
            .split(',')
            .map((x) => x.trim())
            .filter(Boolean),
          isActive: true,
        }),
      });
      window.location.reload();
    } catch (x) {
      setError((x as Error).message);
    }
  }

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[#183C32]/10 bg-[#FFFFFF] p-6 space-y-4">
        <h2 className="font-serif text-xl text-[#183C32]">Add a room category</h2>
        <form className="space-y-4" onSubmit={addType}>
          <div className="grid gap-4 sm:grid-cols-2">
            <AdminField label="Category name" name="name" required />
            <AdminField label="Maximum guests" name="maxOccupancy" type="number" min="1" max="30" required />
          </div>
          <AdminField label="Description" name="description" as="textarea" />
          <AdminField label="Amenities (comma separated)" name="amenities" />
          <AdminButton>Create category</AdminButton>
        </form>
      </section>

      <section className="rounded-2xl border border-[#183C32]/10 bg-[#FFFFFF] p-6 space-y-4">
        <h2 className="font-serif text-xl text-[#183C32]">Add physical room inventory</h2>
        <form className="space-y-4" onSubmit={addRoom}>
          <div className="grid gap-4 sm:grid-cols-2">
            <AdminField label="Room number" name="roomNumber" required />
            <label className="flex flex-col gap-1.5 text-xs font-medium text-[#777D76]">
              <span>Room category *</span>
              <select
                required
                name="roomTypeId"
                className="h-10 rounded-xl border border-[#183C32]/15 bg-[#F8F7F2] px-3 text-sm text-[#102B24]"
              >
                <option value="">Select category</option>
                {types.data?.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <AdminButton disabled={busy}>{busy ? 'Adding…' : 'Add room'}</AdminButton>
          {error && <AdminError message={error} />}
        </form>
      </section>

      <section className="rounded-2xl border border-[#183C32]/10 bg-[#FFFFFF] p-6 space-y-4">
        <h2 className="font-serif text-xl text-[#183C32]">Inventory</h2>
        {rooms.loading ? (
          <AdminLoading />
        ) : rooms.error ? (
          <AdminError message={rooms.error} />
        ) : rooms.data?.length ? (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#183C32]/10 text-[#777D76]">
                  <th className="py-3">Room</th>
                  <th className="py-3">Category</th>
                  <th className="py-3">Capacity</th>
                  <th className="py-3">Active</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#183C32]/8">
                {rooms.data.map((r) => (
                  <tr key={r.id}>
                    <td className="py-3 font-medium">{r.roomNumber}</td>
                    <td className="py-3">{r.roomType?.name}</td>
                    <td className="py-3">{r.roomType?.maxOccupancy}</td>
                    <td className="py-3">{r.isActive ? 'Yes' : 'No'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <AdminEmpty>No room inventory configured</AdminEmpty>
        )}
      </section>
    </div>
  );
}

function AdminPreferences() {
  const { data, error, loading } = useAdminList('/admin/preferences');
  const [feedback, setFeedback] = useState('');

  async function update(id: string, optIn: boolean) {
    try {
      await api(`/admin/preferences/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ whatsappOptIn: optIn }),
      });
      setFeedback('Guest consent setting updated.');
      window.location.reload();
    } catch (e) {
      setFeedback((e as Error).message);
    }
  }

  async function send(p: Row) {
    try {
      const result = await api<Row>('/admin/notifications/whatsapp', {
        method: 'POST',
        body: JSON.stringify({ guestId: p.guestId, template: 'prearrival', parameters: [] }),
      });
      setFeedback(
        result.sent ? 'Pre-arrival WhatsApp template sent.' : `Not sent: ${result.reason || 'provider unavailable'}`,
      );
    } catch (e) {
      setFeedback((e as Error).message);
    }
  }

  return (
    <section className="rounded-2xl border border-[#183C32]/10 bg-[#FFFFFF] p-6 space-y-4">
      <p className="text-xs text-[#777D76]">
        WhatsApp notifications are sent only when the guest has explicitly opted in.
      </p>
      {feedback && <p role="status" className="text-xs text-[#183C32]">{feedback}</p>}
      {loading ? (
        <AdminLoading />
      ) : error ? (
        <AdminError message={error} />
      ) : data?.length ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#183C32]/10 text-[#777D76]">
                <th className="py-3">Guest</th>
                <th className="py-3">Contact</th>
                <th className="py-3">Dietary preference</th>
                <th className="py-3">Allergies / needs</th>
                <th className="py-3">WhatsApp consent</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#183C32]/8">
              {data.map((p) => (
                <tr key={p.id}>
                  <td className="py-3 font-medium">{p.guest?.fullName || 'Guest'}</td>
                  <td className="py-3">
                    {p.guest?.phone}
                    <br />
                    {p.guest?.email}
                  </td>
                  <td className="py-3">{p.dietaryPreference || '—'}</td>
                  <td className="py-3">{[p.allergies, p.specialNeeds].filter(Boolean).join(' · ') || '—'}</td>
                  <td className="py-3 space-x-2">
                    <span>{p.whatsappOptIn ? 'Opted in' : 'Not opted in'}</span>
                    {p.whatsappOptIn && (
                      <>
                        <button type="button" className="underline text-[#183C32] cursor-pointer" onClick={() => void send(p)}>
                          Send pre-arrival
                        </button>
                        <button type="button" className="underline text-[#B77B5B] cursor-pointer" onClick={() => void update(p.id, false)}>
                          Revoke
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <AdminEmpty>No guest preferences have been submitted</AdminEmpty>
      )}
    </section>
  );
}

function AdminReviews() {
  const { data, error, loading } = useAdminList('/admin/reviews');
  const [feedback, setFeedback] = useState('');

  async function moderate(id: string, status: string) {
    try {
      await api(`/admin/reviews/${id}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status }),
      });
      setFeedback(`Review marked ${status.toLowerCase()}.`);
      window.location.reload();
    } catch (e) {
      setFeedback((e as Error).message);
    }
  }

  return (
    <section className="rounded-2xl border border-[#183C32]/10 bg-[#FFFFFF] p-6 space-y-4">
      {feedback && <p role="status" className="text-xs text-[#183C32]">{feedback}</p>}
      {loading ? (
        <AdminLoading />
      ) : error ? (
        <AdminError message={error} />
      ) : data?.length ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#183C32]/10 text-[#777D76]">
                <th className="py-3">Guest</th>
                <th className="py-3">Rating</th>
                <th className="py-3">Review</th>
                <th className="py-3">Stay date</th>
                <th className="py-3">Moderation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#183C32]/8">
              {data.map((r) => (
                <tr key={r.id}>
                  <td className="py-3 font-medium">{r.guestName || 'Guest'}</td>
                  <td className="py-3">{r.rating}/5</td>
                  <td className="py-3 max-w-sm">{r.body}</td>
                  <td className="py-3">{r.stayDate ? String(r.stayDate).slice(0, 10) : '—'}</td>
                  <td className="py-3 space-y-2">
                    <span className="block font-semibold">{r.status}</span>
                    <div className="flex gap-2">
                      <AdminButton onClick={() => void moderate(r.id, 'VERIFIED')}>Verify</AdminButton>
                      <AdminButton variant="outline" onClick={() => void moderate(r.id, 'REJECTED')}>
                        Reject
                      </AdminButton>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <AdminEmpty>No review submissions</AdminEmpty>
      )}
    </section>
  );
}

function AdminSettings() {
  const { data, error, loading } = useAdminList('/admin/settings');
  const [feedback, setFeedback] = useState('');
  const [saving, setSaving] = useState(false);
  const keys = [
    ['resort.description', 'Resort description'],
    ['resort.tagline', 'Tagline'],
    ['contact.phone', 'Phone'],
    ['contact.email', 'Email'],
    ['contact.address', 'Address'],
    ['contact.mapUrl', 'Map URL'],
    ['resort.whatsappNumber', 'WhatsApp number'],
  ] as const;
  const values = Object.fromEntries(
    (data || []).map((x) => [x.key, typeof x.value === 'string' ? x.value : JSON.stringify(x.value)]),
  );

  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setFeedback('');
    const f = new FormData(e.currentTarget);
    try {
      await api('/admin/settings', {
        method: 'PUT',
        body: JSON.stringify({
          settings: keys.map(([key]) => ({ key, value: String(f.get(key) || ''), isPublic: true })),
        }),
      });
      setFeedback('Website settings saved.');
      window.location.reload();
    } catch (x) {
      setFeedback((x as Error).message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="rounded-2xl border border-[#183C32]/10 bg-[#FFFFFF] p-6 space-y-4">
      <p className="text-xs text-[#777D76]">
        These values appear on public pages. Only publish contact information approved by the resort owner.
      </p>
      {loading ? (
        <AdminLoading />
      ) : error ? (
        <AdminError message={error} />
      ) : (
        <form className="space-y-4" onSubmit={save}>
          {keys.map(([key, label]) => (
            <AdminField
              key={key}
              label={label}
              name={key}
              defaultValue={values[key] || ''}
              as={key === 'resort.description' ? 'textarea' : 'input'}
              type={key === 'contact.email' ? 'email' : key === 'contact.mapUrl' ? 'url' : 'text'}
            />
          ))}
          <AdminButton disabled={saving}>{saving ? 'Saving…' : 'Save public settings'}</AdminButton>
          {feedback && <p role="status" className="text-xs text-[#183C32]">{feedback}</p>}
        </form>
      )}
    </section>
  );
}

function AdminLocalListings() {
  const attractions = useAdminList('/admin/attractions');
  const cafes = useAdminList('/admin/cafes');
  const [error, setError] = useState('');

  async function create(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    const f = new FormData(e.currentTarget);
    const kind = String(f.get('kind')) === 'cafe' ? 'cafe' : 'attraction';
    const body =
      kind === 'attraction'
        ? {
            name: f.get('name'),
            description: f.get('description') || null,
            distanceKm: f.get('distanceKm') ? Number(f.get('distanceKm')) : null,
            mapsUrl: f.get('mapsUrl') || null,
            address: f.get('address') || null,
            isPublished: f.get('isPublished') === 'on',
          }
        : {
            name: f.get('name'),
            description: f.get('description') || null,
            distanceKm: f.get('distanceKm') ? Number(f.get('distanceKm')) : null,
            mapsUrl: f.get('mapsUrl') || null,
            address: f.get('address') || null,
            openingHours: f.get('openingHours') || null,
            isPublished: f.get('isPublished') === 'on',
          };
    try {
      await api(`/admin/${kind === 'attraction' ? 'attractions' : 'cafes'}`, {
        method: 'POST',
        body: JSON.stringify(body),
      });
      window.location.reload();
    } catch (x) {
      setError((x as Error).message);
    }
  }

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[#183C32]/10 bg-[#FFFFFF] p-6 space-y-4">
        <h2 className="font-serif text-xl text-[#183C32]">Add attraction or cafe</h2>
        <form className="space-y-4" onSubmit={(e) => void create(e)}>
          <label className="flex flex-col gap-1.5 text-xs font-medium text-[#777D76]">
            <span>Listing type</span>
            <select name="kind" className="h-10 rounded-xl border border-[#183C32]/15 bg-[#F8F7F2] px-3 text-sm">
              <option value="attraction">Attraction</option>
              <option value="cafe">Cafe / restaurant</option>
            </select>
          </label>
          <AdminField label="Name" name="name" required />
          <AdminField label="Description" name="description" as="textarea" />
          <div className="grid gap-4 sm:grid-cols-2">
            <AdminField label="Distance (km)" name="distanceKm" type="number" min="0" step="0.1" />
            <AdminField label="Address" name="address" />
          </div>
          <AdminField label="Google Maps URL" name="mapsUrl" type="url" />
          <AdminField label="Opening hours (cafes)" name="openingHours" />
          <label className="flex items-center gap-2 text-xs text-[#777D76]">
            <input type="checkbox" name="isPublished" />
            <span>Publish on public website</span>
          </label>
          <AdminButton>Save listing</AdminButton>
        </form>
        {error && <AdminError message={error} />}
      </section>

      <section className="rounded-2xl border border-[#183C32]/10 bg-[#FFFFFF] p-6 space-y-2">
        <h2 className="font-serif text-xl text-[#183C32]">Attractions</h2>
        {attractions.loading ? (
          <AdminLoading />
        ) : attractions.data?.length ? (
          attractions.data.map((x) => (
            <p key={x.id} className="text-xs">
              {x.name} · {x.isPublished ? 'Published' : 'Draft'}
            </p>
          ))
        ) : (
          <AdminEmpty>No attractions entered</AdminEmpty>
        )}
      </section>

      <section className="rounded-2xl border border-[#183C32]/10 bg-[#FFFFFF] p-6 space-y-2">
        <h2 className="font-serif text-xl text-[#183C32]">Cafes &amp; restaurants</h2>
        {cafes.loading ? (
          <AdminLoading />
        ) : cafes.data?.length ? (
          cafes.data.map((x) => (
            <p key={x.id} className="text-xs">
              {x.name} · {x.isPublished ? 'Published' : 'Draft'}
            </p>
          ))
        ) : (
          <AdminEmpty>No cafes entered</AdminEmpty>
        )}
      </section>
    </div>
  );
}

function AdminNotifications() {
  const { data, error, loading } = useAdminList('/admin/notifications');
  return (
    <section className="rounded-2xl border border-[#183C32]/10 bg-[#FFFFFF] p-6 space-y-4">
      <p className="text-xs text-[#777D76]">Delivery log destinations are masked.</p>
      {loading ? (
        <AdminLoading />
      ) : error ? (
        <AdminError message={error} />
      ) : data?.length ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#183C32]/10 text-[#777D76]">
                <th className="py-3">Created</th>
                <th className="py-3">Channel</th>
                <th className="py-3">Type</th>
                <th className="py-3">Destination</th>
                <th className="py-3">Status</th>
                <th className="py-3">Provider result</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#183C32]/8">
              {data.map((n) => (
                <tr key={n.id}>
                  <td className="py-3">{new Date(n.createdAt).toLocaleString()}</td>
                  <td className="py-3">{n.channel}</td>
                  <td className="py-3">{n.messageType}</td>
                  <td className="py-3">{n.recipientMasked || '—'}</td>
                  <td className="py-3">{n.status}</td>
                  <td className="py-3">{n.failureCode || n.providerMessageId || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <AdminEmpty>No notification attempts recorded</AdminEmpty>
      )}
    </section>
  );
}

function AdminImports() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<Row | null>(null);
  const [result, setResult] = useState<Row | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [includePersonal, setIncludePersonal] = useState(false);
  const [ownerAuthorized, setOwnerAuthorized] = useState(false);
  const batches = useAdminList('/admin/imports');

  async function upload(previewOnly: boolean) {
    if (!file) {
      setError('Choose an XLSX workbook first.');
      return;
    }
    setBusy(true);
    setError('');
    const form = new FormData();
    form.set('file', file);
    if (!previewOnly && includePersonal) {
      form.set('includePersonalData', 'true');
      form.set('ownerAuthorized', String(ownerAuthorized));
    }
    try {
      const endpoint = previewOnly
        ? '/admin/imports/traveller-register/preview'
        : '/admin/imports/traveller-register';
      const response = await api<Row>(endpoint, { method: 'POST', body: form });
      if (previewOnly) setPreview(response);
      else {
        setResult(response);
        setPreview(null);
      }
    } catch (x) {
      setError((x as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[#183C32]/10 bg-[#FFFFFF] p-6 space-y-4">
        <h2 className="font-serif text-xl text-[#183C32]">Preview traveller register</h2>
        <p className="text-xs text-[#777D76]">
          Preview excludes names, phone numbers, addresses, and identity data.
        </p>
        <input
          type="file"
          accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
          onChange={(e) => {
            setFile(e.target.files?.[0] || null);
            setPreview(null);
            setResult(null);
          }}
          className="text-xs"
        />
        <div className="flex flex-wrap gap-3">
          <AdminButton variant="outline" disabled={busy || !file} onClick={() => void upload(true)}>
            Preview and validate
          </AdminButton>
          {preview && (
            <AdminButton disabled={busy} onClick={() => void upload(false)}>
              Import operational data
            </AdminButton>
          )}
        </div>
        <label className="flex items-center gap-2 text-xs text-[#777D76]">
          <input
            type="checkbox"
            checked={includePersonal}
            onChange={(e) => setIncludePersonal(e.target.checked)}
          />
          <span>Include name and phone in guest records (off by default)</span>
        </label>
        {includePersonal && (
          <label className="flex items-center gap-2 text-xs text-[#777D76]">
            <input
              type="checkbox"
              checked={ownerAuthorized}
              onChange={(e) => setOwnerAuthorized(e.target.checked)}
            />
            <span>I have owner authorization (requires SUPER_ADMIN).</span>
          </label>
        )}
        {busy && <AdminLoading label="Processing workbook securely…" />}
        {error && <AdminError message={error} />}
      </section>

      {preview && (
        <section className="rounded-2xl border border-[#183C32]/10 bg-[#FFFFFF] p-6 space-y-3" aria-live="polite">
          <h2 className="font-serif text-xl text-[#183C32]">Import preview</h2>
          <p className="text-xs">
            {preview.rowsRead} rows scanned · {preview.validRows} valid · {preview.duplicateRows} duplicates ·{' '}
            {preview.invalidRows} invalid
          </p>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#183C32]/10 text-[#777D76]">
                  <th className="py-2">Row</th>
                  <th className="py-2">Travellers</th>
                  <th className="py-2">Arrival</th>
                  <th className="py-2">Departure</th>
                  <th className="py-2">From / to</th>
                  <th className="py-2">Duplicate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#183C32]/8">
                {preview.rows?.map((r: Row) => (
                  <tr key={r.rowNumber}>
                    <td className="py-2">{r.rowNumber}</td>
                    <td className="py-2">{r.travellerCount ?? '—'}</td>
                    <td className="py-2">{r.arrivalDate ?? '—'}</td>
                    <td className="py-2">{r.departureDate ?? '—'}</td>
                    <td className="py-2">
                      {r.travelFrom || '—'} → {r.travelTo || '—'}
                    </td>
                    <td className="py-2">{r.duplicateOfRow ?? 'No'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {result && (
        <p role="status" className="rounded-xl bg-[#EBF2EC] px-4 py-3 text-xs text-[#183C32]">
          Import completed: {result.rowsImported} imported · {result.rowsSkipped} skipped · {result.rowsFailed} invalid.
        </p>
      )}

      <section className="rounded-2xl border border-[#183C32]/10 bg-[#FFFFFF] p-6 space-y-3">
        <h2 className="font-serif text-xl text-[#183C32]">Recent import batches</h2>
        {batches.loading ? (
          <AdminLoading />
        ) : batches.error ? (
          <AdminError message={batches.error} />
        ) : batches.data?.length ? (
          batches.data.map((b) => (
            <div key={b.id} className="flex items-center justify-between border-b border-[#183C32]/8 py-2 text-xs">
              <span>
                <strong>{b.status}</strong> · {b.rowsImported} imported · {new Date(b.createdAt).toLocaleString()}
              </span>
              {b.status !== 'REVERTED' && (
                <button
                  type="button"
                  className="underline text-[#B77B5B] cursor-pointer"
                  onClick={async () => {
                    try {
                      await api(`/admin/imports/${b.id}/revert`, { method: 'POST' });
                      window.location.reload();
                    } catch (x) {
                      setError((x as Error).message);
                    }
                  }}
                >
                  Revert batch
                </button>
              )}
            </div>
          ))
        ) : (
          <AdminEmpty>No import batches</AdminEmpty>
        )}
      </section>
    </div>
  );
}

function AdminMarketing() {
  const { data, error, loading } = useAdminList('/admin/marketing-sources');
  const [feedback, setFeedback] = useState('');

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const name = String(f.get('name'));
    try {
      await api('/admin/marketing-sources', {
        method: 'POST',
        body: JSON.stringify({
          name,
          slug: name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
          isActive: true,
        }),
      });
      setFeedback('Marketing source added.');
      window.location.reload();
    } catch (x) {
      setFeedback((x as Error).message);
    }
  }

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[#183C32]/10 bg-[#FFFFFF] p-6 space-y-4">
        <h2 className="font-serif text-xl text-[#183C32]">Add marketing source</h2>
        <form className="space-y-4" onSubmit={submit}>
          <AdminField label="Source name" name="name" required />
          <AdminButton>Add source</AdminButton>
          {feedback && <p role="status" className="text-xs">{feedback}</p>}
        </form>
      </section>
      <section className="rounded-2xl border border-[#183C32]/10 bg-[#FFFFFF] p-6 space-y-2">
        <h2 className="font-serif text-xl text-[#183C32]">Configured sources</h2>
        {loading ? (
          <AdminLoading />
        ) : error ? (
          <AdminError message={error} />
        ) : data?.length ? (
          data.map((x) => (
            <p key={x.id} className="text-xs">
              {x.name} · {x.isActive ? 'Active' : 'Inactive'}
            </p>
          ))
        ) : (
          <AdminEmpty>No marketing sources configured</AdminEmpty>
        )}
      </section>
    </div>
  );
}

function AdminUsers() {
  const { data, error, loading } = useAdminList('/admin/admins');
  const [feedback, setFeedback] = useState('');

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    try {
      await api('/admin/admins', {
        method: 'POST',
        body: JSON.stringify({ email: f.get('email'), password: f.get('password'), role: f.get('role') }),
      });
      setFeedback('Administrator account created.');
      window.location.reload();
    } catch (x) {
      setFeedback((x as Error).message);
    }
  }

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[#183C32]/10 bg-[#FFFFFF] p-6 space-y-4">
        <h2 className="font-serif text-xl text-[#183C32]">Create staff account</h2>
        <form className="space-y-4" onSubmit={submit}>
          <AdminField label="Email" name="email" type="email" required />
          <AdminField label="Temporary password (12+ characters)" name="password" type="password" minLength={12} required />
          <label className="flex flex-col gap-1.5 text-xs font-medium text-[#777D76]">
            <span>Role</span>
            <select name="role" className="h-10 rounded-xl border border-[#183C32]/15 bg-[#F8F7F2] px-3 text-sm">
              <option>STAFF</option>
              <option>MANAGER</option>
              <option>SUPER_ADMIN</option>
            </select>
          </label>
          <AdminButton>Create account</AdminButton>
          {feedback && <p role="status" className="text-xs">{feedback}</p>}
        </form>
      </section>

      <section className="rounded-2xl border border-[#183C32]/10 bg-[#FFFFFF] p-6 space-y-2">
        <h2 className="font-serif text-xl text-[#183C32]">Administrator accounts</h2>
        {loading ? (
          <AdminLoading />
        ) : error ? (
          <AdminError message={error} />
        ) : data?.length ? (
          data.map((x) => (
            <p key={x.id} className="text-xs">
              {x.email} · {x.role} · {x.isActive ? 'Active' : 'Disabled'}
            </p>
          ))
        ) : (
          <AdminEmpty>No administrator records</AdminEmpty>
        )}
      </section>
    </div>
  );
}

function AdminPricing() {
  const rates = useAdminList('/admin/pricing/seasonal');
  const history = useAdminList('/admin/pricing/history');
  const roomTypes = useAdminList('/rooms');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submitSeasonal(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError('');
    setMessage('');
    const f = new FormData(e.currentTarget);
    try {
      await api('/admin/pricing/seasonal', {
        method: 'POST',
        body: JSON.stringify({
          name: f.get('name'),
          season: f.get('season'),
          roomTypeId: f.get('roomTypeId') || null,
          dayType: f.get('dayType'),
          amount: Number(f.get('amount')),
          currency: 'INR',
          validFrom: f.get('validFrom'),
          validTo: f.get('validTo'),
          isPublished: f.get('isPublished') === 'on',
          isActive: true,
          extraCharges: [],
        }),
      });
      setMessage('Tariff saved.');
      window.location.reload();
    } catch (x) {
      setError((x as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function submitHistory(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    const f = new FormData(e.currentTarget);
    try {
      await api('/admin/pricing/history', {
        method: 'POST',
        body: JSON.stringify({
          name: f.get('name'),
          season: f.get('season'),
          roomTypeId: f.get('roomTypeId') || null,
          dayType: f.get('dayType'),
          amount: Number(f.get('amount')),
          currency: 'INR',
          effectiveFrom: f.get('effectiveFrom'),
          effectiveTo: f.get('effectiveTo') || null,
          isPublished: f.get('isPublished') === 'on',
        }),
      });
      window.location.reload();
    } catch (x) {
      setError((x as Error).message);
    }
  }

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[#183C32]/10 bg-[#FFFFFF] p-6 space-y-4">
        <h2 className="font-serif text-xl text-[#183C32]">Add owner-approved seasonal tariff</h2>
        <form className="space-y-4" onSubmit={submitSeasonal}>
          <div className="grid gap-4 sm:grid-cols-3">
            <AdminField label="Tariff name" name="name" required />
            <AdminField label="Season" name="season" required />
            <label className="flex flex-col gap-1.5 text-xs font-medium text-[#777D76]">
              <span>Room category</span>
              <select name="roomTypeId" className="h-10 rounded-xl border border-[#183C32]/15 bg-[#F8F7F2] px-3 text-sm">
                <option value="">All categories</option>
                {roomTypes.data?.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="grid gap-4 sm:grid-cols-4">
            <label className="flex flex-col gap-1.5 text-xs font-medium text-[#777D76]">
              <span>Day type</span>
              <select name="dayType" className="h-10 rounded-xl border border-[#183C32]/15 bg-[#F8F7F2] px-3 text-sm">
                <option>ANY</option>
                <option>WEEKDAY</option>
                <option>WEEKEND</option>
              </select>
            </label>
            <AdminField label="Amount (INR)" name="amount" type="number" min="0" step="0.01" required />
            <AdminField label="Effective from" name="validFrom" type="date" required />
            <AdminField label="Effective to" name="validTo" type="date" required />
          </div>
          <label className="flex items-center gap-2 text-xs text-[#777D76]">
            <input type="checkbox" name="isPublished" />
            <span>Publish on the public website</span>
          </label>
          <AdminButton disabled={busy}>{busy ? 'Saving…' : 'Save tariff'}</AdminButton>
          {message && <p role="status" className="text-xs text-[#183C32]">{message}</p>}
          {error && <AdminError message={error} />}
        </form>
      </section>

      <section className="rounded-2xl border border-[#183C32]/10 bg-[#FFFFFF] p-6 space-y-4">
        <h2 className="font-serif text-xl text-[#183C32]">Current and scheduled tariffs</h2>
        {rates.loading ? (
          <AdminLoading />
        ) : rates.error ? (
          <AdminError message={rates.error} />
        ) : rates.data?.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[540px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#183C32]/10 text-[#777D76]">
                  <th className="py-3">Name</th>
                  <th className="py-3">Room type</th>
                  <th className="py-3">Season / day</th>
                  <th className="py-3">Amount</th>
                  <th className="py-3">Dates</th>
                  <th className="py-3">Published</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#183C32]/8">
                {rates.data.map((r) => (
                  <tr key={r.id}>
                    <td className="py-3 font-medium">{r.name}</td>
                    <td className="py-3">{r.roomType?.name || 'All'}</td>
                    <td className="py-3">
                      {r.season} / {r.dayType}
                    </td>
                    <td className="py-3">
                      {r.currency} {r.amount}
                    </td>
                    <td className="py-3">
                      {String(r.validFrom).slice(0, 10)}–{String(r.validTo).slice(0, 10)}
                    </td>
                    <td className="py-3">{r.isPublished ? 'Yes' : 'No'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <AdminEmpty>No tariff records yet</AdminEmpty>
        )}
      </section>

      <section className="rounded-2xl border border-[#183C32]/10 bg-[#FFFFFF] p-6 space-y-4">
        <h2 className="font-serif text-xl text-[#183C32]">Add historical tariff</h2>
        <form className="space-y-4" onSubmit={submitHistory}>
          <div className="grid gap-4 sm:grid-cols-3">
            <AdminField label="Tariff name" name="name" required />
            <AdminField label="Season" name="season" required />
            <AdminField label="Amount (INR)" name="amount" type="number" min="0" step="0.01" required />
          </div>
          <div className="grid gap-4 sm:grid-cols-4">
            <label className="flex flex-col gap-1.5 text-xs font-medium text-[#777D76]">
              <span>Room category</span>
              <select name="roomTypeId" className="h-10 rounded-xl border border-[#183C32]/15 bg-[#F8F7F2] px-3 text-sm">
                <option value="">All categories</option>
                {roomTypes.data?.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1.5 text-xs font-medium text-[#777D76]">
              <span>Day type</span>
              <select name="dayType" className="h-10 rounded-xl border border-[#183C32]/15 bg-[#F8F7F2] px-3 text-sm">
                <option>ANY</option>
                <option>WEEKDAY</option>
                <option>WEEKEND</option>
              </select>
            </label>
            <AdminField label="Effective from" name="effectiveFrom" type="date" required />
            <AdminField label="Effective to" name="effectiveTo" type="date" />
          </div>
          <label className="flex items-center gap-2 text-xs text-[#777D76]">
            <input type="checkbox" name="isPublished" />
            <span>Publish history on public price page</span>
          </label>
          <AdminButton>Save historical rate</AdminButton>
        </form>
        {history.data?.length ? (
          <div className="pt-3 space-y-1 text-xs text-[#777D76]">
            {history.data.map((r) => (
              <p key={r.id}>
                {r.name} · {r.currency} {r.amount} · {String(r.effectiveFrom).slice(0, 10)}–
                {r.effectiveTo ? String(r.effectiveTo).slice(0, 10) : 'current'}
              </p>
            ))}
          </div>
        ) : null}
      </section>
    </div>
  );
}
