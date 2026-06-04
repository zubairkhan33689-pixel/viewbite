'use client';

const steps = [
  {
    number: '01',
    icon: '🏪',
    title: 'Restaurant Signs Up',
    description: 'Restaurant owner creates an account, sets up their profile, and uploads their menu items with images and 3D models.',
    color: '#6366f1',
  },
  {
    number: '02',
    icon: '📦',
    title: 'Upload 3D Food Models',
    description: 'Upload .glb 3D models for each food item. Our platform supports all standard WebAR-compatible 3D formats.',
    color: '#8b5cf6',
  },
  {
    number: '03',
    icon: '📱',
    title: 'Generate QR Code',
    description: 'Instantly generate a unique QR code for your menu. Print it on tables, receipts, or display it anywhere.',
    color: '#a855f7',
  },
  {
    number: '04',
    icon: '🥽',
    title: 'Customer Views in AR',
    description: 'Customers scan the QR code with any phone camera. The menu opens instantly in their browser — no app needed!',
    color: '#ec4899',
  },
];

export default function HowItWorksSection() {
  return (
    <section id="how-it-works" className="py-24 relative">
      {/* Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full opacity-5"
          style={{ background: 'radial-gradient(circle, #2563eb, transparent)' }} />
      </div>

      <div className="max-w-7xl mx-auto px-6">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="badge badge-primary mb-4 inline-flex">⚡ Simple Process</div>
          <h2 className="text-4xl lg:text-5xl font-bold font-display mb-4">
            How <span className="gradient-text">ViewBite</span> Works
          </h2>
          <p className="text-slate-600 text-lg max-w-2xl mx-auto">
            From setup to AR experience in minutes. Our streamlined process makes WebAR accessible for every restaurant.
          </p>
        </div>

        {/* Steps */}
        <div className="relative">
          {/* Connector line */}
          <div className="hidden lg:block absolute top-16 left-[12.5%] right-[12.5%] h-px"
            style={{ background: 'linear-gradient(90deg, transparent, #2563eb, #3b82f6, #60a5fa, transparent)' }} />

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((step, i) => (
              <div key={step.number} className="relative text-center group">
                {/* Circle */}
                <div className="relative mx-auto w-20 h-20 rounded-full flex items-center justify-center mb-6 transition-all duration-500 group-hover:scale-110"
                  style={{
                    background: `radial-gradient(circle, ${step.color}30, ${step.color}10)`,
                    border: `2px solid ${step.color}50`,
                    boxShadow: `0 0 30px ${step.color}30`,
                  }}>
                  <span className="text-3xl">{step.icon}</span>
                  <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white"
                    style={{ background: step.color }}>
                    {i + 1}
                  </div>
                </div>

                {/* Content */}
                <div className="glass-card glass-card-hover p-6">
                  <div className="text-xs font-bold mb-2" style={{ color: step.color }}>STEP {step.number}</div>
                  <h3 className="text-lg font-bold text-slate-800 mb-3">{step.title}</h3>
                  <p className="text-slate-600 text-sm leading-relaxed">{step.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="mt-16 text-center">
          <a href="/signup" className="btn-primary inline-flex text-base px-10 py-4">
            🚀 Start Your Free Trial
          </a>
        </div>
      </div>
    </section>
  );
}
