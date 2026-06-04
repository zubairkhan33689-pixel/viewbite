'use client';
import Link from 'next/link';
import { Scan, Star, ArrowRight, Play, Sparkles, Zap, ChevronRight } from 'lucide-react';

const stats = [
  { value: '500+', label: 'Restaurants' },
  { value: '2M+', label: 'AR Views' },
  { value: '40%', label: 'Sales Boost' },
  { value: '4.9★', label: 'App Rating' },
];

const tags = [
  { icon: '🌿', label: 'Vegan Friendly' },
  { icon: '🔥', label: 'Spicy' },
  { icon: '✅', label: 'Halal' },
  { icon: '⚡', label: 'Fast Prep' },
];

export default function HeroSection() {
  return (
    <section id="home" className="relative min-h-screen flex items-center pt-20 pb-16 overflow-hidden">
      {/* Background particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(20)].map((_, i) => (
          <div key={i} className="absolute rounded-full opacity-20"
            style={{
              width: Math.random() * 6 + 2 + 'px',
              height: Math.random() * 6 + 2 + 'px',
              background: i % 3 === 0 ? '#3b82f6' : i % 3 === 1 ? '#06b6d4' : '#6366f1',
              left: Math.random() * 100 + '%',
              top: Math.random() * 100 + '%',
              animation: `float ${5 + Math.random() * 5}s ease-in-out ${Math.random() * 3}s infinite`,
            }}
          />
        ))}
      </div>

      <div className="max-w-7xl mx-auto px-6 w-full">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <div className="space-y-8 fade-in-up">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium"
              style={{ background: 'rgba(37,99,235,0.08)', border: '1px solid rgba(37,99,235,0.2)', color: '#1d4ed8' }}>
              <Sparkles className="w-4 h-4 text-yellow-400" />
              <span>WebAR Technology — No App Download Needed</span>
              <ChevronRight className="w-3 h-3" />
            </div>

            {/* Heading */}
            <h1 className="text-5xl lg:text-7xl font-bold font-display leading-tight">
              Your Menu in{' '}
              <span className="gradient-text">Augmented</span>
              <br />
              <span className="gradient-text">Reality</span>
            </h1>

            {/* Subheading */}
            <p className="text-lg text-slate-600 max-w-xl leading-relaxed">
              Transform your restaurant menu into an immersive WebAR experience.
              Customers scan a QR code and instantly see your food in 3D — directly in their browser.
              <span className="text-blue-600 font-medium"> No app required.</span>
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-wrap gap-4">
              <Link href="/signup" className="btn-primary text-base px-8 py-4">
                <Zap className="w-5 h-5" />
                Start Free Trial
              </Link>
              <a href="#how-it-works" className="btn-secondary text-base px-8 py-4">
                <Play className="w-4 h-4" />
                Watch Demo
              </a>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-4 gap-4 pt-4">
              {stats.map((stat) => (
                <div key={stat.label} className="text-center">
                  <div className="text-2xl font-bold gradient-text font-display">{stat.value}</div>
                  <div className="text-xs text-slate-500 mt-1">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Right — AR Menu Preview Card */}
          <div className="relative fade-in-up-delay-2">
            {/* Glow background */}
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 via-cyan-500/5 to-transparent rounded-3xl blur-3xl scale-110" />

            {/* Main phone mockup */}
            <div className="relative glass-card gradient-border p-1 max-w-sm mx-auto float-anim">
              <div className="rounded-2xl overflow-hidden"
                style={{ background: '#ffffff', border: '1px solid #cbd5e1' }}>
                {/* Phone header */}
                <div className="px-4 py-3 flex items-center justify-between"
                  style={{ background: 'rgba(37,99,235,0.05)', borderBottom: '1px solid rgba(37,99,235,0.1)' }}>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-red-500" />
                    <div className="w-2 h-2 rounded-full bg-yellow-500" />
                    <div className="w-2 h-2 rounded-full bg-green-500" />
                  </div>
                  <div className="text-xs text-slate-500 px-3 py-1 rounded-full"
                    style={{ background: 'rgba(0,0,0,0.03)' }}>viewbite.app/menu/...</div>
                  <Scan className="w-4 h-4 text-blue-600" />
                </div>

                {/* AR Preview Area */}
                <div className="relative aspect-[9/14] overflow-hidden" style={{ background: 'linear-gradient(135deg, #f8fafc, #eff6ff)' }}>
                  {/* Restaurant header */}
                  <div className="absolute top-0 left-0 right-0 p-4"
                    style={{ background: 'linear-gradient(180deg, rgba(255,255,255,0.9), transparent)' }}>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-lg">🍕</div>
                      <div>
                        <div className="text-sm font-bold text-slate-800">Bella Vista</div>
                        <div className="text-xs text-slate-600">Italian Cuisine • ⭐ 4.9</div>
                      </div>
                      <div className="ml-auto flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium"
                        style={{ background: 'rgba(16,185,129,0.2)', color: '#34d399', border: '1px solid rgba(16,185,129,0.3)' }}>
                        <span className="w-1.5 h-1.5 rounded-full bg-green-400 pulse-dot" />
                        Open
                      </div>
                    </div>
                  </div>

                  {/* 3D model placeholder */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center">
                      <div className="text-8xl mb-4" style={{ animation: 'float 4s ease-in-out infinite' }}>🍕</div>
                      <div className="text-slate-800 font-semibold text-sm">Margherita Pizza</div>
                      <div className="text-slate-600 text-xs mt-1">Rotate • Zoom • Place in AR</div>
                      <div className="mt-3 flex justify-center gap-1">
                        {['←', '↺', '→'].map((s, i) => (
                          <div key={i} className="w-7 h-7 rounded-full flex items-center justify-center text-xs"
                            style={{ background: 'rgba(37,99,235,0.08)', color: '#1d4ed8', border: '1px solid rgba(37,99,235,0.2)' }}>
                            {s}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* AR indicator */}
                  <div className="absolute top-16 right-3 flex flex-col gap-2">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm"
                      style={{ background: 'rgba(37,99,235,0.1)', border: '1px solid rgba(37,99,235,0.2)', color: '#1d4ed8' }}>🔲</div>
                    <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm"
                      style={{ background: 'rgba(37,99,235,0.1)', border: '1px solid rgba(37,99,235,0.2)', color: '#1d4ed8' }}>⊕</div>
                  </div>

                  {/* Bottom info panel */}
                  <div className="absolute bottom-0 left-0 right-0 p-4"
                    style={{ background: 'linear-gradient(0deg, rgba(255,255,255,0.95), rgba(255,255,255,0.5) 70%, transparent)' }}>
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <div className="text-slate-800 font-bold text-base">Margherita Pizza</div>
                        <div className="text-slate-600 text-xs">Tomato • Mozzarella • Basil</div>
                      </div>
                      <div className="text-right">
                        <div className="text-blue-600 font-bold text-lg">$18.99</div>
                        <div className="text-xs text-slate-500">320 cal</div>
                      </div>
                    </div>
                    <div className="flex gap-2 flex-wrap mb-3">
                      {tags.map((tag) => (
                        <span key={tag.label} className="text-xs px-2 py-0.5 rounded-full"
                          style={{ background: 'rgba(37,99,235,0.08)', color: '#1d4ed8', border: '1px solid rgba(37,99,235,0.2)' }}>
                          {tag.icon} {tag.label}
                        </span>
                      ))}
                    </div>
                    <button className="w-full py-2.5 rounded-xl text-sm font-bold text-white"
                      style={{ background: 'linear-gradient(135deg, #2563eb, #1d4ed8)' }}>
                      🥽 View in AR
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Floating badge */}
            <div className="absolute -bottom-4 -left-4 glass-card px-3 py-2 flex items-center gap-2 shadow-xl">
              <div className="w-2 h-2 rounded-full bg-green-500 pulse-dot" />
              <div className="text-xs font-medium text-green-600">+40% sales via AR</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
