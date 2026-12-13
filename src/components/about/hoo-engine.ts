/**
 * Canvas engine for the emerald "Hoo" card shown inside the mihrab on the About page.
 * Ported from hoo_emerald_green_card.html: a heartbeat-pulsing emerald field, white light rays,
 * a shockwave ring, rising particles and 3D gold calligraphy that is lit by the pointer.
 *
 * Differences from the standalone card, made so it is safe on a public page:
 *  - only the ink pixels are shaded each frame (the card shaded every pixel),
 *  - the glow and the extrusion are pre-rendered once instead of using ctx.filter (Safari lacks it),
 *  - it pauses while off screen or in a background tab, and draws one still frame for reduced motion.
 */

export const HOO_W = 720;
export const HOO_H = 900;

const BASE_W = 900; // the standalone card was authored at 900 x 1200
const S = HOO_W / BASE_W;
const CX = HOO_W * 0.5;
const CY = HOO_H * 0.575;
const INK_WIDTH = HOO_W * 0.7; // calligraphy width inside the arch
const DEFAULT_LIGHT = { x: 0.36, y: 0.28 };
const BEAT = 1.35;

interface Ray { baseAngle: number; spread: number; speed: number; phase: number; intensity: number }
interface Particle { angle: number; dist: number; speed: number; r: number; phase: number; isWhite: boolean }

function heartbeat(t: number) {
  const cycle = (t % BEAT) / BEAT;
  const beat1 = Math.exp(-Math.pow((cycle - 0.14) / 0.048, 2));
  const beat2 = 0.62 * Math.exp(-Math.pow((cycle - 0.3) / 0.042, 2));
  return Math.min(1, beat1 + beat2);
}

function makeCanvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

export function startHoo(canvas: HTMLCanvasElement, maskSrc: string): () => void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};
  canvas.width = HOO_W;
  canvas.height = HOO_H;
  const W = HOO_W;
  const H = HOO_H;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const rays: Ray[] = Array.from({ length: 34 }, (_, i) => ({
    baseAngle: (i / 34) * Math.PI * 2,
    spread: 0.025 + (i % 4) * 0.016,
    speed: (i % 2 === 0 ? 1 : -1) * (0.04 + (i % 5) * 0.012),
    phase: i * 0.73,
    intensity: 0.45 + (i % 3) * 0.25,
  }));
  const particles: Particle[] = Array.from({ length: 60 }, () => ({
    angle: Math.random() * Math.PI * 2,
    dist: (60 + Math.random() * 480) * S,
    speed: (0.35 + Math.random() * 0.85) * S,
    r: (0.9 + Math.random() * 2.4) * Math.max(0.9, S),
    phase: Math.random() * Math.PI * 2,
    isWhite: Math.random() > 0.32,
  }));

  // ---- ink data (filled once the mask has loaded) ----
  const alphaMask = new Uint8ClampedArray(W * H);
  const heightMap = new Float32Array(W * H);
  const normalX = new Float32Array(W * H);
  const normalY = new Float32Array(W * H);
  let inkIdx = new Uint32Array(0);

  const reliefCanvas = makeCanvas(W, H);
  const reliefCtx = reliefCanvas.getContext("2d")!;
  const goldBuffer = reliefCtx.createImageData(W, H);
  const gData = goldBuffer.data;

  const extrusionCanvas = makeCanvas(W, H); // dark bronze silhouette, drawn offset to fake depth
  // the soft emerald field + rays are drawn at half resolution and scaled up (they are blurry by nature)
  const bgCanvas = makeCanvas(Math.round(W / 2), Math.round(H / 2));
  const bctx = bgCanvas.getContext("2d")!;
  bctx.scale(0.5, 0.5);
  const glowSoft = makeCanvas(Math.round(W / 6), Math.round(H / 6));
  const glowWide = makeCanvas(Math.round(W / 14), Math.round(H / 14));
  let hasInk = false;
  let bx = 0, by = 0, bw = W, bh = H; // bounding box of the ink, so per-frame work stays small
  let rx = 0, ry = 0, rw = W, rh = H; // the same box padded, for the soft glow and shadow

  function buildInk(img: HTMLImageElement) {
    const maskCanvas = makeCanvas(W, H);
    const mctx = maskCanvas.getContext("2d")!;
    mctx.fillStyle = "#ffffff";
    mctx.fillRect(0, 0, W, H);
    const scale = INK_WIDTH / img.width;
    const dw = img.width * scale;
    const dh = img.height * scale;
    mctx.drawImage(img, CX - dw / 2, CY - dh / 2, dw, dh);
    const d = mctx.getImageData(0, 0, W, H).data;

    const list: number[] = [];
    for (let i = 0; i < W * H; i++) {
      const lum = 0.299 * d[i * 4]! + 0.587 * d[i * 4 + 1]! + 0.114 * d[i * 4 + 2]!;
      let ink = Math.max(0, Math.min(1, (165 - lum) / 115));
      ink = ink * ink * (3 - 2 * ink);
      alphaMask[i] = Math.round(ink * 255);
      heightMap[i] = ink;
      if (alphaMask[i]! >= 8) list.push(i);
    }
    inkIdx = Uint32Array.from(list);
    let minX = W, minY = H, maxX = 0, maxY = 0;
    for (let k = 0; k < inkIdx.length; k++) {
      const x = inkIdx[k]! % W;
      const y = (inkIdx[k]! - x) / W;
      if (x < minX) minX = x; if (x > maxX) maxX = x;
      if (y < minY) minY = y; if (y > maxY) maxY = y;
    }
    bx = Math.max(0, minX - 2); by = Math.max(0, minY - 2);
    bw = Math.min(W, maxX + 3) - bx; bh = Math.min(H, maxY + 3) - by;
    const pad = 56;
    rx = Math.max(0, bx - pad); ry = Math.max(0, by - pad);
    rw = Math.min(W, bx + bw + pad) - rx; rh = Math.min(H, by + bh + pad) - ry;

    // soften the height map so the strokes look rounded
    const temp = new Float32Array(W * H);
    for (let pass = 0; pass < 6; pass++) {
      for (let k = 0; k < inkIdx.length; k++) {
        const idx = inkIdx[k]!;
        const x = idx % W;
        const y = (idx - x) / W;
        if (x < 1 || y < 1 || x > W - 2 || y > H - 2) continue;
        const avg =
          (heightMap[idx - 1]! + heightMap[idx + 1]! + heightMap[idx - W]! + heightMap[idx + W]! +
            (heightMap[idx - W - 1]! + heightMap[idx - W + 1]! + heightMap[idx + W - 1]! + heightMap[idx + W + 1]!) * 0.7) / 6.8;
        temp[idx] = Math.min(heightMap[idx]!, avg * 1.06);
      }
      for (let k = 0; k < inkIdx.length; k++) heightMap[inkIdx[k]!] = temp[inkIdx[k]!]!;
    }

    const strength = 22 * (W / BASE_W > 0.7 ? 0.9 : 1);
    for (let k = 0; k < inkIdx.length; k++) {
      const idx = inkIdx[k]!;
      const dx = (heightMap[idx + 1]! - heightMap[idx - 1]!) * strength;
      const dy = (heightMap[idx + W]! - heightMap[idx - W]!) * strength;
      const inv = 1 / Math.sqrt(dx * dx + dy * dy + 1);
      normalX[idx] = -dx * inv;
      normalY[idx] = -dy * inv;
    }

    // dark bronze silhouette for the extrusion + white silhouette for the aura
    const ex = extrusionCanvas.getContext("2d")!;
    const exImg = ex.createImageData(W, H);
    const white = makeCanvas(W, H);
    const wctx = white.getContext("2d")!;
    const wImg = wctx.createImageData(W, H);
    for (let k = 0; k < inkIdx.length; k++) {
      const i = inkIdx[k]!;
      const p = i * 4;
      exImg.data[p] = 62; exImg.data[p + 1] = 42; exImg.data[p + 2] = 8; exImg.data[p + 3] = alphaMask[i]!;
      wImg.data[p] = 255; wImg.data[p + 1] = 252; wImg.data[p + 2] = 242; wImg.data[p + 3] = alphaMask[i]!;
    }
    ex.putImageData(exImg, 0, 0);
    wctx.putImageData(wImg, 0, 0);
    for (const g of [glowSoft, glowWide]) {
      const gctx = g.getContext("2d")!;
      gctx.imageSmoothingEnabled = true;
      gctx.imageSmoothingQuality = "high";
      gctx.drawImage(white, 0, 0, g.width, g.height);
    }
    hasInk = true;
  }

  // ---- animation state ----
  let lightX = DEFAULT_LIGHT.x;
  let lightY = DEFAULT_LIGHT.y;
  let targetX = DEFAULT_LIGHT.x;
  let targetY = DEFAULT_LIGHT.y;
  let time = 0;
  let last = performance.now();
  let raf = 0;
  let visible = true;
  let running = false;
  let destroyed = false;

  function frame(now: number, still = false) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!still) time += dt;
    const pulse = still ? 0.25 : heartbeat(time);
    const beatScale = 1 + pulse * 0.085;
    lightX += (targetX - lightX) * 0.08;
    lightY += (targetY - lightY) * 0.08;

    // 1. emerald field
    const bg = bctx.createRadialGradient(CX, CY, 25 * S, CX, CY, Math.max(W, H) * 0.85);
    bg.addColorStop(0, `rgb(${Math.round(18 + pulse * 26)}, ${Math.round(115 + pulse * 38)}, ${Math.round(64 + pulse * 22)})`);
    bg.addColorStop(0.38, "#084827");
    bg.addColorStop(0.75, "#042b17");
    bg.addColorStop(1, "#02180c");
    bctx.fillStyle = bg;
    bctx.fillRect(0, 0, W, H);

    // 2. light rays, core bloom and shockwave ring
    bctx.save();
    bctx.globalCompositeOperation = "screen";
    const maxRay = Math.hypot(W, H) * (0.72 + pulse * 0.28);
    for (const ray of rays) {
      const angle = ray.baseAngle + time * ray.speed;
      const flicker = 0.65 + 0.35 * Math.sin(time * 2.4 + ray.phase);
      const alpha = (0.08 + pulse * 0.16) * ray.intensity * flicker;
      const half = ray.spread * (1 + pulse * 0.35);
      const g = bctx.createRadialGradient(CX, CY, 15 * S, CX, CY, maxRay);
      g.addColorStop(0, `rgba(255,255,255,${Math.min(0.7, alpha * 2.4)})`);
      g.addColorStop(0.32, `rgba(255,255,248,${alpha * 1.15})`);
      g.addColorStop(0.7, `rgba(240,255,245,${alpha * 0.35})`);
      g.addColorStop(1, "rgba(255,255,255,0)");
      bctx.beginPath();
      bctx.moveTo(CX, CY);
      bctx.lineTo(CX + Math.cos(angle - half) * maxRay, CY + Math.sin(angle - half) * maxRay);
      bctx.lineTo(CX + Math.cos(angle + half) * maxRay, CY + Math.sin(angle + half) * maxRay);
      bctx.closePath();
      bctx.fillStyle = g;
      bctx.fill();
    }
    const coreR = (260 + pulse * 135) * S;
    const core = bctx.createRadialGradient(CX, CY, 10 * S, CX, CY, coreR);
    core.addColorStop(0, `rgba(255,255,255,${0.44 + pulse * 0.36})`);
    core.addColorStop(0.4, `rgba(250,255,252,${0.18 + pulse * 0.2})`);
    core.addColorStop(1, "rgba(255,255,255,0)");
    bctx.fillStyle = core;
    bctx.fillRect(0, 0, W, H);

    const cycle = (time % BEAT) / BEAT;
    if (!still && cycle > 0.12 && cycle < 0.88) {
      const prog = (cycle - 0.12) / 0.76;
      bctx.beginPath();
      bctx.arc(CX, CY, (140 + prog * 340) * S, 0, Math.PI * 2);
      bctx.strokeStyle = `rgba(255,255,255,${(1 - prog) * 0.34})`;
      bctx.lineWidth = 3 * S * (1 - prog * 0.65);
      bctx.stroke();
    }
    bctx.restore();

    ctx!.drawImage(bgCanvas, 0, 0, W, H);

    // 3 + 4. 3D gold calligraphy
    if (hasInk) {
      const lx = (lightX - 0.5) * 2.2;
      const ly = (lightY - 0.5) * 2.2;
      const lLen = Math.hypot(lx, ly, 1);
      const nLx = lx / lLen, nLy = ly / lLen, nLz = 1 / lLen;
      const hLen = Math.hypot(nLx, nLy, nLz + 1);
      const nhX = nLx / hLen, nhY = nLy / hLen, nhZ = (nLz + 1) / hLen;
      const boost = 1 + pulse * 0.42;

      for (let k = 0; k < inkIdx.length; k++) {
        const i = inkIdx[k]!;
        const p = i * 4;
        const nx = normalX[i]!, ny = normalY[i]!;
        const nz = Math.sqrt(Math.max(0.05, 1 - nx * nx - ny * ny));
        const diff = Math.max(0, nx * nLx + ny * nLy + nz * nLz);
        const env = 0.5 + 0.5 * Math.sin((nx * 3.2 + ny * 2.4 + lightX * 2 + pulse * 0.45) * Math.PI);
        const spec = Math.pow(Math.max(0, nx * nhX + ny * nhY + nz * nhZ), 30) * boost;
        const rim = Math.pow(1 - nz, 1.9) * (1 + pulse * 0.5);
        const shade = (0.28 + diff * 0.64 + env * 0.22) * (1 + pulse * 0.18);
        gData[p] = Math.min(255, 172 * shade + 95 * env + 255 * spec + 145 * rim);
        gData[p + 1] = Math.min(255, 118 * shade + 68 * env + 240 * spec + 125 * rim);
        gData[p + 2] = Math.min(255, 26 * shade + 18 * env + 185 * spec + 95 * rim);
        gData[p + 3] = alphaMask[i]!;
      }
      reliefCtx.putImageData(goldBuffer, 0, 0, bx, by, bw, bh);

      ctx!.save();
      ctx!.translate(CX, CY);
      ctx!.scale(beatScale, beatScale);
      ctx!.translate(-CX, -CY);
      ctx!.imageSmoothingEnabled = true;
      ctx!.imageSmoothingQuality = "high";

      // soft layers: draw only the padded ink region of the small pre-blurred canvases
      const soft = (g: HTMLCanvasElement, dx = 0, dy = 0) => {
        const k = g.width / W;
        ctx!.drawImage(g, rx * k, ry * k, rw * k, rh * k, rx + dx, ry + dy, rw, rh);
      };

      // white aura
      ctx!.save();
      ctx!.globalCompositeOperation = "screen";
      ctx!.globalAlpha = 0.5 + pulse * 0.35;
      soft(glowSoft);
      ctx!.globalAlpha = 0.35 + pulse * 0.4;
      soft(glowWide);
      ctx!.restore();

      const lift = 1 + pulse * 0.55;
      const offX = (0.5 - lightX) * 20 * S * lift;
      const offY = ((0.5 - lightY) * 20 + 10) * S * lift;

      // soft drop shadow, then the stacked extrusion
      ctx!.save();
      ctx!.globalAlpha = 0.5;
      ctx!.globalCompositeOperation = "multiply";
      soft(glowSoft, offX * 1.5, offY * 1.6);
      ctx!.restore();
      for (let layer = 6; layer >= 1; layer--) {
        ctx!.globalAlpha = 0.42;
        ctx!.drawImage(extrusionCanvas, bx, by, bw, bh, bx + (offX * layer) / 7.5, by + (offY * layer) / 7.5, bw, bh);
      }
      ctx!.globalAlpha = 1;
      ctx!.drawImage(reliefCanvas, bx, by, bw, bh, bx, by, bw, bh);
      ctx!.restore();
    }

    // 5. rising light particles
    ctx!.save();
    ctx!.globalCompositeOperation = "screen";
    for (const pt of particles) {
      if (!still) pt.dist += pt.speed * (1 + pulse * 2.6);
      if (pt.dist > 580 * S) {
        pt.dist = (35 + Math.random() * 55) * S;
        pt.angle = Math.random() * Math.PI * 2;
      }
      const fade = Math.sin(Math.min(1, pt.dist / (580 * S)) * Math.PI);
      const a = fade * (0.45 + pulse * 0.55);
      ctx!.beginPath();
      ctx!.arc(CX + Math.cos(pt.angle) * pt.dist, CY + Math.sin(pt.angle) * pt.dist, pt.r * (1 + pulse * 0.3), 0, Math.PI * 2);
      ctx!.fillStyle = pt.isWhite ? `rgba(255,255,255,${a})` : `rgba(255,224,135,${a})`;
      ctx!.fill();
    }
    ctx!.restore();
  }

  function loop(now: number) {
    if (!running) return;
    frame(now);
    raf = requestAnimationFrame(loop);
  }
  function play() {
    if (reduceMotion || running || destroyed || !visible || document.hidden) return;
    running = true;
    last = performance.now();
    raf = requestAnimationFrame(loop);
  }
  function pause() {
    running = false;
    cancelAnimationFrame(raf);
  }

  // ---- pointer-driven light ----
  const onMove = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    targetX = (e.clientX - r.left) / r.width;
    targetY = (e.clientY - r.top) / r.height;
  };
  const onLeave = () => { targetX = DEFAULT_LIGHT.x; targetY = DEFAULT_LIGHT.y; };
  const onVisibility = () => (document.hidden ? pause() : play());
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerleave", onLeave);
  document.addEventListener("visibilitychange", onVisibility);

  const io = new IntersectionObserver(([entry]) => {
    if (!entry) return;
    visible = entry.isIntersecting;
    if (visible) play(); else pause();
  }, { threshold: 0.05 });
  io.observe(canvas);

  // ---- load the mask, then start ----
  frame(performance.now(), true); // emerald field straight away, calligraphy follows
  const img = new Image();
  img.decoding = "async";
  img.onload = () => {
    if (destroyed) return;
    buildInk(img);
    frame(performance.now(), true);
    play();
  };
  img.onerror = () => { if (!destroyed) play(); };
  img.src = maskSrc;

  return () => {
    destroyed = true;
    pause();
    io.disconnect();
    canvas.removeEventListener("pointermove", onMove);
    canvas.removeEventListener("pointerleave", onLeave);
    document.removeEventListener("visibilitychange", onVisibility);
  };
}
