import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

interface NavigateOptions {
  replace?: boolean;
  scrollTop?: boolean;
}

interface RouterContextValue {
  pathname: string;
  search: string;
  query: URLSearchParams;
  navigate: (to: string, options?: NavigateOptions) => void;
  isActive: (path: string, exact?: boolean) => boolean;
}

const RouterContext = createContext<RouterContextValue | undefined>(undefined);

function normalizePathname(rawPath: string): string {
  if (!rawPath) return '/';
  const cleaned = rawPath.replace(/\/+$/, '') || '/';
  return cleaned.startsWith('/') ? cleaned : `/${cleaned}`;
}

export const RouterProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [locationState, setLocationState] = useState(() => ({
    pathname: normalizePathname(window.location.pathname),
    search: window.location.search,
  }));

  useEffect(() => {
    const onPopState = () => {
      setLocationState({
        pathname: normalizePathname(window.location.pathname),
        search: window.location.search,
      });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((to: string, options?: NavigateOptions) => {
    const url = new URL(to, window.location.origin);
    const nextPathname = normalizePathname(url.pathname);
    const nextSearch = url.search;
    const fullTarget = `${nextPathname}${nextSearch}${url.hash}`;

    if (options?.replace) {
      window.history.replaceState(null, '', fullTarget);
    } else {
      window.history.pushState(null, '', fullTarget);
    }

    setLocationState({
      pathname: nextPathname,
      search: nextSearch,
    });

    if (options?.scrollTop !== false) {
      if (url.hash) {
        const id = url.hash.slice(1);
        setTimeout(() => {
          const el = document.getElementById(id);
          if (el) el.scrollIntoView({ behavior: 'smooth' });
          else window.scrollTo({ top: 0, behavior: 'smooth' });
        }, 60);
      } else {
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      }
    }
  }, []);

  const query = useMemo(() => new URLSearchParams(locationState.search), [locationState.search]);

  const isActive = useCallback(
    (path: string, exact = false) => {
      const normalized = normalizePathname(path);
      if (exact) return locationState.pathname === normalized;
      if (normalized === '/') return locationState.pathname === '/';
      return (
        locationState.pathname === normalized ||
        locationState.pathname.startsWith(`${normalized}/`)
      );
    },
    [locationState.pathname]
  );

  return (
    <RouterContext.Provider
      value={{
        pathname: locationState.pathname,
        search: locationState.search,
        query,
        navigate,
        isActive,
      }}
    >
      {children}
    </RouterContext.Provider>
  );
};

export function useRouter() {
  const ctx = useContext(RouterContext);
  if (!ctx) {
    throw new Error('useRouter must be used inside RouterProvider');
  }
  return ctx;
}

interface LinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  to: string;
  replace?: boolean;
  scrollTop?: boolean;
}

export const Link: React.FC<LinkProps> = ({
  to,
  replace,
  scrollTop = true,
  onClick,
  children,
  ...rest
}) => {
  const { navigate } = useRouter();

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (
      e.defaultPrevented ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      e.button !== 0 ||
      rest.target === '_blank'
    ) {
      return;
    }
    e.preventDefault();
    navigate(to, { replace, scrollTop });
  };

  return (
    <a href={to} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
};
