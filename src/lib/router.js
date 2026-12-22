import seo from '../config/seo.json';

const ROUTE_MAP = {
  '/': 'home',
  '/index.html': 'home',
  '/portfolio': 'portfolio',
  '/portfolio/': 'portfolio',
  '/portfolio/index.html': 'portfolio',
  '/services': 'services',
  '/services/': 'services',
  '/services/index.html': 'services',
  '/about': 'about',
  '/about/': 'about',
  '/about/index.html': 'about'
};

export function resolveRoute(pathname) {
  if (!pathname) return 'home';
  const normalized = pathname.replace(/\/+$/, '') || '/';
  return ROUTE_MAP[pathname] || ROUTE_MAP[normalized] || ROUTE_MAP[`${normalized}/`] || 'home';
}

export function getRoutePath(route) {
  return seo.pages[route]?.path || '/';
}

export function applyRouteSeo(route) {
  const page = seo.pages[route] || seo.pages.home;
  document.title = page.title;
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) metaDesc.setAttribute('content', page.description);
  const ogTitle = document.querySelector('meta[property="og:title"]');
  if (ogTitle) ogTitle.setAttribute('content', page.title);
  const ogDesc = document.querySelector('meta[property="og:description"]');
  if (ogDesc) ogDesc.setAttribute('content', page.description);
}
