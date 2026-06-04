'use client';
import { useState, useEffect } from 'react';
import { adminAPI } from '@/lib/api';
import toast from 'react-hot-toast';

export default function AdminTicketsPage() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('open');

  const fetch = async () => {
    setLoading(true);
    try {
      const res = await adminAPI.getTickets({ status: filter });
      setTickets(res.data.tickets);
    } catch { } finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, [filter]);

  const handleUpdate = async (id, status) => {
    try {
      await adminAPI.updateTicket(id, { status });
      toast.success('Ticket updated.');
      fetch();
    } catch { toast.error('Failed.'); }
  };

  const priorityColor = { low: '#64748b', medium: '#f59e0b', high: '#ef4444', urgent: '#dc2626' };
  const statusColor = { open: '#6366f1', in_progress: '#f59e0b', resolved: '#10b981', closed: '#64748b' };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-white">Support Tickets</h2>
        <p className="text-slate-400 text-sm">Manage customer and restaurant support requests.</p>
      </div>

      <div className="flex gap-2 flex-wrap">
        {['open', 'in_progress', 'resolved', 'closed'].map(s => (
          <button key={s} onClick={() => setFilter(s)}
            className="px-4 py-2 rounded-xl text-sm font-medium transition-all capitalize"
            style={{ background: filter === s ? `${statusColor[s]}20` : 'rgba(255,255,255,0.04)', color: filter === s ? statusColor[s] : '#64748b', border: `1px solid ${filter === s ? statusColor[s] + '40' : 'rgba(255,255,255,0.07)'}` }}>
            {s.replace('_', ' ')}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {loading ? [...Array(3)].map((_, i) => <div key={i} className="glass-card h-24 shimmer" />) :
         tickets.length === 0 ? (
          <div className="glass-card p-12 text-center">
            <div className="text-4xl mb-3">🎫</div>
            <p className="text-slate-400">No {filter} tickets.</p>
          </div>
         ) : tickets.map(t => (
          <div key={t._id} className="glass-card p-5">
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <h3 className="font-semibold text-white text-sm">{t.subject}</h3>
                  <span className="badge text-xs capitalize" style={{ background: `${priorityColor[t.priority]}15`, color: priorityColor[t.priority], border: `1px solid ${priorityColor[t.priority]}30` }}>{t.priority}</span>
                </div>
                <p className="text-slate-400 text-xs line-clamp-2">{t.message}</p>
                <div className="flex items-center gap-3 mt-2 text-xs text-slate-500">
                  <span>From: {t.user?.name || 'Unknown'}</span>
                  <span>•</span>
                  <span>{t.restaurant?.name || '—'}</span>
                  <span>•</span>
                  <span>{new Date(t.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
              <div className="flex gap-2">
                {t.status !== 'resolved' && (
                  <button onClick={() => handleUpdate(t._id, 'resolved')}
                    className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
                    style={{ background: 'rgba(16,185,129,0.15)', color: '#34d399', border: '1px solid rgba(16,185,129,0.3)' }}>
                    ✓ Resolve
                  </button>
                )}
                {t.status === 'open' && (
                  <button onClick={() => handleUpdate(t._id, 'in_progress')}
                    className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
                    style={{ background: 'rgba(245,158,11,0.15)', color: '#fbbf24', border: '1px solid rgba(245,158,11,0.3)' }}>
                    In Progress
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
