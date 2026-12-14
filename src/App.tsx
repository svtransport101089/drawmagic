import React, { Suspense, lazy } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Layout } from './components/Layout';
import { AuthProvider } from './context/AuthContext';
import { RouterProvider, useRouter } from './context/RouterContext';
import { ThemeProvider } from './context/ThemeContext';
import { HomePage } from './pages/HomePage';

const FeaturesPage = lazy(() => import('./pages/FeaturesPage').then((m) => ({ default: m.FeaturesPage })));
const DrawingStudioPage = lazy(() => import('./pages/DrawingStudioPage').then((m) => ({ default: m.DrawingStudioPage })));
const KidsColouringPage = lazy(() => import('./pages/KidsColouringPage').then((m) => ({ default: m.KidsColouringPage })));
const TemplatesPage = lazy(() => import('./pages/TemplatesPage').then((m) => ({ default: m.TemplatesPage })));
const GalleryPage = lazy(() => import('./pages/GalleryPage').then((m) => ({ default: m.GalleryPage })));
const PricingPage = lazy(() => import('./pages/PricingPage').then((m) => ({ default: m.PricingPage })));
const AboutPage = lazy(() => import('./pages/AboutContactPages').then((m) => ({ default: m.AboutPage })));
const ContactPage = lazy(() => import('./pages/AboutContactPages').then((m) => ({ default: m.ContactPage })));
const PrivacyPage = lazy(() => import('./pages/LegalPages').then((m) => ({ default: m.PrivacyPage })));
const TermsPage = lazy(() => import('./pages/LegalPages').then((m) => ({ default: m.TermsPage })));
const LoginPage = lazy(() => import('./pages/AuthPages').then((m) => ({ default: m.LoginPage })));
const RegisterPage = lazy(() => import('./pages/AuthPages').then((m) => ({ default: m.RegisterPage })));
const DashboardPage = lazy(() => import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage })));
const MyDrawingsPage = lazy(() => import('./pages/MyDrawingsPage').then((m) => ({ default: m.MyDrawingsPage })));
const AiArtGeneratorPage = lazy(() => import('./pages/AiArtGeneratorPage').then((m) => ({ default: m.AiArtGeneratorPage })));
const AdminPage = lazy(() => import('./pages/AdminPage').then((m) => ({ default: m.AdminPage })));

function AppRoutes() {
  const { pathname, navigate } = useRouter();
  const isStudioRoute = pathname === '/studio';

  const renderPage = () => {
    switch (pathname) {
      case '/':
        return <HomePage />;
      case '/features':
        return <FeaturesPage />;
      case '/studio':
        return <DrawingStudioPage />;
      case '/kids-colouring':
        return <KidsColouringPage />;
      case '/templates':
        return <TemplatesPage />;
      case '/gallery':
        return <GalleryPage />;
      case '/pricing':
        return <PricingPage />;
      case '/about':
        return <AboutPage />;
      case '/contact':
        return <ContactPage />;
      case '/login':
        return <LoginPage />;
      case '/register':
        return <RegisterPage />;
      case '/privacy':
        return <PrivacyPage />;
      case '/terms':
        return <TermsPage />;
      case '/dashboard':
        return <DashboardPage />;
      case '/my-drawings':
        return <MyDrawingsPage />;
      case '/ai-studio':
        return <AiArtGeneratorPage />;
      case '/admin':
        return <AdminPage />;
      default:
        return (
          <div className="max-w-lg mx-auto px-4 py-20 text-center">
            <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Page Not Found</h1>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              The page you requested does not exist on DrawMagic.
            </p>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="mt-6 px-5 py-2.5 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg cursor-pointer"
            >
              Return Home
            </button>
          </div>
        );
    }
  };

  return (
    <Layout hideFooter={isStudioRoute}>
      <Suspense
        fallback={
          <div className="max-w-7xl mx-auto px-4 py-20 text-center text-sm text-slate-500">
            Loading workspace...
          </div>
        }
      >
        {renderPage()}
      </Suspense>
    </Layout>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <RouterProvider>
          <AuthProvider>
            <AppRoutes />
          </AuthProvider>
        </RouterProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
