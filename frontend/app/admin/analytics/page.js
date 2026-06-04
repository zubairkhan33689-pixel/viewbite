'use client';
import { useState, useEffect } from 'react';
import { adminAPI } from '@/lib/api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Store, Users, Scan, UtensilsCrossed, TrendingUp, CheckCircle } from 'lucide-react';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) return (
    <div className="glass-card p-3 text-xs border border-indigo-500/20">
      <p className="text-slate-300 mb-1">{label}</p>
      {payload.map(p => <p key={p.name} style={{ color: p.color }}>{p.name}: {p.value}</p>)}
    </div>
  );
  return null;
};

// Mock growth data — replace with real API data when analytics service expands
const mockGrowthData = [
  { month: 'Dec', restaurants: 320, scans: 12400 },
  { month: 'Jan', restaurants: 358, scans: 18200 },
  { month: 'Feb', restaurants: 390, scans: 22100 },
  { month: 'Mar', restaurants: 420, scans: 29800 },
  { month: 'Apr', restaurants: 465, scans: 38400 },
  { month: 'May', restaurants: 502, scans: 47600 },
];

export default function AdminAnalyticsPage() {
  const [stats, setStats] = useState(null);
  const [recentRestaurants, setRecentRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await adminAPI.getAnalytics();
        setStats(res.data.stats);
        setRecentRestaurants(res.data.recentRestaurants || []);
      } catch { } finally { setLoading(false); }
    };
    fetch();
  }, []);

  const statCards = [
    { label: 'Total Restaurants', value: stats?.totalRestaurants, icon: Store, color: '#6366f1' },
    { label: 'Approved', value: stats?.approvedRestaurants, icon: CheckCircle, color: '#10b981' },
    { label: 'Total Menu Items', value: stats?.totalMenuItems, icon: UtensilsCrossed, color: '#a855f7' },
    { label: 'Total QR Scans', value: stats?.totalScans, icon: Scan, color: '#ec4899' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white">Platform Analytics</h2>
        <p className="text-slate-400 text-sm">System-wide metrics and growth overview.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="stat-card">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3"
              style={{ background: `${color}15`, border: `1px solid ${color}25` }}>
              <Icon className="w-5 h-5" style={{ color }} />
            </div>
            <div className="text-2xl font-bold font-display text-white">
              {loading ? '—' : (value ?? 0).toLocaleString()}
            </div>
            <div className="text-xs text-slate-500 mt-1">{label}</div>
          </div>
        ))}
      </div>

      {/* Growth chart */}
      <div className="glass-card p-6">
        <h3 className="text-base font-semibold text-white mb-5">Platform Growth (6 Months)</h3>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={mockGrowthData}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 12 }} />
            <YAxis tick={{ fill: '#64748b', fontSize: 12 }} />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="restaurants" fill="#6366f1" name="Restaurants" radius={[4,4,0,0]} />
            <Bar dataKey="scans" fill="#a855f7" name="Total Scans" radius={[4,4,0,0]} opacity={0.7} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Recent restaurants */}
      {recentRestaurants.length > 0 && (
        <div className="glass-card p-6">
          <h3 className="text-base font-semibold text-white mb-5">Recently Joined Restaurants</h3>
          <div className="space-y-3">
            {recentRestaurants.map(r => (
              <div key={r._id} className="flex items-center gap-4 p-3 rounded-xl"
                style={{ background: 'rgba(255,255,255,0.03)' }}>
                {r.logo ? (
                  <img src={r.logo} alt={r.name} className="w-10 h-10 rounded-xl object-cover" />
                ) : (
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl"
                    style={{ background: 'rgba(99,102,241,0.1)' }}>🍽️</div>
                )}
                <div className="flex-1">
                  <div className="text-white text-sm font-medium">{r.name}</div>
                  <div className="text-slate-500 text-xs">{r.owner?.name} — {r.owner?.email}</div>
                </div>
                <div className="text-right">
                  <span className={`badge text-xs ${r.isApproved ? 'badge-success' : 'badge-warning'}`}>
                    {r.isApproved ? 'Approved' : 'Pending'}
                  </span>
                  <div className="text-xs text-slate-600 mt-1">{r.totalScans || 0} scans</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
