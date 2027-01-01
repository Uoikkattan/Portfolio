import { reducedMotion, whenVisible } from './when-visible';

/**
 * A photo redrawn as level lines: darker areas thicken the line.
 * It tunes in like a signal when it first appears, keeps swaying gently,
 * and ripples away from a pointer or finger.
 */
const STEP = 3; // px between points along a line
const TUNE_MS = 1700;

export async function linePortrait(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')!;
  const image = new Image();
  image.src = canvas.dataset.lines!;
  await image.decode();

  let width = 0;
  let height = 0;
  let pitch = 6;
  let reach = 100; // px around the pointer that ripples
  let rows = 0;
  let cols = 0;
  let ink = new Uint8ClampedArray();
  let started = 0;
  let visible = false;
  let frame = 0;
  const pointer = { x: 0, y: 0, pull: 0, on: false };

  function build() {
    pitch = Math.min(6.6, Math.max(3.9, height / 125));
    reach = Math.min(120, Math.min(width, height) * 0.22);
    rows = Math.ceil(height / pitch);
    cols = Math.ceil(width / STEP) + 1;
    const sample = document.createElement('canvas');
    sample.width = cols;
    sample.height = rows;
    const s = sample.getContext('2d', { willReadFrequently: true })!;
    // The head sits near the top; the body runs out of the bottom edge. CSS sets --zoom.
    const zoom = Number(getComputedStyle(canvas).getPropertyValue('--zoom')) || 1;
    const h = height * zoom;
    const w = (h * image.width) / image.height;
    s.fillRect(0, 0, cols, rows);
    s.drawImage(image, (width / 2 - w * 0.49) / STEP, 0, w / STEP, h / pitch);
    const { data } = s.getImageData(0, 0, cols, rows);
    ink = new Uint8ClampedArray(cols * rows);
    for (let i = 0; i < ink.length; i++) ink[i] = data[i * 4];
  }

  function draw(time: number) {
    const still = reducedMotion.matches;
    const tuned = still ? 1 : Math.min(1, (time - started) / TUNE_MS);
    const noise = (1 - tuned) ** 3;
    const t = still ? 0 : time / 1000;
    pointer.pull += ((pointer.on ? 1 : 0) - pointer.pull) * 0.08;

    const shift = (x: number, y: number, r: number) => {
      let d = still ? 0 : Math.sin(x * 0.014 + r * 0.16 - t * 1.3) * pitch * 0.22;
      if (noise > 0.001) d += Math.sin(x * 0.05 + r * 2.4 + t * 9) * noise * 46;
      if (pointer.pull > 0.01) {
        const far = Math.hypot(x - pointer.x, y - pointer.y);
        if (far < reach) d += Math.sin((far / reach) * 13 - t * 7) * (1 - far / reach) ** 2 * reach * 0.075 * pointer.pull;
      }
      return d;
    };

    ctx.clearRect(0, 0, width, height);
    ctx.beginPath();
    const mid = new Float32Array(cols);
    for (let r = 0; r < rows; r++) {
      const y = (r + 0.5) * pitch;
      for (let c = 0; c < cols; c++) {
        mid[c] = y + shift(c * STEP, y, r);
        const half = 0.3 + (ink[r * cols + c] / 255) * pitch * 0.46 * tuned;
        if (c) ctx.lineTo(c * STEP, mid[c] - half);
        else ctx.moveTo(0, mid[c] - half);
      }
      for (let c = cols - 1; c >= 0; c--) ctx.lineTo(c * STEP, mid[c] + 0.3 + (ink[r * cols + c] / 255) * pitch * 0.46 * tuned);
      ctx.closePath();
    }
    ctx.fill();
  }

  function tick(time: number) {
    draw(time);
    frame = requestAnimationFrame(tick);
  }

  function run() {
    cancelAnimationFrame(frame);
    if (!visible) return;
    started ||= performance.now();
    if (reducedMotion.matches) draw(0);
    else frame = requestAnimationFrame(tick);
  }

  function resize() {
    if (!canvas.clientWidth || (canvas.clientWidth === width && canvas.clientHeight === height)) return;
    const dpr = Math.min(devicePixelRatio, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = getComputedStyle(canvas).color;
    build();
    run();
  }

  const point = (e: PointerEvent) => {
    const box = canvas.getBoundingClientRect();
    pointer.x = e.clientX - box.left;
    pointer.y = e.clientY - box.top;
    pointer.on = true;
  };
  const clear = () => { pointer.on = false; };
  canvas.addEventListener('pointerdown', point);
  canvas.addEventListener('pointermove', point);
  canvas.addEventListener('pointerleave', clear);
  canvas.addEventListener('pointercancel', clear);

  resize();
  new ResizeObserver(resize).observe(canvas);
  whenVisible(canvas, (v) => { visible = v; run(); }, '-15% 0px');
  reducedMotion.addEventListener('change', run);
}
