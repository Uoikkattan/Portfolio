/** Calls back when an element enters or leaves the viewport. */
export function whenVisible(el: Element, onChange: (visible: boolean) => void, rootMargin = '0px') {
  new IntersectionObserver(([e]) => onChange(e.isIntersecting), { rootMargin }).observe(el);
}

export const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
