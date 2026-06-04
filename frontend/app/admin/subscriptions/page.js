'use client';
import { useState, useEffect } from 'react';
import { adminAPI } from '@/lib/api';

const PLAN_COLORS = { free: '#64748b', starter: '#6366f1', pro: '#8b5cf6', enterprise: '#f59e0b' };

export default function AdminSubscriptionsPage() {
  const [subs, setSubs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await adminAPI.getSubscriptions();
        setSubs(res.data.subscriptions);
      } catch { } finally { setLoading(false); }
    };
    fetch();
  }, []);

  const planCount = (plan) => subs.filter(s => s.plan === plan).length;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white">Subscriptions</h2>
        <p className="text-slate-400 text-sm">Overview of all restaurant subscription plans.</p>
      </div>

      {/* Plan summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {['free', 'starter', 'pro', 'enterprise'].map(plan => (
          <div key={plan} className="stat-card">
            <div className="text-2xl font-bold font-display capitalize" style={{ color: PLAN_COLORS[plan] }}>
              {loading ? '—' : planCount(plan)}
            </div>
            <div className="text-xs text-slate-500 mt-1 capitalize">{plan} plan</div>
          </div>
        ))}
      </div>

      <div className="glass-card overflow-hidden">
        <table className="data-table">
          <thead>
            <tr>
              <th>Restaurant</th>
              <th>Owner</th>
              <th>Plan</th>
              <th>Status</th>
              <th>Renews</th>
              <th>Menu Items</th>
              <th>Scans</th>
            </tr>
          </thead>
          <tbody>
            {loading ? [...Array(5)].map((_, i) => (
              <tr key={i}>{[...Array(7)].map((_, j) => <td key={j}><div className="h-4 shimmer rounded" /></td>)}</tr>
            )) : subs.length === 0 ? (
              <tr><td colSpan={7} className="text-center text-slate-500 py-10">No subscriptions found.</td></tr>
            ) : subs.map(s => (
              <tr key={s._id}>
                <td>
                  <div className="flex items-center gap-3">
                    {s.restaurant?.logo ? (
                      <img src={s.restaurant.logo} alt={s.restaurant.name} className="w-7 h-7 rounded-lg object-cover" />
                    ) : (
                      <div className="w-7 h-7 rounded-lg flex items-center justify-center text-sm" style={{ background: 'rgba(99,102,241,0.1)' }}>🍽️</div>
                    )}
                    <span className="text-white text-sm">{s.restaurant?.name || '—'}</span>
                  </div>
                </td>
                <td className="text-slate-400 text-xs">{s.restaurant?.owner?.name || '—'}</td>
                <td>
                  <span className="badge text-xs capitalize"
                    style={{ background: `${PLAN_COLORS[s.plan]}15`, color: PLAN_COLORS[s.plan], border: `1px solid ${PLAN_COLORS[s.plan]}30` }}>
                    {s.plan}
                  </span>
                </td>
                <td>
                  <span className={`badge text-xs ${s.status === 'active' ? 'badge-success' : 'badge-warning'}`}>
                    {s.status}
                  </span>
                </td>
                <td className="text-slate-400 text-xs">{s.currentPeriodEnd ? new Date(s.currentPeriodEnd).toLocaleDateString() : '—'}</td>
                <td className="text-slate-400 text-sm">{s.usage?.menuItems || 0}/{s.limits?.menuItems >= 999 ? '∞' : s.limits?.menuItems}</td>
                <td className="text-slate-400 text-sm">{s.usage?.monthlyScans || 0}/{s.limits?.monthlyScans >= 9999 ? '∞' : s.limits?.monthlyScans}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
