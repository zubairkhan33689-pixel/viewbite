'use client';
import { useState, useEffect } from 'react';
import { menuAPI, restaurantAPI } from '@/lib/api';
import { Plus, Edit2, Trash2, X, Check } from 'lucide-react';
import toast from 'react-hot-toast';

const ICONS = ['🍕', '🍔', '🍣', '🥗', '🍜', '🍰', '🥤', '🍺', '☕', '🧁', '🥩', '🍤', '🥘', '🍛', '🫕', '🥙'];

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [restaurant, setRestaurant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editCat, setEditCat] = useState(null);
  const [form, setForm] = useState({ name: '', description: '', icon: '🍽️', order: 0 });
  const [saving, setSaving] = useState(false);

  const fetchData = async () => {
    try {
      const restRes = await restaurantAPI.getMy();
      setRestaurant(restRes.data.restaurant);
      const catsRes = await menuAPI.getCategories(restRes.data.restaurant._id);
      setCategories(catsRes.data.categories);
    } catch { toast.error('Failed to load categories.'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const openAdd = () => { setEditCat(null); setForm({ name: '', description: '', icon: '🍽️', order: 0 }); setShowModal(true); };
  const openEdit = (cat) => { setEditCat(cat); setForm({ name: cat.name, description: cat.description, icon: cat.icon, order: cat.order }); setShowModal(true); };

  const handleSave = async () => {
    if (!form.name) return toast.error('Category name is required.');
    setSaving(true);
    try {
      if (editCat) { await menuAPI.updateCategory(editCat._id, form); toast.success('Category updated!'); }
      else { await menuAPI.createCategory(form); toast.success('Category created!'); }
      setShowModal(false); fetchData();
    } catch (err) { toast.error(err.response?.data?.message || 'Save failed.'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this category?')) return;
    try { await menuAPI.deleteCategory(id); toast.success('Category deleted.'); fetchData(); }
    catch { toast.error('Delete failed.'); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h2 className="text-xl font-bold text-white">Categories</h2>
          <p className="text-slate-400 text-sm">Organize your menu items into categories.</p>
        </div>
        <button onClick={openAdd} className="btn-primary text-sm"><Plus className="w-4 h-4" />Add Category</button>
      </div>

      {loading ? (
        <div className="grid md:grid-cols-3 gap-4">
          {[...Array(4)].map((_, i) => <div key={i} className="glass-card h-24 shimmer" />)}
        </div>
      ) : categories.length === 0 ? (
        <div className="glass-card p-16 text-center">
          <div className="text-6xl mb-4">📂</div>
          <h3 className="text-lg font-bold text-white mb-2">No categories yet</h3>
          <p className="text-slate-400 text-sm mb-6">Create categories to organize your menu.</p>
          <button onClick={openAdd} className="btn-primary text-sm"><Plus className="w-4 h-4" />Create Category</button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map(cat => (
            <div key={cat._id} className="glass-card glass-card-hover p-5 flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl flex-shrink-0"
                style={{ background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)' }}>
                {cat.icon}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-white">{cat.name}</h3>
                {cat.description && <p className="text-slate-500 text-xs mt-0.5 truncate">{cat.description}</p>}
                <span className="text-xs text-slate-600">Order: {cat.order}</span>
              </div>
              <div className="flex gap-2">
                <button onClick={() => openEdit(cat)} className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-white" style={{ background: 'rgba(99,102,241,0.1)' }}>
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => handleDelete(cat._id)} className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-red-400" style={{ background: 'rgba(239,68,68,0.08)' }}>
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(8px)' }}>
          <div className="w-full max-w-md glass-card p-6" style={{ border: '1px solid rgba(99,102,241,0.3)' }}>
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-bold text-white">{editCat ? 'Edit Category' : 'New Category'}</h3>
              <button onClick={() => setShowModal(false)}><X className="w-5 h-5 text-slate-400 hover:text-white" /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Category Name</label>
                <input className="input-field text-sm" placeholder="e.g. Starters, Mains, Desserts" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Description (optional)</label>
                <input className="input-field text-sm" placeholder="Brief description" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-2">Icon</label>
                <div className="flex flex-wrap gap-2">
                  {ICONS.map(icon => (
                    <button key={icon} type="button" onClick={() => setForm({ ...form, icon })}
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-xl transition-all"
                      style={{ background: form.icon === icon ? 'rgba(99,102,241,0.3)' : 'rgba(255,255,255,0.05)', border: `1px solid ${form.icon === icon ? 'rgba(99,102,241,0.6)' : 'rgba(255,255,255,0.08)'}` }}>
                      {icon}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Display Order</label>
                <input type="number" className="input-field text-sm" placeholder="0" value={form.order} onChange={e => setForm({ ...form, order: parseInt(e.target.value) || 0 })} />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowModal(false)} className="btn-secondary flex-1 justify-center text-sm">Cancel</button>
              <button onClick={handleSave} className="btn-primary flex-1 justify-center text-sm" disabled={saving}>
                {saving ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full spin" /> : <Check className="w-4 h-4" />}
                {saving ? 'Saving...' : editCat ? 'Update' : 'Create'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
