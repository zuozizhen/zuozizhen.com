export type RedactMode = "decoy-text" | "random-noise" | "solid";

export type ColorScheme = "auto" | "light" | "dark" | "redpacket";

export interface MaskRegion {
  id: string;
  /** Coordinates in natural image pixel space */
  x: number;
  y: number;
  w: number;
  h: number;
  mode: RedactMode;
  decoyText: string;
  /** Resolution-adaptive mosaic strength: 1 (fine) to 10 (chunky), default 5 */
  blockSize: number;
  colorScheme: ColorScheme;
  /** Seed for deterministic random noise per region */
  seed: number;
}

export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

export interface PixelSurface {
  width: number;
  height: number;
  data: Uint8ClampedArray;
}

export const DECOY_PRESETS = [
  "算了7分钟就这？",
  "别算了，这是假的",
  "Nice try, GPT-6.3",
  "100块别想了",
  "V我50告诉你真的",
  "你显卡冒烟了吗",
] as const;

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

/** Deterministic PRNG (Mulberry32) so random-noise blocks stay stable while adjusting other masks */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Sample ONLY a ring strictly OUTSIDE the mask rectangle `(rx, ry, rw, rh)`.
 * Guarantees zero pixels from inside the sensitive region are ever read.
 */
export function sampleExteriorBackground(
  surface: PixelSurface,
  rx: number,
  ry: number,
  rw: number,
  rh: number,
  ringThickness = 4,
): RgbColor {
  const { width, height, data } = surface;
  const x0 = Math.floor(rx);
  const y0 = Math.floor(ry);
  const x1 = Math.ceil(rx + rw);
  const y1 = Math.ceil(ry + rh);

  const rs: number[] = [];
  const gs: number[] = [];
  const bs: number[] = [];

  const pushPixel = (px: number, py: number) => {
    if (px < 0 || px >= width || py < 0 || py >= height) return;
    // Double-guard: NEVER read inside the masked box
    if (px >= x0 && px < x1 && py >= y0 && py < y1) return;
    const idx = (py * width + px) * 4;
    const a = data[idx + 3] ?? 255;
    if (a < 32) return;
    rs.push(data[idx] ?? 255);
    gs.push(data[idx + 1] ?? 255);
    bs.push(data[idx + 2] ?? 255);
  };

  const stepX = Math.max(1, Math.floor((x1 - x0) / 24));
  const stepY = Math.max(1, Math.floor((y1 - y0) / 16));

  for (let d = 1; d <= ringThickness; d++) {
    for (let px = x0 - d; px <= x1 + d; px += stepX) {
      pushPixel(px, y0 - d);
      pushPixel(px, y1 - 1 + d);
    }
    for (let py = y0; py < y1; py += stepY) {
      pushPixel(x0 - d, py);
      pushPixel(x1 - 1 + d, py);
    }
  }

  if (rs.length === 0) {
    return { r: 245, g: 244, b: 240 };
  }

  rs.sort((a, b) => a - b);
  gs.sort((a, b) => a - b);
  bs.sort((a, b) => a - b);
  const mid = Math.floor(rs.length / 2);

  return {
    r: rs[mid] ?? 245,
    g: gs[mid] ?? 244,
    b: bs[mid] ?? 240,
  };
}

function medianChannel(values: number[], fallback: number): number {
  if (values.length === 0) return fallback;
  values.sort((a, b) => a - b);
  return values[Math.floor(values.length / 2)] ?? fallback;
}

/** Smooth a 1D strip of RGB samples with a sliding median window so adjacent text specks don't streak */
function smoothRgbStrip(strip: RgbColor[], radius: number): RgbColor[] {
  const n = strip.length;
  if (n <= 2 || radius <= 0) return strip;
  const out: RgbColor[] = new Array(n);
  for (let i = 0; i < n; i++) {
    const start = Math.max(0, i - radius);
    const end = Math.min(n - 1, i + radius);
    const rs: number[] = [];
    const gs: number[] = [];
    const bs: number[] = [];
    for (let j = start; j <= end; j++) {
      const c = strip[j]!;
      rs.push(c.r);
      gs.push(c.g);
      bs.push(c.b);
    }
    out[i] = {
      r: medianChannel(rs, strip[i]!.r),
      g: medianChannel(gs, strip[i]!.g),
      b: medianChannel(bs, strip[i]!.b),
    };
  }
  return out;
}

/**
 * Reconstruct a seamless background patch using ONLY exterior pixels outside `(rx, ry, rw, rh)`
 * via 4-edge bilinear Coons patch interpolation.
 *
 * Guarantees strictly 0 interior pixels are ever read while blending naturally into dark/gradient UIs.
 */
export function buildSeamlessExteriorBackground(
  surface: PixelSurface,
  rx: number,
  ry: number,
  rw: number,
  rh: number,
  fallback: RgbColor,
  ringThickness = 4,
): PixelSurface {
  const { width, height, data } = surface;
  const x0 = Math.floor(rx);
  const y0 = Math.floor(ry);
  const pw = Math.max(1, Math.ceil(rw));
  const ph = Math.max(1, Math.ceil(rh));
  const x1 = x0 + pw;
  const y1 = y0 + ph;

  const sampleOutsideSpot = (px: number, py: number, dx: number, dy: number): RgbColor | null => {
    const rs: number[] = [];
    const gs: number[] = [];
    const bs: number[] = [];
    for (let d = 1; d <= ringThickness; d++) {
      const sx = px + dx * d;
      const sy = py + dy * d;
      if (sx < 0 || sx >= width || sy < 0 || sy >= height) continue;
      // Strict guard: NEVER read any pixel inside [x0, x1) x [y0, y1)
      if (sx >= x0 && sx < x1 && sy >= y0 && sy < y1) continue;
      const idx = (sy * width + sx) * 4;
      if ((data[idx + 3] ?? 255) < 32) continue;
      rs.push(data[idx] ?? fallback.r);
      gs.push(data[idx + 1] ?? fallback.g);
      bs.push(data[idx + 2] ?? fallback.b);
    }
    if (rs.length === 0) return null;
    return {
      r: medianChannel(rs, fallback.r),
      g: medianChannel(gs, fallback.g),
      b: medianChannel(bs, fallback.b),
    };
  };

  const rawTop: Array<RgbColor | null> = new Array(pw);
  const rawBottom: Array<RgbColor | null> = new Array(pw);
  for (let ix = 0; ix < pw; ix++) {
    const px = x0 + ix;
    rawTop[ix] = sampleOutsideSpot(px, y0, 0, -1);
    rawBottom[ix] = sampleOutsideSpot(px, y1 - 1, 0, 1);
  }

  const rawLeft: Array<RgbColor | null> = new Array(ph);
  const rawRight: Array<RgbColor | null> = new Array(ph);
  for (let iy = 0; iy < ph; iy++) {
    const py = y0 + iy;
    rawLeft[iy] = sampleOutsideSpot(x0, py, -1, 0);
    rawRight[iy] = sampleOutsideSpot(x1 - 1, py, 1, 0);
  }

  // Resolve out-of-bounds edges by mirroring opposite side or falling back
  const top: RgbColor[] = rawTop.map((c, i) => c ?? rawBottom[i] ?? fallback);
  const bottom: RgbColor[] = rawBottom.map((c, i) => c ?? rawTop[i] ?? fallback);
  const left: RgbColor[] = rawLeft.map((c, i) => c ?? rawRight[i] ?? fallback);
  const right: RgbColor[] = rawRight.map((c, i) => c ?? rawLeft[i] ?? fallback);

  const smoothRadiusX = clamp(Math.round(pw * 0.06), 2, 14);
  const smoothRadiusY = clamp(Math.round(ph * 0.08), 2, 10);
  const sTop = smoothRgbStrip(top, smoothRadiusX);
  const sBottom = smoothRgbStrip(bottom, smoothRadiusX);
  const sLeft = smoothRgbStrip(left, smoothRadiusY);
  const sRight = smoothRgbStrip(right, smoothRadiusY);

  const avgCorner = (a: RgbColor, b: RgbColor): RgbColor => ({
    r: (a.r + b.r) / 2,
    g: (a.g + b.g) / 2,
    b: (a.b + b.b) / 2,
  });

  const tl = avgCorner(sTop[0]!, sLeft[0]!);
  const tr = avgCorner(sTop[pw - 1]!, sRight[0]!);
  const bl = avgCorner(sBottom[0]!, sLeft[ph - 1]!);
  const br = avgCorner(sBottom[pw - 1]!, sRight[ph - 1]!);

  const outData = new Uint8ClampedArray(pw * ph * 4);
  const denomX = Math.max(1, pw - 1);
  const denomY = Math.max(1, ph - 1);

  for (let iy = 0; iy < ph; iy++) {
    const v = iy / denomY;
    const invV = 1 - v;
    const cL = sLeft[iy]!;
    const cR = sRight[iy]!;

    for (let ix = 0; ix < pw; ix++) {
      const u = ix / denomX;
      const invU = 1 - u;
      const cT = sTop[ix]!;
      const cB = sBottom[ix]!;

      // Coons bilinear boundary interpolation: matches all 4 edges seamlessly
      const r =
        invV * cT.r +
        v * cB.r +
        invU * cL.r +
        u * cR.r -
        (invU * invV * tl.r + u * invV * tr.r + invU * v * bl.r + u * v * br.r);
      const g =
        invV * cT.g +
        v * cB.g +
        invU * cL.g +
        u * cR.g -
        (invU * invV * tl.g + u * invV * tr.g + invU * v * bl.g + u * v * br.g);
      const b =
        invV * cT.b +
        v * cB.b +
        invU * cL.b +
        u * cR.b -
        (invU * invV * tl.b + u * invV * tr.b + invU * v * bl.b + u * v * br.b);

      const idx = (iy * pw + ix) * 4;
      outData[idx] = clamp(Math.round(r), 0, 255);
      outData[idx + 1] = clamp(Math.round(g), 0, 255);
      outData[idx + 2] = clamp(Math.round(b), 0, 255);
      outData[idx + 3] = 255;
    }
  }

  return { width: pw, height: ph, data: outData };
}

export function relativeLuminance(c: RgbColor): number {
  return (0.299 * c.r + 0.587 * c.g + 0.114 * c.b) / 255;
}

export function rgbToCss(c: RgbColor): string {
  return `rgb(${Math.round(c.r)}, ${Math.round(c.g)}, ${Math.round(c.b)})`;
}

export function resolvePalette(
  scheme: ColorScheme,
  sampledBg: RgbColor,
): { bg: RgbColor; fg: RgbColor } {
  if (scheme === "light") {
    return { bg: { r: 252, g: 252, b: 250 }, fg: { r: 30, g: 30, b: 29 } };
  }
  if (scheme === "dark") {
    return { bg: { r: 26, g: 26, b: 28 }, fg: { r: 230, g: 228, b: 222 } };
  }
  if (scheme === "redpacket") {
    return { bg: { r: 214, g: 64, b: 52 }, fg: { r: 255, g: 232, b: 178 } };
  }

  const lum = relativeLuminance(sampledBg);
  const isWarmRed =
    sampledBg.r > 155 && sampledBg.r - sampledBg.g > 55 && sampledBg.r - sampledBg.b > 55;
  if (isWarmRed) {
    return { bg: sampledBg, fg: { r: 255, g: 234, b: 184 } };
  }
  if (lum < 0.48) {
    // Slightly muted off-white matches real dark-mode UI text naturally
    return { bg: sampledBg, fg: { r: 226, g: 224, b: 218 } };
  }
  return { bg: sampledBg, fg: { r: 30, g: 30, b: 29 } };
}

/**
 * Compute resolution- & box-adaptive pixel block size from strength level (1..10).
 * Keeps visual mosaic density identical on both 640px web images and 1290px+ Retina phone screenshots:
 * - Level 1: ~5.6 blocks per character height (fine)
 * - Level 5 (default): ~3.4 blocks per character height (unreadable to naked eye, realistic WeChat/Alipay look)
 * - Level 10: ~1.9 blocks per character height (heavy chunky blocks)
 */
export function computeAdaptiveBlockSize(
  referenceHeight: number,
  strengthLevel: number,
  maxBoxExtent?: number,
): number {
  const level = clamp(strengthLevel, 1, 10);
  const blocksPerHeight = 5.6 - ((level - 1) / 9) * 3.7;
  const raw = Math.round(referenceHeight / Math.max(1.5, blocksPerHeight));
  const upperBound = maxBoxExtent ? Math.max(6, Math.floor(maxBoxExtent / 2)) : 96;
  return clamp(raw, 4, upperBound);
}

/**
 * Standard box-average pixelation (exact mean pooling per `blockSize × blockSize` cell).
 * Operates strictly in-place on a standalone decoy patch — never touches original pixels.
 */
export function pixelatePatchInPlace(surface: PixelSurface, blockSize: number): void {
  const { width, height, data } = surface;
  const step = Math.max(2, Math.round(blockSize));

  for (let by = 0; by < height; by += step) {
    const maxY = Math.min(height, by + step);
    for (let bx = 0; bx < width; bx += step) {
      const maxX = Math.min(width, bx + step);
      let rSum = 0;
      let gSum = 0;
      let bSum = 0;
      let count = 0;

      for (let py = by; py < maxY; py++) {
        let idx = (py * width + bx) * 4;
        for (let px = bx; px < maxX; px++) {
          rSum += data[idx] ?? 0;
          gSum += data[idx + 1] ?? 0;
          bSum += data[idx + 2] ?? 0;
          count++;
          idx += 4;
        }
      }

      if (count === 0) continue;
      const rAvg = Math.round(rSum / count);
      const gAvg = Math.round(gSum / count);
      const bAvg = Math.round(bSum / count);

      for (let py = by; py < maxY; py++) {
        let idx = (py * width + bx) * 4;
        for (let px = bx; px < maxX; px++) {
          data[idx] = rAvg;
          data[idx + 1] = gAvg;
          data[idx + 2] = bAvg;
          data[idx + 3] = 255;
          idx += 4;
        }
      }
    }
  }
}

/**
 * Fill a patch surface with pure high-entropy mosaic blocks anchored to the exterior palette.
 * Contains strictly zero bits of the original masked pixels.
 */
export function fillRandomMosaicPatch(
  surface: PixelSurface,
  palette: { bg: RgbColor; fg: RgbColor },
  blockSize: number,
  seed: number,
): void {
  const { width, height, data } = surface;
  const step = Math.max(2, Math.round(blockSize));
  const rand = mulberry32(seed);

  for (let by = 0; by < height; by += step) {
    const maxY = Math.min(height, by + step);
    for (let bx = 0; bx < width; bx += step) {
      const maxX = Math.min(width, bx + step);
      const t = rand() < 0.35 ? rand() * 0.12 : 0.15 + rand() * 0.72;
      const jitter = (rand() - 0.5) * 18;
      const r = clamp(Math.round(palette.bg.r * (1 - t) + palette.fg.r * t + jitter), 0, 255);
      const g = clamp(Math.round(palette.bg.g * (1 - t) + palette.fg.g * t + jitter), 0, 255);
      const b = clamp(Math.round(palette.bg.b * (1 - t) + palette.fg.b * t + jitter), 0, 255);

      for (let py = by; py < maxY; py++) {
        let idx = (py * width + bx) * 4;
        for (let px = bx; px < maxX; px++) {
          data[idx] = r;
          data[idx + 1] = g;
          data[idx + 2] = b;
          data[idx + 3] = 255;
          idx += 4;
        }
      }
    }
  }
}

/**
 * Fill a patch surface with a solid opaque color (forensic-grade total erasure).
 */
export function fillSolidPatch(surface: PixelSurface, color: RgbColor): void {
  const { data } = surface;
  const r = clamp(Math.round(color.r), 0, 255);
  const g = clamp(Math.round(color.g), 0, 255);
  const b = clamp(Math.round(color.b), 0, 255);
  for (let i = 0; i < data.length; i += 4) {
    data[i] = r;
    data[i + 1] = g;
    data[i + 2] = b;
    data[i + 3] = 255;
  }
}

/**
 * Render a decoy text canvas on top of a seamless exterior-interpolated background.
 * Returns both the offscreen canvas and the actual fitted fontSize so adaptive pixelation
 * scales precisely to the rendered glyph height.
 */
function createDecoyTextCanvas(
  pw: number,
  ph: number,
  text: string,
  palette: { bg: RgbColor; fg: RgbColor },
  seamlessBg: PixelSurface | null,
): { canvas: HTMLCanvasElement; fontSize: number } {
  const patch = document.createElement("canvas");
  patch.width = pw;
  patch.height = ph;
  const pctx = patch.getContext("2d", { willReadFrequently: true });
  if (!pctx) return { canvas: patch, fontSize: Math.max(12, ph * 0.7) };

  if (seamlessBg && seamlessBg.width === pw && seamlessBg.height === ph) {
    const imgData = pctx.createImageData(pw, ph);
    imgData.data.set(seamlessBg.data);
    pctx.putImageData(imgData, 0, 0);
  } else {
    pctx.fillStyle = rgbToCss(palette.bg);
    pctx.fillRect(0, 0, pw, ph);
  }

  const label = text.trim() || "算了7分钟就这？";
  const fontStack =
    '600 40px -apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", Inter, sans-serif';

  const padX = Math.max(4, Math.round(pw * 0.05));
  const padY = Math.max(2, Math.round(ph * 0.12));
  const availW = Math.max(8, pw - padX * 2);
  const availH = Math.max(8, ph - padY * 2);

  let fontSize = Math.max(10, Math.min(availH * 0.84, 160));
  pctx.font = fontStack.replace("40px", `${fontSize}px`);
  const measured = pctx.measureText(label).width;
  if (measured > availW && measured > 0) {
    fontSize = Math.max(9, fontSize * (availW / measured));
  }

  pctx.font = fontStack.replace("40px", `${fontSize}px`);
  pctx.fillStyle = rgbToCss(palette.fg);
  pctx.textAlign = "center";
  pctx.textBaseline = "middle";
  pctx.fillText(label, pw / 2, ph / 2 + fontSize * 0.04, availW);

  return { canvas: patch, fontSize };
}

export interface RenderOptions {
  /** "final" = real pixelation; "xray" = reveal unpixelated decoy text; "original" = peek source */
  viewMode: "final" | "xray" | "original";
  /** Optional subtle badge stamped onto bottom-right corner on export */
  stampBadge?: boolean;
}

/**
 * Render the complete output canvas from a source image/canvas and list of masks.
 * Guarantees 0 bits of original pixel data survive inside any masked rectangle when viewMode !== "original".
 */
export function renderRedactedCanvas(
  source: HTMLImageElement | HTMLCanvasElement,
  targetCanvas: HTMLCanvasElement,
  regions: MaskRegion[],
  options: RenderOptions,
): void {
  const width = source instanceof HTMLImageElement ? source.naturalWidth : source.width;
  const height = source instanceof HTMLImageElement ? source.naturalHeight : source.height;
  if (width <= 0 || height <= 0) return;

  if (targetCanvas.width !== width) targetCanvas.width = width;
  if (targetCanvas.height !== height) targetCanvas.height = height;

  const ctx = targetCanvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return;

  ctx.clearRect(0, 0, width, height);
  ctx.drawImage(source, 0, 0, width, height);

  if (options.viewMode === "original" || regions.length === 0) {
    return;
  }

  // Snapshot source pixels once for strictly exterior-ring sampling
  const baseImageData = ctx.getImageData(0, 0, width, height);
  const baseSurface: PixelSurface = {
    width,
    height,
    data: baseImageData.data,
  };

  for (const region of regions) {
    const x = clamp(Math.floor(region.x), 0, width - 1);
    const y = clamp(Math.floor(region.y), 0, height - 1);
    const pw = clamp(Math.ceil(region.w), 1, width - x);
    const ph = clamp(Math.ceil(region.h), 1, height - y);
    if (pw < 2 || ph < 2) continue;

    // 1. Sample ONLY exterior pixels (0 interior pixels read)
    const sampledBg = sampleExteriorBackground(baseSurface, x, y, pw, ph);
    const palette = resolvePalette(region.colorScheme, sampledBg);

    // 2. Explicitly destroy original pixels in target buffer
    ctx.fillStyle = rgbToCss(palette.bg);
    ctx.fillRect(x, y, pw, ph);

    // 3. Generate standalone replacement patch (never reads target interior)
    if (region.mode === "solid") {
      const solidColor =
        region.colorScheme === "auto"
          ? relativeLuminance(sampledBg) < 0.45
            ? { r: 235, g: 233, b: 226 }
            : { r: 20, g: 20, b: 19 }
          : palette.fg;
      ctx.fillStyle = rgbToCss(solidColor);
      ctx.fillRect(x, y, pw, ph);
      continue;
    }

    if (region.mode === "random-noise") {
      const patchCanvas = document.createElement("canvas");
      patchCanvas.width = pw;
      patchCanvas.height = ph;
      const pctx = patchCanvas.getContext("2d");
      if (!pctx) continue;
      const patchData = pctx.createImageData(pw, ph);
      const effectiveBlock = computeAdaptiveBlockSize(
        ph * 0.78,
        region.blockSize,
        Math.min(pw, ph),
      );
      fillRandomMosaicPatch(
        { width: pw, height: ph, data: patchData.data },
        palette,
        effectiveBlock,
        region.seed,
      );
      pctx.putImageData(patchData, 0, 0);
      ctx.drawImage(patchCanvas, x, y);
      continue;
    }

    // Default: "decoy-text" with 4-edge seamless exterior gradient background
    const seamlessBg =
      region.colorScheme === "auto"
        ? buildSeamlessExteriorBackground(baseSurface, x, y, pw, ph, sampledBg)
        : null;
    const { canvas: decoyCanvas, fontSize } = createDecoyTextCanvas(
      pw,
      ph,
      region.decoyText,
      palette,
      seamlessBg,
    );
    if (options.viewMode === "final") {
      const pctx = decoyCanvas.getContext("2d", { willReadFrequently: true });
      if (pctx) {
        const patchData = pctx.getImageData(0, 0, pw, ph);
        const effectiveBlock = computeAdaptiveBlockSize(
          fontSize,
          region.blockSize,
          Math.min(pw, ph),
        );
        pixelatePatchInPlace({ width: pw, height: ph, data: patchData.data }, effectiveBlock);
        pctx.putImageData(patchData, 0, 0);
      }
    }
    ctx.drawImage(decoyCanvas, x, y);
  }

  if (options.stampBadge && options.viewMode === "final") {
    const fontSize = clamp(Math.round(Math.min(width, height) * 0.018), 11, 18);
    const label = "DECOY MOSAIC · zuozizhen.com/mosaic";
    ctx.save();
    ctx.font = `500 ${fontSize}px "GeistMono", ui-monospace, SFMono-Regular, Menlo, monospace`;
    const metrics = ctx.measureText(label);
    const padX = Math.round(fontSize * 0.65);
    const padY = Math.round(fontSize * 0.42);
    const boxW = Math.ceil(metrics.width + padX * 2);
    const boxH = Math.ceil(fontSize + padY * 2);
    const margin = Math.round(fontSize * 0.9);
    const bx = width - boxW - margin;
    const by = height - boxH - margin;

    ctx.fillStyle = "rgba(20, 20, 19, 0.72)";
    ctx.beginPath();
    ctx.roundRect(bx, by, boxW, boxH, 5);
    ctx.fill();

    ctx.fillStyle = "rgba(250, 249, 247, 0.92)";
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    ctx.fillText(label, bx + padX, by + boxH / 2 + 0.5);
    ctx.restore();
  }
}

export interface BuiltInSample {
  id: "redpacket";
  label: string;
  canvas: HTMLCanvasElement;
  defaultMasks: MaskRegion[];
}

/**
 * Synthesize a realistic vertical red-packet sample screenshot right in the browser
 * so visitors can test & toggle "AI 破解后会看到啥" in 1 second without uploading anything.
 */
export function buildSampleImage(): BuiltInSample {
  const canvas = document.createElement("canvas");
  const w = 640;
  const h = 760;
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return { id: "redpacket", label: "口令红包样例", canvas, defaultMasks: [] };
  }

  // Warm paper phone backdrop
  ctx.fillStyle = "#f4f3ef";
  ctx.fillRect(0, 0, w, h);

  // Realistic vertical red-packet card
  const cardX = 56;
  const cardY = 48;
  const cardW = w - 112;
  const cardH = h - 96;

  ctx.save();
  ctx.shadowColor = "rgba(20, 20, 19, 0.1)";
  ctx.shadowBlur = 30;
  ctx.shadowOffsetY = 12;
  ctx.fillStyle = "#d94336";
  ctx.beginPath();
  ctx.roundRect(cardX, cardY, cardW, cardH, 28);
  ctx.fill();
  ctx.restore();

  // Subtle curved top arch
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(cardX, cardY, cardW, cardH, 28);
  ctx.clip();
  ctx.fillStyle = "#e34e40";
  ctx.beginPath();
  ctx.ellipse(w / 2, cardY + 95, 360, 175, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Header label
  ctx.fillStyle = "rgba(255, 238, 198, 0.92)";
  ctx.font = '500 22px -apple-system, "PingFang SC", sans-serif';
  ctx.textAlign = "center";
  ctx.fillText("口令红包 · 专治不信邪", w / 2, cardY + 108);

  // Amount
  ctx.fillStyle = "#ffe8b0";
  ctx.font = '700 72px "Inter", -apple-system, sans-serif';
  ctx.fillText("¥100.00", w / 2, cardY + 220);

  ctx.fillStyle = "rgba(255, 238, 198, 0.78)";
  ctx.font = '400 17px -apple-system, "PingFang SC", sans-serif';
  ctx.fillText("听说 GPT-6.3 7 分钟就能破？来，算算这行", w / 2, cardY + 286);

  // Passcode pill box (white surface)
  const boxX = cardX + 44;
  const boxY = cardY + 346;
  const boxW = cardW - 88;
  const boxH = 116;
  ctx.fillStyle = "#fffdf8";
  ctx.beginPath();
  ctx.roundRect(boxX, boxY, boxW, boxH, 16);
  ctx.fill();

  ctx.fillStyle = "#8a8780";
  ctx.font = '500 14px -apple-system, "PingFang SC", sans-serif';
  ctx.fillText("红包口令（真字已被物理超度）", w / 2, boxY + 28);

  // The "original secret" inside the box (to be destroyed by the decoy mask)
  ctx.fillStyle = "#1c1b1a";
  ctx.font = '600 32px -apple-system, "PingFang SC", Inter, monospace';
  ctx.fillText("真口令A9xK7mQ2发财", w / 2, boxY + 78);

  // Bottom divider & stamp
  ctx.strokeStyle = "rgba(255, 238, 198, 0.18)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cardX + 44, cardY + cardH - 96);
  ctx.lineTo(cardX + cardW - 44, cardY + cardH - 96);
  ctx.stroke();

  ctx.fillStyle = "rgba(255, 238, 198, 0.68)";
  ctx.font = '400 14px "GeistMono", ui-monospace, monospace';
  ctx.fillText("专治赛博偷窥 · 100% LOCAL DEMO", w / 2, cardY + cardH - 48);

  return {
    id: "redpacket",
    label: "口令红包样例",
    canvas,
    defaultMasks: [
      {
        id: "sample-redpacket-1",
        x: boxX + 20,
        y: boxY + 46,
        w: boxW - 40,
        h: 56,
        mode: "decoy-text",
        decoyText: "算了7分钟就这？",
        blockSize: 5,
        colorScheme: "auto",
        seed: 20261218,
      },
    ],
  };
}
