import { useEffect, useEffectEvent, type RefObject } from "react";

/**
 * On a slow connection people can use a field before React has loaded. React keeps
 * what they typed on screen but does not tell us, so read it once when we start.
 */
export function useEarlyInput(ref: RefObject<HTMLInputElement | HTMLSelectElement | null>, apply: (value: string) => void) {
  const onStart = useEffectEvent(apply);
  useEffect(() => {
    if (ref.current) onStart(ref.current.value);
  }, [ref]);
}
