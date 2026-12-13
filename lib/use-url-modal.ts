"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Keeps a modal's open item in the URL (`?key=value`) so it can be deep-linked,
 * and so the browser Back button closes it ("pop up, then go back").
 */
export function useUrlModal(key: string, isValid: (value: string) => boolean) {
  const [value, setValue] = useState<string | null>(null);
  const pushed = useRef(false);
  useEffect(() => {
    const read = () => {
      const v = new URLSearchParams(window.location.search).get(key);
      setValue(v && isValid(v) ? v : null);
      if (!v) pushed.current = false;
    };
    const id = window.setTimeout(read, 0);
    window.addEventListener("popstate", read);
    return () => {
      window.clearTimeout(id);
      window.removeEventListener("popstate", read);
    };
  }, [key, isValid]);

  const open = useCallback(
    (next: string) => {
      const url = new URL(window.location.href);
      url.searchParams.set(key, next);
      if (value) {
        window.history.replaceState(window.history.state, "", url);
      } else {
        window.history.pushState(window.history.state, "", url);
        pushed.current = true;
      }
      setValue(next);
    },
    [key, value]
  );

  const close = useCallback(() => {
    if (pushed.current) {
      pushed.current = false;
      window.history.back();
    } else {
      const url = new URL(window.location.href);
      url.searchParams.delete(key);
      window.history.replaceState(window.history.state, "", url);
    }
    setValue(null);
  }, [key]);

  return { value, open, close };
}
