'use client';
import { useState } from 'react';
import { Mail, Phone, MapPin, Send } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ContactSection() {
  const [form, setForm] = useState({ name: '', email: '', restaurant: '', message: '', type: 'general' });
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    await new Promise(r => setTimeout(r, 1500));
    toast.success('Message sent! We\'ll get back to you within 24 hours.');
    setForm({ name: '', email: '', restaurant: '', message: '', type: 'general' });
    setSending(false);
  };

  return (
    <section id="contact" className="py-24 relative" style={{ background: 'rgba(37, 99, 235, 0.02)' }}>
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <div className="badge badge-primary mb-4 inline-flex">📩 Get In Touch</div>
          <h2 className="text-4xl lg:text-5xl font-bold font-display mb-4 text-slate-900">
            Let's <span className="gradient-text">Talk</span>
          </h2>
           <p className="text-slate-600 text-lg">Ready to transform your restaurant? Contact us today.</p>
        </div>
        <div className="grid lg:grid-cols-2 gap-12 items-start">
          {/* Info */}
          <div className="space-y-8">
            <div className="glass-card p-8 space-y-6">
               {[
                { icon: Mail, label: 'Email Us', value: 'hello@viewbite.app', color: '#2563eb' },
                { icon: Phone, label: 'Call Us', value: '+1 (555) 123-4567', color: '#3b82f6' },
                { icon: MapPin, label: 'Office', value: 'San Francisco, CA, USA', color: '#1d4ed8' },
              ].map(({ icon: Icon, label, value, color }) => (
                <div key={label} className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ background: `${color}15`, border: `1px solid ${color}30` }}>
                    <Icon className="w-5 h-5" style={{ color }} />
                  </div>
                   <div>
                    <div className="text-xs text-slate-500 uppercase tracking-wider">{label}</div>
                    <div className="text-slate-800 font-medium">{value}</div>
                  </div>
                </div>
              ))}
            </div>
             <div className="glass-card p-8">
              <h3 className="text-lg font-bold text-slate-800 mb-2">🚀 Book a Demo</h3>
              <p className="text-slate-600 text-sm mb-4">See ViewBite in action with a personalized demo for your restaurant.</p>
              <a href="/signup" className="btn-gold text-sm px-6 py-3 inline-flex">Schedule Demo →</a>
            </div>
          </div>
          {/* Form */}
           <div className="glass-card p-8">
            <h3 className="text-xl font-bold text-slate-800 mb-6">Send us a message</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                 <div>
                  <label className="block text-xs text-slate-600 mb-1">Your Name</label>
                  <input className="input-field" placeholder="John Smith" value={form.name}
                    onChange={e => setForm({ ...form, name: e.target.value })} required />
                </div>
                <div>
                  <label className="block text-xs text-slate-600 mb-1">Email Address</label>
                  <input className="input-field" type="email" placeholder="john@restaurant.com" value={form.email}
                    onChange={e => setForm({ ...form, email: e.target.value })} required />
                </div>
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">Restaurant Name (optional)</label>
                <input className="input-field" placeholder="Your Restaurant" value={form.restaurant}
                  onChange={e => setForm({ ...form, restaurant: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">Inquiry Type</label>
                <select className="input-field" value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
                  <option value="general">General Inquiry</option>
                  <option value="demo">Request a Demo</option>
                  <option value="pricing">Pricing Question</option>
                  <option value="support">Technical Support</option>
                  <option value="partnership">Partnership</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">Message</label>
                <textarea className="input-field" rows={5} placeholder="Tell us about your restaurant and how we can help..." value={form.message}
                  onChange={e => setForm({ ...form, message: e.target.value })} required />
              </div>
              <button type="submit" className="btn-primary w-full justify-center" disabled={sending}>
                {sending ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full spin" /> : <Send className="w-4 h-4" />}
                {sending ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
