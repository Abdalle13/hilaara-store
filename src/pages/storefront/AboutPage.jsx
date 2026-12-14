import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles, Shield, Truck } from 'lucide-react';
import { Button } from '../../components/common/Button';

const PILLARS = [
  {
    icon: Sparkles,
    title: 'Heritage Craftsmanship',
    desc: 'Every Dirac, Guntiino, Khamiis, and Safari Blazer is finished by master tailors honoring Somali sartorial tradition with modern precision.',
  },
  {
    icon: Shield,
    title: 'Natural Horn Fabrics',
    desc: 'We source breathable 320 GSM Egyptian flax linen, genuine silk-chiffon, and hand-guided gold lurex embroidery built to last.',
  },
  {
    icon: Truck,
    title: 'Nationwide Fulfillment',
    desc: 'Same-day courier dispatch across Mogadishu and 48–72 hour express delivery to Hargeisa, Garowe, Bosaso, Kismayo, and all 18 regions.',
  },
];

export const AboutPage = () => {
  return (
    <div className="bg-warm-ivory min-h-screen">
      {/* Editorial Header */}
      <section className="bg-[#191A17] text-white py-16 lg:py-24">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-5">
          <span className="text-xs uppercase tracking-widest-brand text-soft-beige/70 font-semibold block">
            The House of HILAARA
          </span>
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-light tracking-tight">
            Somali elegance, tailored for the modern sovereign.
          </h1>
          <p className="text-sm sm:text-base text-soft-beige/80 max-w-2xl mx-auto leading-relaxed font-light">
            Founded between Mogadishu and Hargeisa, HILAARA bridges timeless Horn of Africa dressmaking with contemporary architectural silhouettes.
          </p>
        </div>
      </section>

      {/* Story Split */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="lg:col-span-6 aspect-[4/5] rounded-xs overflow-hidden border border-soft-beige shadow-card"
          >
            <img
              src="https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=1000&q=85"
              alt="HILAARA Atelier Craft"
              className="w-full h-full object-cover"
            />
          </motion.div>

          <div className="lg:col-span-6 space-y-6">
            <span className="text-xs uppercase tracking-widest-brand text-muted-olive font-semibold block">
              Our Story
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-normal text-charcoal leading-tight">
              From ceremonial gatherings to everyday poise.
            </h2>
            <p className="text-sm sm:text-base text-muted-text leading-relaxed">
              We started HILAARA with a simple conviction: discerning patrons in Somalia deserve garments crafted from authentic natural fibers, tailored with clean lines, and delivered with effortless modern convenience.
            </p>
            <p className="text-sm sm:text-base text-muted-text leading-relaxed">
              Whether it is a hand-embroidered silk Dirac for a family celebration or a structured linen Khamiis for Friday prayers and executive meetings, every piece is inspected for stitch density, drape, and lasting comfort.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link to="/shop">
                <Button variant="primary" size="lg" icon={ArrowRight} iconPosition="right">
                  Explore Collection
                </Button>
              </Link>
              <Link to="/contact">
                <Button variant="outline" size="lg">
                  Contact Atelier
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 3 Pillars */}
      <section className="bg-white border-y border-soft-beige py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {PILLARS.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="p-7 bg-warm-ivory/60 border border-soft-beige rounded-xs space-y-3">
                <div className="w-11 h-11 rounded-full bg-charcoal text-white flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-serif text-xl font-medium text-charcoal">{title}</h3>
                <p className="text-xs sm:text-sm text-muted-text leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default AboutPage;
