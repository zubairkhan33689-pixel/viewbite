'use client';
import { useState, useEffect } from 'react';
import { analyticsAPI, restaurantAPI } from '@/lib/api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid, PieChart, Pie, Cell, Legend } from 'recharts';
import { TrendingUp, Scan, Eye, UtensilsCrossed } from 'lucide-react';

const COLORS = ['#6366f1', '#8b5cf6', '#a855f7', '#ec4899', '#f59e0b'];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) return (
    <div className="glass-card p-3 text-xs border border-indigo-500/20">
      <p className="text-slate-300 mb-1 font-medium">{label}</p>
      {payload.map(p => <p key={p.name} style={{ color: p.color }}>{p.name}: {p.value}</p>)}
    </div>
  );
  return null;
};

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState(null);
  const [restaurant, setRestaurant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('7d');

  useEffect(() => {
    const fetch = async () => {
      try {
        const restRes = await restaurantAPI.getMy();
        setRestaurant(restRes.data.restaurant);
        if (restRes.data.restaurant?._id) {
          const res = await analyticsAPI.get(restRes.data.restaurant._id, { period });
          setAnalytics(res.data);
        }
      } catch { /* no analytics yet */ }
      finally { setLoading(false); }
    };
    fetch();
  }, [period]);

  const mockChart = [
    { date: 'Mon', scans: 12, arViews: 8, menuViews: 20 },
    { date: 'Tue', scans: 19, arViews: 14, menuViews: 30 },
    { date: 'Wed', scans: 8, arViews: 5, menuViews: 15 },
    { date: 'Thu', scans: 27, arViews: 18, menuViews: 40 },
    { date: 'Fri', scans: 35, arViews: 25, menuViews: 55 },
    { date: 'Sat', scans: 48, arViews: 35, menuViews: 70 },
    { date: 'Sun', scans: 30, arViews: 22, menuViews: 45 },
  ];

  const deviceData = [
    { name: 'Mobile', value: 75 },
    { name: 'Desktop', value: 18 },
    { name: 'Tablet', value: 7 },
  ];

  const chartData = analytics?.chartData?.length > 0 ? analytics.chartData : mockChart;

  const stats = [
    { label: 'Total Scans (All Time)', value: restaurant?.totalScans || 0, icon: Scan, color: '#6366f1' },
    { label: `Scans (${period})`, value: analytics?.summary?.periodScans || 0, icon: TrendingUp, color: '#8b5cf6' },
    { label: 'AR Views', value: analytics?.summary?.arViews || 0, icon: Eye, color: '#a855f7' },
    { label: 'Menu Views', value: analytics?.summary?.menuViews || 0, icon: UtensilsCrossed, color: '#ec4899' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h2 className="text-xl font-bold text-white">Analytics</h2>
          <p className="text-slate-400 text-sm">Track your restaurant's performance and customer engagement.</p>
        </div>
        <div className="flex gap-2">
          {['7d', '30d', '90d'].map(p => (
            <button key={p} onClick={() => setPeriod(p)}
              className="px-4 py-2 rounded-lg text-sm font-medium transition-all"
              style={{ background: period === p ? 'rgba(99,102,241,0.2)' : 'rgba(255,255,255,0.04)', color: period === p ? '#a5b4fc' : '#64748b', border: `1px solid ${period === p ? 'rgba(99,102,241,0.4)' : 'rgba(255,255,255,0.07)'}` }}>
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="stat-card">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3" style={{ background: `${color}15`, border: `1px solid ${color}25` }}>
              <Icon className="w-5 h-5" style={{ color }} />
            </div>
            <div className="text-2xl font-bold font-display text-white">{value.toLocaleString()}</div>
            <div className="text-xs text-slate-500 mt-1">{label}</div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass-card p-6">
          <h3 className="text-base font-semibold text-white mb-5">Engagement Over Time</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 11 }} />
              <YAxis tick={{ fill: '#64748b', fontSize: 11 }} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="scans" fill="#6366f1" name="Scans" radius={[4, 4, 0, 0]} />
              <Bar dataKey="arViews" fill="#a855f7" name="AR Views" radius={[4, 4, 0, 0]} />
              <Bar dataKey="menuViews" fill="#ec4899" name="Menu Views" radius={[4, 4, 0, 0]} opacity={0.7} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="glass-card p-6">
          <h3 className="text-base font-semibold text-white mb-5">Device Breakdown</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={deviceData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value">
                {deviceData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
              </Pie>
              <Tooltip formatter={(v) => `${v}%`} />
              <Legend formatter={(v) => <span style={{ color: '#94a3b8', fontSize: '12px' }}>{v}</span>} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top items */}
      {analytics?.topItems?.length > 0 && (
        <div className="glass-card p-6">
          <h3 className="text-base font-semibold text-white mb-5">Top Performing Items</h3>
          <div className="space-y-3">
            {analytics.topItems.map((item, i) => (
              <div key={item._id} className="flex items-center gap-4 p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)' }}>
                <span className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold"
                  style={{ background: i === 0 ? 'rgba(245,158,11,0.2)' : 'rgba(99,102,241,0.15)', color: i === 0 ? '#fbbf24' : '#818cf8' }}>
                  {i + 1}
                </span>
                <div className="flex-1">
                  <div className="text-sm font-medium text-white">{item.name}</div>
                  <div className="text-xs text-slate-500">${item.price}</div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold text-indigo-400">{item.viewCount || 0}</div>
                  <div className="text-xs text-slate-500">views</div>
                </div>
                <div className="w-24 bg-white/5 rounded-full h-1.5">
                  <div className="h-full rounded-full" style={{ width: `${Math.min(100, (item.viewCount / (analytics.topItems[0].viewCount || 1)) * 100)}%`, background: 'linear-gradient(90deg, #6366f1, #a855f7)' }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
