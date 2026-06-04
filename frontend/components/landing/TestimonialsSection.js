'use client';
import { Star } from 'lucide-react';

const testimonials = [
  { name: 'Ahmed Al-Rashid', role: 'Owner, Spice Garden', avatar: '👨‍🍳', rating: 5, text: 'ViewBite completely transformed how our customers interact with our menu. AR views of our biriyani went up 300% in the first week. Absolutely mind-blowing technology!', restaurant: 'Fine Dining • Dubai' },
  { name: 'Sarah Johnson', role: 'CEO, Burger Bliss Chain', avatar: '👩‍💼', rating: 5, text: "We integrated ViewBite across all 12 of our locations. The personalized menu experience alone has increased our average order value by 28%. Best investment we've made this year.", restaurant: 'Fast Food Chain • London' },
  { name: 'Marco Rossi', role: 'Head Chef, La Trattoria', avatar: '👨‍🍳', rating: 5, text: 'Our customers can now see exactly what their dish will look like before ordering. We have seen a 45% reduction in order complaints and returns. Extraordinary platform!', restaurant: 'Italian Restaurant • Milan' },
  { name: 'Priya Sharma', role: 'Manager, The Curry House', avatar: '👩‍🍳', rating: 5, text: "The setup took less than 30 minutes. The analytics dashboard gives me insights I never had before — which dishes are most viewed, when people scan, everything!", restaurant: 'Indian Restaurant • Toronto' },
  { name: 'James Park', role: 'Owner, Seoul BBQ', avatar: '👨‍💼', rating: 5, text: 'Customers love placing our BBQ meats in AR on their table! The customization panel is brilliant — they can build their platter virtually. Sales up 35% this quarter.', restaurant: 'Korean BBQ • New York' },
  { name: 'Fatima Al-Hassan', role: 'Director, Desert Rose Café', avatar: '👩‍💼', rating: 5, text: 'The halal and dietary filter features are exactly what we needed. Our customers trust us more now because they can see ingredient details in an interactive way.', restaurant: 'Café • Abu Dhabi' },
];

export default function TestimonialsSection() {
  return (
    <section id="testimonials" className="py-24 relative" style={{ background: 'rgba(37, 99, 235, 0.02)' }}>
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <div className="badge badge-primary mb-4 inline-flex">💬 Testimonials</div>
          <h2 className="text-4xl lg:text-5xl font-bold font-display mb-4">
            Loved by <span className="gradient-text">500+ Restaurants</span>
          </h2>
           <p className="text-slate-600 text-lg">Real results from real restaurant owners worldwide.</p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {testimonials.map((t, i) => (
            <div key={t.name} className="glass-card glass-card-hover p-6 flex flex-col gap-4"
              style={{ animationDelay: `${i * 0.1}s` }}>
              {/* Stars */}
              <div className="flex gap-1">
                {[...Array(t.rating)].map((_, j) => (
                  <Star key={j} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                ))}
              </div>
              {/* Text */}
               <p className="text-slate-600 text-sm leading-relaxed flex-1">"{t.text}"</p>
              {/* Author */}
               <div className="flex items-center gap-3 pt-2 border-t border-slate-100">
                <div className="w-10 h-10 rounded-full flex items-center justify-center text-xl"
                  style={{ background: 'linear-gradient(135deg, rgba(37, 99, 235, 0.15), rgba(96, 165, 250, 0.1))' }}>
                  {t.avatar}
                </div>
                <div>
                  <div className="text-slate-800 font-semibold text-sm">{t.name}</div>
                  <div className="text-slate-500 text-xs">{t.role}</div>
                  <div className="text-blue-600 text-xs">{t.restaurant}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
