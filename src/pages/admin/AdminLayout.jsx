import React, { useState } from 'react';
import { Outlet, useNavigate, useLocation, Link } from 'react-router-dom';
import {
  LayoutDashboard, Package, Layers, ShoppingBag, Users,
  Truck, Settings, ShieldCheck, LogOut, ExternalLink,
  Menu, X, ChevronRight, Store,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const NAV_GROUPS = [
  {
    title: 'Commerce',
    items: [
      { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
      { to: '/admin/orders', label: 'Orders', icon: ShoppingBag },
      { to: '/admin/products', label: 'Products', icon: Package },
      { to: '/admin/inventory', label: 'Inventory', icon: Layers },
    ],
  },
  {
    title: 'Operations',
    items: [
      { to: '/admin/customers', label: 'Customers', icon: Users },
      { to: '/admin/shipping', label: 'Shipping & Regions', icon: Truck },
    ],
  },
  {
    title: 'System',
    items: [
      { to: '/admin/settings', label: 'Store Settings', icon: Settings },
      { to: '/admin/audit-logs', label: 'Audit Logs', icon: ShieldCheck },
    ],
  },
];

const ALL_NAV_ITEMS = NAV_GROUPS.flatMap((g) => g.items);

export const AdminLayout = () => {
  const { user, profile, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [storeOnline, setStoreOnline] = useState(true);

  const handleLogout = async () => {
    await logout();
    toast.info('Logged out from Admin Console');
    navigate('/login');
  };

  const getBreadcrumbTitle = () => {
    const item = ALL_NAV_ITEMS.find((n) =>
      n.end ? location.pathname === n.to : location.pathname.startsWith(n.to) && n.to !== '/admin'
    );
    if (location.pathname === '/admin') return 'Overview';
    return item ? item.label : 'Dashboard';
  };

  const displayName = profile?.full_name || profile?.username || 'Admin';
  const avatarInitial = (displayName.charAt(0) || user?.email?.charAt(0) || 'A').toUpperCase();

  return (
    <div className="min-h-screen bg-[#F5F4F0] flex flex-col lg:flex-row text-charcoal font-sans antialiased">
      {/* ─── Desktop Navigation Sidebar ────────────────────────────────────── */}
      <aside className="hidden lg:flex lg:flex-col lg:sticky lg:top-0 lg:h-screen w-64 bg-[#141513] border-r border-white/10 text-white shrink-0">
        {/* Brand Header */}
        <div className="h-16 flex items-center justify-between px-5 border-b border-white/10 shrink-0">
          <button
            type="button"
            onClick={() => navigate('/admin')}
            className="flex items-center gap-3 text-left"
          >
            <img src="/brand/hilaara-mark-light.svg" alt="HILAARA" className="h-6 w-auto" />
            <div>
              <span className="font-serif tracking-widest text-sm font-semibold uppercase text-white block leading-none">
                HILAARA
              </span>
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#D4A359] font-semibold mt-1 block">
                Commerce Admin
              </span>
            </div>
          </button>
        </div>

        {/* Grouped Navigation Menu */}
        <div className="flex-1 py-5 px-3.5 space-y-6 overflow-y-auto">
          {NAV_GROUPS.map((group) => (
            <div key={group.title} className="space-y-1">
              <div className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/40">
                {group.title}
              </div>
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = item.end
                  ? location.pathname === item.to
                  : location.pathname.startsWith(item.to);
                return (
                  <button
                    key={item.to}
                    type="button"
                    onClick={() => navigate(item.to)}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all text-left ${
                      isActive
                        ? 'bg-[#777B62] text-white shadow-sm'
                        : 'text-white/70 hover:text-white hover:bg-white/[0.07]'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-white/10 space-y-2.5">
          <Link
            to="/"
            target="_blank"
            className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium text-white/80 bg-white/[0.05] hover:bg-white/[0.1] hover:text-white transition"
          >
            <div className="flex items-center gap-2.5">
              <Store className="w-4 h-4 text-[#D4A359]" />
              <span>View Storefront</span>
            </div>
            <ExternalLink className="w-3.5 h-3.5 opacity-60" />
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium text-red-300 hover:text-red-200 bg-red-500/10 hover:bg-red-500/20 transition"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>

          <p className="pt-1 text-center text-[10px] text-white/40">
            Built by{' '}
            <a
              href="https://abdalle-portfolio.netlify.app"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#D4A359] hover:text-white font-semibold transition-colors"
            >
              Abdalle Hussein
            </a>
          </p>
        </div>
      </aside>

      {/* ─── Mobile Header & Responsive Drawer ─────────────────────────────── */}
      <div className="lg:hidden sticky top-0 z-30 bg-[#141513] border-b border-white/10 text-white px-4 h-14 flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigate('/admin')}
          className="flex items-center gap-2.5"
        >
          <img src="/brand/hilaara-mark-light.svg" alt="HILAARA" className="h-5 w-auto" />
          <span className="font-serif tracking-widest text-xs font-semibold uppercase">
            HILAARA Admin
          </span>
        </button>
        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-2 rounded-lg hover:bg-white/10 text-white/85"
          aria-label="Toggle Navigation"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="lg:hidden bg-[#141513] border-b border-white/10 text-white px-4 py-4 space-y-4">
          {NAV_GROUPS.map((group) => (
            <div key={group.title} className="space-y-1">
              <div className="px-2 text-[10px] font-semibold uppercase tracking-wider text-white/40">
                {group.title}
              </div>
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = item.end
                  ? location.pathname === item.to
                  : location.pathname.startsWith(item.to);
                return (
                  <button
                    key={item.to}
                    type="button"
                    onClick={() => {
                      navigate(item.to);
                      setMobileOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition text-left ${
                      isActive ? 'bg-[#777B62] text-white' : 'text-white/75 hover:bg-white/5'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          ))}
          <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs">
            <Link to="/" target="_blank" className="text-[#D4A359] flex items-center gap-1.5 font-medium">
              <Store className="w-3.5 h-3.5" /> View Storefront
            </Link>
            <button type="button" onClick={handleLogout} className="text-red-400 font-medium">
              Sign Out
            </button>
          </div>
        </div>
      )}

      {/* ─── Content Canvas & Top Header Bar ───────────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 sticky top-0 z-20 bg-white/90 backdrop-blur-md border-b border-[#E7E3DA] px-4 sm:px-8 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2 text-xs">
            <span className="text-muted-text font-medium">Admin</span>
            <ChevronRight className="w-3.5 h-3.5 text-muted-text" />
            <span className="font-semibold text-charcoal text-sm">{getBreadcrumbTitle()}</span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setStoreOnline(!storeOnline);
                toast.info(storeOnline ? 'Store switched to Maintenance' : 'Store is Live');
              }}
              className={`hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full text-[11px] font-semibold border transition ${
                storeOnline
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-amber-50 text-amber-700 border-amber-200'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${storeOnline ? 'bg-emerald-500' : 'bg-amber-500'}`} />
              <span>{storeOnline ? 'Store Live' : 'Maintenance'}</span>
            </button>

            <div className="flex items-center gap-2.5 pl-3 border-l border-[#E7E3DA]">
              <div className="w-8 h-8 rounded-full bg-[#141513] text-white flex items-center justify-center text-xs font-bold">
                {avatarInitial}
              </div>
              <div className="hidden md:flex flex-col text-left">
                <span className="text-xs font-semibold text-charcoal leading-tight">
                  {displayName}
                </span>
                <span className="text-[10px] text-muted-text">
                  Administrator
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* Main Routed Content Area */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
