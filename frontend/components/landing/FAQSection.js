'use client';
import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

const faqs = [
  { q: 'Do customers need to download an app to view AR menus?', a: 'No! Customers simply scan the QR code with their phone camera and the AR menu opens directly in their mobile browser. No app download, no friction.' },
  { q: 'What 3D model formats does ViewBite support?', a: 'ViewBite supports .glb and .gltf 3D model formats, which are the industry standard for WebAR. Compatible with all major browsers on iOS and Android.' },
  { q: 'How long does it take to set up?', a: 'Most restaurants are up and running in under an hour. Create account, upload menu items and 3D models, then generate your QR code.' },
  { q: 'Can I use ViewBite for multiple restaurant locations?', a: 'Yes! Our Enterprise plan supports multiple locations under a single account with centralized control and separate analytics per location.' },
  { q: 'How do I get 3D models for my food items?', a: 'You can hire a 3D artist, use free model libraries like Sketchfab, or use our partner service for professional food 3D models.' },
  { q: 'Is my customer data secure?', a: 'Absolutely. We use industry-standard encryption, secure JWT authentication, and never sell your data. All restaurant data is fully isolated.' },
  { q: 'What browsers support WebAR?', a: 'WebAR works on Chrome (Android), Safari (iOS 12+), Edge, and most modern mobile browsers. Graceful 3D fallback on unsupported browsers.' },
  { q: 'Can I customize the AR menu with my branding?', a: 'Yes! Starter and above include custom branding — set your colors, logo, and style. Your customers see your brand identity perfectly.' },
];

export default function FAQSection() {
  const [open, setOpen] = useState(null);

  return (
    <section id="faq" className="py-24 relative">
      <div className="max-w-3xl mx-auto px-6">
        <div className="text-center mb-16">
          <div className="badge badge-primary mb-4 inline-flex">❓ FAQ</div>
          <h2 className="text-4xl lg:text-5xl font-bold font-display mb-4">
            Frequently Asked <span className="gradient-text">Questions</span>
          </h2>
          <p className="text-slate-600 text-lg">Everything you need to know about ViewBite.</p>
        </div>
        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <div key={i} className="glass-card overflow-hidden transition-all duration-300"
              style={{ border: open === i ? '1px solid rgba(37, 99, 235, 0.4)' : '1px solid #e2e8f0' }}>
              <button className="w-full flex items-center justify-between p-6 text-left group"
                onClick={() => setOpen(open === i ? null : i)}>
                <span className="font-semibold text-slate-800 pr-4 text-sm md:text-base">{faq.q}</span>
                <ChevronDown className={`w-5 h-5 text-blue-600 flex-shrink-0 transition-transform duration-300 ${open === i ? 'rotate-180' : ''}`} />
              </button>
              {open === i && (
                <div className="px-6 pb-6 border-t border-slate-100">
                  <p className="text-slate-600 text-sm leading-relaxed pt-4">{faq.a}</p>
                </div>
              )}
            </div>
          ))}
        </div>
        <div className="mt-12 text-center glass-card p-8">
          <div className="text-2xl mb-3">💬</div>
          <h3 className="text-lg font-bold text-slate-800 mb-2">Still have questions?</h3>
          <p className="text-slate-600 text-sm mb-4">Our team is here to help.</p>
          <a href="#contact" className="btn-primary text-sm px-6 py-3">Contact Support</a>
        </div>
      </div>
    </section>
  );
}
