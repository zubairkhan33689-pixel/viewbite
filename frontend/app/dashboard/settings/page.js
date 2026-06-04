'use client';
import { useState, useEffect } from 'react';
import { restaurantAPI, uploadAPI } from '@/lib/api';
import { Save, Upload, Globe, Phone, Mail, MapPin, Palette } from 'lucide-react';
import toast from 'react-hot-toast';

export default function SettingsPage() {
  const [form, setForm] = useState({ name: '', description: '', cuisine: '', contactPhone: '', contactEmail: '', website: '', location: { address: '', city: '', country: '' }, socialLinks: { instagram: '', facebook: '' }, kitchenStatus: 'open', hygieneScore: 4, primaryColor: '#6366f1', accentColor: '#f59e0b' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [restaurant, setRestaurant] = useState(null);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await restaurantAPI.getMy();
        const r = res.data.restaurant;
        setRestaurant(r);
        setForm({ name: r.name || '', description: r.description || '', cuisine: r.cuisine?.join(', ') || '', contactPhone: r.contactPhone || '', contactEmail: r.contactEmail || '', website: r.website || '', location: r.location || { address: '', city: '', country: '' }, socialLinks: r.socialLinks || { instagram: '', facebook: '' }, kitchenStatus: r.kitchenStatus || 'open', hygieneScore: r.hygieneScore || 4, primaryColor: r.primaryColor || '#6366f1', accentColor: r.accentColor || '#f59e0b', logo: r.logo || '', coverImage: r.coverImage || '' });
      } catch { toast.error('Failed to load settings.'); }
      finally { setLoading(false); }
    };
    fetch();
  }, []);

  const handleLogoUpload = async (e) => {
    const file = e.target.files[0]; if (!file) return;
    setUploadingLogo(true);
    try {
      const fd = new FormData(); fd.append('logo', file);
      const res = await uploadAPI.logo(fd);
      setForm(f => ({ ...f, logo: res.data.url }));
      toast.success('Logo uploaded!');
    } catch { toast.error('Upload failed.'); }
    finally { setUploadingLogo(false); }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = { ...form, cuisine: form.cuisine.split(',').map(s => s.trim()).filter(Boolean) };
      await restaurantAPI.updateMy(payload);
      toast.success('Settings saved successfully!');
    } catch (err) { toast.error(err.response?.data?.message || 'Save failed.'); }
    finally { setSaving(false); }
  };

  if (loading) return <div className="flex justify-center py-20"><div className="w-8 h-8 border-2 border-indigo-500/30 border-t-indigo-500 rounded-full spin" /></div>;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white">Restaurant Settings</h2>
        <p className="text-slate-400 text-sm">Manage your restaurant profile and branding.</p>
      </div>

      {/* Logo */}
      <div className="glass-card p-6">
        <h3 className="font-semibold text-white mb-4 flex items-center gap-2">🖼️ Branding</h3>
        <div className="flex items-center gap-6">
          <div className="w-20 h-20 rounded-2xl flex items-center justify-center text-4xl flex-shrink-0 overflow-hidden"
            style={{ background: 'rgba(99,102,241,0.1)', border: '2px dashed rgba(99,102,241,0.3)' }}>
            {form.logo ? <img src={form.logo} alt="Logo" className="w-full h-full object-cover" /> : '🍽️'}
          </div>
          <div>
            <label className="btn-secondary text-sm cursor-pointer" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
              {uploadingLogo ? <span className="w-4 h-4 border-2 border-indigo-400/30 border-t-indigo-400 rounded-full spin" /> : <Upload className="w-4 h-4" />}
              {uploadingLogo ? 'Uploading...' : 'Upload Logo'}
              <input type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} disabled={uploadingLogo} />
            </label>
            <p className="text-xs text-slate-500 mt-2">PNG, JPG up to 10MB. Square format recommended.</p>
          </div>
          <div className="flex gap-4">
            {[['Primary Color', 'primaryColor'], ['Accent Color', 'accentColor']].map(([label, key]) => (
              <div key={key} className="flex flex-col items-center gap-2">
                <label className="text-xs text-slate-400">{label}</label>
                <input type="color" value={form[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                  className="w-10 h-10 rounded-lg cursor-pointer border-0 bg-transparent" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Basic Info */}
      <div className="glass-card p-6 space-y-4">
        <h3 className="font-semibold text-white flex items-center gap-2">📋 Basic Information</h3>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-slate-400 mb-1">Restaurant Name</label>
            <input className="input-field text-sm" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Cuisine Types (comma separated)</label>
            <input className="input-field text-sm" placeholder="Italian, Pizza, Pasta" value={form.cuisine} onChange={e => setForm({ ...form, cuisine: e.target.value })} />
          </div>
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">Description</label>
          <textarea className="input-field text-sm" rows={3} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-slate-400 mb-1">Kitchen Status</label>
            <select className="input-field text-sm" value={form.kitchenStatus} onChange={e => setForm({ ...form, kitchenStatus: e.target.value })}>
              <option value="open">🟢 Open</option>
              <option value="busy">🟡 Busy</option>
              <option value="closed">🔴 Closed</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Hygiene Score (1-5)</label>
            <input type="number" min="1" max="5" className="input-field text-sm" value={form.hygieneScore} onChange={e => setForm({ ...form, hygieneScore: parseInt(e.target.value) })} />
          </div>
        </div>
      </div>

      {/* Contact */}
      <div className="glass-card p-6 space-y-4">
        <h3 className="font-semibold text-white flex items-center gap-2"><Phone className="w-4 h-4 text-indigo-400" />Contact Details</h3>
        <div className="grid md:grid-cols-2 gap-4">
          {[['Phone', 'contactPhone', '+1 555 123 4567'], ['Email', 'contactEmail', 'info@restaurant.com'], ['Website', 'website', 'https://restaurant.com'], ['Instagram', 'instagram', '@restaurant']].map(([label, key, placeholder]) => (
            <div key={key}>
              <label className="block text-xs text-slate-400 mb-1">{label}</label>
              <input className="input-field text-sm" placeholder={placeholder}
                value={key === 'instagram' ? form.socialLinks.instagram : key === 'facebook' ? form.socialLinks.facebook : form[key] || ''}
                onChange={e => {
                  if (key === 'instagram') setForm(f => ({ ...f, socialLinks: { ...f.socialLinks, instagram: e.target.value } }));
                  else if (key === 'facebook') setForm(f => ({ ...f, socialLinks: { ...f.socialLinks, facebook: e.target.value } }));
                  else setForm(f => ({ ...f, [key]: e.target.value }));
                }} />
            </div>
          ))}
        </div>
      </div>

      {/* Location */}
      <div className="glass-card p-6 space-y-4">
        <h3 className="font-semibold text-white flex items-center gap-2"><MapPin className="w-4 h-4 text-indigo-400" />Location</h3>
        <div className="grid md:grid-cols-3 gap-4">
          {[['Address', 'address'], ['City', 'city'], ['Country', 'country']].map(([label, key]) => (
            <div key={key}>
              <label className="block text-xs text-slate-400 mb-1">{label}</label>
              <input className="input-field text-sm" value={form.location[key] || ''} onChange={e => setForm(f => ({ ...f, location: { ...f.location, [key]: e.target.value } }))} />
            </div>
          ))}
        </div>
      </div>

      <button onClick={handleSave} className="btn-primary w-full justify-center py-3" disabled={saving}>
        {saving ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full spin" /> : <Save className="w-4 h-4" />}
        {saving ? 'Saving...' : 'Save Settings'}
      </button>
    </div>
  );
}
