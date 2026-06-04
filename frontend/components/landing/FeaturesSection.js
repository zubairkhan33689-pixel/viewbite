'use client';

const features = [
  { icon: '🥽', title: 'WebAR Viewer', desc: 'Customers view 3D food models directly in mobile browser. No app, no downloads — just scan and explore.', color: '#6366f1' },
  { icon: '📊', title: 'Real-time Analytics', desc: 'Track QR scans, AR views, most-viewed items, and customer behavior from your dashboard.', color: '#a855f7' },
  { icon: '🏷️', title: 'Health Filters', desc: 'Smart dietary filters — vegan, halal, gluten-free, keto. Customers find what works for them instantly.', color: '#ec4899' },
  { icon: '🎨', title: 'Custom Branding', desc: 'Full white-label branding with your logo, colors, and style. Your restaurant, your identity.', color: '#f59e0b' },
  { icon: '⚡', title: 'QR Code Generation', desc: 'Instantly generate, customize, and download QR codes for tables, receipts, and marketing materials.', color: '#10b981' },
  { icon: '🔧', title: 'Live Customization', desc: 'Customers can add/remove toppings, change sizes, and see pricing update in real-time with 3D feedback.', color: '#06b6d4' },
  { icon: '🍳', title: 'Kitchen Transparency', desc: 'Show real-time kitchen status, hygiene scores, and preparation times. Build customer trust.', color: '#f97316' },
  { icon: '🔐', title: 'Role-Based Access', desc: 'Secure multi-role system for owners, staff, and admins. Each user sees only what they need.', color: '#6366f1' },
];

export default function FeaturesSection() {
  return (
    <section id="features" className="py-24 relative" style={{ background: 'rgba(37, 99, 235, 0.02)' }}>
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <div className="badge badge-primary mb-4 inline-flex">✨ Platform Features</div>
          <h2 className="text-4xl lg:text-5xl font-bold font-display mb-4">
            Everything Your Restaurant <span className="gradient-text">Needs</span>
          </h2>
          <p className="text-slate-600 text-lg max-w-2xl mx-auto">
            A complete SaaS platform built for modern restaurants — from AR menus to powerful analytics.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature) => (
            <div key={feature.title} className="glass-card glass-card-hover p-6 group">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl mb-4 transition-all duration-300 group-hover:scale-110"
                style={{ background: `${feature.color}15`, border: `1px solid ${feature.color}30` }}>
                {feature.icon}
              </div>
              <h3 className="text-lg font-bold text-slate-800 mb-2">{feature.title}</h3>
              <p className="text-slate-600 text-sm leading-relaxed">{feature.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
