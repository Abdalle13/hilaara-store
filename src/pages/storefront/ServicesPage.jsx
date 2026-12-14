import React from 'react';
import { Link } from 'react-router-dom';
import { Truck, Smartphone, RefreshCw, ShieldCheck, ArrowRight } from 'lucide-react';
import { Button } from '../../components/common/Button';

const SERVICES = [
  {
    icon: Truck,
    title: 'Nationwide Express Delivery',
    subtitle: 'All 18 Somali Regions (Gobollada)',
    points: [
      'Same-day courier delivery across Mogadishu (within 4–6 hours).',
      '48–72 hour express air & road dispatch to Hargeisa, Garowe, Bosaso, Kismayo, and regional capitals.',
      'Complimentary Mogadishu shipping on orders over $100.',
    ],
  },
  {
    icon: Smartphone,
    title: 'Somali Mobile Money & COD',
    subtitle: 'Instant & Secure Checkout',
    points: [
      'Hormuud EVC Plus (*712*) for Mogadishu & South-Central Somalia.',
      'Somtel eDahab (*789*) nationwide.',
      'Telesom ZAAD (*880*) across Somaliland, plus Pay on Delivery in Mogadishu.',
    ],
  },
  {
    icon: RefreshCw,
    title: 'Direct Size Guarantee & Exchanges',
    subtitle: 'Tailored Peace of Mind',
    points: [
      '7-day easy size exchange on unworn garments with original tags.',
      'Generous internal seam allowances on Khamiis & Safari Blazers for effortless local tailoring.',
      'Dedicated WhatsApp & phone support for sizing guidance before dispatch.',
    ],
  },
  {
    icon: ShieldCheck,
    title: 'Verified Fabric Authenticity',
    subtitle: 'Quality Inspection Before Dispatch',
    points: [
      'Every piece is steam-finished, quality-checked, and sealed in HILAARA protective packaging.',
      'Zero synthetic shortcuts on our pure Egyptian flax and silk-chiffon collections.',
    ],
  },
];

export const ServicesPage = () => {
  return (
    <div className="bg-warm-ivory min-h-screen py-12 lg:py-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="text-xs uppercase tracking-widest-brand text-muted-olive font-semibold block">
            Client Services & Standards
          </span>
          <h1 className="font-serif text-4xl sm:text-5xl font-normal text-charcoal">
            Delivery, Payments & Care
          </h1>
          <p className="text-sm text-muted-text leading-relaxed">
            Seamless fulfillment built for Somalia — from instant mobile wallet checkout to doorstep courier handover.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {SERVICES.map(({ icon: Icon, title, subtitle, points }) => (
            <div
              key={title}
              className="bg-white border border-soft-beige rounded-xs p-7 sm:p-8 shadow-soft space-y-4"
            >
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 rounded-full bg-warm-ivory border border-soft-beige flex items-center justify-center text-charcoal shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[11px] uppercase tracking-wider-brand text-muted-olive font-semibold block">
                    {subtitle}
                  </span>
                  <h2 className="font-serif text-xl sm:text-2xl font-medium text-charcoal mt-0.5">
                    {title}
                  </h2>
                </div>
              </div>
              <ul className="space-y-2 pt-2 border-t border-soft-beige/60 text-xs sm:text-sm text-muted-text">
                {points.map((pt) => (
                  <li key={pt} className="flex items-start gap-2">
                    <span className="text-muted-olive font-bold mt-0.5">•</span>
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="bg-[#191A17] text-white rounded-xs p-8 sm:p-10 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-1 text-center sm:text-left">
            <h3 className="font-serif text-2xl font-light">Need help with an order or custom sizing?</h3>
            <p className="text-xs sm:text-sm text-soft-beige/75">
              Our Mogadishu & Hargeisa concierge team responds within minutes.
            </p>
          </div>
          <Link to="/contact" className="shrink-0">
            <Button variant="white" size="lg" icon={ArrowRight} iconPosition="right">
              Contact Us
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ServicesPage;
