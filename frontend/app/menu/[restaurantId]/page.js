'use client';
import { useState, useEffect, useRef, use } from 'react';
import { restaurantAPI, menuAPI, qrAPI } from '@/lib/api';
import { Search, X, ChevronRight, AlertTriangle, Info } from 'lucide-react';
import toast from 'react-hot-toast';

const DIETARY_FILTERS = [
  { key: 'vegan', label: 'Vegan', icon: '🌿', color: '#10b981' },
  { key: 'halal', label: 'Halal', icon: '✅', color: '#f59e0b' },
  { key: 'gluten-free', label: 'Gluten Free', icon: '🌾', color: '#8b5cf6' },
  { key: 'vegetarian', label: 'Vegetarian', icon: '🥗', color: '#34d399' },
  { key: 'low-calorie', label: 'Low Calorie', icon: '💪', color: '#06b6d4' },
  { key: 'dairy-free', label: 'Dairy Free', icon: '🥛', color: '#f97316' },
];

export default function CustomerMenuPage({ params }) {
  const { restaurantId } = use(params);
  const [restaurant, setRestaurant] = useState(null);
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeFilters, setActiveFilters] = useState([]);
  const [activeCategory, setActiveCategory] = useState('');
  const [selectedItem, setSelectedItem] = useState(null);
  const modelViewerRef = useRef(null);

  useEffect(() => {
    const fetch = async () => {
      try {
        qrAPI.track(restaurantId).catch(() => {});
        const [restRes, itemsRes, catsRes] = await Promise.all([
          restaurantAPI.getPublic(restaurantId),
          menuAPI.getItems(restaurantId, { available: true }),
          menuAPI.getCategories(restaurantId),
        ]);
        setRestaurant(restRes.data.restaurant);
        if (restRes.data.isPublic === false) {
          toast.success('Restaurant preview loaded. Public menu will be available after approval.');
        }
        setItems(itemsRes.data.items);
        setCategories(catsRes.data.categories);
      } catch (err) {
        toast.error('Failed to load menu.');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [restaurantId]);

  const toggleFilter = (key) => setActiveFilters(f => f.includes(key) ? f.filter(x => x !== key) : [...f, key]);

  const filteredItems = items.filter(item => {
    const matchSearch = !search || item.name.toLowerCase().includes(search.toLowerCase());
    const matchCategory = !activeCategory || item.category?._id === activeCategory;
    const matchFilters = activeFilters.length === 0 || activeFilters.every(f => item.dietaryTags?.includes(f));
    return matchSearch && matchCategory && matchFilters;
  });

  const formatCurrency = (value) => {
    const amount = typeof value === 'number' ? value : parseFloat(value) || 0;
    return amount.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 });
  };

  const tagColor = (tag) => {
    const map = { vegan: '#10b981', vegetarian: '#34d399', halal: '#f59e0b', 'gluten-free': '#8b5cf6', 'dairy-free': '#06b6d4', keto: '#f97316', 'low-calorie': '#ec4899', 'nut-free': '#a855f7' };
    return map[tag] || '#6366f1';
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#f8fafc' }}>
        <div className="text-center">
          <div className="text-6xl mb-4 float-anim">🍽️</div>
          <div className="w-8 h-8 border-2 border-blue-500/30 border-t-blue-500 rounded-full spin mx-auto mb-3" />
          <p className="text-slate-500">Loading AR menu...</p>
        </div>
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#f8fafc' }}>
        <div className="text-center"><div className="text-6xl mb-4">❌</div><h2 className="text-slate-900 text-xl font-bold">Menu not found</h2></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ background: '#f8fafc', fontFamily: 'var(--font-inter)' }}>
      {/* Restaurant Header */}
      <header className="sticky top-0 z-40"
        style={{ background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(20px)', borderBottom: '1px solid #cbd5e1' }}>
        <div className="max-w-2xl mx-auto px-4 py-3">
          <div className="flex items-center gap-3">
            {restaurant.logo ? (
              <img src={restaurant.logo} alt={restaurant.name} className="w-14 h-14 rounded-2xl object-cover" />
            ) : (
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl" style={{ background: 'linear-gradient(135deg, #2563eb, #1d4ed8)' }}>🍽️</div>
            )}
            <div className="flex-1">
              <h1 className="font-semibold text-slate-900 text-lg font-display">{restaurant.name}</h1>
              <div className="flex flex-wrap items-center gap-2 mt-2 text-xs text-slate-500">
                <span className={`inline-flex items-center gap-1 rounded-full px-2 py-1 ${restaurant.kitchenStatus === 'open' ? 'bg-emerald-100 text-emerald-700' : restaurant.kitchenStatus === 'busy' ? 'bg-amber-100 text-amber-700' : 'bg-rose-100 text-rose-700'}`}>
                  <span className="w-1.5 h-1.5 rounded-full bg-current pulse-dot" />
                  {restaurant.kitchenStatus === 'open' ? 'Open' : restaurant.kitchenStatus === 'busy' ? 'Busy' : 'Closed'}
                </span>
                <span>⭐ {restaurant.hygieneScore}/5 hygiene</span>
                {Array.isArray(restaurant.cuisine) ? restaurant.cuisine.slice(0, 2).map(c => <span key={c} className="rounded-full bg-slate-100 px-2 py-1">{c}</span>) : restaurant.cuisine ? <span className="rounded-full bg-slate-100 px-2 py-1">{restaurant.cuisine}</span> : null}
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 pb-20">
        {!restaurant.isApproved || !restaurant.isActive ? (
          <div className="mt-4 rounded-3xl border border-orange-200 bg-orange-50 p-4 text-sm text-orange-700">
            <strong>Restaurant preview:</strong> this menu is visible for preview, but the restaurant is not yet marked as public.
          </div>
        ) : null}
        {/* Kitchen Transparency */}
        <div className="mt-4 p-4 rounded-2xl flex items-center gap-3 text-sm"
          style={{ background: 'rgba(37,99,235,0.05)', border: '1px solid rgba(37,99,235,0.15)' }}>
          <div className="text-2xl">🍳</div>
          <div className="flex-1">
            <div className="text-slate-900 font-medium text-xs">Kitchen Status</div>
            <div className="text-slate-500 text-xs">{restaurant.preparationStatus || 'Accepting Orders'}</div>
          </div>
          <div className="text-right">
            <div className="text-xs text-slate-500">Hygiene</div>
            <div className="flex gap-0.5">
              {[...Array(5)].map((_, i) => (
                <span key={i} className="text-xs" style={{ color: i < restaurant.hygieneScore ? '#f59e0b' : '#374151' }}>★</span>
              ))}
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="mt-4 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input className="input-field pl-10 text-sm" placeholder="Search menu..." value={search}
            onChange={e => setSearch(e.target.value)} />
        </div>

        {/* Dietary Filters */}
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1 -mx-4 px-4" style={{ scrollbarWidth: 'none' }}>
          {DIETARY_FILTERS.map(f => (
            <button key={f.key} onClick={() => toggleFilter(f.key)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap flex-shrink-0 transition-all"
              style={{ background: activeFilters.includes(f.key) ? `${f.color}20` : 'rgba(255,255,255,0.05)', color: activeFilters.includes(f.key) ? f.color : '#94a3b8', border: `1px solid ${activeFilters.includes(f.key) ? f.color + '50' : 'rgba(255,255,255,0.1)'}` }}>
              {f.icon} {f.label}
            </button>
          ))}
        </div>

        {/* Categories */}
        {categories.length > 0 && (
          <div className="mt-4 flex gap-2 overflow-x-auto pb-1 -mx-4 px-4" style={{ scrollbarWidth: 'none' }}>
            <button onClick={() => setActiveCategory('')}
              className="px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap flex-shrink-0 transition-all"
              style={{ background: !activeCategory ? 'rgba(99,102,241,0.2)' : 'rgba(255,255,255,0.05)', color: !activeCategory ? '#a5b4fc' : '#64748b', border: `1px solid ${!activeCategory ? 'rgba(99,102,241,0.4)' : 'rgba(255,255,255,0.08)'}` }}>
              All
            </button>
            {categories.map(cat => (
              <button key={cat._id} onClick={() => setActiveCategory(cat._id)}
                className="px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap flex-shrink-0 transition-all"
                style={{ background: activeCategory === cat._id ? 'rgba(99,102,241,0.2)' : 'rgba(255,255,255,0.05)', color: activeCategory === cat._id ? '#a5b4fc' : '#64748b', border: `1px solid ${activeCategory === cat._id ? 'rgba(99,102,241,0.4)' : 'rgba(255,255,255,0.08)'}` }}>
                {cat.icon} {cat.name}
              </button>
            ))}
          </div>
        )}

        {/* Menu Items */}
        <div className="mt-5">
          <div className="flex items-center justify-between flex-wrap gap-3 mb-4">
            <p className="text-sm text-slate-500">Showing {filteredItems.length} {filteredItems.length === 1 ? 'item' : 'items'}</p>
            {filteredItems.length > 0 && <span className="text-sm text-slate-500">Tap any dish for AR or details</span>}
          </div>
          <div className="space-y-4">
            {filteredItems.length === 0 ? (
              <div className="text-center py-16 rounded-[1.75rem] border border-slate-200/70 bg-white/90 shadow-lg shadow-slate-200/50">
                <div className="text-5xl mb-4">🔍</div>
                <p className="text-slate-500">No items match your filters.</p>
              </div>
            ) : filteredItems.map(item => (
              <button key={item._id} onClick={() => setSelectedItem(item)}
                className="group block overflow-hidden rounded-[1.75rem] border border-slate-200/70 bg-white shadow-lg shadow-slate-200/40 transition hover:-translate-y-1 hover:border-blue-300"
                style={{ textAlign: 'left' }}>
                <div className="relative h-52 overflow-hidden bg-slate-100">
                  {item.image ? (
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover transition duration-500 group-hover:scale-105" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-5xl text-slate-300" style={{ background: 'radial-gradient(circle, rgba(37,99,235,0.18), transparent 45%)' }}>🍽️</div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-3">
                    <div className="rounded-full bg-slate-950/80 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
                      {item.category?.name || 'Uncategorized'}
                    </div>
                    {item.has3DModel && (
                      <div className="rounded-full bg-blue-500/90 px-3 py-1 text-[11px] font-semibold text-white uppercase tracking-[0.18em]">
                        AR Ready
                      </div>
                    )}
                  </div>
                </div>
                <div className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <h3 className="text-base font-semibold text-slate-900 line-clamp-2">{item.name}</h3>
                      <p className="text-slate-500 text-sm mt-2 line-clamp-2">{item.description || 'A delicious dish made fresh for you.'}</p>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-slate-900">{formatCurrency(item.price)}</div>
                      <div className="text-[11px] uppercase tracking-[0.22em] text-slate-400 mt-1">{item.isAvailable ? 'Available' : 'Unavailable'}</div>
                    </div>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {item.calories > 0 && <span className="badge badge-neutral text-[11px]">🔥 {item.calories} cal</span>}
                    <span className="badge badge-neutral text-[11px]">⏱ {item.preparationTime}m</span>
                    {item.isSpicy && <span className="badge badge-warning text-[11px]">🌶️ Spicy</span>}
                    {item.dietaryTags?.slice(0, 2).map(tag => (
                      <span key={tag} className="badge text-[11px]" style={{ background: `${tagColor(tag)}15`, color: tagColor(tag), border: `1px solid ${tagColor(tag)}30` }}>{tag}</span>
                    ))}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Item Detail Modal */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center"
          style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)' }}
          onClick={e => { if (e.target === e.currentTarget) setSelectedItem(null); }}>
          <div className="w-full max-w-lg rounded-t-3xl md:rounded-3xl overflow-hidden max-h-[90vh] overflow-y-auto"
            style={{ background: '#ffffff', border: '1px solid #cbd5e1' }}>
            {/* AR Viewer */}
            {selectedItem.model3D ? (
              <div className="relative aspect-square w-full" style={{ background: 'linear-gradient(135deg, #f8fafc, #eff6ff)' }}>
                {/* model-viewer web component */}
                <model-viewer
                  ref={modelViewerRef}
                  src={selectedItem.model3D}
                  alt={selectedItem.name}
                  ar ar-modes="webxr scene-viewer quick-look"
                  camera-controls
                  auto-rotate
                  style={{ width: '100%', height: '100%' }}
                  shadow-intensity="1"
                  environment-image="neutral"
                />
              </div>
            ) : selectedItem.image ? (
              <div className="relative aspect-[4/3] w-full overflow-hidden">
                <img src={selectedItem.image} alt={selectedItem.name} className="w-full h-full object-cover" />
                <div className="absolute inset-0" style={{ background: 'linear-gradient(0deg, #ffffff, transparent)' }} />
              </div>
            ) : (
              <div className="aspect-[4/3] flex items-center justify-center text-8xl" style={{ background: 'linear-gradient(135deg, #f8fafc, #eff6ff)' }}>🍽️</div>
            )}

            <div className="p-5 space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 font-display">{selectedItem.name}</h2>
                  <div className="flex items-center gap-2 mt-1 text-xs text-slate-500">
                    <span>⏱ {selectedItem.preparationTime} min</span>
                    {selectedItem.calories > 0 && <span>🔥 {selectedItem.calories} cal</span>}
                    {selectedItem.isSpicy && <span className="text-red-600">🌶️ Spicy</span>}
                  </div>
                </div>
                <div className="text-2xl font-bold font-display text-blue-600">${selectedItem.price}</div>
              </div>

              {selectedItem.description && (
                <p className="text-slate-400 text-sm leading-relaxed">{selectedItem.description}</p>
              )}

              {/* Macros */}
              {(selectedItem.protein > 0 || selectedItem.carbs > 0 || selectedItem.fat > 0) && (
                <div className="grid grid-cols-3 gap-3">
                  {[['Protein', selectedItem.protein, 'g', '#6366f1'], ['Carbs', selectedItem.carbs, 'g', '#a855f7'], ['Fat', selectedItem.fat, 'g', '#f59e0b']].map(([label, val, unit, color]) => (
                    <div key={label} className="p-3 rounded-xl text-center" style={{ background: `${color}10` }}>
                      <div className="font-bold text-sm" style={{ color }}>{val}{unit}</div>
                      <div className="text-xs text-slate-500">{label}</div>
                    </div>
                  ))}
                </div>
              )}

              {/* Dietary Tags */}
              {selectedItem.dietaryTags?.length > 0 && (
                <div>
                  <div className="text-xs text-slate-500 mb-2">Dietary</div>
                  <div className="flex flex-wrap gap-2">
                    {selectedItem.dietaryTags.map(tag => (
                      <span key={tag} className="px-2.5 py-1 rounded-full text-xs font-medium"
                        style={{ background: `${tagColor(tag)}15`, color: tagColor(tag), border: `1px solid ${tagColor(tag)}30` }}>
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Allergens */}
              {selectedItem.allergens?.length > 0 && (
                <div className="flex items-start gap-2 p-3 rounded-xl" style={{ background: 'rgba(239,68,68,0.05)', border: '1px solid rgba(239,68,68,0.15)' }}>
                  <AlertTriangle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs font-semibold text-red-600">Allergen Warning</div>
                    <div className="text-xs text-slate-500 mt-0.5">Contains: {selectedItem.allergens.join(', ')}</div>
                  </div>
                </div>
              )}

              {/* Ingredients */}
              {selectedItem.ingredients?.length > 0 && (
                <div>
                  <div className="text-xs text-slate-500 mb-2 flex items-center gap-1"><Info className="w-3 h-3" />Ingredients</div>
                  <p className="text-slate-500 text-xs leading-relaxed">{selectedItem.ingredients.join(' • ')}</p>
                </div>
              )}

              {/* View in AR button */}
              {selectedItem.model3D && (
                <>
                  <div className="p-3 rounded-xl flex items-center gap-3" style={{ background: 'rgba(37,99,235,0.05)', border: '1px solid rgba(37,99,235,0.15)' }}>
                    <div className="text-2xl">🥽</div>
                    <div className="flex-1">
                      <div className="text-xs font-semibold text-slate-800">View in Augmented Reality</div>
                      <div className="text-xs text-slate-500">Use the AR button below if the in-viewer icon is unavailable.</div>
                    </div>
                  </div>
                  <button type="button" onClick={() => modelViewerRef.current?.enterAR?.()} className="btn-primary w-full justify-center text-sm">
                    View in AR
                  </button>
                </>
              )}

              <button onClick={() => setSelectedItem(null)} className="btn-secondary w-full justify-center text-sm">
                ← Back to Menu
              </button>
            </div>
          </div>
        </div>
      )}


      {/* Powered by ViewBite */}
      <div className="fixed bottom-4 left-4 z-40">
        <a href="/" className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium shadow-sm"
          style={{ background: 'rgba(255,255,255,0.95)', border: '1px solid #cbd5e1', color: '#2563eb' }}>
          <span className="text-sm">⚡</span> Powered by ViewBite
        </a>
      </div>
    </div>
  );
}
