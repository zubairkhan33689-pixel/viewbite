'use client';
import { useState, useEffect } from 'react';
import { restaurantAPI, analyticsAPI } from '@/lib/api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid } from 'recharts';
import { Scan, Eye, TrendingUp, UtensilsCrossed, ArrowUp, Star, Clock } from 'lucide-react';
import Link from 'next/link';
import toast from 'react-hot-toast';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div className="glass-card p-3 text-xs">
        <p className="text-slate-400 mb-1">{label}</p>
        {payload.map(p => (
          <p key={p.name} style={{ color: p.color }}>{p.name}: {p.value}</p>
        ))}
      </div>
    );
  }
  return null;
};

export default function DashboardPage() {
  const [restaurant, setRestaurant] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('7d');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [restRes] = await Promise.all([restaurantAPI.getMy()]);
        setRestaurant(restRes.data.restaurant);
        if (restRes.data.restaurant?._id) {
          try {
            const anaRes = await analyticsAPI.get(restRes.data.restaurant._id, { period });
            setAnalytics(anaRes.data);
          } catch { /* analytics may be empty for new restaurants */ }
        }
      } catch (err) {
        toast.error('Failed to load dashboard data.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [period]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <div key={i} className="stat-card h-28 shimmer" />)}
        </div>
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="glass-card h-64 shimmer" />
          <div className="glass-card h-64 shimmer" />
        </div>
      </div>
    );
  }

  const stats = [
    { label: 'Total QR Scans', value: restaurant?.totalScans || 0, icon: Scan, color: '#6366f1', change: '+12%' },
    { label: 'Period Scans', value: analytics?.summary?.periodScans || 0, icon: TrendingUp, color: '#8b5cf6', change: '+8%' },
    { label: 'AR Views', value: analytics?.summary?.arViews || 0, icon: Eye, color: '#a855f7', change: '+25%' },
    { label: 'Menu Views', value: analytics?.summary?.menuViews || 0, icon: UtensilsCrossed, color: '#ec4899', change: '+5%' },
  ];

  const chartData = analytics?.chartData?.length > 0 ? analytics.chartData : [
    { date: 'Mon', scans: 0, arViews: 0 },
    { date: 'Tue', scans: 0, arViews: 0 },
    { date: 'Wed', scans: 0, arViews: 0 },
    { date: 'Thu', scans: 0, arViews: 0 },
    { date: 'Fri', scans: 0, arViews: 0 },
    { date: 'Sat', scans: 0, arViews: 0 },
    { date: 'Sun', scans: 0, arViews: 0 },
  ];

  return (
    <div className="space-y-6">
      {/* Restaurant status banner */}
      {restaurant && !restaurant.isApproved && (
        <div className="rounded-xl p-4 flex items-center gap-3 text-sm"
          style={{ background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.3)' }}>
          <Clock className="w-5 h-5 text-yellow-400 flex-shrink-0" />
          <div>
            <span className="font-semibold text-yellow-400">Pending Approval — </span>
            <span className="text-slate-300">Your restaurant is under review. You can set up your menu while you wait.</span>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h2 className="section-title">
            {restaurant?.name || 'Your Restaurant'} 🍽️
          </h2>
          <p className="section-description mt-1">Here's your performance overview</p>
        </div>
        <div className="flex gap-2">
          {['7d', '30d', '90d'].map(p => (
            <button key={p} onClick={() => setPeriod(p)}
              className="px-4 py-2 rounded-lg text-sm font-semibold transition-all"
              style={{
                background: period === p ? '#eef2ff' : 'rgba(255,255,255,0.85)',
                color: period === p ? '#4338ca' : '#475569',
                border: `1px solid ${period === p ? '#c7d2fe' : 'rgba(148,163,184,0.2)'}`,
              }}>
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon: Icon, color, change }) => (
          <div key={label} className="stat-card">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{ background: `${color}15`, border: `1px solid ${color}25` }}>
                <Icon className="w-5 h-5" style={{ color }} />
              </div>
              <span className="flex items-center gap-1 text-xs font-semibold text-emerald-500">
                <ArrowUp className="w-3 h-3" />{change}
              </span>
            </div>
            <div className="text-2xl font-bold font-display text-slate-900">{value.toLocaleString()}</div>
            <div className="text-xs text-slate-500 mt-1">{label}</div>
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Line chart */}
        <div className="glass-card p-6">
          <h3 className="text-base font-semibold text-slate-900 mb-5">Scan Trends</h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 11 }} />
              <YAxis tick={{ fill: '#64748b', fontSize: 11 }} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="scans" stroke="#6366f1" strokeWidth={2} dot={false} name="Scans" />
              <Line type="monotone" dataKey="arViews" stroke="#a855f7" strokeWidth={2} dot={false} name="AR Views" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Top items */}
        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-base font-semibold text-slate-900">Top Menu Items</h3>
            <Link href="/dashboard/menu" className="text-xs text-indigo-500 hover:text-indigo-600">View all →</Link>
          </div>
          {analytics?.topItems?.length > 0 ? (
            <div className="space-y-3">
              {analytics.topItems.map((item, i) => (
                <div key={item._id} className="flex items-center gap-3 p-3 rounded-xl transition-all"
                  style={{ background: 'rgba(255,255,255,0.03)' }}>
                  <span className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold"
                    style={{ background: i === 0 ? 'rgba(245,158,11,0.2)' : 'rgba(99,102,241,0.15)', color: i === 0 ? '#fbbf24' : '#818cf8' }}>
                    {i + 1}
                  </span>
                  {item.image && <img src={item.image} alt={item.name} className="w-10 h-10 rounded-lg object-cover" />}
                  {!item.image && <div className="w-10 h-10 rounded-lg flex items-center justify-center text-lg" style={{ background: 'rgba(99,102,241,0.1)' }}>🍽️</div>}
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-slate-900 truncate">{item.name}</div>
                    <div className="text-xs text-slate-500">{item.viewCount || 0} views</div>
                  </div>
                  <div className="text-sm font-bold text-indigo-400">${item.price}</div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-40 text-center">
              <div className="text-4xl mb-3">🍽️</div>
              <p className="text-slate-400 text-sm">No menu items yet.</p>
              <Link href="/dashboard/menu" className="mt-3 btn-primary text-xs px-4 py-2">Add Menu Items</Link>
            </div>
          )}
        </div>
      </div>

      {/* Quick actions */}
      <div className="grid md:grid-cols-3 gap-4">
        {[
          { href: '/dashboard/menu', label: 'Manage Menu', icon: '🍽️', desc: 'Add, edit or remove items', color: '#6366f1' },
          { href: '/dashboard/qr', label: 'Get QR Code', icon: '📱', desc: 'Download your AR QR code', color: '#8b5cf6' },
          { href: '/dashboard/analytics', label: 'View Analytics', icon: '📊', desc: 'Detailed insights & reports', color: '#a855f7' },
        ].map(({ href, label, icon, desc, color }) => (
          <Link key={href} href={href} className="glass-card glass-card-hover p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0"
              style={{ background: `${color}15`, border: `1px solid ${color}25` }}>
              {icon}
            </div>
            <div>
              <div className="font-semibold text-slate-900 text-sm">{label}</div>
              <div className="text-xs text-slate-500">{desc}</div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
