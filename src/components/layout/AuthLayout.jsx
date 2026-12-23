import React from 'react';
import { Link, Outlet } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export const AuthLayout = () => {
  return (
    <div className="min-h-screen bg-warm-ivory flex flex-col selection:bg-charcoal selection:text-white">
      {/* Clean Header with only Back to Home */}
      <header className="w-full border-b border-soft-beige/80 bg-white/70 backdrop-blur-md sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider-brand text-charcoal/80 hover:text-charcoal transition-colors group"
          >
            <ArrowLeft className="w-4 h-4 transform group-hover:-translate-x-1 transition-transform" />
            <span>Back to Home</span>
          </Link>
        </div>
      </header>

      {/* Main Form Content */}
      <main className="flex-1 flex flex-col items-center justify-center p-4 sm:p-6 lg:p-8 gap-6">
        <Outlet />
        <p className="text-xs text-muted-text">
          Built by{' '}
          <a
            href="https://abdalle-portfolio.netlify.app"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-charcoal hover:text-warm-gold underline underline-offset-2 transition-colors"
          >
            Abdalle
          </a>
        </p>
      </main>
    </div>
  );
};

export default AuthLayout;
