import { useEffect, useRef, type RefObject } from "react";

export function useAutoplay(
  target: RefObject<HTMLElement | null>,
  enabled: boolean,
  delay: number,
  advance: () => void,
) {
  const callback = useRef(advance);
  useEffect(() => { callback.current = advance; }, [advance]);

  useEffect(() => {
    const element = target.current;
    if (!enabled || !element || !("IntersectionObserver" in window)) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    let timer: number | undefined;
    function update() {
      window.clearInterval(timer);
      if (visible && !document.hidden && !reducedMotion.matches) {
        timer = window.setInterval(() => callback.current(), delay);
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    observer.observe(element);
    document.addEventListener("visibilitychange", update);
    reducedMotion.addEventListener("change", update);
    return () => {
      window.clearInterval(timer);
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
      reducedMotion.removeEventListener("change", update);
    };
  }, [target, enabled, delay]);
}
