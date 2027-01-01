import { reducedMotion } from './when-visible';

const DWELL = 1500; // rest between automatic turns
const FIRST_DWELL = 2600; // longer rest on the first card when the wheel comes into view
const AUTO_MS = 1100;
const DRAG_START = 6; // px before a press counts as a drag, so clicks still work
const GLIDE = 0.35; // seconds of flick speed carried past release

const easeInOut = (t: number) => (t < 0.5 ? 8 * t ** 4 : 1 - 8 * (1 - t) ** 4);
const easeOut = (t: number) => 1 - (1 - t) ** 3;

/** A wheel that turns by itself and can be grabbed, flicked or side-scrolled. */
export function cardWheel(root: HTMLElement) {
  const spin = root.querySelector<HTMLElement>('[data-spin]')!;
  const cards = [...spin.querySelectorAll<HTMLElement>('[data-card]')];
  const pivotEl = root.querySelector('[data-pivot]')!; // zero-size, never rotates
  const count = cards.length;
  const stepRad = (Math.PI * 2) / count;

  let turn = 0; // in cards, unbounded
  let top = NaN;
  let visible = false;
  let held = false; // dragging or keyboard focus
  let frame = 0;
  let timer = 0;

  /** Signed distance in cards from the top position, in (-count/2, count/2]. */
  const offset = (i: number, from: number) => {
    const d = (((i - from) % count) + count) % count;
    return d > count / 2 ? d - count : d;
  };

  function render() {
    spin.style.transform = `rotate(${-turn * stepRad}rad)`;
    const nearest = Math.round(turn);
    if (nearest === top) return;
    top = nearest;
    cards.forEach((card, i) => {
      const o = offset(i, top);
      card.style.zIndex = String(o + count); // right overlaps left
      card.classList.toggle('active', o === 0);
    });
  }

  function stop() {
    cancelAnimationFrame(frame);
    clearTimeout(timer);
  }

  function schedule(wait = DWELL) {
    clearTimeout(timer);
    if (!visible || held || reducedMotion.matches) return;
    timer = window.setTimeout(() => animate(Math.round(turn) + 1, AUTO_MS, easeInOut), wait);
  }

  function animate(to: number, ms: number, ease: (t: number) => number) {
    stop();
    const from = turn;
    const start = performance.now();
    const tick = (now: number) => {
      const t = reducedMotion.matches ? 1 : Math.min(1, Math.max(0, (now - start) / ms));
      turn = from + (to - from) * ease(t);
      render();
      if (t < 1) frame = requestAnimationFrame(tick);
      else schedule();
    };
    frame = requestAnimationFrame(tick);
  }

  /** Glide on from `speed` (cards per second) and land on a card. */
  function settle(speed = 0) {
    const to = Math.round(turn + speed * GLIDE);
    const distance = to - turn;
    // easeOut starts at 3 * distance / duration, so this continues at hand speed.
    const matched = speed * distance > 0 ? (3000 * distance) / speed : 0;
    animate(to, Math.min(1600, Math.max(350, matched)), easeOut);
  }

  /* ---- Drag ---- */
  let pointer = -1;
  let dragging = false;
  let suppressClick = false;
  let startX = 0;
  let lastX = 0;
  let lastY = 0;
  let lastTime = 0;
  let speed = 0;

  root.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || pointer !== -1) return;
    pointer = e.pointerId;
    dragging = suppressClick = false;
    startX = lastX = e.clientX;
    lastY = e.clientY;
    lastTime = e.timeStamp;
    speed = 0;
    held = true;
    stop();
  });

  root.addEventListener('pointermove', (e) => {
    if (e.pointerId !== pointer) return;
    if (!dragging) {
      if (Math.abs(e.clientX - startX) < DRAG_START) return;
      dragging = true;
      root.setPointerCapture(pointer);
      root.classList.add('dragging');
    }
    // Rotate around the real pivot so the card stays under the finger.
    const pivot = pivotEl.getBoundingClientRect();
    const rx = e.clientX - pivot.left;
    const ry = e.clientY - pivot.top;
    const minRadius = root.clientHeight * 0.3; // no wild spins near the centre
    const r2 = Math.max(rx * rx + ry * ry, minRadius ** 2);
    const angle = (rx * (e.clientY - lastY) - ry * (e.clientX - lastX)) / r2;
    const delta = -angle / stepRad;
    const dt = Math.max(1, e.timeStamp - lastTime) / 1000;
    speed = speed * 0.6 + (delta / dt) * 0.4;
    turn += delta;
    lastX = e.clientX;
    lastY = e.clientY;
    lastTime = e.timeStamp;
    render();
  });

  const release = (e: PointerEvent) => {
    if (e.pointerId !== pointer) return;
    pointer = -1;
    held = false;
    suppressClick = dragging && e.type === 'pointerup';
    root.classList.remove('dragging');
    // A pause before letting go means "stop here", not a flick.
    settle(dragging && e.timeStamp - lastTime < 80 ? speed : 0);
    dragging = false;
  };
  addEventListener('pointerup', release);
  addEventListener('pointercancel', release);
  root.addEventListener('click', (e) => {
    if (suppressClick) e.preventDefault();
    suppressClick = false;
  }, true);
  root.addEventListener('dragstart', (e) => e.preventDefault());

  /* ---- Sideways trackpad scroll; vertical scrolling stays with the page ---- */
  let wheelEnd = 0;
  root.addEventListener('wheel', (e) => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault();
    stop();
    turn += e.deltaX / (root.clientHeight * 0.63 * stepRad);
    render();
    clearTimeout(wheelEnd);
    wheelEnd = window.setTimeout(() => settle(), 120);
  }, { passive: false });

  /* ---- Keyboard: the focused card comes to the top and waits ---- */
  root.addEventListener('focusin', (e) => {
    const card = (e.target as Element).closest<HTMLElement>('[data-card]');
    if (!card?.matches(':focus-visible')) return;
    held = true;
    animate(Math.round(turn) + offset(cards.indexOf(card), Math.round(turn)), 500, easeOut);
  });
  root.addEventListener('focusout', () => {
    if (pointer !== -1) return;
    held = false;
    schedule();
  });

  /* ---- Turn only once the wheel is properly in view, always starting from the first card ---- */
  new IntersectionObserver(([entry]) => {
    const shown = entry.intersectionRect.height;
    const inView = shown > 0 && (entry.intersectionRatio >= 0.55 || shown >= innerHeight * 0.6);
    if (inView === visible) return;
    visible = inView;
    if (inView) return schedule(FIRST_DWELL);
    stop();
    if (held) return;
    turn = 0;
    render();
  }, { threshold: Array.from({ length: 21 }, (_, i) => i / 20) }).observe(root);
  reducedMotion.addEventListener('change', () => schedule());
  render();
}
