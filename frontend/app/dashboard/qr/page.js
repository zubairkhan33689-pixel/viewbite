'use client';
import { useState, useEffect } from 'react';
import { restaurantAPI, qrAPI } from '@/lib/api';
import { QrCode, Download, Copy, RefreshCw, Smartphone, ExternalLink } from 'lucide-react';
import toast from 'react-hot-toast';

export default function QRPage() {
  const [restaurant, setRestaurant] = useState(null);
  const [qrData, setQrData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await restaurantAPI.getMy();
        setRestaurant(res.data.restaurant);
        if (res.data.restaurant?._id) generateQR(res.data.restaurant._id);
        else setLoading(false);
      } catch { setLoading(false); }
    };
    fetch();
  }, []);

  const generateQR = async (id) => {
    setGenerating(true);
    try {
      const res = await qrAPI.generate(id || restaurant._id);
      setQrData(res.data);
    } catch (err) { toast.error('QR generation failed.'); }
    finally { setLoading(false); setGenerating(false); }
  };

  const copyLink = () => {
    navigator.clipboard.writeText(qrData.menuUrl);
    toast.success('Menu link copied!');
  };

  const downloadQR = () => {
    if (!qrData?.qrDataUrl) return;
    const a = document.createElement('a');
    a.href = qrData.qrDataUrl;
    a.download = `viewbite-qr-${restaurant?.name || 'menu'}.png`;
    a.click();
    toast.success('QR code downloaded!');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-indigo-500/30 border-t-indigo-500 rounded-full spin" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white">QR Code</h2>
        <p className="text-slate-400 text-sm">Your unique QR code links customers directly to your AR menu.</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* QR Preview */}
        <div className="glass-card p-8 flex flex-col items-center gap-6">
          <div className="p-4 bg-white rounded-2xl shadow-2xl" style={{ boxShadow: '0 0 40px rgba(99,102,241,0.3)' }}>
            {qrData?.qrDataUrl ? (
              <img src={qrData.qrDataUrl} alt="QR Code" className="w-52 h-52" />
            ) : (
              <div className="w-52 h-52 flex items-center justify-center" style={{ background: '#f8fafc' }}>
                <QrCode className="w-24 h-24 text-slate-300" />
              </div>
            )}
          </div>
          <div className="text-center">
            <h3 className="font-bold text-white text-lg">{restaurant?.name}</h3>
            <p className="text-slate-400 text-sm mt-1">Scan to view AR menu</p>
            <div className="flex items-center gap-1 mt-2 text-xs text-indigo-400">
              <Smartphone className="w-3 h-3" />
              No app required • Works in browser
            </div>
          </div>
          <div className="flex gap-3 w-full">
            <button onClick={downloadQR} className="btn-primary flex-1 justify-center text-sm" disabled={!qrData}>
              <Download className="w-4 h-4" /> Download PNG
            </button>
            <button onClick={() => generateQR()} className="btn-secondary px-4" disabled={generating}>
              <RefreshCw className={`w-4 h-4 ${generating ? 'spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Info & Link */}
        <div className="space-y-4">
          <div className="glass-card p-6">
            <h3 className="font-semibold text-white mb-4 flex items-center gap-2"><ExternalLink className="w-4 h-4 text-indigo-400" />Menu Link</h3>
            <div className="flex gap-2">
              <input readOnly className="input-field text-sm text-slate-400 flex-1" value={qrData?.menuUrl || 'Generating...'} />
              <button onClick={copyLink} className="btn-secondary px-3 text-sm" disabled={!qrData}>
                <Copy className="w-4 h-4" />
              </button>
            </div>
            <a href={qrData?.menuUrl} target="_blank" rel="noopener noreferrer"
              className="mt-3 flex items-center gap-2 text-xs text-indigo-400 hover:text-indigo-300">
              <ExternalLink className="w-3 h-3" /> Open menu in new tab
            </a>
          </div>

          <div className="glass-card p-6 space-y-4">
            <h3 className="font-semibold text-white">📊 QR Stats</h3>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Total Scans', value: restaurant?.totalScans || 0, color: '#6366f1' },
                { label: 'AR Views', value: '—', color: '#8b5cf6' },
              ].map(({ label, value, color }) => (
                <div key={label} className="p-4 rounded-xl" style={{ background: `${color}10`, border: `1px solid ${color}20` }}>
                  <div className="text-2xl font-bold font-display" style={{ color }}>{value}</div>
                  <div className="text-xs text-slate-500 mt-1">{label}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-card p-6">
            <h3 className="font-semibold text-white mb-3">💡 Usage Tips</h3>
            <ul className="space-y-2 text-sm text-slate-400">
              {['Print and place on restaurant tables', 'Add to your menus and receipts', 'Share on social media', 'Display at entrance for walk-ins', 'Include in your Google listing'].map(tip => (
                <li key={tip} className="flex items-start gap-2"><span className="text-indigo-400 mt-0.5">•</span>{tip}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
