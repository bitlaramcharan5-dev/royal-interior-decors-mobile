import React, { useEffect, useState } from 'react';
import MobileShell from './components/MobileShell';
import TopHeader from './components/TopHeader';
import BottomNav from './components/BottomNav';
import HomePage from './pages/HomePage';
import PortfolioPage from './pages/PortfolioPage';
import ServicesPage from './pages/ServicesPage';
import AboutPage from './pages/AboutPage';
import { applyRouteSeo, getRoutePath, resolveRoute } from './lib/router';

export default function App() {
  const [route, setRoute] = useState(() =>
    typeof window !== 'undefined' ? resolveRoute(window.location.pathname) : 'home'
  );
  const [tourRoomId, setTourRoomId] = useState('entrance');

  useEffect(() => {
    applyRouteSeo(route);
  }, [route]);

  useEffect(() => {
    const onPopState = () => {
      setRoute(resolveRoute(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = (nextRoute, hash = '') => {
    const targetPath = getRoutePath(nextRoute) + (hash || '');
    if (window.location.pathname !== getRoutePath(nextRoute) || hash) {
      window.history.pushState({}, '', targetPath);
    }
    setRoute(nextRoute);
    if (hash) {
      setTimeout(() => {
        const el = document.querySelector(hash);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  return (
    <MobileShell>
      <TopHeader route={route} onNavigate={navigate} />

      {route === 'home' && (
        <HomePage onNavigate={navigate} onOpenTour={(id) => setTourRoomId(id)} />
      )}
      {route === 'portfolio' && <PortfolioPage initialTourRoomId={tourRoomId} />}
      {route === 'services' && <ServicesPage />}
      {route === 'about' && <AboutPage />}

      <BottomNav route={route} onNavigate={navigate} />
    </MobileShell>
  );
}
