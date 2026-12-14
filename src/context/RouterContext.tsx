import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { SITE_DOMAIN_CONFIG } from '../lib/siteConfig';

interface RouteMeta {
  title: string;
  description: string;
}

const ROUTE_META: Record<string, RouteMeta> = {
  '/': {
    title: 'DrawMagic – Online Drawing Studio & Kids Colouring SaaS',
    description:
      'Imagine. Draw. Create Magic. Browser-based drawing studio, kids colouring pages, printable templates, and local project storage.',
  },
  '/features': {
    title: 'Features – DrawMagic Creative Platform',
    description: 'Explore layers, brushes, flood fill, custom canvas sizing, PDF export, and local IndexedDB storage.',
  },
  '/studio': {
    title: 'Drawing Studio – DrawMagic',
    description: 'Create artwork in your browser with layered canvases, brushes, shapes, text, and PNG/JPEG/PDF export.',
  },
  '/kids-colouring': {
    title: 'Kids Colouring Studio – DrawMagic',
    description: 'Child-friendly click-to-fill and freehand colouring pages across 13 educational and creative categories.',
  },
  '/templates': {
    title: 'Template Library – DrawMagic',
    description: 'Browse greeting cards, posters, mandalas, school project diagrams, and colouring sheets.',
  },
  '/gallery': {
    title: 'Creative Gallery – DrawMagic',
    description: 'Discover original illustrations, botanical studies, mandalas, and printable artworks.',
  },
  '/pricing': {
    title: 'Pricing Plans – DrawMagic',
    description: 'Free forever MVP tier on Firebase Spark, plus illustrative Pro, Creator, and School plans.',
  },
  '/about': {
    title: 'About Us – DrawMagic',
    description: 'Learn how DrawMagic brings accessible browser-based drawing and colouring to students, families, and creators.',
  },
  '/contact': {
    title: 'Contact Us – DrawMagic',
    description: 'Get in touch with the DrawMagic team for school inquiries, template feedback, or support.',
  },
  '/login': {
    title: 'Sign In – DrawMagic',
    description: 'Sign in to your DrawMagic account to manage your profile, favourites, and creative dashboard.',
  },
  '/register': {
    title: 'Create Account – DrawMagic',
    description: 'Register a free DrawMagic account with Google or email and password.',
  },
  '/privacy': {
    title: 'Privacy Policy – DrawMagic',
    description: 'How DrawMagic handles local browser storage, Firebase Authentication, and user privacy.',
  },
  '/terms': {
    title: 'Terms & Conditions – DrawMagic',
    description: 'Terms of service and acceptable use guidelines for DrawMagic.',
  },
  '/dashboard': {
    title: 'Dashboard – DrawMagic',
    description: 'Your DrawMagic creative workspace, saved drawings summary, favourites, and profile settings.',
  },
  '/my-drawings': {
    title: 'My Drawings – DrawMagic',
    description: 'Manage locally stored drawings, export backups, rename, duplicate, and print artwork.',
  },
  '/ai-studio': {
    title: 'AI Art Generator (Upcoming) – DrawMagic',
    description: 'Preview of the upcoming DrawMagic AI Art Generator module.',
  },
  '/admin': {
    title: 'Admin Console – DrawMagic',
    description: 'Protected application administration for templates, categories, users, and site settings.',
  },
};

interface RouterContextValue {
  pathname: string;
  search: string;
  navigate: (to: string) => void;
}

const RouterContext = createContext<RouterContextValue | null>(null);

export function RouterProvider({ children }: { children: React.ReactNode }) {
  const [locationState, setLocationState] = useState(() => ({
    pathname: typeof window !== 'undefined' ? window.location.pathname || '/' : '/',
    search: typeof window !== 'undefined' ? window.location.search || '' : '',
  }));

  const navigate = useCallback((to: string) => {
    const url = new URL(to, window.location.origin);
    if (url.pathname === window.location.pathname && url.search === window.location.search) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    window.history.pushState({}, '', url.pathname + url.search);
    setLocationState({ pathname: url.pathname, search: url.search });
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setLocationState({
        pathname: window.location.pathname || '/',
        search: window.location.search || '',
      });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    const meta = ROUTE_META[locationState.pathname] || ROUTE_META['/'];
    document.title = meta.title;
    const descEl = document.querySelector('meta[name="description"]');
    if (descEl) descEl.setAttribute('content', meta.description);
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', meta.title);
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', meta.description);

    const configuredHosts = [
      SITE_DOMAIN_CONFIG.rootDomain.toLowerCase(),
      SITE_DOMAIN_CONFIG.wwwDomain.toLowerCase(),
    ];
    const currentHost = window.location.hostname.toLowerCase();
    const baseOrigin = configuredHosts.includes(currentHost)
      ? `https://${SITE_DOMAIN_CONFIG.rootDomain}`
      : window.location.origin;
    const canonicalUrl = `${baseOrigin}${locationState.pathname === '/' ? '/' : locationState.pathname}`;

    let canonicalEl = document.querySelector('link[rel="canonical"]');
    if (!canonicalEl) {
      canonicalEl = document.createElement('link');
      canonicalEl.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalEl);
    }
    canonicalEl.setAttribute('href', canonicalUrl);

    let ogUrlEl = document.querySelector('meta[property="og:url"]');
    if (!ogUrlEl) {
      ogUrlEl = document.createElement('meta');
      ogUrlEl.setAttribute('property', 'og:url');
      document.head.appendChild(ogUrlEl);
    }
    ogUrlEl.setAttribute('content', canonicalUrl);
  }, [locationState.pathname]);

  return (
    <RouterContext.Provider
      value={{
        pathname: locationState.pathname,
        search: locationState.search,
        navigate,
      }}
    >
      {children}
    </RouterContext.Provider>
  );
}

export function useRouter(): RouterContextValue {
  const ctx = useContext(RouterContext);
  if (!ctx) throw new Error('useRouter must be used inside RouterProvider');
  return ctx;
}
