'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/AuthContext';
import { LayoutDashboard, Store, Users, CreditCard, BarChart3, Ticket, Zap, LogOut, Menu, X, Shield } from 'lucide-react';

const navItems = [
  { href: '/admin', icon: LayoutDashboard, label: 'Overview' },
  { href: '/admin/restaurants', icon: Store, label: 'Restaurants' },
  { href: '/admin/users', icon: Users, label: 'Users' },
  { href: '/admin/subscriptions', icon: CreditCard, label: 'Subscriptions' },
  { href: '/admin/analytics', icon: BarChart3, label: 'Analytics' },
  { href: '/admin/tickets', icon: Ticket, label: 'Support Tickets' },
];

export default function AdminLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout, loading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!loading && (!user || user.role !== 'admin')) router.push('/login');
  }, [user, loading, router]);

  if (loading || !user || user.role !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-dashboard-gradient">
        <div className="w-8 h-8 border-2 border-indigo-500/30 border-t-indigo-500 rounded-full spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dashboard-gradient flex">
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 flex flex-col transition-transform duration-300 lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}
        style={{ background: '#ffffff', borderRight: '1px solid #fecaca' }}>
        <div className="flex items-center justify-between p-5 border-b" style={{ borderColor: '#fecaca' }}>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-red-500 to-orange-600 flex items-center justify-center">
              <Shield className="w-4 h-4 text-white" />
            </div>
            <div>
              <span className="font-bold font-display text-slate-900 text-sm">ViewBite</span>
              <span className="text-xs text-red-600 block -mt-0.5">Admin Panel</span>
            </div>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-slate-400"><X className="w-5 h-5" /></button>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {navItems.map(({ href, icon: Icon, label }) => {
            const active = pathname === href || (href !== '/admin' && pathname.startsWith(href));
            return (
              <Link key={href} href={href} onClick={() => setSidebarOpen(false)}
                className={`sidebar-link ${active ? 'active' : ''}`}
                style={active ? { borderLeft: '3px solid #ef4444', color: '#b91c1c', background: '#fef2f2' } : {}}>
                <Icon className="w-4 h-4" />{label}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t" style={{ borderColor: '#fecaca' }}>
          <div className="px-3 py-2 text-xs text-slate-500">Logged in as admin</div>
          <button onClick={logout} className="sidebar-link w-full text-red-600 hover:bg-red-50/50">
            <LogOut className="w-4 h-4" />Sign Out
          </button>
        </div>
      </aside>

      {sidebarOpen && <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={() => setSidebarOpen(false)} />}

      <div className="flex-1 lg:ml-64 flex flex-col">
        <header className="sticky top-0 z-30 px-6 py-4 flex items-center gap-4"
          style={{ background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(20px)', borderBottom: '1px solid #fecaca' }}>
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden text-slate-500 hover:text-slate-700"><Menu className="w-6 h-6" /></button>
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-red-600" />
            <h1 className="text-slate-900 font-bold">
              {navItems.find(n => n.href === pathname || (n.href !== '/admin' && pathname.startsWith(n.href)))?.label || 'Admin'}
            </h1>
          </div>
          <div className="ml-auto">
            <span className="badge badge-danger text-xs">Admin Access</span>
          </div>
        </header>
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
