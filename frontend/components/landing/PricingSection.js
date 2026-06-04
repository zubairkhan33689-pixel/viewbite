'use client';
import Link from 'next/link';
import { Check, Zap, Star, Building } from 'lucide-react';

const plans = [
  {
    name: 'Free',
    price: 0,
    period: '/month',
    desc: 'Perfect for trying out ViewBite',
    icon: '🌱',
    features: ['10 menu items', '3 AR 3D models', '100 scans/month', 'Basic analytics', 'QR code generation', 'Standard support'],
    limitations: ['No custom branding', 'Basic analytics only'],
    cta: 'Get Started Free',
    ctaLink: '/signup',
    highlight: false,
    color: '#64748b',
  },
  {
    name: 'Starter',
    price: 29,
    period: '/month',
    desc: 'For growing restaurants',
    icon: '🚀',
    features: ['50 menu items', '20 AR 3D models', '1,000 scans/month', 'Standard analytics', 'Custom branding', 'QR code generation', 'Priority support'],
    limitations: ['Basic analytics only'],
    cta: 'Start Starter Plan',
    ctaLink: '/signup',
    highlight: false,
    color: '#2563eb',
  },
  {
    name: 'Pro',
    price: 79,
    period: '/month',
    desc: 'For serious restaurant businesses',
    icon: '⭐',
    features: ['Unlimited menu items', 'Unlimited 3D models', '10,000 scans/month', 'Advanced analytics', 'Custom branding', 'Health filters', 'Priority support', 'API access'],
    limitations: [],
    cta: 'Go Pro',
    ctaLink: '/signup',
    highlight: true,
    color: '#1d4ed8',
    badge: 'Most Popular',
  },
  {
    name: 'Enterprise',
    price: 199,
    period: '/month',
    desc: 'For chains and franchises',
    icon: '🏢',
    features: ['Everything in Pro', 'Unlimited scans', 'Multi-location support', 'Dedicated account manager', 'Custom integrations', 'SLA guarantee', 'White-label solution', '24/7 support'],
    limitations: [],
    cta: 'Contact Sales',
    ctaLink: '/contact',
    highlight: false,
    color: '#f59e0b',
  },
];

export default function PricingSection() {
  return (
    <section id="pricing" className="py-24 relative">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <div className="badge badge-primary mb-4 inline-flex">💰 Simple Pricing</div>
          <h2 className="text-4xl lg:text-5xl font-bold font-display mb-4">
            Plans That <span className="gradient-text">Scale With You</span>
          </h2>
          <p className="text-slate-600 text-lg max-w-2xl mx-auto">
            Start free, grow as you need. No hidden fees. Cancel anytime.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {plans.map((plan) => (
            <div key={plan.name} className={`relative rounded-2xl p-6 flex flex-col transition-all duration-300 hover:-translate-y-2 ${plan.highlight ? 'glow-primary' : ''}`}
              style={{
                background: plan.highlight
                  ? 'linear-gradient(135deg, rgba(37, 99, 235, 0.08), rgba(96, 165, 250, 0.05))'
                  : '#ffffff',
                border: plan.highlight ? '1px solid rgba(37, 99, 235, 0.4)' : '1px solid #e2e8f0',
                boxShadow: '0 10px 30px rgba(0, 0, 0, 0.03)',
              }}>
              {plan.badge && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="badge badge-primary text-xs px-3 py-1">⭐ {plan.badge}</span>
                </div>
              )}

              <div className="mb-6">
                <div className="text-3xl mb-3">{plan.icon}</div>
                <h3 className="text-xl font-bold text-slate-800 font-display">{plan.name}</h3>
                <p className="text-slate-600 text-sm mt-1">{plan.desc}</p>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="text-4xl font-bold font-display" style={{ color: plan.color }}>
                    {plan.price === 0 ? 'Free' : `$${plan.price}`}
                  </span>
                  {plan.price > 0 && <span className="text-slate-500 text-sm">{plan.period}</span>}
                </div>
              </div>

              <ul className="space-y-3 flex-1 mb-6">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2 text-sm text-slate-600">
                    <Check className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: plan.color }} />
                    {feature}
                  </li>
                ))}
              </ul>

              <Link href={plan.ctaLink}
                className="block text-center py-3 rounded-xl font-semibold text-sm transition-all duration-300 hover:-translate-y-1"
                style={{
                  background: plan.highlight ? 'linear-gradient(135deg, #2563eb, #1d4ed8)' : `${plan.color}15`,
                  color: plan.highlight ? '#fff' : plan.color,
                  border: `1px solid ${plan.color}40`,
                  boxShadow: plan.highlight ? '0 4px 20px rgba(37, 99, 235, 0.3)' : 'none',
                }}>
                {plan.cta}
              </Link>
            </div>
          ))}
        </div>

        <p className="text-center text-slate-500 text-sm mt-8">
          All plans include 14-day free trial • No credit card required • Cancel anytime
        </p>
      </div>
    </section>
  );
}
