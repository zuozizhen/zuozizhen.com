import { describe, expect, it } from "vite-plus/test";
import {
  buildSeamlessExteriorBackground,
  computeAdaptiveBlockSize,
  fillRandomMosaicPatch,
  fillSolidPatch,
  pixelatePatchInPlace,
  resolvePalette,
  sampleExteriorBackground,
  type PixelSurface,
} from "./decoy-mosaic";

function createSurface(
  width: number,
  height: number,
  fill: [number, number, number, number],
): PixelSurface {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let i = 0; i < data.length; i += 4) {
    data[i] = fill[0];
    data[i + 1] = fill[1];
    data[i + 2] = fill[2];
    data[i + 3] = fill[3];
  }
  return { width, height, data };
}

function paintRect(
  surface: PixelSurface,
  x: number,
  y: number,
  w: number,
  h: number,
  color: [number, number, number, number],
) {
  for (let py = y; py < y + h; py++) {
    for (let px = x; px < x + w; px++) {
      const idx = (py * surface.width + px) * 4;
      surface.data[idx] = color[0];
      surface.data[idx + 1] = color[1];
      surface.data[idx + 2] = color[2];
      surface.data[idx + 3] = color[3];
    }
  }
}

describe("decoy-mosaic zero-leakage guarantees", () => {
  it("never reads a single pixel inside the masked rectangle when sampling background", () => {
    const surfaceA = createSurface(80, 60, [240, 238, 232, 255]);
    const surfaceB = createSurface(80, 60, [240, 238, 232, 255]);

    // Paint completely different "secrets" inside the exact same rectangle
    paintRect(surfaceA, 20, 15, 40, 30, [0, 0, 0, 255]);
    paintRect(surfaceB, 20, 15, 40, 30, [255, 0, 255, 255]);

    const bgA = sampleExteriorBackground(surfaceA, 20, 15, 40, 30);
    const bgB = sampleExteriorBackground(surfaceB, 20, 15, 40, 30);

    expect(bgA).toEqual({ r: 240, g: 238, b: 232 });
    expect(bgB).toEqual(bgA);
  });

  it("reconstructs smooth exterior gradients seamlessly with strictly 0 interior pixel leakage", () => {
    const w = 80;
    const h = 80;
    const makeGradientSurface = (): PixelSurface => {
      const data = new Uint8ClampedArray(w * h * 4);
      for (let py = 0; py < h; py++) {
        const shade = Math.round(20 + (py / (h - 1)) * 40);
        for (let px = 0; px < w; px++) {
          const idx = (py * w + px) * 4;
          data[idx] = shade;
          data[idx + 1] = shade;
          data[idx + 2] = shade;
          data[idx + 3] = 255;
        }
      }
      return { width: w, height: h, data };
    };

    const gradA = makeGradientSurface();
    const gradB = makeGradientSurface();

    // Inject radically different secret pixels inside [20..60, 20..50]
    paintRect(gradA, 20, 20, 40, 30, [255, 255, 255, 255]);
    paintRect(gradB, 20, 20, 40, 30, [0, 255, 0, 255]);

    const fallback = { r: 30, g: 30, b: 30 };
    const patchA = buildSeamlessExteriorBackground(gradA, 20, 20, 40, 30, fallback);
    const patchB = buildSeamlessExteriorBackground(gradB, 20, 20, 40, 30, fallback);

    // Byte-for-byte identical despite completely different interior secrets
    expect(Array.from(patchA.data)).toEqual(Array.from(patchB.data));

    // Top row should be darker than bottom row, smoothly matching the vertical gradient
    const topCenterR = patchA.data[20 * 4]!;
    const bottomCenterR = patchA.data[(29 * 40 + 20) * 4]!;
    expect(bottomCenterR).toBeGreaterThan(topCenterR + 8);
  });

  it("scales adaptive block size proportionally across standard and hi-DPI screenshots", () => {
    const standardBlock = computeAdaptiveBlockSize(30, 5);
    const retinaBlock = computeAdaptiveBlockSize(60, 5);
    expect(retinaBlock).toBeGreaterThan(standardBlock);
    expect(Math.abs(retinaBlock / standardBlock - 2)).toBeLessThan(0.3);

    // Stronger level yields chunkier blocks
    expect(computeAdaptiveBlockSize(48, 8)).toBeGreaterThan(computeAdaptiveBlockSize(48, 2));
  });

  it("completely overwrites prior buffer bytes in random-noise and solid modes (0 bits leaked)", () => {
    const dirtyA = createSurface(32, 24, [12, 34, 56, 255]);
    const dirtyB = createSurface(32, 24, [240, 199, 10, 255]);
    const palette = { bg: { r: 250, g: 249, b: 247 }, fg: { r: 20, g: 20, b: 19 } };

    fillRandomMosaicPatch(dirtyA, palette, 8, 4242);
    fillRandomMosaicPatch(dirtyB, palette, 8, 4242);

    expect(Array.from(dirtyA.data)).toEqual(Array.from(dirtyB.data));

    const solidA = createSurface(16, 16, [255, 0, 0, 255]);
    const solidB = createSurface(16, 16, [0, 255, 0, 255]);
    fillSolidPatch(solidA, { r: 20, g: 20, b: 19 });
    fillSolidPatch(solidB, { r: 20, g: 20, b: 19 });
    expect(Array.from(solidA.data)).toEqual(Array.from(solidB.data));
  });

  it("computes exact uniform box-average blocks when pixelating decoy patches", () => {
    const patch = createSurface(8, 8, [0, 0, 0, 255]);
    paintRect(patch, 0, 0, 4, 2, [255, 255, 255, 255]);
    paintRect(patch, 4, 0, 4, 4, [100, 200, 50, 255]);

    pixelatePatchInPlace(patch, 4);

    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 4; x++) {
        const idx = (y * 8 + x) * 4;
        expect(patch.data[idx]).toBe(128);
        expect(patch.data[idx + 1]).toBe(128);
        expect(patch.data[idx + 2]).toBe(128);
        expect(patch.data[idx + 3]).toBe(255);
      }
    }

    const trIdx = (1 * 8 + 5) * 4;
    expect(patch.data[trIdx]).toBe(100);
    expect(patch.data[trIdx + 1]).toBe(200);
    expect(patch.data[trIdx + 2]).toBe(50);
  });

  it("auto-selects appropriate high-contrast foreground for light, dark, and red-packet backgrounds", () => {
    const light = resolvePalette("auto", { r: 250, g: 249, b: 247 });
    expect(light.fg.r).toBeLessThan(40);

    const dark = resolvePalette("auto", { r: 24, g: 24, b: 26 });
    expect(dark.fg.r).toBeGreaterThan(210);

    const redPacket = resolvePalette("auto", { r: 217, g: 67, b: 54 });
    expect(redPacket.fg).toEqual({ r: 255, g: 234, b: 184 });
  });
});
