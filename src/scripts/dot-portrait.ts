import { reducedMotion, whenVisible } from './when-visible';

/**
 * A photo redrawn as a screen of dots: brighter areas get bigger dots.
 * The dots gather on load, part around a pointer or finger and spring back,
 * while a soft band keeps scanning down the picture.
 */
const REACH = 84; // px around the pointer that is pushed away
const PUSH = 1.5;
const SPRING = 0.055;
const DAMPING = 0.84;
const SCAN_SECONDS = 6;

export async function dotPortrait(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')!;
  const stage = canvas.closest<HTMLElement>('[data-portrait-area]') ?? canvas;
  const image = new Image();
  image.src = canvas.dataset.portrait!;
  await image.decode();

  const [focusX, focusY] = (canvas.dataset.focus ?? '0.5 0.5').split(' ').map(Number);
  let width = 0;
  let height = 0;
  let gap = 5;
  let count = 0;
  let home = new Float32Array(); // x, y
  let now = new Float32Array(); // x, y, vx, vy
  let size = new Float32Array();
  let grow = 0; // 0 to 1 while the dots gather
  let pointer: { x: number; y: number } | null = null;
  let frame = 0;
  let visible = false;

  function build() {
    const cols = Math.ceil(width / gap) + 1;
    const rows = Math.ceil(height / (gap * 0.866)) + 1;
    const sample = document.createElement('canvas');
    sample.width = cols * 2; // double width so offset rows read their own pixel
    sample.height = rows;
    const s = sample.getContext('2d', { willReadFrequently: true })!;
    // Cover the box, keeping the focus point in view. CSS sets the zoom with --zoom.
    const zoom = Number(getComputedStyle(canvas).getPropertyValue('--zoom')) || 1;
    const scale = Math.max(width / image.width, height / image.height) * zoom;
    const sw = width / scale;
    const sh = height / scale;
    const sx = Math.min(Math.max(0, image.width * focusX - sw / 2), image.width - sw);
    const sy = Math.min(Math.max(0, image.height * focusY - sh / 2), image.height - sh);
    s.drawImage(image, sx, sy, sw, sh, 0, 0, sample.width, rows);
    const { data } = s.getImageData(0, 0, sample.width, rows);

    const dots: number[] = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const odd = r % 2;
        const i = (r * sample.width + Math.min(sample.width - 1, c * 2 + odd)) * 4;
        const light = (data[i] * 0.3 + data[i + 1] * 0.59 + data[i + 2] * 0.11) / 255;
        // The empty background keeps a faint grid of small dots.
        const radius = gap * (0.11 + 0.44 * light ** 1.15);
        dots.push((c + odd / 2) * gap, r * gap * 0.866, radius);
      }
    }
    count = dots.length / 3;
    home = new Float32Array(count * 2);
    now = new Float32Array(count * 4);
    size = new Float32Array(count);
    const settled = grow === 1 || reducedMotion.matches;
    for (let i = 0; i < count; i++) {
      home[i * 2] = dots[i * 3];
      home[i * 2 + 1] = dots[i * 3 + 1];
      size[i] = dots[i * 3 + 2];
      now[i * 4] = home[i * 2] + (settled ? 0 : (Math.random() - 0.5) * width * 1.6);
      now[i * 4 + 1] = home[i * 2 + 1] + (settled ? 0 : (Math.random() - 0.5) * height * 0.7);
    }
    if (settled) grow = 1;
  }

  function draw(time: number) {
    const band = ((time / 1000 / SCAN_SECONDS) % 1) * (height + 240) - 120;
    ctx.clearRect(0, 0, width, height);
    ctx.beginPath();
    for (let i = 0; i < count; i++) {
      const x = now[i * 4];
      const y = now[i * 4 + 1];
      const near = reducedMotion.matches ? 0 : Math.max(0, 1 - Math.abs(home[i * 2 + 1] - band) / 60);
      const r = size[i] * grow * (1 + near * 0.28);
      ctx.moveTo(x + r, y);
      ctx.arc(x, y, r, 0, 6.2832);
    }
    ctx.fill();
  }

  function move() {
    for (let i = 0; i < count; i++) {
      const j = i * 4;
      let ax = (home[i * 2] - now[j]) * SPRING;
      let ay = (home[i * 2 + 1] - now[j + 1]) * SPRING;
      if (pointer) {
        const dx = now[j] - pointer.x;
        const dy = now[j + 1] - pointer.y;
        const d = Math.hypot(dx, dy);
        if (d < REACH && d > 0.01) {
          const f = (PUSH * (1 - d / REACH)) / d;
          ax += dx * f;
          ay += dy * f;
        }
      }
      now[j + 2] = (now[j + 2] + ax) * DAMPING;
      now[j + 3] = (now[j + 3] + ay) * DAMPING;
      now[j] += now[j + 2];
      now[j + 1] += now[j + 3];
    }
    grow = Math.min(1, grow + 0.02);
  }

  let last = 0;
  let owed = 0;
  function tick(time: number) {
    // Fixed steps keep the springs the same on 60 and 120 Hz screens.
    owed = Math.min(owed + time - last, 50);
    last = time;
    for (; owed >= 16; owed -= 16) move();
    draw(time);
    frame = requestAnimationFrame(tick);
  }

  function run() {
    cancelAnimationFrame(frame);
    if (!visible) return;
    if (reducedMotion.matches) return draw(0);
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function resize() {
    const dpr = Math.min(devicePixelRatio, 2);
    if (!canvas.clientWidth || (canvas.clientWidth === width && canvas.clientHeight === height)) return;
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    gap = Math.min(8, Math.max(3.6, width / 62));
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = getComputedStyle(canvas).color;
    build();
    draw(0);
  }

  const point = (e: PointerEvent) => {
    const box = canvas.getBoundingClientRect();
    pointer = { x: e.clientX - box.left, y: e.clientY - box.top };
  };
  const clear = () => { pointer = null; };
  stage.addEventListener('pointerdown', point);
  stage.addEventListener('pointermove', point);
  stage.addEventListener('pointerleave', clear);
  stage.addEventListener('pointercancel', clear);
  stage.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') setTimeout(clear, 250); });

  resize();
  new ResizeObserver(resize).observe(canvas);
  whenVisible(canvas, (v) => { visible = v; run(); });
  reducedMotion.addEventListener('change', run);
}
