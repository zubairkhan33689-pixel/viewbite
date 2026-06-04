'use client';
import { useState, useEffect } from 'react';
import { adminAPI } from '@/lib/api';
import { Store, Users, TrendingUp, Scan, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import Link from 'next/link';

export default function AdminPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await adminAPI.getAnalytics();
        setStats(res.data.stats);
      } catch { } finally { setLoading(false); }
    };
    fetch();
  }, []);

  const statCards = [
    { label: 'Total Restaurants', value: stats?.totalRestaurants || 0, icon: Store, color: '#6366f1' },
    { label: 'Approved', value: stats?.approvedRestaurants || 0, icon: CheckCircle, color: '#10b981' },
    { label: 'Pending Review', value: stats?.pendingApproval || 0, icon: Clock, color: '#f59e0b' },
    { label: 'Total Menu Items', value: stats?.totalMenuItems || 0, icon: TrendingUp, color: '#a855f7' },
    { label: 'Total QR Scans', value: stats?.totalScans || 0, icon: Scan, color: '#ec4899' },
    { label: 'Registered Users', value: '—', icon: Users, color: '#06b6d4' },
  ];

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h2 className="section-title">Platform Overview</h2>
        <p className="section-description">Key admin metrics and shortcuts for managing restaurants, users, and support.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {statCards.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="stat-card">
            <div className="w-11 h-11 rounded-2xl flex items-center justify-center mb-4" style={{ background: `${color}15`, border: `1px solid ${color}25` }}>
              <Icon className="w-5 h-5" style={{ color }} />
            </div>
            <div className="text-3xl font-bold font-display text-slate-900">{loading ? '—' : value.toLocaleString()}</div>
            <div className="text-sm text-slate-500 mt-2">{label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {[
          { href: '/admin/restaurants', label: 'Manage Restaurants', icon: '🏪', desc: 'Approve & feature restaurants', color: '#6366f1' },
          { href: '/admin/users', label: 'Manage Users', icon: '👥', desc: 'View & manage all users', color: '#8b5cf6' },
          { href: '/admin/tickets', label: 'Support Tickets', icon: '🎫', desc: 'Handle support requests', color: '#ec4899' },
        ].map(({ href, label, icon, desc, color }) => (
          <Link key={href} href={href} className="glass-card glass-card-hover p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl" style={{ background: `${color}15`, border: `1px solid ${color}25` }}>{icon}</div>
            <div>
              <div className="font-semibold text-slate-900 text-sm">{label}</div>
              <div className="text-xs text-slate-500 mt-1">{desc}</div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
