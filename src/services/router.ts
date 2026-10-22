import { useCallback, useEffect, useMemo, useState } from 'react';
import { NAVIGATION_TABS, NavigationTab } from '../types';

/**
 * URL scheme for the admin panel:
 *
 *   /<page>                    e.g. /products
 *   /<page>/<id>               e.g. /products/66f0…   (opens that record)
 *   /<page>?key=value&…        e.g. /audit-log?actor=admin&page=2
 *
 * A first segment that is not a known page, or more than two segments, shows
 * the 404 page. Pages keep their filters in the query string with useRoute(),
 * so a link can be shared, bookmarked and reloaded.
 */

const KNOWN = new Set<string>(NAVIGATION_TABS.filter((t) => t !== 'not-found'));
const CHANGE = 'sell-route-change';

function segments(): string[] {
  return window.location.pathname
    .split('/')
    .filter(Boolean)
    .map((s) => {
      try {
        return decodeURIComponent(s);
      } catch {
        return s;
      }
    });
}

/** The page for the current URL, or 'not-found'. An empty path gives the home page. */
export function tabFromLocation(home: NavigationTab): NavigationTab {
  const parts = segments();
  if (!parts.length) return home;
  if (parts.length > 2 || !KNOWN.has(parts[0])) return 'not-found';
  return parts[0] as NavigationTab;
}

export function isKnownTab(tab: string): tab is NavigationTab {
  return KNOWN.has(tab);
}

function routeParam(): string {
  return segments()[1] || '';
}

function readQuery(): Record<string, string> {
  return Object.fromEntries(new URLSearchParams(window.location.search).entries());
}

function go(url: string, replace: boolean) {
  if (url === `${window.location.pathname}${window.location.search}`) return;
  if (replace) window.history.replaceState(null, '', url);
  else window.history.pushState(null, '', url);
  window.dispatchEvent(new Event(CHANGE));
}

type QueryValue = string | number | boolean | null | undefined;

/**
 * Route param and query params of the page that is open.
 *
 *   const route = useRoute();
 *   route.param            // "abc" for /products/abc
 *   route.get('stage', '') // ?stage=live
 *   route.setQuery({ stage: 'live', page: null })   // null/'' removes a key
 *   route.setParam(id)     // /products/<id>; setParam(null) goes back to /products
 */
export function useRoute() {
  const [state, setState] = useState(() => ({ param: routeParam(), query: readQuery() }));

  useEffect(() => {
    const sync = () => setState({ param: routeParam(), query: readQuery() });
    window.addEventListener('popstate', sync);
    window.addEventListener(CHANGE, sync);
    return () => {
      window.removeEventListener('popstate', sync);
      window.removeEventListener(CHANGE, sync);
    };
  }, []);

  const base = () => `/${segments()[0] || ''}`;

  const setQuery = useCallback((updates: Record<string, QueryValue>, opts: { replace?: boolean } = {}) => {
    const q = new URLSearchParams(window.location.search);
    for (const [k, v] of Object.entries(updates)) {
      if (v === null || v === undefined || v === '' || v === false) q.delete(k);
      else q.set(k, String(v));
    }
    const qs = q.toString();
    const param = routeParam();
    go(`${base()}${param ? `/${encodeURIComponent(param)}` : ''}${qs ? `?${qs}` : ''}`, opts.replace ?? true);
  }, []);

  const setParam = useCallback((param: string | null, opts: { replace?: boolean; keepQuery?: boolean } = {}) => {
    const qs = opts.keepQuery ? window.location.search : '';
    go(`${base()}${param ? `/${encodeURIComponent(param)}` : ''}${qs}`, opts.replace ?? false);
  }, []);

  return useMemo(
    () => ({
      param: state.param,
      query: state.query,
      get: (key: string, fallback = '') => state.query[key] ?? fallback,
      getNumber: (key: string, fallback: number) => {
        const n = Number(state.query[key]);
        return Number.isFinite(n) && state.query[key] !== undefined && state.query[key] !== '' ? n : fallback;
      },
      setQuery,
      setParam,
    }),
    [state, setQuery, setParam]
  );
}

/** Open another page, optionally with a record id and query. */
export function routeUrl(tab: NavigationTab, param?: string | null, query?: Record<string, QueryValue>) {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(query || {})) if (v !== null && v !== undefined && v !== '' && v !== false) q.set(k, String(v));
  const qs = q.toString();
  return `/${tab}${param ? `/${encodeURIComponent(param)}` : ''}${qs ? `?${qs}` : ''}`;
}

type Setter<T> = (v: T | ((prev: T) => T)) => void;

/**
 * The usual list filters kept in the URL: ?page=2&q=…&status=paid.
 * Drop-in for three useState calls (setters accept a value or an updater).
 */
export function useUrlList(defaults: { status?: string } = {}) {
  const route = useRoute();
  const page = Math.max(Math.floor(route.getNumber('page', 1)), 1);
  const search = route.get('q');
  const status = route.get('status', defaults.status || '');

  const setPage: Setter<number> = (v) => {
    const n = typeof v === 'function' ? v(page) : v;
    route.setQuery({ page: n > 1 ? n : null });
  };
  const setSearch: Setter<string> = (v) => {
    const next = typeof v === 'function' ? v(search) : v;
    if (next !== search) route.setQuery({ q: next });
  };
  const setStatus: Setter<string> = (v) => {
    const next = typeof v === 'function' ? v(status) : v;
    route.setQuery({ status: next === (defaults.status || '') ? null : next });
  };
  return { route, page, setPage, search, setSearch, status, setStatus };
}
