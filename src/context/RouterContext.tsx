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

function scrollElementIntoView(sectionId: string): boolean {
  const cleanId = sectionId.replace(/^#/, '');
  if (!cleanId) return false;
  const target = document.getElementById(cleanId);
  if (!target) return false;
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  target.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
  return true;
}

export function RouterProvider({ children }: { children: ReactNode }) {
  const [pathname, setPathname] = useState<string>(readAppPathname);
  const pendingSectionRef = useRef<string | null>(null);

  useEffect(() => {
    const handlePopState = () => {
      const next = readAppPathname();
      setPathname(next);
      const hash = window.location.hash.replace(/^#/, '');
      if (next === '/' && hash) {
        pendingSectionRef.current = hash;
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

    let attempts = 0;
    let frameId = 0;
    const tryScroll = () => {
      if (scrollElementIntoView(targetId)) {
        pendingSectionRef.current = null;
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

  const navigateToSection = useCallback((sectionId: string) => {
    const cleanId = sectionId.replace(/^#/, '');
    if (!cleanId) return;

    const current = readAppPathname();
    const targetHref = buildBrowserHref('/', cleanId);

    if (current === '/') {
      window.history.replaceState(null, '', targetHref);
      if (cleanId === 'hero') {
        const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
        return;
      }
      if (!scrollElementIntoView(cleanId)) {
        pendingSectionRef.current = cleanId;
      }
      return;
    }

    pendingSectionRef.current = cleanId;
    window.history.pushState(null, '', targetHref);
    setPathname('/');
  }, []);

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
      pendingSectionRef.current = null;

      if (nextPath !== current || window.location.hash) {
        window.history.pushState(null, '', targetHref);
      }

      setPathname(nextPath);
      window.scrollTo({ top: 0, behavior: 'auto' });
    },
    [navigateToSection],
  );

  const value = useMemo<RouterContextValue>(
    () => ({
      pathname,
      navigate,
      navigateToSection,
    }),
    [pathname, navigate, navigateToSection],
  );

  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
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
