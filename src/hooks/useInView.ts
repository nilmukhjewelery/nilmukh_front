"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type UseInViewOptions = {
  rootMargin?: string;
  threshold?: number;
  triggerOnce?: boolean;
};

export function useInView({
  rootMargin = "200px 0px",
  threshold = 0,
  triggerOnce = true,
}: UseInViewOptions = {}) {
  const [node, setNode] = useState<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(false);
  const observerRef = useRef<IntersectionObserver | null>(null);

  const ref = useCallback((el: HTMLDivElement | null) => {
    setNode(el);
  }, []);

  useEffect(() => {
    if (!node) return;

    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }

    observerRef.current?.disconnect();
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          if (triggerOnce) observer.disconnect();
        } else if (!triggerOnce) {
          setInView(false);
        }
      },
      { rootMargin, threshold },
    );

    observerRef.current = observer;
    observer.observe(node);
    return () => observer.disconnect();
  }, [node, rootMargin, threshold, triggerOnce]);

  return { ref, inView };
}
