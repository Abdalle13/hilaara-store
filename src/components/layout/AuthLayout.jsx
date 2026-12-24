import React from 'react';
import { Link, Outlet } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export const AuthLayout = () => {
  return (
    <div className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-2 bg-warm-ivory selection:bg-charcoal selection:text-white">
      {/* Left Brand Showcase Panel (Desktop) */}
      <aside className="hidden lg:flex flex-col justify-between min-h-screen bg-[#141513] text-white px-12 xl:px-16 py-12 relative overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1400&q=85"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-20"
        />
        <div className="pointer-events-none absolute inset-0 bg-[#141513]/82" />

        {/* Top Brand */}
        <div className="relative z-10 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <img src="/brand/hilaara-mark-light.svg" alt="" className="h-6 w-auto" aria-hidden="true" />
            <span className="font-serif text-xl tracking-widest-brand uppercase font-medium text-white">
              HILAARA
            </span>
          </Link>
          <span className="text-[11px] uppercase tracking-[0.22em] text-soft-beige/70">
            Somali Luxury House
          </span>
        </div>

        {/* Editorial Copy */}
        <div className="relative z-10 max-w-lg space-y-5 my-auto py-12">
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#D4A359]">
            Atelier &amp; Storefront
          </p>
          <h2 className="font-serif text-4xl xl:text-5xl font-light leading-[1.12] tracking-tight text-white">
            Timeless Horn tailoring,{' '}
            <span className="italic text-soft-beige">woven for today.</span>
          </h2>
          <p className="text-sm text-soft-beige/80 leading-relaxed max-w-md font-light">
            Sign in to track your orders, manage saved delivery regions across Somalia, and shop new silk, linen, and velvet collections.
          </p>

          <div className="pt-4 flex items-center gap-6 text-xs text-soft-beige/70">
            <div>
              <p className="text-base font-serif text-white">18 Regions</p>
              <p>Nationwide courier</p>
            </div>
            <div className="h-8 w-px bg-white/15" />
            <div>
              <p className="text-base font-serif text-white">EVC · ZAAD</p>
              <p>eDahab &amp; Cash</p>
            </div>
          </div>
        </div>

        {/* Bottom Credit */}
        <div className="relative z-10 flex items-center justify-between text-xs text-soft-beige/55 border-t border-white/10 pt-6">
          <span>&copy; {new Date().getFullYear()} HILAARA Store</span>
          <span>
            Built by{' '}
            <a
              href="https://abdalle-portfolio.netlify.app"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#D4A359] hover:text-white transition-colors"
            >
              Abdalle Hussein
            </a>
          </span>
        </div>
      </aside>

      {/* Right Form Column */}
      <div className="flex flex-col min-h-screen bg-warm-ivory">
        <header className="w-full border-b border-soft-beige/70 bg-white/70 backdrop-blur-md sticky top-0 z-20 lg:bg-transparent lg:border-b-0 lg:static">
          <div className="max-w-xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider-brand text-charcoal/80 hover:text-charcoal transition-colors group"
            >
              <ArrowLeft className="w-4 h-4 transform group-hover:-translate-x-1 transition-transform" />
              <span>Back to Store</span>
            </Link>

            <Link to="/" className="lg:hidden font-serif text-base tracking-widest-brand uppercase font-medium text-charcoal">
              HILAARA
            </Link>
          </div>
        </header>

        <main className="flex-1 flex flex-col items-center justify-center p-4 sm:p-8 gap-6">
          <Outlet />
          <p className="lg:hidden text-xs text-muted-text text-center">
            Built by{' '}
            <a
              href="https://abdalle-portfolio.netlify.app"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#A85D2C] hover:text-charcoal transition-colors"
            >
              Abdalle Hussein
            </a>
          </p>
        </main>
      </div>
    </div>
  );
};

export default AuthLayout;
