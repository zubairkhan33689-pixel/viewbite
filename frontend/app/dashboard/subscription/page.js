'use client';
import { useState, useEffect } from 'react';
import { subscriptionAPI } from '@/lib/api';
import { Check, Zap, Crown, Star, Building } from 'lucide-react';
import toast from 'react-hot-toast';

const PLANS = [
  { id: 'free', name: 'Free', price: 0, icon: '🌱', color: '#64748b', features: ['10 menu items', '3 AR 3D models', '100 scans/month', 'Basic analytics', 'QR code generation'] },
  { id: 'starter', name: 'Starter', price: 29, icon: '🚀', color: '#6366f1', features: ['50 menu items', '20 AR 3D models', '1,000 scans/month', 'Standard analytics', 'Custom branding', 'Priority support'] },
  { id: 'pro', name: 'Pro', price: 79, icon: '⭐', color: '#8b5cf6', popular: true, features: ['Unlimited menu items', 'Unlimited 3D models', '10,000 scans/month', 'Advanced analytics', 'Custom branding', 'Health filters'] },
  { id: 'enterprise', name: 'Enterprise', price: 199, icon: '🏢', color: '#f59e0b', features: ['Everything in Pro', 'Unlimited scans', 'Multi-location support', 'Dedicated account manager', 'Custom integrations', '24/7 support'] },
];

export default function SubscriptionPage() {
  const [sub, setSub] = useState(null);
  const [loading, setLoading] = useState(true);
  const [upgrading, setUpgrading] = useState(null);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await subscriptionAPI.getMy();
        setSub(res.data.subscription);
      } catch { } finally { setLoading(false); }
    };
    fetch();
  }, []);

  const handleUpgrade = async (planId) => {
    if (planId === sub?.plan) return;
    setUpgrading(planId);
    try {
      const res = await subscriptionAPI.upgrade(planId);
      setSub(res.data.subscription);
      toast.success(res.data.message || `Upgraded to ${planId}!`);
    } catch (err) { toast.error(err.response?.data?.message || 'Upgrade failed.'); }
    finally { setUpgrading(null); }
  };

  if (loading) return <div className="flex justify-center py-20"><div className="w-8 h-8 border-2 border-indigo-500/30 border-t-indigo-500 rounded-full spin" /></div>;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white">Subscription</h2>
        <p className="text-slate-400 text-sm">Manage your plan and usage.</p>
      </div>

      {/* Current plan */}
      {sub && (
        <div className="glass-card p-6" style={{ border: '1px solid rgba(99,102,241,0.3)' }}>
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <div className="text-4xl">{PLANS.find(p => p.id === sub.plan)?.icon || '🌱'}</div>
              <div>
                <div className="text-white font-bold text-lg capitalize">{sub.plan} Plan</div>
                <div className="flex items-center gap-2 mt-1">
                  <span className={`badge ${sub.status === 'active' ? 'badge-success' : 'badge-warning'}`}>
                    {sub.status}
                  </span>
                  <span className="text-slate-500 text-xs">Renews {new Date(sub.currentPeriodEnd).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold font-display text-white">{PLANS.find(p => p.id === sub.plan)?.price === 0 ? 'Free' : `$${PLANS.find(p => p.id === sub.plan)?.price}/mo`}</div>
            </div>
          </div>

          {/* Usage */}
          <div className="mt-6 grid grid-cols-3 gap-4">
            {[
              { label: 'Menu Items', used: sub.usage?.menuItems || 0, limit: sub.limits?.menuItems, color: '#6366f1' },
              { label: '3D Models', used: sub.usage?.models3D || 0, limit: sub.limits?.models3D, color: '#8b5cf6' },
              { label: 'Monthly Scans', used: sub.usage?.monthlyScans || 0, limit: sub.limits?.monthlyScans, color: '#a855f7' },
            ].map(({ label, used, limit, color }) => (
              <div key={label}>
                <div className="flex justify-between text-xs mb-2">
                  <span className="text-slate-400">{label}</span>
                  <span className="text-white font-medium">{used}/{limit >= 999 ? '∞' : limit}</span>
                </div>
                <div className="w-full rounded-full h-1.5" style={{ background: 'rgba(255,255,255,0.08)' }}>
                  <div className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(100, limit >= 999 ? 0 : (used / limit) * 100)}%`, background: `linear-gradient(90deg, ${color}, ${color}aa)` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Plans grid */}
      <div>
        <h3 className="text-base font-semibold text-white mb-4">Available Plans</h3>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          {PLANS.map(plan => {
            const isCurrent = sub?.plan === plan.id;
            return (
              <div key={plan.id} className="rounded-2xl p-5 flex flex-col transition-all duration-300"
                style={{ background: plan.popular ? 'rgba(99,102,241,0.1)' : 'rgba(255,255,255,0.03)', border: isCurrent ? `2px solid ${plan.color}` : plan.popular ? '1px solid rgba(99,102,241,0.4)' : '1px solid rgba(255,255,255,0.07)' }}>
                {plan.popular && <div className="text-center mb-3"><span className="badge badge-primary text-xs">Most Popular</span></div>}
                <div className="text-2xl mb-2">{plan.icon}</div>
                <div className="font-bold text-white mb-1">{plan.name}</div>
                <div className="text-xl font-bold font-display mb-4" style={{ color: plan.color }}>
                  {plan.price === 0 ? 'Free' : `$${plan.price}/mo`}
                </div>
                <ul className="space-y-2 flex-1 mb-5">
                  {plan.features.map(f => (
                    <li key={f} className="flex items-start gap-2 text-xs text-slate-400">
                      <Check className="w-3 h-3 mt-0.5 flex-shrink-0" style={{ color: plan.color }} />
                      {f}
                    </li>
                  ))}
                </ul>
                <button onClick={() => handleUpgrade(plan.id)} disabled={isCurrent || upgrading === plan.id}
                  className="w-full py-2.5 rounded-xl text-sm font-semibold transition-all"
                  style={{ background: isCurrent ? 'rgba(255,255,255,0.05)' : `${plan.color}20`, color: isCurrent ? '#64748b' : plan.color, border: `1px solid ${isCurrent ? 'rgba(255,255,255,0.08)' : plan.color + '40'}`, cursor: isCurrent ? 'default' : 'pointer' }}>
                  {upgrading === plan.id ? <span className="flex justify-center"><span className="w-4 h-4 border-2 border-current/30 border-t-current rounded-full spin" /></span> : isCurrent ? '✓ Current Plan' : 'Switch to ' + plan.name}
                </button>
              </div>
            );
          })}
        </div>
        <p className="text-center text-slate-600 text-xs mt-4">
          ⚠️ Payments are in demo mode. In production, connect your Stripe keys to enable real billing.
        </p>
      </div>
    </div>
  );
}
