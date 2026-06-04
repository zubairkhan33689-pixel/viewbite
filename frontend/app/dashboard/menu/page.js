'use client';
import { useState, useEffect, useRef } from 'react';
import { menuAPI, uploadAPI, restaurantAPI } from '@/lib/api';
import { Plus, Edit2, Trash2, ToggleLeft, ToggleRight, Search, Filter, Upload, X, Check, Box } from 'lucide-react';
import toast from 'react-hot-toast';

const DIETARY_TAGS = ['vegan', 'vegetarian', 'halal', 'gluten-free', 'dairy-free', 'nut-free', 'keto', 'low-calorie'];
const ALLERGENS = ['gluten', 'dairy', 'eggs', 'nuts', 'peanuts', 'shellfish', 'soy', 'sesame'];

const emptyItem = {
  name: '',
  description: '',
  price: '',
  calories: '',
  protein: '',
  carbs: '',
  fat: '',
  ingredients: '',
  allergens: [],
  dietaryTags: [],
  preparationTime: 15,
  isAvailable: true,
  isFeatured: false,
  isSpicy: false,
  spiceLevel: 0,
  category: '',
  image: '',
  imagePublicId: '',
  model3D: '',
  model3DPublicId: '',
};

export default function MenuPage() {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [restaurant, setRestaurant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState(emptyItem);
  const [saving, setSaving] = useState(false);
  const [uploadingImg, setUploadingImg] = useState(false);
  const [uploadingModel, setUploadingModel] = useState(false);
  const imgRef = useRef();
  const modelRef = useRef();

  const fetchData = async () => {
    try {
      const restRes = await restaurantAPI.getMy();
      setRestaurant(restRes.data.restaurant);
      const [itemsRes, catsRes] = await Promise.all([
        menuAPI.getItems(restRes.data.restaurant._id),
        menuAPI.getCategories(restRes.data.restaurant._id),
      ]);
      setItems(itemsRes.data.items);
      setCategories(catsRes.data.categories);
    } catch { toast.error('Failed to load menu.'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const openAdd = () => { setEditItem(null); setForm(emptyItem); setShowModal(true); };
  const openEdit = (item) => {
    setEditItem(item);
    setForm({ ...item, ingredients: item.ingredients?.join(', ') || '', price: item.price?.toString() || '', calories: item.calories?.toString() || '', protein: item.protein?.toString() || '', carbs: item.carbs?.toString() || '', fat: item.fat?.toString() || '' });
    setShowModal(true);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0]; if (!file) return;
    setUploadingImg(true);
    try {
      const fd = new FormData(); fd.append('image', file);
      const res = await uploadAPI.image(fd);
      setForm(f => ({ ...f, image: res.data.url, imagePublicId: res.data.publicId || f.imagePublicId }));
      toast.success('Image uploaded!');
    } catch { toast.error('Image upload failed.'); }
    finally { setUploadingImg(false); }
  };

  const handleModelUpload = async (e) => {
    const file = e.target.files[0]; if (!file) return;
    setUploadingModel(true);
    try {
      const fd = new FormData(); fd.append('model', file);
      const res = await uploadAPI.model(fd);
      setForm(f => ({
        ...f,
        model3D: res.data.url,
        model3DPublicId: res.data.publicId || f.model3DPublicId,
        has3DModel: !!res.data.url,
      }));
      toast.success('3D model uploaded!');
    } catch { toast.error('3D model upload failed.'); }
    finally { setUploadingModel(false); }
  };

  const handleSave = async () => {
    if (!form.name || !form.price) return toast.error('Name and price are required.');
    setSaving(true);
    try {
      const payload = { ...form, price: parseFloat(form.price), calories: parseInt(form.calories) || 0, protein: parseFloat(form.protein) || 0, carbs: parseFloat(form.carbs) || 0, fat: parseFloat(form.fat) || 0, preparationTime: parseInt(form.preparationTime) || 15, ingredients: form.ingredients ? form.ingredients.split(',').map(s => s.trim()).filter(Boolean) : [] };
      if (editItem) { await menuAPI.update(editItem._id, payload); toast.success('Item updated!'); }
      else { await menuAPI.create(payload); toast.success('Item added!'); }
      setShowModal(false); fetchData();
    } catch (err) { toast.error(err.response?.data?.message || 'Save failed.'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this menu item?')) return;
    try { await menuAPI.delete(id); toast.success('Item deleted.'); fetchData(); }
    catch { toast.error('Delete failed.'); }
  };

  const handleToggle = async (id) => {
    try {
      const res = await menuAPI.toggle(id);
      setItems(items.map(i => i._id === id ? { ...i, isAvailable: res.data.isAvailable } : i));
    } catch { toast.error('Toggle failed.'); }
  };

  const filtered = items.filter(i => {
    const matchSearch = i.name.toLowerCase().includes(search.toLowerCase());
    const matchCat = !filterCat || i.category?._id === filterCat;
    return matchSearch && matchCat;
  });

  const formatCurrency = (value) => {
    const amount = typeof value === 'number' ? value : parseFloat(value) || 0;
    return amount.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 });
  };

  const tagColor = (tag) => {
    const map = { vegan: '#10b981', vegetarian: '#34d399', halal: '#f59e0b', 'gluten-free': '#8b5cf6', 'dairy-free': '#06b6d4', keto: '#f97316', 'low-calorie': '#ec4899', 'nut-free': '#a855f7' };
    return map[tag] || '#6366f1';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="space-y-2">
          <h2 className="section-title">Menu Management</h2>
          <p className="section-description">Organize dishes, upload images, and keep your menu polished for guests.</p>
        </div>
        <button onClick={openAdd} className="btn-primary text-sm px-5 py-3">
          <Plus className="w-4 h-4" /> Add Item
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input className="input-field pl-10 text-sm py-2.5" placeholder="Search items..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="input-field text-sm py-2.5 w-auto" value={filterCat} onChange={e => setFilterCat(e.target.value)}>
          <option value="">All Categories</option>
          {categories.map(c => <option key={c._id} value={c._id}>{c.icon} {c.name}</option>)}
        </select>
      </div>

      {/* Items grid */}
      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <div key={i} className="glass-card h-48 shimmer" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="glass-card p-16 text-center">
          <div className="text-6xl mb-4">🍽️</div>
          <h3 className="text-lg font-bold text-white mb-2">No menu items yet</h3>
          <p className="text-slate-400 text-sm mb-6">Add your first menu item to get started.</p>
          <button onClick={openAdd} className="btn-primary text-sm"><Plus className="w-4 h-4" />Add First Item</button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map(item => (
            <div key={item._id} className="glass-card overflow-hidden shadow-lg">
              <div className="relative h-56 overflow-hidden bg-slate-950">
                {item.image ? (
                  <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-5xl text-slate-400" style={{ background: 'radial-gradient(circle, rgba(99,102,241,0.18), transparent 40%)' }}>🍽️</div>
                )}
                <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-slate-950/95 to-transparent">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="badge badge-primary text-xs">{item.category?.name || 'Uncategorized'}</span>
                    {item.isFeatured && <span className="badge badge-gold text-xs">Featured</span>}
                    {item.isSpicy && <span className="badge badge-warning text-xs">Spicy</span>}
                  </div>
                </div>
              </div>
              <div className="p-5 space-y-3">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <h4 className="text-lg font-semibold text-slate-900 truncate">{item.name}</h4>
                    <p className="text-slate-500 text-sm mt-1 line-clamp-2">{item.description || 'No description provided.'}</p>
                  </div>
                  <div className="text-right">
                    <div className="text-xl font-bold text-slate-900">{formatCurrency(item.price)}</div>
                    <div className="text-xs uppercase tracking-[0.18em] text-slate-400 mt-1">{item.isAvailable ? 'Live' : 'Hidden'}</div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {item.has3DModel && <span className="badge badge-primary text-xs">3D Model</span>}
                  {item.dietaryTags?.slice(0, 3).map(tag => (
                    <span key={tag} className="badge text-xs" style={{ background: `${tagColor(tag)}18`, color: tagColor(tag), border: `1px solid ${tagColor(tag)}30` }}>{tag}</span>
                  ))}
                  {item.calories > 0 && <span className="badge badge-neutral text-xs">{item.calories} cal</span>}
                  {item.preparationTime > 0 && <span className="badge badge-neutral text-xs">{item.preparationTime} min</span>}
                </div>

                <div className="flex items-center justify-between gap-3 pt-4 border-t border-slate-200/10">
                  <button onClick={() => handleToggle(item._id)} className="inline-flex items-center gap-2 rounded-full border px-3 py-2 text-xs font-semibold transition"
                    style={{ color: item.isAvailable ? '#10b981' : '#ef4444', borderColor: item.isAvailable ? 'rgba(16,185,129,0.18)' : 'rgba(239,68,68,0.18)', background: item.isAvailable ? 'rgba(16,185,129,0.08)' : 'rgba(239,68,68,0.08)' }}>
                    {item.isAvailable ? <ToggleRight className="w-4 h-4" /> : <ToggleLeft className="w-4 h-4" />}
                    {item.isAvailable ? 'Available' : 'Unavailable'}
                  </button>
                  <div className="flex gap-2">
                    <button onClick={() => openEdit(item)} className="w-11 h-11 rounded-2xl flex items-center justify-center text-slate-500 hover:text-slate-900 transition" style={{ background: 'rgba(148,163,184,0.08)' }}>
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button onClick={() => handleDelete(item._id)} className="w-11 h-11 rounded-2xl flex items-center justify-center text-slate-500 hover:text-rose-500 transition" style={{ background: 'rgba(239,68,68,0.08)' }}>
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(8px)' }}>
          <div className="w-full max-w-2xl glass-card p-6 max-h-[90vh] overflow-y-auto" style={{ border: '1px solid rgba(99,102,241,0.3)' }}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-white">{editItem ? 'Edit Menu Item' : 'Add New Item'}</h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-white"><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Item Name *</label>
                  <input className="input-field text-sm" placeholder="Margherita Pizza" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Price ($) *</label>
                  <input className="input-field text-sm" type="number" step="0.01" placeholder="18.99" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} />
                </div>
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Description</label>
                <textarea className="input-field text-sm" rows={2} placeholder="Describe your dish..." value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Category</label>
                  <select className="input-field text-sm" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                    <option value="">Select category...</option>
                    {categories.map(c => <option key={c._id} value={c._id}>{c.icon} {c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Prep Time (min)</label>
                  <input className="input-field text-sm" type="number" placeholder="15" value={form.preparationTime} onChange={e => setForm({ ...form, preparationTime: e.target.value })} />
                </div>
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Ingredients (comma separated)</label>
                <input className="input-field text-sm" placeholder="Tomato, Mozzarella, Basil..." value={form.ingredients} onChange={e => setForm({ ...form, ingredients: e.target.value })} />
              </div>
              <div className="grid grid-cols-4 gap-3">
                {[['Calories', 'calories'], ['Protein (g)', 'protein'], ['Carbs (g)', 'carbs'], ['Fat (g)', 'fat']].map(([label, key]) => (
                  <div key={key}>
                    <label className="block text-xs text-slate-400 mb-1">{label}</label>
                    <input className="input-field text-sm" type="number" placeholder="0" value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })} />
                  </div>
                ))}
              </div>

              {/* Dietary Tags */}
              <div>
                <label className="block text-xs text-slate-400 mb-2">Dietary Tags</label>
                <div className="flex flex-wrap gap-2">
                  {DIETARY_TAGS.map(tag => (
                    <button key={tag} type="button" onClick={() => setForm(f => ({ ...f, dietaryTags: f.dietaryTags.includes(tag) ? f.dietaryTags.filter(t => t !== tag) : [...f.dietaryTags, tag] }))}
                      className="px-3 py-1 rounded-full text-xs font-medium transition-all"
                      style={{ background: form.dietaryTags.includes(tag) ? `${tagColor(tag)}20` : 'rgba(255,255,255,0.05)', color: form.dietaryTags.includes(tag) ? tagColor(tag) : '#64748b', border: `1px solid ${form.dietaryTags.includes(tag) ? tagColor(tag) + '50' : 'rgba(255,255,255,0.08)'}` }}>
                      {tag}
                    </button>
                  ))}
                </div>
              </div>

              {/* Allergens */}
              <div>
                <label className="block text-xs text-slate-400 mb-2">Allergens</label>
                <div className="flex flex-wrap gap-2">
                  {ALLERGENS.map(a => (
                    <button key={a} type="button" onClick={() => setForm(f => ({ ...f, allergens: f.allergens.includes(a) ? f.allergens.filter(x => x !== a) : [...f.allergens, a] }))}
                      className="px-3 py-1 rounded-full text-xs font-medium transition-all"
                      style={{ background: form.allergens.includes(a) ? 'rgba(239,68,68,0.15)' : 'rgba(255,255,255,0.05)', color: form.allergens.includes(a) ? '#f87171' : '#64748b', border: `1px solid ${form.allergens.includes(a) ? 'rgba(239,68,68,0.3)' : 'rgba(255,255,255,0.08)'}` }}>
                      {a}
                    </button>
                  ))}
                </div>
              </div>

              {/* Images */}
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-slate-400 mb-2">Food Image</label>
                  <div className="relative">
                    {form.image && <img src={form.image} alt="preview" className="w-full h-28 object-cover rounded-xl mb-2" />}
                    <button type="button" onClick={() => imgRef.current.click()}
                      className="w-full py-3 rounded-xl text-sm font-medium flex items-center justify-center gap-2 transition-all"
                      style={{ background: 'rgba(99,102,241,0.1)', border: '1px dashed rgba(99,102,241,0.4)', color: '#818cf8' }}
                      disabled={uploadingImg}>
                      {uploadingImg ? <span className="w-4 h-4 border-2 border-indigo-300/30 border-t-indigo-300 rounded-full spin" /> : <Upload className="w-4 h-4" />}
                      {uploadingImg ? 'Uploading...' : form.image ? 'Change Image' : 'Upload Image'}
                    </button>
                    <input ref={imgRef} type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-2">3D Model (.glb)</label>
                  <div className="relative">
                    {form.model3D && <div className="w-full h-28 rounded-xl flex items-center justify-center mb-2 text-3xl" style={{ background: 'rgba(99,102,241,0.1)' }}>📦</div>}
                    <button type="button" onClick={() => modelRef.current.click()}
                      className="w-full py-3 rounded-xl text-sm font-medium flex items-center justify-center gap-2 transition-all"
                      style={{ background: 'rgba(139,92,246,0.1)', border: '1px dashed rgba(139,92,246,0.4)', color: '#a78bfa' }}
                      disabled={uploadingModel}>
                      {uploadingModel ? <span className="w-4 h-4 border-2 border-purple-300/30 border-t-purple-300 rounded-full spin" /> : <Box className="w-4 h-4" />}
                      {uploadingModel ? 'Uploading...' : form.model3D ? 'Change 3D Model' : 'Upload .GLB Model'}
                    </button>
                    <input ref={modelRef} type="file" accept=".glb,.gltf" className="hidden" onChange={handleModelUpload} />
                  </div>
                  {form.model3D && (
                    <div className="mt-4">
                      <div className="text-xs text-slate-400 mb-2">3D Preview</div>
                      <div className="w-full h-48 rounded-xl overflow-hidden bg-slate-950">
                        <model-viewer
                          src={form.model3D}
                          alt="3D model preview"
                          camera-controls
                          auto-rotate
                          style={{ width: '100%', height: '100%' }}
                          shadow-intensity="1"
                          environment-image="neutral"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Toggles */}
              <div className="flex gap-6">
                {[['Available', 'isAvailable'], ['Featured', 'isFeatured'], ['Spicy', 'isSpicy']].map(([label, key]) => (
                  <label key={key} className="flex items-center gap-2 cursor-pointer">
                    <div onClick={() => setForm(f => ({ ...f, [key]: !f[key] }))}
                      className="w-10 h-5 rounded-full relative transition-colors duration-200"
                      style={{ background: form[key] ? '#4f46e5' : 'rgba(255,255,255,0.1)' }}>
                      <div className="w-4 h-4 rounded-full bg-white absolute top-0.5 transition-all duration-200"
                        style={{ left: form[key] ? '22px' : '2px' }} />
                    </div>
                    <span className="text-sm text-slate-300">{label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="flex gap-3 mt-6 pt-4 border-t border-white/10">
              <button onClick={() => setShowModal(false)} className="btn-secondary flex-1 justify-center text-sm">Cancel</button>
              <button onClick={handleSave} className="btn-primary flex-1 justify-center text-sm" disabled={saving}>
                {saving ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full spin" /> : <Check className="w-4 h-4" />}
                {saving ? 'Saving...' : editItem ? 'Update Item' : 'Add Item'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
