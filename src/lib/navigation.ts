import { useCallback, useEffect, useState } from 'react';

export type RouteKind =
  | 'home'
  | 'catalog'
  | 'picker'
  | 'editor'
  | 'preview'
  | 'ready'
  | 'recipient'
  | 'manage'
  | 'admin'
  | 'profile'
  | 'auth'
  | 'privacy'
  | 'terms'
  | 'not_found';

export interface AppRoute {
  pathname: string;
  search: string;
  kind: RouteKind;
  category: string | null;
  typeId: string | null;
  slug: string | null;
  manageToken: string | null;
}

function parseRoute(pathname: string, search: string): AppRoute {
  const cleanPath = pathname.replace(/\/+$/, '') || '/';
  const params = new URLSearchParams(search);
  const category = params.get('category');

  if (cleanPath === '/' || cleanPath === '') {
    return { pathname: '/', search, kind: 'home', category, typeId: null, slug: null, manageToken: null };
  }
  if (cleanPath === '/create') {
    return { pathname: cleanPath, search, kind: 'catalog', category, typeId: null, slug: null, manageToken: null };
  }
  if (cleanPath === '/preview') {
    return { pathname: cleanPath, search, kind: 'preview', category: null, typeId: null, slug: null, manageToken: null };
  }
  if (cleanPath === '/admin') {
    return { pathname: cleanPath, search, kind: 'admin', category: null, typeId: null, slug: null, manageToken: null };
  }
  if (cleanPath === '/profile') {
    return { pathname: cleanPath, search, kind: 'profile', category: null, typeId: null, slug: null, manageToken: null };
  }
  if (cleanPath === '/auth') {
    return { pathname: cleanPath, search, kind: 'auth', category: null, typeId: null, slug: null, manageToken: null };
  }
  if (cleanPath === '/privacy') {
    return { pathname: cleanPath, search, kind: 'privacy', category: null, typeId: null, slug: null, manageToken: null };
  }
  if (cleanPath === '/terms') {
    return { pathname: cleanPath, search, kind: 'terms', category: null, typeId: null, slug: null, manageToken: null };
  }

  const recipientMatch = cleanPath.match(/^\/x\/([^/]+)$/);
  if (recipientMatch) {
    return { pathname: cleanPath, search, kind: 'recipient', category: null, typeId: null, slug: decodeURIComponent(recipientMatch[1]), manageToken: null };
  }

  const readyMatch = cleanPath.match(/^\/ready\/([^/]+)$/);
  if (readyMatch) {
    return { pathname: cleanPath, search, kind: 'ready', category: null, typeId: null, slug: null, manageToken: decodeURIComponent(readyMatch[1]) };
  }

  const manageMatch = cleanPath.match(/^\/manage\/([^/]+)$/);
  if (manageMatch) {
    return { pathname: cleanPath, search, kind: 'manage', category: null, typeId: null, slug: null, manageToken: decodeURIComponent(manageMatch[1]) };
  }

  const editMatch = cleanPath.match(/^\/create\/([^/]+)\/edit$/);
  if (editMatch) {
    return { pathname: cleanPath, search, kind: 'editor', category: null, typeId: decodeURIComponent(editMatch[1]), slug: null, manageToken: null };
  }

  const pickerMatch = cleanPath.match(/^\/create\/([^/]+)$/);
  if (pickerMatch) {
    return { pathname: cleanPath, search, kind: 'picker', category: null, typeId: decodeURIComponent(pickerMatch[1]), slug: null, manageToken: null };
  }

  return { pathname: cleanPath, search, kind: 'not_found', category: null, typeId: null, slug: null, manageToken: null };
}

function readCurrentRoute(): AppRoute {
  if (typeof window === 'undefined') {
    return parseRoute('/', '');
  }
  return parseRoute(window.location.pathname, window.location.search);
}

export function navigateTo(path: string): void {
  if (typeof window === 'undefined') return;
  if (window.location.pathname + window.location.search === path) return;
  window.history.pushState({}, '', path);
  window.dispatchEvent(new PopStateEvent('popstate'));
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

export function useAppRoute(): {
  route: AppRoute;
  navigate: (path: string) => void;
} {
  const [route, setRoute] = useState<AppRoute>(readCurrentRoute);

  useEffect(() => {
    const handlePopState = () => {
      setRoute(readCurrentRoute());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback((path: string) => {
    navigateTo(path);
  }, []);

  return { route, navigate };
}
