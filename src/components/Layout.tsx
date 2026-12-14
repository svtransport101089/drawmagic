import React, { useState } from 'react';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useRouter } from '../context/RouterContext';
import { useTheme } from '../context/ThemeContext';

const PRIMARY_NAV = [
  { label: 'Studio', href: '/studio' },
  { label: 'Kids Colouring', href: '/kids-colouring' },
  { label: 'Templates', href: '/templates' },
  { label: 'Gallery', href: '/gallery' },
  { label: 'Pricing', href: '/pricing' },
];

export function Layout({
  children,
  hideFooter = false,
}: {
  children: React.ReactNode;
  hideFooter?: boolean;
}) {
  const { pathname, navigate } = useRouter();
  const { user, appSettings, isAdmin } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (href: string) => {
    setMobileOpen(false);
    navigate(href);
  };

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      {appSettings.announcement ? (
        <div className="no-print bg-indigo-600 text-white text-xs text-center py-1.5 px-4 font-medium">
          {appSettings.announcement}
        </div>
      ) : null}

      {/* Strict 3-zone Top Bar Contract */}
      <header className="no-print sticky top-0 z-40 bg-white/95 dark:bg-slate-950/95 backdrop-blur border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => handleNav('/')}
            className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-indigo-600 rounded"
          >
            {appSettings.siteName || 'DrawMagic'}
          </button>

          {/* Zone 2: 5 concise single-line text nav links */}
          <nav className="hidden md:flex items-center gap-6" aria-label="Primary">
            {PRIMARY_NAV.map((item) => {
              const active = pathname === item.href;
              return (
                <button
                  key={item.href}
                  type="button"
                  onClick={() => handleNav(item.href)}
                  className={`text-sm font-medium whitespace-nowrap shrink-0 pb-0.5 transition-colors cursor-pointer ${
                    active
                      ? 'text-indigo-600 dark:text-indigo-400 border-b-2 border-indigo-600 dark:border-indigo-400'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single primary action on desktop + mobile drawer button */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => handleNav(user ? '/dashboard' : '/login')}
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {user ? 'Dashboard' : 'Sign In'}
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile drawer */}
        {mobileOpen ? (
          <div className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-4 py-4 space-y-2">
            <div className="grid grid-cols-2 gap-2">
              {[
                ...PRIMARY_NAV,
                { label: 'Features', href: '/features' },
                { label: 'My Drawings', href: '/my-drawings' },
                { label: 'AI Studio', href: '/ai-studio' },
                { label: 'About Us', href: '/about' },
                { label: 'Contact', href: '/contact' },
              ].map((item) => (
                <button
                  key={item.href}
                  type="button"
                  onClick={() => handleNav(item.href)}
                  className={`text-left px-3 py-2.5 rounded-lg text-sm font-medium ${
                    pathname === item.href
                      ? 'bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300'
                      : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={toggleTheme}
                className="inline-flex items-center gap-2 px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-800 text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                <span>{theme === 'dark' ? 'Light mode' : 'Dark mode'}</span>
              </button>
              <button
                type="button"
                onClick={() => handleNav(user ? '/dashboard' : '/login')}
                className="flex-1 px-4 py-2.5 text-sm font-semibold text-white bg-indigo-600 rounded-lg text-center"
              >
                {user ? 'Open Dashboard' : 'Sign In'}
              </button>
            </div>
          </div>
        ) : null}
      </header>

      <main className="flex-1">{children}</main>

      {!hideFooter ? (
        <footer className="no-print border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              <div>
                <p className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
                  {appSettings.siteName || 'DrawMagic'}
                </p>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                  {appSettings.tagline || 'Imagine. Draw. Create Magic.'}
                </p>
                <div className="mt-4">
                  <button
                    type="button"
                    onClick={toggleTheme}
                    className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                    <span>{theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}</span>
                  </button>
                </div>
              </div>

              <div>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Creative Studios</h2>
                <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
                  <li>
                    <button type="button" onClick={() => handleNav('/studio')} className="hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer">
                      Drawing Studio
                    </button>
                  </li>
                  <li>
                    <button type="button" onClick={() => handleNav('/kids-colouring')} className="hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer">
                      Kids Colouring
                    </button>
                  </li>
                  <li>
                    <button type="button" onClick={() => handleNav('/templates')} className="hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer">
                      Template Library
                    </button>
                  </li>
                  <li>
                    <button type="button" onClick={() => handleNav('/gallery')} className="hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer">
                      Artwork Gallery
                    </button>
                  </li>
                  <li>
                    <button type="button" onClick={() => handleNav('/ai-studio')} className="hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer">
                      AI Art Generator (Upcoming)
                    </button>
                  </li>
                </ul>
              </div>

              <div>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Workspace & Account</h2>
                <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
                  <li>
                    <button type="button" onClick={() => handleNav('/dashboard')} className="hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer">
                      User Dashboard
                    </button>
                  </li>
                  <li>
                    <button type="button" onClick={() => handleNav('/my-drawings')} className="hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer">
                      My Drawings (Local)
                    </button>
                  </li>
                  <li>
                    <button type="button" onClick={() => handleNav('/features')} className="hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer">
                      Platform Features
                    </button>
                  </li>
                  <li>
                    <button type="button" onClick={() => handleNav('/pricing')} className="hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer">
                      Pricing Plans
                    </button>
                  </li>
                  {isAdmin ? (
                    <li>
                      <button type="button" onClick={() => handleNav('/admin')} className="text-indigo-600 dark:text-indigo-400 font-medium hover:underline cursor-pointer">
                        Admin Console
                      </button>
                    </li>
                  ) : null}
                </ul>
              </div>

              <div>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Company & Legal</h2>
                <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
                  <li>
                    <button type="button" onClick={() => handleNav('/about')} className="hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer">
                      About Us
                    </button>
                  </li>
                  <li>
                    <button type="button" onClick={() => handleNav('/contact')} className="hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer">
                      Contact Us
                    </button>
                  </li>
                  <li>
                    <button type="button" onClick={() => handleNav('/privacy')} className="hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer">
                      Privacy Policy
                    </button>
                  </li>
                  <li>
                    <button type="button" onClick={() => handleNav('/terms')} className="hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer">
                      Terms & Conditions
                    </button>
                  </li>
                </ul>
              </div>
            </div>

            <div className="mt-10 pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
              <p>© {new Date().getFullYear()} DrawMagic. Built for browser-based drawing and classroom creativity.</p>
              <p>Drawings are stored privately in your browser&apos;s IndexedDB.</p>
            </div>
          </div>
        </footer>
      ) : null}
    </div>
  );
}
