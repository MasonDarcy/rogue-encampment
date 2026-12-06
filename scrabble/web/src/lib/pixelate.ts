import { renderToStaticMarkup } from 'react-dom/server';

/*
 * (Shared with Mason's dashboard, c:/dev/mason.)
 *
 * Turns an SVG drawing into a small, crunchy bitmap, the way the Nintendo 64
 * stored its textures: few pixels, 15-bit colour (five bits a channel) with an
 * ordered dither to hide the banding, and transparency that is either all or
 * nothing. The page then scales it up with hard pixel edges.
 */

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const STEP = 255 / 31;

export interface Crunch {
  /** Bitmap width and height in pixels, for a square drawing. */
  size?: number;
  /** Or its width and height separately. */
  width?: number;
  height?: number;
  /** 'binary' for solid pieces; 'soft' keeps eight levels, dithered, for shadows. */
  alpha: 'binary' | 'soft';
}

export async function crunch(el: JSX.Element, { size = 0, width = size, height = size, alpha }: Crunch): Promise<string> {
  // Give the root an explicit size, or the browser draws it at 300 × 150 and stretches.
  const markup = renderToStaticMarkup(el).replace('<svg ', `<svg width="${width}" height="${height}" `);
  const img = new Image();
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`;
  await img.decode();

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return img.src;
  ctx.drawImage(img, 0, 0, width, height);
  const data = ctx.getImageData(0, 0, width, height);
  const px = data.data;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      const t = BAYER[(y & 3) * 4 + (x & 3)]! / 16 - 0.47;
      const a = px[i + 3];
      if (alpha === 'binary') {
        if (a! < 128) {
          px[i + 3] = 0;
          continue;
        }
        px[i + 3] = 255;
        for (let c = 0; c < 3; c++) px[i + c] = Math.min(255, Math.round(Math.round(px[i + c]! / STEP + t) * STEP));
      } else {
        const level = Math.max(0, Math.min(7, Math.round((a! / 255) * 7 + t)));
        px[i + 3] = Math.round((level / 7) * 255);
        for (let c = 0; c < 3; c++) px[i + c] = Math.min(255, Math.round(Math.round(px[i + c]! / STEP + t) * STEP));
      }
    }
  }
  ctx.putImageData(data, 0, 0);
  return canvas.toDataURL('image/png');
}
