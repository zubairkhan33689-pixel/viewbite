'use client';
import { useState, useEffect } from 'react';
import { adminAPI } from '@/lib/api';
import { Search, ToggleLeft, ToggleRight } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  const fetch = async () => {
    setLoading(true);
    try {
      const res = await adminAPI.getUsers({ search, role: roleFilter || undefined });
      setUsers(res.data.users);
    } catch { toast.error('Failed to load users.'); }
    finally { setLoading(false); }
  };

  useEffect(() => { const t = setTimeout(fetch, 400); return () => clearTimeout(t); }, [search, roleFilter]);

  const handleToggle = async (id) => {
    try {
      await adminAPI.toggleUser(id);
      setUsers(prev => prev.map(u => u._id === id ? { ...u, isActive: !u.isActive } : u));
      toast.success('User status updated.');
    } catch { toast.error('Action failed.'); }
  };

  const roleColor = { owner: '#6366f1', customer: '#10b981', admin: '#ef4444' };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-white">Users</h2>
        <p className="text-slate-400 text-sm">Manage all platform users.</p>
      </div>

      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input className="input-field pl-10 text-sm py-2.5" placeholder="Search users..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="input-field text-sm py-2.5 w-auto" value={roleFilter} onChange={e => setRoleFilter(e.target.value)}>
          <option value="">All Roles</option>
          <option value="owner">Owner</option>
          <option value="customer">Customer</option>
          <option value="admin">Admin</option>
        </select>
      </div>

      <div className="glass-card overflow-hidden">
        <table className="data-table">
          <thead>
            <tr>
              <th>User</th>
              <th>Role</th>
              <th>Joined</th>
              <th>Last Login</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {loading ? [...Array(5)].map((_, i) => <tr key={i}>{[...Array(6)].map((_, j) => <td key={j}><div className="h-4 shimmer rounded" /></td>)}</tr>) : users.map(u => (
              <tr key={u._id}>
                <td>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-white text-sm flex-shrink-0"
                      style={{ background: `linear-gradient(135deg, ${roleColor[u.role] || '#6366f1'}, ${roleColor[u.role] || '#6366f1'}aa)` }}>
                      {u.name?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className="text-white text-sm">{u.name}</div>
                      <div className="text-slate-500 text-xs">{u.email}</div>
                    </div>
                  </div>
                </td>
                <td><span className="badge text-xs capitalize" style={{ background: `${roleColor[u.role]}15`, color: roleColor[u.role], border: `1px solid ${roleColor[u.role]}30` }}>{u.role}</span></td>
                <td className="text-slate-400 text-xs">{new Date(u.createdAt).toLocaleDateString()}</td>
                <td className="text-slate-400 text-xs">{u.lastLogin ? new Date(u.lastLogin).toLocaleDateString() : '—'}</td>
                <td><span className={`badge text-xs ${u.isActive ? 'badge-success' : 'badge-danger'}`}>{u.isActive ? 'Active' : 'Inactive'}</span></td>
                <td>
                  <button onClick={() => handleToggle(u._id)} className="flex items-center gap-1 text-xs font-medium transition-colors" style={{ color: u.isActive ? '#f87171' : '#34d399' }}>
                    {u.isActive ? <ToggleRight className="w-4 h-4" /> : <ToggleLeft className="w-4 h-4" />}
                    {u.isActive ? 'Deactivate' : 'Activate'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
