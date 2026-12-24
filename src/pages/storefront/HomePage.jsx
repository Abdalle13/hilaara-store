import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  Truck,
  Shield,
  CreditCard,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Star,
  CheckCircle2,
} from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { ProductGrid } from '../../components/product/ProductGrid';
import { Button } from '../../components/common/Button';
import { REAL_PRODUCTS, REAL_CATEGORIES } from '../../data/catalog';

// ─── Animation Variants ───────────────────────────────────────────────────────
const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
};

// ─── Hero Slides Data ──────────────────────────────────────────────────────────
const HERO_SLIDES = [
  {
    id: 'slide-women-haute',
    title: 'Elegance woven in',
    titleItalic: 'gold & silk.',
    description:
      'Artisanal silk-chiffon Dirac sets and hand-embroidered Guntiino ensembles. Fluid draping paired with delicate gold lurex threading, tailored for celebratory gatherings and sovereign moments.',
    image: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1400&q=90',
    tag: 'Haute Dirac & Guntiino',
    primaryCta: {
      label: "Explore Women's Haute",
      href: '/collections/womens-dirac-caftans',
    },
    secondaryCta: {
      label: 'Explore Catalog',
      href: '/shop',
    },
  },
  {
    id: 'slide-men-sartorial',
    title: 'Sculpted for the',
    titleItalic: 'modern sovereign.',
    description:
      'Pure Egyptian linen Khamiis, structured Safari Blazers, and woven formal Macawis. Engineered for commanding poise, effortless breathability, and timeless distinction under the Horn sun.',
    image: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1400&q=90',
    tag: 'Sartorial Linen & Blazers',
    primaryCta: {
      label: "Explore Men's Tailoring",
      href: '/collections/mens-khamiis-caftans',
    },
    secondaryCta: {
      label: 'Safari Blazers',
      href: '/collections/mens-tailoring-blazers',
    },
  },
  {
    id: 'slide-women-velvet',
    title: 'The undeniable',
    titleItalic: 'radiance of Hilaara.',
    description:
      'Heavy royal velvet Dirac with intricate beaded cuffs and delicate sheen. A celebration of Somali grace designed to leave an indelible impression at every formal banquet and wedding.',
    image: 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=1400&q=90',
    tag: 'Royal Velvet & Crystals',
    primaryCta: {
      label: 'Discover Evening Wear',
      href: '/collections/womens-guntiino-evening',
    },
    secondaryCta: {
      label: 'New Arrivals',
      href: '/collections/new-arrivals',
    },
  },
];

// ─── Benefits Data ────────────────────────────────────────────────────────────
const BENEFITS = [
  {
    icon: Truck,
    title: 'Nationwide Express Logistics',
    desc: 'Same-day delivery in Mogadishu; 48-72h express courier to Hargeisa, Garowe, Bosaso and Kismayo.',
  },
  {
    icon: CreditCard,
    title: 'Seamless Mobile Wallets',
    desc: 'Instant checkout with Hormuud EVC Plus, Somtel eDahab, Telesom ZAAD, or Pay on Delivery.',
  },
  {
    icon: Shield,
    title: '100% Authentic Horn Fabrics',
    desc: 'Genuine silk-chiffon, pure flax linen, and artisanal embroidery verified for lasting quality.',
  },
  {
    icon: RefreshCw,
    title: 'Direct Size Guarantee',
    desc: 'Tailored dimensions with generous internal seams and simple exchanges for peace of mind.',
  },
];

// ─── Patron Testimonials ──────────────────────────────────────────────────────
const PATRON_REVIEWS = [
  {
    quote:
      'The drape of the Silk Blend Dirac is sublime. It arrived in Mogadishu within 4 hours via courier, beautifully boxed, and the EVC Plus payment was instantaneous.',
    author: 'Fadumo Xasan A.',
    city: 'Mogadishu (Waberi)',
    item: 'Somali Silk Blend Dirac & Scarf Set',
    rating: 5,
  },
  {
    quote:
      'Finding real 320 GSM pure linen Khamiis with sharp modern tailoring in the Horn was nearly impossible until HILAARA. Immaculate collar finishing.',
    author: 'Eng. Guled M. Warsame',
    city: 'Hargeisa (Jigjiga Yar)',
    item: 'Tailored Pure Linen Caftan',
    rating: 5,
  },
  {
    quote:
      'The gold thread embroidery on the Guntiino caught every eye at my sister’s wedding banquet. Truly regal craftsmanship and unmatched service.',
    author: 'Ayan Dahir Shire',
    city: 'Garowe (Puntland)',
    item: 'Embroidered Gold Thread Guntiino',
    rating: 5,
  },
  {
    quote:
      'I ordered the Safari Blazer for an official summit in Bosaso. The cut, breathable weave, and stitching surpassed international bespoke standards.',
    author: 'Khadar Cismaan K.',
    city: 'Bosaso (Bari)',
    item: "Men's Safari Blazer & Caftan",
    rating: 5,
  },
  {
    quote:
      'The deep crimson velvet Dirac has a royal weight and delicate luster. Fast dispatch to Kismayo and seamless Zaad payment.',
    author: 'Maryan Cabdiraxmaan',
    city: 'Kismayo (Jubbada Hoose)',
    item: 'Crimson Velvet Regal Dirac',
    rating: 5,
  },
  {
    quote:
      'Superb craftsmanship that honors traditional Somali elegance while fitting contemporary luxury wardrobes. Delivery was prompt and packaging was immaculate.',
    author: 'Dr. Bilal Nuur H.',
    city: 'Borama (Awdal)',
    item: 'Handcrafted Heritage Macawis',
    rating: 5,
  },
];

// ─── 1. Full-Bleed Immersive Editorial Hero with Silent Animation ────────────
const EditorialHero = () => {
  const [current, setCurrent] = useState(0);
  const slide = HERO_SLIDES[current];

  // Silent automatic cross-fade animation every 7 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 7000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="relative min-h-[480px] sm:min-h-[640px] lg:min-h-[760px] flex items-center justify-center overflow-hidden bg-black text-white">
      {/* Background Image with Silent Cross-Fade Animation */}
      <AnimatePresence mode="sync">
        <motion.div
          key={slide.id}
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0 w-full h-full"
        >
          <img
            src={slide.image}
            alt={slide.tag}
            className="w-full h-full object-cover object-center"
            loading="eager"
          />
        </motion.div>
      </AnimatePresence>

      {/* Cinematic Luxury Dark Scrims */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/55 to-black/35 z-10" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30 z-10" />

      {/* Main Editorial Narrative Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 relative z-20 w-full">
        <div className="max-w-2xl lg:max-w-3xl space-y-6 sm:space-y-7">
          <AnimatePresence mode="wait">
            <motion.div
              key={slide.id + '-content'}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
              className="space-y-6 sm:space-y-7"
            >
              {/* Main Headline */}
              <h1 className="font-serif text-4xl sm:text-6xl lg:text-7xl xl:text-8xl font-light leading-[1.05] tracking-tight text-white">
                {slide.title}
                <span className="font-serif italic font-normal block text-soft-beige mt-2 sm:mt-3">
                  {slide.titleItalic}
                </span>
              </h1>

              {/* Subtitle */}
              <p className="text-soft-beige/90 text-sm sm:text-base lg:text-lg leading-relaxed max-w-xl font-light">
                {slide.description}
              </p>

              {/* Dual Call-to-Actions */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-2">
                <Link to={slide.primaryCta.href}>
                  <Button
                    variant="white"
                    size="lg"
                    icon={ArrowRight}
                    iconPosition="right"
                    className="w-full sm:w-auto font-medium shadow-card"
                  >
                    {slide.primaryCta.label}
                  </Button>
                </Link>
                <Link to={slide.secondaryCta.href}>
                  <Button
                    variant="outline"
                    size="lg"
                    className="w-full sm:w-auto border-white/40 text-white hover:bg-white/10 hover:border-white/70 font-medium backdrop-blur-xs"
                  >
                    {slide.secondaryCta.label}
                  </Button>
                </Link>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Interactive Slide Indicators */}
      <div className="absolute bottom-6 left-0 right-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {HERO_SLIDES.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setCurrent(idx)}
                aria-label={`Show slide ${idx + 1}: ${s.tag}`}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  idx === current
                    ? 'w-8 bg-white'
                    : 'w-2.5 bg-white/40 hover:bg-white/70'
                }`}
              />
            ))}
          </div>

          <div className="hidden sm:flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCurrent((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
              aria-label="Previous slide"
              className="p-2 rounded-full border border-white/25 bg-black/30 text-white/80 hover:text-white hover:border-white/60 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setCurrent((prev) => (prev + 1) % HERO_SLIDES.length)}
              aria-label="Next slide"
              className="p-2 rounded-full border border-white/25 bg-black/30 text-white/80 hover:text-white hover:border-white/60 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

// ─── 2. Infinite Typographic Marquee ──────────────────────────────────────────
const AtelierMarquee = () => {
  const marqueeItems = [
    'HILAARA ATELIER',
    'HAUTE SOMALI FASHION',
    'EXPRESS DISPATCH MOGADISHU & HARGEISA',
    'PURE EGYPTIAN LINEN & SILK CHIFFON',
    'INSTANT EVC PLUS & ZAAD CHECKOUT',
    'DOORSTEP MOBILE TRANSFER ON DELIVERY',
    'ETHICAL HORN ARTISANSHIP',
    'COMPLIMENTARY NATIONWIDE SHIPPING OVER $100',
  ];

  return (
    <div className="bg-[#191A17] text-soft-beige border-b border-soft-beige/10 py-3.5 overflow-hidden whitespace-nowrap select-none">
      <div className="inline-flex animate-marquee gap-8 items-center text-xs uppercase font-medium tracking-widest-brand">
        {marqueeItems.concat(marqueeItems).map((text, idx) => (
          <span key={idx} className="inline-flex items-center gap-8">
            <span className="hover:text-white transition-colors">{text}</span>
            <span className="text-muted-olive text-sm">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
};

// ─── 3. Curated Collections Bento Grid ────────────────────────────────────────
const CollectionBento = () => (
  <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
    <motion.div
      variants={fadeUp}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-60px' }}
      className="text-center mb-12 sm:mb-16 space-y-3"
    >
      <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal text-charcoal">
        Explore by Wardrobe Category
      </h2>
      <p className="text-muted-text text-sm sm:text-base max-w-xl mx-auto">
        Every garment represents a modern interpretation of heritage Somali design, constructed for celebration, office, and everyday poise.
      </p>
    </motion.div>

    {/* Bento Grid */}
    <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
      {/* Big Card: Women's Dirac & Caftans (7 cols) */}
      <motion.div
        variants={fadeUp}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '-40px' }}
        className="md:col-span-7 group relative overflow-hidden rounded-xs min-h-[380px] sm:min-h-[460px] border border-soft-beige shadow-soft"
      >
        <img
          src="https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1200&q=85"
          alt="Women's Dirac & Caftans"
          className="absolute inset-0 w-full h-full object-cover object-center transform transition-transform duration-700 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal/90 via-charcoal/30 to-transparent" />
        <Link
          to="/collections/womens-dirac-caftans"
          className="relative z-10 p-6 sm:p-10 flex flex-col justify-end h-full text-white"
        >
          <span className="text-[11px] font-semibold uppercase tracking-widest-brand text-soft-beige/80 block mb-1">
            Haute Couture • 5 Styles
          </span>
          <h3 className="font-serif text-2xl sm:text-4xl font-normal text-white group-hover:text-soft-beige transition-colors">
            Women's Dirac & Caftans
          </h3>
          <p className="text-xs sm:text-sm text-soft-beige/80 mt-1.5 max-w-md">
            Artisanal silk chiffon, gold lurex hem finishing, and matched shashi scarves for formal occasions.
          </p>
          <span className="inline-flex items-center gap-1.5 mt-4 text-xs font-semibold uppercase tracking-wider-brand text-soft-beige group-hover:gap-2.5 transition-all">
            Discover Collection <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </Link>
      </motion.div>

      {/* Right Column: 2 Stacked Cards (5 cols) */}
      <div className="md:col-span-5 grid grid-cols-1 gap-5">
        {/* Men's Tailoring */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-40px' }}
          className="group relative overflow-hidden rounded-xs min-h-[220px] sm:min-h-[225px] border border-soft-beige shadow-soft"
        >
          <img
            src="https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1000&q=85"
            alt="Men's Tailoring & Blazers"
            className="absolute inset-0 w-full h-full object-cover object-top transform transition-transform duration-700 group-hover:scale-105"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-charcoal/90 via-charcoal/40 to-transparent" />
          <Link
            to="/collections/mens-tailoring-blazers"
            className="relative z-10 p-5 sm:p-6 flex flex-col justify-end h-full text-white"
          >
            <span className="text-[10px] font-semibold uppercase tracking-widest-brand text-soft-beige/80 block">
              Sartorial • 4 Styles
            </span>
            <h3 className="font-serif text-xl sm:text-2xl font-normal text-white group-hover:text-soft-beige transition-colors">
              Men's Safari Blazers & Caftans
            </h3>
            <span className="inline-flex items-center gap-1.5 mt-2 text-xs font-semibold uppercase tracking-wider-brand text-soft-beige group-hover:gap-2.5 transition-all">
              Discover <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </Link>
        </motion.div>

        {/* Heritage Guntiino & Evening */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-40px' }}
          className="group relative overflow-hidden rounded-xs min-h-[220px] sm:min-h-[225px] border border-soft-beige shadow-soft"
        >
          <img
            src="https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=1000&q=85"
            alt="Guntiino & Evening Wear"
            className="absolute inset-0 w-full h-full object-cover object-center transform transition-transform duration-700 group-hover:scale-105"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-charcoal/90 via-charcoal/40 to-transparent" />
          <Link
            to="/collections/womens-guntiino-evening"
            className="relative z-10 p-5 sm:p-6 flex flex-col justify-end h-full text-white"
          >
            <span className="text-[10px] font-semibold uppercase tracking-widest-brand text-soft-beige/80 block">
              Traditional Elegance • Evening
            </span>
            <h3 className="font-serif text-xl sm:text-2xl font-normal text-white group-hover:text-soft-beige transition-colors">
              Gold Guntiinos & Chiffon
            </h3>
            <span className="inline-flex items-center gap-1.5 mt-2 text-xs font-semibold uppercase tracking-wider-brand text-soft-beige group-hover:gap-2.5 transition-all">
              Discover <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </Link>
        </motion.div>
      </div>
    </div>
  </section>
);

// ─── 4. Curated Featured Collection (No Filters) ──────────────────────────────
const CuratedShowcase = () => {
  const featured = REAL_PRODUCTS.slice(0, 8);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20 border-t border-soft-beige">
      <div className="mb-10">
        <div className="space-y-1">
          <span className="text-xs uppercase tracking-widest-brand text-muted-olive font-medium">
            Atelier Catalog
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-normal text-charcoal">
            Featured Collection
          </h2>
        </div>
      </div>

      {/* Grid */}
      <ProductGrid products={featured} skeletonCount={4} />

      <div className="mt-12 text-center">
        <Link to="/shop">
          <Button variant="outline" size="lg" icon={ArrowRight} iconPosition="right">
            View All
          </Button>
        </Link>
      </div>
    </section>
  );
};

// ─── 5. The HILAARA Craft & Fabric Standards ──────────────────────────────────
const CraftManifesto = () => (
  <section className="bg-[#141513] text-white py-20 lg:py-28 overflow-hidden relative">
    <div className="absolute top-1/2 left-0 w-80 h-80 bg-muted-olive/10 rounded-full blur-3xl pointer-events-none" />

    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
        {/* Left: Macro Fabric Image with Floating Tag */}
        <div className="lg:col-span-5 relative">
          <div className="relative aspect-[4/5] rounded-xs overflow-hidden border border-white/15 shadow-2xl">
            <img
              src="https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=1000&q=85"
              alt="HILAARA Fabric Detail"
              className="w-full h-full object-cover"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-charcoal/80 via-transparent to-transparent" />
            <div className="absolute bottom-6 left-6 right-6 bg-charcoal/80 backdrop-blur-md p-4 rounded-xs border border-white/20">
              <span className="text-[10px] uppercase tracking-widest-brand text-soft-beige block">
                Fabric Authenticity
              </span>
              <span className="font-serif text-sm font-semibold text-white">
                Horn Silk-Chiffon & Egyptian Pure Flax
              </span>
            </div>
          </div>
        </div>

        {/* Right: Narrative & Key Metrics */}
        <div className="lg:col-span-7 space-y-8">
          <div className="space-y-3">
            <span className="text-xs uppercase tracking-widest-brand text-soft-beige font-semibold">
              The HILAARA Standard
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-light leading-tight text-white">
              Sartorial heritage.
              <span className="italic block text-soft-beige font-normal mt-1">
                Refined for modern distinction.
              </span>
            </h2>
          </div>

          <p className="text-soft-beige/80 text-sm sm:text-base leading-relaxed font-light">
            Every garment begins with natural fiber sourcing. In a world of synthetic mass-production, HILAARA remains committed to genuine breathability, handcrafted detailing, and generous tailoring that respects traditional Somali form while championing contemporary clean lines.
          </p>

          {/* 4 Metrics Matrix */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-4 border-t border-white/15">
            <div>
              <span className="font-serif text-3xl lg:text-4xl font-normal text-white block">100%</span>
              <span className="text-[11px] text-soft-beige/70 uppercase tracking-wider block mt-1">
                Natural Fibers
              </span>
            </div>
            <div>
              <span className="font-serif text-3xl lg:text-4xl font-normal text-white block">&lt;6h</span>
              <span className="text-[11px] text-soft-beige/70 uppercase tracking-wider block mt-1">
                Mogadishu Dispatch
              </span>
            </div>
            <div>
              <span className="font-serif text-3xl lg:text-4xl font-normal text-white block">4</span>
              <span className="text-[11px] text-soft-beige/70 uppercase tracking-wider block mt-1">
                Mobile Wallets
              </span>
            </div>
            <div>
              <span className="font-serif text-3xl lg:text-4xl font-normal text-white block">4.9★</span>
              <span className="text-[11px] text-soft-beige/70 uppercase tracking-wider block mt-1">
                Patron Rating
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
);

// ─── 6. Animated Patron Testimonials ──────────────────────────────────────────
const PatronReviews = () => {
  const [activePage, setActivePage] = useState(0);
  const reviewsPerPage = 3;
  const totalPages = Math.ceil(PATRON_REVIEWS.length / reviewsPerPage);

  // Auto-advance reviews smoothly every 6.5 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setActivePage((prev) => (prev + 1) % totalPages);
    }, 6500);
    return () => clearInterval(timer);
  }, [totalPages]);

  const visibleReviews = PATRON_REVIEWS.slice(
    activePage * reviewsPerPage,
    activePage * reviewsPerPage + reviewsPerPage
  );

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
        <div className="space-y-2">
          <span className="text-xs uppercase tracking-widest-brand text-muted-olive font-semibold">
            Client Testimonials
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-normal text-charcoal">
            Words from Our Patrons
          </h2>
          <p className="text-muted-text text-xs sm:text-sm">
            Authentic reflections from valued clients across Mogadishu, Hargeisa, Garowe, Bosaso, and beyond.
          </p>
        </div>

        {/* Carousel Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActivePage((p) => (p === 0 ? totalPages - 1 : p - 1))}
            className="w-9 h-9 rounded-full border border-soft-beige bg-white hover:bg-charcoal hover:text-white text-charcoal flex items-center justify-center transition-colors shadow-xs"
            aria-label="Previous testimonials"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-1.5 px-2 text-xs font-mono text-muted-text">
            <span>0{activePage + 1}</span>
            <span>/</span>
            <span>0{totalPages}</span>
          </div>
          <button
            onClick={() => setActivePage((p) => (p + 1) % totalPages)}
            className="w-9 h-9 rounded-full border border-soft-beige bg-white hover:bg-charcoal hover:text-white text-charcoal flex items-center justify-center transition-colors shadow-xs"
            aria-label="Next testimonials"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={activePage}
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -24 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          {visibleReviews.map((rev, idx) => (
            <div
              key={idx}
              className="bg-white border border-soft-beige p-7 sm:p-8 rounded-xs shadow-xs hover:shadow-card hover:border-charcoal/20 transition-all flex flex-col justify-between space-y-6"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1 text-amber-400">
                    {Array.from({ length: rev.rating || 5 }).map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                    ))}
                  </div>
                  <span className="text-[10px] uppercase tracking-wider font-semibold text-muted-olive px-2 py-0.5 rounded-full bg-muted-olive/10">
                    Verified Patron ✓
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-charcoal/90 leading-relaxed italic font-light">
                  "{rev.quote}"
                </p>
              </div>

              <div className="pt-4 border-t border-soft-beige/60">
                <span className="text-xs font-semibold text-charcoal block">{rev.author}</span>
                <span className="text-[11px] text-muted-text block">{rev.city}</span>
                <span className="text-[10px] text-muted-olive font-medium mt-1 block">
                  Purchased: {rev.item}
                </span>
              </div>
            </div>
          ))}
        </motion.div>
      </AnimatePresence>
    </section>
  );
};

// ─── 7. Main Homepage Export ──────────────────────────────────────────────────
export const HomePage = () => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
    }
  };

  return (
    <div className="bg-warm-ivory selection:bg-charcoal selection:text-white">
      {/* 1. New Haute Editorial Multi-Slide Hero */}
      <EditorialHero />

      {/* 2. Typographic Luxury Marquee Ribbon */}
      <AtelierMarquee />

      {/* 3. Interactive Curated Product Showcase */}
      <CuratedShowcase />

      {/* 5. Benefits & Standards Section */}
      <section className="bg-soft-beige/40 border-y border-soft-beige py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-16 space-y-2.5">
            <span className="text-xs uppercase tracking-widest-brand text-muted-olive font-semibold">
              The HILAARA Standards
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-normal text-charcoal">
              Nationwide Express Logistics & Guarantee
            </h2>
            <p className="text-muted-text text-xs sm:text-sm leading-relaxed">
              Craftsmanship, expedited dispatch, and seamless regional fulfillment across Somalia and beyond.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {BENEFITS.map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="bg-white border border-soft-beige p-7 sm:p-8 rounded-xs shadow-xs hover:shadow-card hover:border-charcoal/30 transition-all duration-300 flex flex-col justify-between group"
              >
                <div>
                  <div className="w-12 h-12 rounded-full bg-warm-ivory border border-soft-beige/80 flex items-center justify-center text-muted-olive group-hover:bg-charcoal group-hover:text-white transition-colors duration-300">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-serif text-lg font-medium text-charcoal mt-5 mb-2 group-hover:text-muted-olive transition-colors">
                    {title}
                  </h3>
                  <p className="text-xs text-muted-text leading-relaxed">
                    {desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. The HILAARA Craft & Fabric Standards */}
      <CraftManifesto />

      {/* 7. Animated Patron Testimonials */}
      <PatronReviews />

      {/* 8. VIP Atelier Club Newsletter */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20 pt-10">
        <div className="bg-[#191A17] text-white border border-white/10 rounded-xs p-8 sm:p-14 text-center max-w-3xl mx-auto space-y-6 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-muted-olive/15 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 space-y-3">
            <span className="text-[11px] uppercase tracking-widest-brand text-soft-beige font-semibold">
              The HILAARA Atelier Club
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-light text-white leading-tight">
              Exclusive seasonal drops & private previews.
            </h2>
            <p className="text-xs sm:text-sm text-soft-beige/70 max-w-md mx-auto leading-relaxed">
              Join our private patron circle for early access to limited Dirac runs, bespoke sizing notices, and festive Eid previews.
            </p>
          </div>

          <div className="relative z-10 max-w-md mx-auto">
            {subscribed ? (
              <div className="flex items-center justify-center gap-2 text-sm text-emerald-400 font-medium py-3 bg-white/5 rounded-xs border border-white/10">
                <CheckCircle2 className="w-4 h-4" />
                <span>You are welcomed into the Atelier Club.</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2.5">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  className="flex-1 px-4 py-3 text-sm bg-white/10 border border-white/20 rounded-xs text-white placeholder:text-soft-beige/40 focus:outline-none focus:ring-1 focus:ring-soft-beige focus:border-soft-beige"
                />
                <button
                  type="submit"
                  className="px-6 py-3 bg-white text-charcoal font-semibold text-xs uppercase tracking-wider-brand rounded-xs hover:bg-soft-beige transition-colors"
                >
                  Join Circle
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
