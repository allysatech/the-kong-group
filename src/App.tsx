import React, { useCallback, useEffect, useState } from 'react';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { AboutSection } from './components/AboutSection';
import { BrandPanelsSection } from './components/BrandPanelsSection';
import { CareersSection } from './components/CareersSection';
import { CareersPage } from './components/CareersPage';
import { JobApplicationPage } from './components/JobApplicationPage';
import { Footer } from './components/Footer';
import { AdminLoginPage } from './components/AdminLoginPage';
import { prefersReducedMotion } from './utils/gsapSetup';

interface RouteLocation {
  pathname: string;
  search: string;
  hash: string;
}

function readLocation(): RouteLocation {
  if (typeof window === 'undefined') {
    return { pathname: '/', search: '', hash: '' };
  }
  return {
    pathname: window.location.pathname || '/',
    search: window.location.search || '',
    hash: window.location.hash || '',
  };
}

export const App: React.FC = () => {
  const [loc, setLoc] = useState<RouteLocation>(readLocation);

  useEffect(() => {
    const sync = () => setLoc(readLocation());
    window.addEventListener('popstate', sync);
    window.addEventListener('hashchange', sync);
    return () => {
      window.removeEventListener('popstate', sync);
      window.removeEventListener('hashchange', sync);
    };
  }, []);

  const navigate = useCallback((to: string, sectionId?: string) => {
    const targetUrl = new URL(to, window.location.origin);
    const nextPath = targetUrl.pathname;
    const nextSearch = targetUrl.search;
    const nextHash = sectionId ? `#${sectionId}` : targetUrl.hash;

    const fullNext = `${nextPath}${nextSearch}${nextHash}`;
    if (
      window.location.pathname + window.location.search + window.location.hash !==
      fullNext
    ) {
      window.history.pushState(null, '', fullNext);
    }

    setLoc({ pathname: nextPath, search: nextSearch, hash: nextHash });

    if (sectionId) {
      window.setTimeout(() => {
        const targetEl = document.getElementById(sectionId);
        if (targetEl) {
          targetEl.scrollIntoView({
            behavior: prefersReducedMotion() ? 'auto' : 'smooth',
            block: 'start',
          });
        }
      }, 40);
    } else {
      window.scrollTo({
        top: 0,
        behavior: 'instant' as ScrollBehavior,
      });
    }
  }, []);

  const isAdminRoute =
    loc.pathname === '/admin' ||
    loc.pathname === '/login' ||
    loc.hash === '#admin-login' ||
    loc.hash === '#admin';

  if (isAdminRoute) {
    return <AdminLoginPage onBackHome={() => navigate('/', 'home')} />;
  }

  const isApplyRoute = loc.pathname === '/careers/apply';
  const isCareersRoute = loc.pathname === '/careers';

  return (
    <div className="site-wrapper">
      <Header
        currentPath={loc.pathname}
        onNavigate={navigate}
        lightSurfaceOverride={isApplyRoute}
      />

      {isApplyRoute ? (
        <JobApplicationPage search={loc.search} onNavigate={navigate} />
      ) : isCareersRoute ? (
        <main id="main-content">
          <CareersPage onNavigate={navigate} />
        </main>
      ) : (
        <main id="main-content" className="page-shell">
          <Hero onExploreBrands={() => navigate('/', 'brands')} />
          <AboutSection onMeetFamily={() => navigate('/', 'brands')} />
          <BrandPanelsSection />
          <CareersSection onExploreCareers={() => navigate('/careers')} />
        </main>
      )}

      <Footer onNavigate={navigate} />
    </div>
  );
};

export default App;
