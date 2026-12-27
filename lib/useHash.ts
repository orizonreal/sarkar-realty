import { useEffect, useEffectEvent } from "react";

/**
 * Calls `apply` with the #part of the address: when the page opens, when it changes, and when a link to a part of
 * this page is pressed again (which changes nothing in the address, so the browser says nothing).
 */
export function useHash(apply: (hash: string) => unknown) {
  const onHash = useEffectEvent(apply);
  useEffect(() => {
    const now = () => onHash(window.location.hash.slice(1));
    now();
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element | null)?.closest?.<HTMLAnchorElement>('a[href*="#"]');
      if (link?.hash && link.pathname === window.location.pathname) setTimeout(() => onHash(link.hash.slice(1)));
    };
    window.addEventListener("hashchange", now);
    document.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("hashchange", now);
      document.removeEventListener("click", onClick);
    };
  }, []);
}
