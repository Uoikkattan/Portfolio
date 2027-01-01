import { reducedMotion, whenVisible } from './when-visible';

/**
 * The rolling hero word: solid and outlined copies sit on alternate faces of a
 * turning cylinder, with the rotation offset along x so the seam forms a wave.
 */
const PHASE_SPAN = 1.6; // faces crossed from left to right
const PHASE_START = 1.75;
const SPEED = 0.35; // faces per second

export async function warpWord(canvas: HTMLCanvasElement) {
  const word = canvas.dataset.word!;
  const ctx = canvas.getContext('2d')!;
  // The canvas carries the .display class, so the word follows the site's heading font.
  const { fontWeight, fontFamily } = getComputedStyle(canvas);
  const font = `${fontWeight} 200px ${fontFamily}`;
  let faces: HTMLCanvasElement[][] = []; // [solid, outline], each with half-height copies
  let frame = 0;
  let phase = PHASE_START;
  let last = 0;

  /** Draw the word once, stretched to fill the canvas edge to edge. */
  function makeFace(outline: boolean) {
    const face = document.createElement('canvas');
    face.width = canvas.width;
    face.height = canvas.height;
    const c = face.getContext('2d')!;
    const style = getComputedStyle(canvas);
    c.font = font;
    const box = c.measureText(word);
    const line = outline ? Math.max(1.5, canvas.height * 0.014) : 0;
    const w = box.actualBoundingBoxLeft + box.actualBoundingBoxRight;
    const h = box.actualBoundingBoxAscent + box.actualBoundingBoxDescent;
    const sx = (face.width - line) / w;
    const sy = (face.height - line) / h;
    // Build the path in scaled space but stroke with an even width.
    c.translate(line / 2, line / 2);
    c.scale(sx, sy);
    const x = box.actualBoundingBoxLeft;
    const y = box.actualBoundingBoxAscent;
    if (outline) {
      c.strokeStyle = style.color;
      c.lineWidth = line / Math.min(sx, sy);
      c.lineJoin = 'miter';
      c.miterLimit = 3;
      c.strokeText(word, x, y);
    } else {
      c.fillStyle = style.color;
      c.fillText(word, x, y);
    }
    return face;
  }

  /** Pre-shrunk copies keep strongly squeezed slices smooth instead of speckled. */
  function withMips(face: HTMLCanvasElement) {
    const mips = [face];
    while (mips.length < 6 && mips.at(-1)!.height > 4) {
      const prev = mips.at(-1)!;
      const next = document.createElement('canvas');
      next.width = prev.width;
      next.height = Math.ceil(prev.height / 2);
      next.getContext('2d')!.drawImage(prev, 0, 0, next.width, next.height);
      mips.push(next);
    }
    return mips;
  }

  function slice(mips: HTMLCanvasElement[], x: number, y: number, w: number, h: number) {
    if (h < 0.5) return;
    const level = Math.min(mips.length - 1, Math.max(0, Math.round(Math.log2(canvas.height / h))));
    ctx.drawImage(mips[level], x, 0, w, mips[level].height, x, y, w, h);
  }

  function draw() {
    const { width: W, height: H } = canvas;
    const step = 2;
    ctx.clearRect(0, 0, W, H);
    for (let x = 0; x < W; x += step) {
      const p = phase + (PHASE_SPAN * x) / W;
      const n = Math.floor(p);
      const seam = (H * (1 + Math.cos(Math.PI * (p - n)))) / 2;
      const odd = Math.abs(n % 2);
      slice(faces[odd], x, 0, step, seam);
      slice(faces[1 - odd], x, seam, step, H - seam);
    }
  }

  function tick(now: number) {
    phase -= Math.min(now - last, 50) * 0.001 * SPEED;
    last = now;
    draw();
    frame = requestAnimationFrame(tick);
  }

  let visible = false;
  function run() {
    cancelAnimationFrame(frame);
    if (!visible || reducedMotion.matches) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function resize() {
    const dpr = Math.min(devicePixelRatio, 2);
    const w = Math.round(canvas.clientWidth * dpr);
    const h = Math.round(canvas.clientHeight * dpr);
    if (!w || (w === canvas.width && h === canvas.height && faces.length)) return;
    canvas.width = w;
    canvas.height = h;
    faces = [withMips(makeFace(false)), withMips(makeFace(true))];
    draw();
  }

  await document.fonts.load(font, word).catch(() => {});
  resize();
  canvas.classList.add('ready');
  new ResizeObserver(resize).observe(canvas);
  whenVisible(canvas, (v) => { visible = v; run(); });
  reducedMotion.addEventListener('change', run);
}
