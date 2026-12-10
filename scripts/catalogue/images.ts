import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import type { ImageBox } from './table-extractor';

const RENDER_DPI = 200;
const POINTS_PER_INCH = 72;
const CELL_INSET = 3;
const MIN_IMAGE_SIZE = 24;
const MIN_IMAGE_THICKNESS = 8;
const OUTPUT_MAX_SIZE = 480;

export const renderPages = (pdfPath: string, cacheDir: string) => {
  if (!existsSync(cacheDir) || readdirSync(cacheDir).length === 0) {
    mkdirSync(cacheDir, { recursive: true });
    execFileSync('pdftoppm', [
      '-r',
      String(RENDER_DPI),
      '-png',
      pdfPath,
      path.join(cacheDir, 'page'),
    ]);
  }
  const files = readdirSync(cacheDir)
    .filter((file) => file.endsWith('.png'))
    .sort();
  return (page: number) => path.join(cacheDir, files[page - 1]);
};

export interface BackgroundTolerance {
  minLevel: number;
  maxChroma: number;
}

const DEFAULT_BACKGROUND: BackgroundTolerance = {
  minLevel: 200,
  maxChroma: 45,
};

const RULE_COVERAGE = 0.85;
const RULE_MAX_THICKNESS = 16;
const RULE_EDGE_BAND = 0.12;

// Thin runs along the cell edges that span (almost) the whole cell are table rules, not part of the product photo.
const ruleMask = (counts: number[], span: number, edgeOnly: boolean) => {
  const isRule = counts.map((count) => count > span * RULE_COVERAGE);
  const mask = counts.map(() => false);
  for (let start = 0; start < isRule.length; start += 1) {
    if (!isRule[start]) continue;
    let end = start;
    while (end + 1 < isRule.length && isRule[end + 1]) end += 1;
    const band = counts.length * RULE_EDGE_BAND;
    const nearEdge =
      !edgeOnly || start < band || end > counts.length - 1 - band;
    if (nearEdge && end - start + 1 <= RULE_MAX_THICKNESS) {
      for (let index = start; index <= end; index += 1) mask[index] = true;
    }
    start = end;
  }
  return mask;
};

// Cells have white or beige fills, so trimming by a single background colour leaves the fill in.
const GROWTH = 0.8;
const BLOCK_GAP = 3;

// Keeps the photo nearest the row: the run of content rows closest to the row's centre,
// falling back to the plain window when that run runs into a neighbouring photo.
const focusRows = (
  hasContent: boolean[],
  focus: number,
  half: number,
): [number, number] | undefined => {
  const runs: [number, number][] = [];
  hasContent.forEach((content, y) => {
    const last = runs.at(-1);
    if (!content) return;
    if (last && y - last[1] <= BLOCK_GAP) last[1] = y;
    else runs.push([y, y]);
  });
  const distance = ([start, end]: [number, number]) =>
    focus < start ? start - focus : focus > end ? focus - end : 0;
  const run = runs.reduce<[number, number] | undefined>(
    (best, candidate) =>
      !best || distance(candidate) < distance(best) ? candidate : best,
    undefined,
  );
  if (!run || distance(run) > half) {
    return undefined;
  }
  const limit = half * (1 + GROWTH);
  if (run[0] < focus - limit || run[1] > focus + limit) {
    return [
      Math.max(run[0], Math.round(focus - half)),
      Math.min(run[1], Math.round(focus + half)),
    ];
  }
  return run;
};

const contentBounds = (
  data: Buffer,
  width: number,
  height: number,
  { minLevel, maxChroma }: BackgroundTolerance,
  focus?: { y: number; half: number },
) => {
  const isContent = (x: number, y: number) => {
    const offset = (y * width + x) * 3;
    const channels = [data[offset], data[offset + 1], data[offset + 2]];
    return !(
      Math.min(...channels) > minLevel &&
      Math.max(...channels) - Math.min(...channels) < maxChroma
    );
  };
  const initial: [number, number] = focus
    ? [
        Math.max(0, Math.round(focus.y - focus.half)),
        Math.min(height - 1, Math.round(focus.y + focus.half)),
      ]
    : [0, height - 1];

  const rowCounts = new Array<number>(height).fill(0);
  const columnCounts = new Array<number>(width).fill(0);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (isContent(x, y)) {
        rowCounts[y] += 1;
        if (y >= initial[0] && y <= initial[1]) columnCounts[x] += 1;
      }
    }
  }
  const ruleRows = ruleMask(rowCounts, width, !focus);
  const ruleColumns = ruleMask(columnCounts, initial[1] - initial[0] + 1, true);
  const hasContent = rowCounts.map((_, y) => {
    if (ruleRows[y]) return false;
    for (let x = 0; x < width; x += 1) {
      if (!ruleColumns[x] && isContent(x, y)) return true;
    }
    return false;
  });
  const rows = focus ? focusRows(hasContent, focus.y, focus.half) : initial;
  if (!rows) {
    return undefined;
  }
  const [top, bottom] = rows;

  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;
  for (let y = top; y <= bottom; y += 1) {
    if (!hasContent[y]) continue;
    for (let x = 0; x < width; x += 1) {
      if (!ruleColumns[x] && isContent(x, y)) {
        minX = Math.min(minX, x);
        minY = Math.min(minY, y);
        maxX = Math.max(maxX, x);
        maxY = Math.max(maxY, y);
      }
    }
  }
  const boundsWidth = maxX - minX + 1;
  const boundsHeight = maxY - minY + 1;
  if (
    maxX === -1 ||
    Math.max(boundsWidth, boundsHeight) < MIN_IMAGE_SIZE ||
    Math.min(boundsWidth, boundsHeight) < MIN_IMAGE_THICKNESS
  ) {
    return undefined;
  }
  return { left: minX, top: minY, width: boundsWidth, height: boundsHeight };
};

// Difference hash of the "imagem não disponível" camera icon some tables use instead of a photo.
const PLACEHOLDER_HASH =
  '1101100010011010011000110110100101001101100010011010001110000010';
const PLACEHOLDER_MAX_DISTANCE = 10;

const differenceHash = async (filePath: string) => {
  const data = await sharp(filePath)
    .greyscale()
    .resize(9, 8, { fit: 'fill' })
    .raw()
    .toBuffer();
  let hash = '';
  for (let y = 0; y < 8; y += 1) {
    for (let x = 0; x < 8; x += 1) {
      hash += data[y * 9 + x] > data[y * 9 + x + 1] ? '1' : '0';
    }
  }
  return hash;
};

const isPlaceholder = async (filePath: string) => {
  const hash = await differenceHash(filePath);
  const distance = [...hash].filter(
    (bit, index) => bit !== PLACEHOLDER_HASH[index],
  ).length;
  return distance <= PLACEHOLDER_MAX_DISTANCE;
};

const toPixels = (points: number) =>
  Math.round((points * RENDER_DPI) / POINTS_PER_INCH);

export const cropImage = async (
  pagePath: string,
  box: ImageBox,
  outputPath: string,
  background: BackgroundTolerance = DEFAULT_BACKGROUND,
): Promise<boolean> => {
  const page = await sharp(pagePath).metadata();
  const left = Math.max(0, toPixels(box.x0 + CELL_INSET));
  const top = Math.max(0, toPixels(box.y0 + CELL_INSET));
  const width = Math.min(
    page.width - left,
    toPixels(box.x1 - CELL_INSET) - left,
  );
  const height = Math.min(
    page.height - top,
    toPixels(box.y1 - CELL_INSET) - top,
  );
  if (width < MIN_IMAGE_SIZE || height < MIN_IMAGE_SIZE) {
    return false;
  }

  try {
    const region = sharp(pagePath)
      .extract({ left, top, width, height })
      .removeAlpha();
    const { data, info } = await region
      .clone()
      .raw()
      .toBuffer({ resolveWithObject: true });
    const focus = box.focus && {
      y: toPixels(box.focus.y) - top,
      half: toPixels(box.focus.half),
    };
    const bounds = contentBounds(
      data,
      info.width,
      info.height,
      background,
      focus,
    );
    if (!bounds) {
      return false;
    }
    mkdirSync(path.dirname(outputPath), { recursive: true });
    await region
      .extract(bounds)
      .resize(OUTPUT_MAX_SIZE, OUTPUT_MAX_SIZE, {
        fit: 'inside',
        withoutEnlargement: true,
      })
      .flatten({ background: '#ffffff' })
      .webp({ quality: 82 })
      .toFile(outputPath);
    if (await isPlaceholder(outputPath)) {
      rmSync(outputPath);
      return false;
    }
    return true;
  } catch {
    return false;
  }
};
