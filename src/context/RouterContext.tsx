import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type AnchorHTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from 'react';
import {
  PageTransition,
  type TransitionController,
} from '../components/PageTransition/PageTransition';

interface RouterContextValue {
  pathname: string;
  navigate: (to: string) => void;
  navigateToSection: (sectionId: string) => void;
}

const RouterContext = createContext<RouterContextValue | undefined>(undefined);

function getBasePath(): string {
  const raw = import.meta.env.BASE_URL || '/';
  if (raw === '/' || raw === './') return '';
  return raw.replace(/\/+$/, '');
}

function normalizeAppPath(rawPath: string): string {
  const withoutQuery = rawPath.split('?')[0].split('#')[0] || '/';
  const collapsed = withoutQuery.replace(/\/{2,}/g, '/');
  if (collapsed.length > 1 && collapsed.endsWith('/')) {
    return collapsed.slice(0, -1);
  }
  return collapsed.startsWith('/') ? collapsed : `/${collapsed}`;
}

function readAppPathname(): string {
  if (typeof window === 'undefined') return '/';
  const base = getBasePath();
  let current = window.location.pathname || '/';
  if (base && current.toLowerCase().startsWith(base.toLowerCase())) {
    current = current.slice(base.length) || '/';
  }
  return normalizeAppPath(current);
}

function buildBrowserHref(appPath: string, hash?: string): string {
  const base = getBasePath();
  const normalized = normalizeAppPath(appPath);
  const pathPart = normalized === '/' ? `${base}/` : `${base}${normalized}`;
  const hashPart = hash ? `#${hash.replace(/^#/, '')}` : '';
  return `${pathPart}${hashPart}`;
}

function scrollElementIntoView(sectionId: string, requestedBehavior: ScrollBehavior): boolean {
  const cleanId = sectionId.replace(/^#/, '');
  if (!cleanId) return false;
  const target = document.getElementById(cleanId);
  if (!target) return false;
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const behavior: ScrollBehavior =
    requestedBehavior === 'auto' || prefersReduced ? 'auto' : 'smooth';
  target.scrollIntoView({ behavior, block: 'start' });
  return true;
}

export function RouterProvider({ children }: { children: ReactNode }) {
  const [pathname, setPathname] = useState<string>(readAppPathname);
  const pendingSectionRef = useRef<string | null>(null);
  const pendingScrollBehaviorRef = useRef<ScrollBehavior>('smooth');
  const transitionRef = useRef<TransitionController | null>(null);

  const registerTransition = useCallback((controller: TransitionController | null) => {
    transitionRef.current = controller;
  }, []);

  const runCrossRoute = useCallback((commit: () => void) => {
    if (transitionRef.current) {
      transitionRef.current.run(commit);
    } else {
      commit();
    }
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      // Skip overlay on browser back/forward so native swipe/history feels instant.
      transitionRef.current?.cancel();
      const next = readAppPathname();
      setPathname(next);
      const hash = window.location.hash.replace(/^#/, '');
      if (next === '/' && hash) {
        pendingSectionRef.current = hash;
        pendingScrollBehaviorRef.current = 'auto';
      } else {
        pendingSectionRef.current = null;
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    if (pathname !== '/') return;
    const targetId = pendingSectionRef.current || window.location.hash.replace(/^#/, '');
    if (!targetId) return;
    const behavior = pendingSectionRef.current ? pendingScrollBehaviorRef.current : 'auto';

    let attempts = 0;
    let frameId = 0;
    const tryScroll = () => {
      if (scrollElementIntoView(targetId, behavior)) {
        pendingSectionRef.current = null;
        pendingScrollBehaviorRef.current = 'smooth';
        return;
      }
      attempts += 1;
      if (attempts < 12) {
        frameId = window.requestAnimationFrame(tryScroll);
      }
    };
    frameId = window.requestAnimationFrame(tryScroll);
    return () => window.cancelAnimationFrame(frameId);
  }, [pathname]);

  const navigateToSection = useCallback(
    (sectionId: string) => {
      const cleanId = sectionId.replace(/^#/, '');
      if (!cleanId) return;

      const current = readAppPathname();
      const targetHref = buildBrowserHref('/', cleanId);

      if (current === '/') {
        // Same-page hash scroll: cancel any pending cross-route transition and scroll smoothly.
        transitionRef.current?.cancel();
        window.history.replaceState(null, '', targetHref);
        if (cleanId === 'hero') {
          const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
          window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
          return;
        }
        if (!scrollElementIntoView(cleanId, 'smooth')) {
          pendingSectionRef.current = cleanId;
          pendingScrollBehaviorRef.current = 'smooth';
        }
        return;
      }

      // Cross-route section navigation: jump instantaneously under the transition veil.
      runCrossRoute(() => {
        pendingSectionRef.current = cleanId;
        pendingScrollBehaviorRef.current = 'auto';
        window.history.pushState(null, '', targetHref);
        setPathname('/');
        if (cleanId === 'hero') {
          pendingSectionRef.current = null;
          window.scrollTo({ top: 0, behavior: 'auto' });
        }
      });
    },
    [runCrossRoute],
  );

  const navigate = useCallback(
    (to: string) => {
      const trimmed = to.trim();
      if (!trimmed) return;

      if (trimmed.startsWith('#')) {
        navigateToSection(trimmed.slice(1));
        return;
      }

      if (/^(https?:|mailto:|tel:)/i.test(trimmed)) {
        window.open(trimmed, '_blank', 'noopener,noreferrer');
        return;
      }

      const [rawPath, rawHash] = trimmed.split('#');
      const nextPath = normalizeAppPath(rawPath || '/');
      const hash = rawHash?.trim() || '';

      if (nextPath === '/' && hash) {
        navigateToSection(hash);
        return;
      }

      const current = readAppPathname();
      const targetHref = buildBrowserHref(nextPath, hash || undefined);

      if (nextPath.toLowerCase() === current.toLowerCase()) {
        transitionRef.current?.cancel();
        pendingSectionRef.current = null;
        if (window.location.hash) {
          window.history.replaceState(null, '', targetHref);
        }
        const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
        return;
      }

      runCrossRoute(() => {
        pendingSectionRef.current = null;
        pendingScrollBehaviorRef.current = 'auto';
        window.history.pushState(null, '', targetHref);
        setPathname(nextPath);
        window.scrollTo({ top: 0, behavior: 'auto' });
      });
    },
    [navigateToSection, runCrossRoute],
  );

  const value = useMemo<RouterContextValue>(
    () => ({
      pathname,
      navigate,
      navigateToSection,
    }),
    [pathname, navigate, navigateToSection],
  );

  return (
    <RouterContext.Provider value={value}>
      {children}
      <PageTransition onRegister={registerTransition} />
    </RouterContext.Provider>
  );
}

export function useRouter(): RouterContextValue {
  const ctx = useContext(RouterContext);
  if (!ctx) {
    throw new Error('useRouter must be used within a RouterProvider');
  }
  return ctx;
}

export type RouteLinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & {
  to: string;
};

export function RouteLink({ to, className, onClick, children, ...rest }: RouteLinkProps) {
  const { navigate, navigateToSection } = useRouter();

  const href = useMemo(() => {
    const trimmed = to.trim();
    if (/^(https?:|mailto:|tel:)/i.test(trimmed)) return trimmed;
    if (trimmed.startsWith('#')) {
      return buildBrowserHref('/', trimmed.slice(1));
    }
    const [rawPath, rawHash] = trimmed.split('#');
    return buildBrowserHref(rawPath || '/', rawHash || undefined);
  }, [to]);

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.altKey ||
      event.ctrlKey ||
      event.shiftKey ||
      rest.target === '_blank' ||
      rest.download !== undefined
    ) {
      return;
    }

    const trimmed = to.trim();
    if (/^(https?:|mailto:|tel:)/i.test(trimmed)) {
      return;
    }

    event.preventDefault();
    if (trimmed.startsWith('#')) {
      navigateToSection(trimmed.slice(1));
      return;
    }
    navigate(trimmed);
  };

  return (
    <a href={href} className={className} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
}
