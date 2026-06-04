'use client';
import { useState, useEffect } from 'react';
import { adminAPI } from '@/lib/api';
import { Check, X, Star, Search } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminRestaurantsPage() {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const fetch = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 15, search, status: filter !== 'all' ? filter : undefined };
      const res = await adminAPI.getRestaurants(params);
      setRestaurants(res.data.restaurants);
      setTotal(res.data.total);
    } catch { toast.error('Failed to load restaurants.'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, [page, filter]);
  useEffect(() => { const t = setTimeout(fetch, 400); return () => clearTimeout(t); }, [search]);

  const handleApprove = async (id, approve) => {
    try {
      await adminAPI.approveRestaurant(id, approve);
      toast.success(approve ? 'Restaurant approved!' : 'Restaurant rejected.');
      fetch();
    } catch { toast.error('Action failed.'); }
  };

  const handleFeature = async (id, featured) => {
    try {
      await adminAPI.featureRestaurant(id, featured);
      toast.success(featured ? 'Restaurant featured!' : 'Removed from featured.');
      fetch();
    } catch { toast.error('Action failed.'); }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h2 className="text-xl font-bold text-white">Restaurants</h2>
          <p className="text-slate-400 text-sm">{total} total restaurants</p>
        </div>
      </div>

      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input className="input-field pl-10 text-sm py-2.5" placeholder="Search restaurants..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        {['all', 'pending', 'approved'].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className="px-4 py-2.5 rounded-xl text-sm font-medium transition-all capitalize"
            style={{ background: filter === f ? 'rgba(99,102,241,0.2)' : 'rgba(255,255,255,0.04)', color: filter === f ? '#a5b4fc' : '#64748b', border: `1px solid ${filter === f ? 'rgba(99,102,241,0.4)' : 'rgba(255,255,255,0.07)'}` }}>
            {f}
          </button>
        ))}
      </div>

      <div className="glass-card overflow-hidden">
        <table className="data-table">
          <thead>
            <tr>
              <th>Restaurant</th>
              <th>Owner</th>
              <th>Plan</th>
              <th>Scans</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              [...Array(5)].map((_, i) => (
                <tr key={i}>
                  {[...Array(6)].map((_, j) => <td key={j}><div className="h-4 rounded shimmer" /></td>)}
                </tr>
              ))
            ) : restaurants.length === 0 ? (
              <tr><td colSpan={6} className="text-center text-slate-500 py-12">No restaurants found.</td></tr>
            ) : restaurants.map(r => (
              <tr key={r._id}>
                <td>
                  <div className="flex items-center gap-3">
                    {r.logo ? <img src={r.logo} alt={r.name} className="w-8 h-8 rounded-lg object-cover" /> : <div className="w-8 h-8 rounded-lg flex items-center justify-center text-sm" style={{ background: 'rgba(99,102,241,0.1)' }}>🍽️</div>}
                    <div>
                      <div className="text-white text-sm font-medium">{r.name}</div>
                      <div className="text-slate-500 text-xs">{r.location?.city || '—'}</div>
                    </div>
                  </div>
                </td>
                <td>
                  <div className="text-sm text-slate-300">{r.owner?.name}</div>
                  <div className="text-xs text-slate-500">{r.owner?.email}</div>
                </td>
                <td><span className="badge badge-primary text-xs capitalize">{r.subscription?.plan || 'free'}</span></td>
                <td><span className="text-slate-300 text-sm">{r.totalScans || 0}</span></td>
                <td>
                  <span className={`badge text-xs ${r.isApproved ? 'badge-success' : 'badge-warning'}`}>
                    {r.isApproved ? 'Approved' : 'Pending'}
                  </span>
                  {r.isFeatured && <span className="badge badge-warning text-xs ml-1">⭐ Featured</span>}
                </td>
                <td>
                  <div className="flex items-center gap-2">
                    {!r.isApproved ? (
                      <button onClick={() => handleApprove(r._id, true)} className="w-7 h-7 rounded-lg flex items-center justify-center transition-all" style={{ background: 'rgba(16,185,129,0.15)', color: '#34d399' }} title="Approve">
                        <Check className="w-3.5 h-3.5" />
                      </button>
                    ) : (
                      <button onClick={() => handleApprove(r._id, false)} className="w-7 h-7 rounded-lg flex items-center justify-center transition-all" style={{ background: 'rgba(239,68,68,0.15)', color: '#f87171' }} title="Revoke">
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button onClick={() => handleFeature(r._id, !r.isFeatured)} className="w-7 h-7 rounded-lg flex items-center justify-center transition-all" style={{ background: r.isFeatured ? 'rgba(245,158,11,0.25)' : 'rgba(245,158,11,0.08)', color: '#fbbf24' }} title="Toggle Featured">
                      <Star className={`w-3.5 h-3.5 ${r.isFeatured ? 'fill-yellow-400' : ''}`} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
