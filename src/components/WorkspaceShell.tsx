'use client';

import {
  BarChart3,
  Building2,
  FileText,
  FolderKanban,
  LayoutDashboard,
  Layers,
  Loader2,
  LogOut,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  QrCode,
  ShieldCheck,
  Sparkles,
  Sun,
  Tag,
  Undo2,
  User,
  Users,
  X,
} from 'lucide-react';
import { AnimatePresence, LazyMotion, domAnimation, m, useReducedMotion } from 'motion/react';
import { useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '../context/AuthContext.tsx';
import { apiFetch } from '../lib/api.ts';
import { setAppTheme, useAppTheme } from '../lib/appTheme.ts';

interface NavItem {
  label: string;
  to: string;
  icon: typeof LayoutDashboard;
  iconColor: string;
}

const CUSTOMER_NAV: NavItem[] = [
  { label: 'Overview', to: '/dashboard', icon: LayoutDashboard, iconColor: 'text-[#A9B2FF]' },
  { label: 'Shop Page', to: '/dashboard/business', icon: Building2, iconColor: 'text-[#68EF3F]' },
  { label: 'My QR Codes', to: '/dashboard/qr-codes', icon: QrCode, iconColor: 'text-[#68EF3F]' },
  { label: 'Analytics', to: '/dashboard/analytics', icon: BarChart3, iconColor: 'text-[#58B58C]' },
  { label: 'Profile', to: '/dashboard/profile', icon: User, iconColor: 'text-white/70' },
];

const ADMIN_NAV: NavItem[] = [
  { label: 'Overview', to: '/admin', icon: LayoutDashboard, iconColor: 'text-[#68EF3F]' },
  { label: 'Businesses', to: '/admin/businesses', icon: Building2, iconColor: 'text-[#68EF3F]' },
  { label: 'Categories & Tags', to: '/admin/categories', icon: Tag, iconColor: 'text-[#FFB37A]' },
  { label: 'AI Operations', to: '/admin/ai-ops', icon: Sparkles, iconColor: 'text-[#68EF3F]' },
  { label: 'QR Boxes', to: '/admin/qr-codes', icon: QrCode, iconColor: 'text-[#68EF3F]' },
  { label: 'Batches & Export', to: '/admin/batches', icon: Layers, iconColor: 'text-[#A9B2FF]' },
  { label: 'Analytics', to: '/admin/analytics', icon: BarChart3, iconColor: 'text-[#58B58C]' },
  { label: 'Users', to: '/admin/users', icon: Users, iconColor: 'text-white/75' },
  { label: 'Print Templates', to: '/admin/templates', icon: FolderKanban, iconColor: 'text-[#FFB37A]' },
  { label: 'Audit Logs', to: '/admin/audit-logs', icon: FileText, iconColor: 'text-white/60' },
  { label: 'Profile', to: '/admin/profile', icon: User, iconColor: 'text-white/70' },
];

const SIDEBAR_STORAGE_KEY = 'folioqr:sidebar-collapsed';

export function WorkspaceShell(props: {
  mode: 'customer' | 'admin';
  breadcrumb: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  const { mode, breadcrumb, action, children } = props;
  const { profile, logout, impersonating } = useAuth();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [returningToAdmin, setReturningToAdmin] = useState(false);
  const reduceMotion = useReducedMotion() ?? false;

  const navItems = mode === 'admin' ? ADMIN_NAV : CUSTOMER_NAV;
  const theme = useAppTheme();

  // Desktop sidebar can shrink to an icon rail; the choice is remembered.
  const [collapsed, setCollapsed] = useState(false);
  useEffect(() => {
    try {
      setCollapsed(window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === '1');
    } catch {
      // Storage unavailable: keep it expanded
    }
  }, []);
  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(SIDEBAR_STORAGE_KEY, next ? '1' : '0');
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const stopImpersonating = async () => {
    setReturningToAdmin(true);
    try {
      await apiFetch('/api/admin/impersonation/stop', { method: 'POST' });
    } finally {
      window.location.assign('/admin');
    }
  };

  const accountName = profile?.displayName || profile?.email || 'Account';
  const avatar = profile?.avatarUrl ? (
    <img src={profile.avatarUrl} alt="" className="size-8 rounded-full object-cover shrink-0" />
  ) : (
    <span
      aria-hidden="true"
      className="grid size-8 shrink-0 place-items-center rounded-full bg-white/[0.10] text-xs font-semibold text-white"
    >
      {accountName.trim().charAt(0).toUpperCase() || '?'}
    </span>
  );


  const renderNavLinks = (layoutPrefix: string, iconsOnly = false) => (
    <nav className={`space-y-1 py-4 ${iconsOnly ? 'px-2.5' : 'px-3'}`} aria-label="Workspace navigation">
      {navItems.map((item) => {
        const Icon = item.icon;
        const active =
          item.to === '/admin' || item.to === '/dashboard'
            ? pathname === item.to
            : pathname.startsWith(item.to);
        return (
          <Link
            key={item.to}
            href={item.to}
            onClick={() => setMobileMenuOpen(false)}
            title={iconsOnly ? item.label : undefined}
            aria-label={iconsOnly ? item.label : undefined}
            aria-current={active ? 'page' : undefined}
            className={`relative flex items-center gap-2.5 py-2.5 text-sm font-medium rounded-xl transition-colors whitespace-nowrap ${
              iconsOnly ? 'justify-center px-0' : 'px-3.5'
            } ${
              active
                ? 'text-[#0B0B0C] font-semibold'
                : 'text-white/65 hover:text-white hover:bg-white/[0.06]'
            }`}
          >
            {active && (
              <m.span
                layoutId={reduceMotion ? undefined : `${layoutPrefix}-active-nav`}
                transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                className="absolute inset-0 rounded-xl bg-[#68EF3F]"
              />
            )}
            <Icon
              className={`relative z-10 w-4 h-4 shrink-0 ${active ? 'text-[#0B0B0C]' : item.iconColor}`}
              aria-hidden="true"
            />
            {!iconsOnly && <span className="relative z-10">{item.label}</span>}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <LazyMotion features={domAnimation}>
      <div className="min-h-screen flex bg-black text-white">
        {/* Desktop Sidebar */}
        <aside
          className={`hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 bg-[#070709] border-r border-white/[0.12] transition-[width] duration-200 motion-reduce:transition-none ${
            collapsed ? 'lg:w-[72px]' : 'lg:w-64'
          }`}
        >
          <div
            className={`h-16 flex items-center border-b border-white/[0.12] ${
              collapsed ? 'justify-center px-2' : 'justify-between px-5'
            }`}
          >
            <Link
              href="/"
              aria-label={collapsed ? 'FolioQR home' : undefined}
              className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-white whitespace-nowrap"
            >
              <span className="grid size-7 place-items-center rounded-lg bg-[#68EF3F] text-[#0B0B0C]">
                <QrCode className="size-4" aria-hidden="true" />
              </span>
              {!collapsed && <span>FolioQR</span>}
            </Link>
            {!collapsed && (
              <span className="px-2 py-0.5 rounded-md bg-white/[0.08] border border-white/[0.12] font-mono text-[11px] font-medium text-white/70">
                {mode === 'admin' ? 'Admin' : 'Studio'}
              </span>
            )}
          </div>

          <div className="flex-1 overflow-y-auto overflow-x-hidden">{renderNavLinks('desktop', collapsed)}</div>

          <div className={`border-t border-white/[0.12] space-y-2 bg-[#0B0B0E] ${collapsed ? 'p-2.5' : 'p-4'}`}>
            {/* Admins reach the console again from the customer dashboard, not the other way */}
            {mode === 'customer' && profile?.role === 'admin' && (
              <Link
                href="/admin"
                title={collapsed ? 'Admin Console' : undefined}
                aria-label={collapsed ? 'Admin Console' : undefined}
                className={`flex items-center gap-2 py-2 text-xs font-medium text-[#68EF3F] bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.12] rounded-xl transition-colors whitespace-nowrap ${
                  collapsed ? 'justify-center px-0' : 'px-3'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                {!collapsed && <span>Admin Console</span>}
              </Link>
            )}
            <div
              className={`flex items-center gap-2.5 ${collapsed ? 'justify-center' : 'px-1'}`}
              title={collapsed ? accountName : undefined}
            >
              {avatar}
              {!collapsed && (
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-white truncate">{accountName}</div>
                  <div className="text-xs text-white/50 truncate">{profile?.email}</div>
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={logout}
              title={collapsed ? 'Sign Out' : undefined}
              aria-label={collapsed ? 'Sign Out' : undefined}
              className={`w-full flex items-center gap-2 py-2 text-xs font-medium text-white/70 hover:text-[#FF77B4] hover:bg-white/[0.06] rounded-xl transition-colors whitespace-nowrap ${
                collapsed ? 'justify-center px-0' : 'px-3'
              }`}
            >
              <LogOut className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              {!collapsed && <span>Sign Out</span>}
            </button>
          </div>
        </aside>

        {/* Mobile Drawer */}
        <AnimatePresence>
        {mobileMenuOpen && (
          <div key="mobile-drawer" className="fixed inset-0 z-50 lg:hidden flex">
            <m.div
              key="drawer-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.2 }}
              className="fixed inset-0 bg-black/75 backdrop-blur-xs"
              onClick={() => setMobileMenuOpen(false)}
            />
            <m.aside
              key="drawer-panel"
              initial={{ x: reduceMotion ? 0 : '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: reduceMotion ? 0 : '-100%' }}
              transition={{ duration: reduceMotion ? 0 : 0.26, ease: [0.22, 1, 0.36, 1] }}
              className="relative w-64 max-w-full bg-[#070709] h-full flex flex-col border-r border-white/[0.12] z-10"
            >
              <div className="h-16 px-5 flex items-center justify-between border-b border-white/[0.12]">
                <Link href="/" className="flex items-center gap-2 text-lg font-bold tracking-tight text-white">
                  <span className="grid size-7 place-items-center rounded-lg bg-[#68EF3F] text-[#0B0B0C]">
                    <QrCode className="size-4" aria-hidden="true" />
                  </span>
                  <span>FolioQR</span>
                </Link>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="p-1 text-white/60 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto">{renderNavLinks('mobile')}</div>
              <div className="p-4 border-t border-white/[0.12]">
                <button
                  type="button"
                  onClick={logout}
                  className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-white/75 hover:bg-white/[0.06] hover:text-[#FF77B4] rounded-xl"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            </m.aside>
          </div>
        )}
        </AnimatePresence>

        {/* Main Content */}
        <div
          className={`flex-1 flex flex-col min-w-0 transition-[padding] duration-200 motion-reduce:transition-none ${
            collapsed ? 'lg:pl-[72px]' : 'lg:pl-64'
          }`}
        >
          <header className="h-16 bg-black/90 backdrop-blur-md border-b border-white/[0.12] px-4 sm:px-8 flex items-center justify-between gap-4 sticky top-0 z-20">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                className="lg:hidden p-2 text-white/70 hover:text-white rounded-lg hover:bg-white/[0.08]"
              >
                <Menu className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={toggleCollapsed}
                aria-expanded={!collapsed}
                aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                className="hidden lg:inline-flex p-2 -ml-2 text-white/70 hover:text-white rounded-lg hover:bg-white/[0.08] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#68EF3F]"
              >
                {collapsed ? (
                  <PanelLeftOpen className="w-[18px] h-[18px]" aria-hidden="true" />
                ) : (
                  <PanelLeftClose className="w-[18px] h-[18px]" aria-hidden="true" />
                )}
              </button>
              <div className="text-sm font-medium text-white/75 truncate">{breadcrumb}</div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {action}
              <button
                type="button"
                onClick={() => setAppTheme(theme === 'light' ? 'dark' : 'light')}
                aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
                title={theme === 'light' ? 'Dark mode' : 'Light mode'}
                className="inline-flex p-2 text-white/70 hover:text-white rounded-lg hover:bg-white/[0.08] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#68EF3F]"
              >
                {theme === 'light' ? (
                  <Moon className="w-[18px] h-[18px]" aria-hidden="true" />
                ) : (
                  <Sun className="w-[18px] h-[18px]" aria-hidden="true" />
                )}
              </button>
            </div>
          </header>

          {mode === 'customer' && impersonating && (
            <div className="bg-[#FFB37A]/10 border-b border-[#FFB37A]/40 px-4 sm:px-8 py-2 flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs text-[#FFB37A]">
                Viewing the dashboard as <span className="font-semibold">{profile?.email}</span>. Changes here apply to that account.
              </p>
              <button
                type="button"
                onClick={stopImpersonating}
                disabled={returningToAdmin}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0B0B0C] bg-[#FFB37A] hover:bg-[#FF9E5C] disabled:opacity-60 rounded-lg transition-colors shrink-0"
              >
                {returningToAdmin ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Undo2 className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                Return to admin
              </button>
            </div>
          )}

          <main className="flex-1 p-4 sm:p-8 w-full">{children}</main>
        </div>
      </div>
    </LazyMotion>
  );
}
