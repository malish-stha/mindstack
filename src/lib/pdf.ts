import type {PDFDocumentProxy} from 'pdfjs-dist';

export const MAX_SCAN_PAGES = 6;
export const MAX_TEXT = 200_000;
const MAX_IMAGE_CHARS = 3_000_000; // all pages together, as base64; Vercel refuses bodies over 4.5 MB
const SCANNED_BELOW = 80; // characters on an average page; a page of prose has over 1,000

// Decoders for scan formats (JPEG 2000, JBIG2), character maps for Chinese, Japanese and Korean, and standard fonts.
// `pdfFiles` in vite.config.ts copies them into the build.
const FILES = import.meta.env.DEV ? '/node_modules/pdfjs-dist/' : '/pdfjs/';

export interface Pdf {
  doc: PDFDocumentProxy;
  title: string;
  pages: number;
  scanned: boolean;
}

export async function openPdf(file: File): Promise<Pdf> {
  // Loaded only when needed: it is larger than the rest of the app.
  const [pdfjs, worker] = await Promise.all([import('pdfjs-dist'), import('pdfjs-dist/build/pdf.worker.min.mjs?url')]);
  pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
  const doc = await pdfjs.getDocument({
    data: await file.arrayBuffer(),
    wasmUrl: `${FILES}wasm/`,
    cMapUrl: `${FILES}cmaps/`,
    cMapPacked: true,
    standardFontDataUrl: `${FILES}standard_fonts/`,
  }).promise;
  const {info} = await doc.getMetadata().catch(() => ({info: {}}));
  const named = (info as {Title?: unknown}).Title;
  const title = (typeof named === 'string' && named.trim()) || file.name.replace(/\.pdf$/i, '');
  const sample = pick(range(1, doc.numPages), 5);
  return {doc, title: title.slice(0, 120), pages: doc.numPages, scanned: isScanned(await readPages(doc, sample))};
}

export const range = (from: number, to: number) => Array.from({length: to - from + 1}, (_, i) => from + i);

/** Up to `count` items, spread evenly from first to last. */
export function pick<T>(items: T[], count: number): T[] {
  if (items.length <= count) return items;
  if (count <= 1) return items.slice(0, 1);
  return Array.from({length: count}, (_, i) => items[Math.round((i * (items.length - 1)) / (count - 1))]);
}

export const isScanned = (texts: string[]) => texts.join('').replace(/\s/g, '').length / texts.length < SCANNED_BELOW;

/** Join page texts, dropping evenly spaced pages if the whole book is too long to send. */
export function fitText(texts: string[], max = MAX_TEXT): string {
  const pages = texts.filter((text) => text.trim());
  let joined = pages.join('\n\n');
  for (let count = pages.length; joined.length > max && count > 1; ) {
    count = Math.max(1, Math.min(count - 1, Math.floor((count * max) / joined.length)));
    joined = pick(pages, count).join('\n\n');
  }
  return joined.slice(0, max);
}

export async function readPages(doc: PDFDocumentProxy, pages: number[], onPage?: (done: number) => void): Promise<string[]> {
  const texts: string[] = [];
  for (const number of pages) {
    const page = await doc.getPage(number);
    const {items} = await page.getTextContent();
    texts.push(items.map((item) => ('str' in item ? item.str + (item.hasEOL ? '\n' : '') : '')).join(''));
    page.cleanup(); // keeps memory flat on a long book
    onPage?.(texts.length);
  }
  return texts;
}

/** A picture that can't be decoded is drawn as nothing at all, with no error. Real scans always have some speckle. */
function isBlank(canvas: HTMLCanvasElement): boolean {
  const {data} = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height);
  const pixels = new Uint32Array(data.buffer);
  return pixels.every((pixel) => pixel === pixels[0]);
}

/** Draw pages as JPEGs (base64), lowering the quality until they fit in one request. Blank pages are left out. */
export async function renderPages(doc: PDFDocumentProxy, pages: number[], onPage?: (done: number) => void): Promise<string[]> {
  const budget = MAX_IMAGE_CHARS / pages.length;
  const images: string[] = [];
  let done = 0;
  const canvas = document.createElement('canvas');
  for (const number of pages) {
    const page = await doc.getPage(number);
    let image = '';
    let blank = false;
    for (const [width, quality] of [[1400, 0.75], [1200, 0.6], [1000, 0.45], [800, 0.35]]) {
      const viewport = page.getViewport({scale: width / page.getViewport({scale: 1}).width});
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      await page.render({canvas, viewport}).promise;
      blank = isBlank(canvas);
      if (blank) break;
      image = canvas.toDataURL('image/jpeg', quality).split(',')[1];
      if (image.length <= budget) break;
    }
    page.cleanup();
    onPage?.(++done);
    if (blank) continue;
    if (!image || image.length > budget) throw new Error('page image too large');
    images.push(image);
  }
  canvas.width = canvas.height = 0; // iOS is slow to free canvas memory otherwise
  return images;
}
