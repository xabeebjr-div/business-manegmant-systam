import { useState, type ReactNode } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

type IconName = 'dashboard' | 'customers' | 'products' | 'orders' | 'reports' | 'settings';

const links: { to: string; label: string; icon: IconName }[] = [
  { to: '/dashboard', label: 'Dashboard', icon: 'dashboard' },
  { to: '/customers', label: 'Customers', icon: 'customers' },
  { to: '/products', label: 'Products', icon: 'products' },
  { to: '/orders', label: 'Orders', icon: 'orders' },
  { to: '/reports', label: 'Reports', icon: 'reports' },
];

function Icon({ name, className = '' }: { name: IconName | 'menu' | 'close' | 'logout'; className?: string }) {
  const paths: Record<typeof name, ReactNode> = {
    dashboard: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="5" rx="1.5" /><rect x="14" y="12" width="7" height="9" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /></>,
    customers: <><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="10" cy="7" r="4" /><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></>,
    products: <><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="m3 12 9 5 9-5M3 16l9 5 9-5" /></>,
    orders: <><path d="M5 4h14l1 17H4L5 4Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2M8 12h8" /></>,
    reports: <><path d="M4 19V5M4 19h17" /><path d="m7 15 4-4 3 2 6-7" /></>,
    settings: <><circle cx="12" cy="12" r="3" /><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.5.9l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.5-.9l-1.7.7-1.4-2.4 1.4-1.1a7 7 0 0 1 0-1.8l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.5-.9l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.5.9l1.7-.7 1.4 2.4-1.4 1.1a7 7 0 0 1 0 1.7Z" transform="translate(-1 -1)" /></>,
    menu: <><path d="M4 7h16M4 12h16M4 17h16" /></>,
    close: <><path d="m6 6 12 12M18 6 6 18" /></>,
    logout: <><path d="M10 17l5-5-5-5M15 12H3" /><path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" /></>,
  };

  return (
    <svg aria-hidden="true" className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      {paths[name]}
    </svg>
  );
}

function Brand() {
  return (
    <div className="flex items-center gap-3 px-5 py-6">
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-400 text-slate-950 shadow-lg shadow-teal-950/20">
        <svg aria-hidden="true" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 21h18M5 21V7l8-4v18M19 21V11l-6-4" />
          <path d="M9 9v.01M9 12v.01M9 15v.01M9 18v.01" />
        </svg>
      </span>
      <div>
        <p className="font-semibold tracking-tight text-white">Mini Business</p>
        <p className="mt-0.5 text-xs text-slate-400">Management workspace</p>
      </div>
    </div>
  );
}

export default function Layout() {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const allLinks = user?.role === 'admin' ? [...links, { to: '/settings', label: 'Settings', icon: 'settings' as const }] : links;
  const initials = user?.name
    ?.split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() ?? 'U';

  const navigation = (
    <nav aria-label="Main" className="space-y-1 px-3">
      <p className="px-3 pb-2 pt-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">Workspace</p>
      {allLinks.map((link) => (
        <NavLink
          key={link.to}
          to={link.to}
          onClick={() => setMenuOpen(false)}
          className={({ isActive }) =>
            `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
              isActive
                ? 'bg-teal-400/15 text-teal-300 shadow-sm shadow-black/10'
                : 'text-slate-400 hover:bg-white/5 hover:text-white'
            }`
          }
        >
          {({ isActive }) => (
            <>
              <Icon name={link.icon} className={`h-[18px] w-[18px] shrink-0 ${isActive ? 'text-teal-300' : 'text-slate-500 group-hover:text-slate-300'}`} />
              {link.label}
              {isActive && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-teal-300" />}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen bg-slate-50 md:flex">
      <aside className="hidden w-64 shrink-0 flex-col bg-slate-950 md:flex">
        <Brand />
        <div className="mt-4 flex-1">{navigation}</div>
        <div className="m-3 rounded-2xl border border-white/10 bg-white/[0.04] p-3">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-teal-400/15 text-xs font-semibold text-teal-300">{initials}</span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-white">{user?.name}</p>
              <p className="mt-0.5 text-xs capitalize text-slate-400">{user?.role} account</p>
            </div>
            <button type="button" className="rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-white" onClick={logout} aria-label="Log out" title="Log out">
              <Icon name="logout" className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
          <div className="flex h-[68px] items-center justify-between px-4 sm:px-6 lg:px-10">
            <div className="flex items-center gap-3">
              <button
                type="button"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 transition hover:bg-slate-50 md:hidden"
                aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen(!menuOpen)}
              >
                <Icon name={menuOpen ? 'close' : 'menu'} className="h-5 w-5" />
              </button>
              <div className="md:hidden">
                <p className="font-semibold tracking-tight text-slate-900">Mini Business</p>
                <p className="text-[11px] text-slate-500">Management workspace</p>
              </div>
              <div className="hidden md:block">
                <p className="text-sm font-semibold text-slate-800">Business workspace</p>
                <p className="text-xs text-slate-500">Everything you need, all in one place</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="hidden text-right sm:block">
                <span className="block text-sm font-medium text-slate-800">{user?.name}</span>
                <span className="block text-xs capitalize text-slate-500">{user?.role}</span>
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-teal-50 text-xs font-semibold text-teal-800 ring-1 ring-teal-100">{initials}</span>
              <button type="button" className="btn btn-secondary !px-3 !py-2 md:hidden" onClick={logout} aria-label="Log out">
                <Icon name="logout" className="h-4 w-4" />
              </button>
            </div>
          </div>
        </header>

        {menuOpen && (
          <div className="fixed inset-0 z-40 md:hidden">
            <button type="button" className="absolute inset-0 bg-slate-950/45" onClick={() => setMenuOpen(false)} aria-label="Close navigation menu" />
            <aside className="relative flex h-full w-[min(84vw,19rem)] flex-col bg-slate-950 shadow-2xl">
              <div className="flex items-center justify-between">
                <Brand />
                <button type="button" className="mr-3 rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white" onClick={() => setMenuOpen(false)} aria-label="Close navigation menu">
                  <Icon name="close" className="h-5 w-5" />
                </button>
              </div>
              <div className="mt-2 flex-1">{navigation}</div>
              <div className="border-t border-white/10 p-4">
                <div className="mb-3 flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-teal-400/15 text-xs font-semibold text-teal-300">{initials}</span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-white">{user?.name}</p>
                    <p className="text-xs capitalize text-slate-400">{user?.role} account</p>
                  </div>
                </div>
                <button type="button" className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm text-slate-300 hover:bg-white/5 hover:text-white" onClick={logout}>
                  <Icon name="logout" className="h-4 w-4" />
                  Log out
                </button>
              </div>
            </aside>
          </div>
        )}

        <main className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 sm:py-8 lg:px-10 lg:py-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
