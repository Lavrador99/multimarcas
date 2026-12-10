import type { PdfPage, PdfWord } from './pdf-words';
import {
  centerX,
  groupLines,
  type ColumnKey,
  type TableFormat,
} from './table-extractor';
import { parsePriceCents } from './text';

interface HeaderLabel {
  key: ColumnKey;
  xMin: number;
  xMax: number;
}

const HEADER_GAP = 5;
const SEGMENT_GAP = 4;

const normalizeHeader = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toUpperCase()
    .replace(/[^A-Z/]/g, '');

const headerKeyOf = (
  text: string,
  hasNameHeader: boolean,
): ColumnKey | undefined => {
  const label = normalizeHeader(text);
  if (/^REF/.test(label)) return 'reference';
  if (/^(DESIGNACAO|DESCRICAO|DESIGNACAONOME|NOME|ARTIGO)/.test(label))
    return 'name';
  if (/^(PRODUTO|PRODUCTO)$/.test(label))
    return hasNameHeader ? 'image' : 'name';
  if (/^(PRECO|VALOR|PVP|EUROS|PRECODEVENDA)/.test(label)) return 'price';
  if (/(BARRA|BARAS|EAN|CODIGO|^COD)/.test(label)) return 'ean';
  if (/^(QCX|QUANTCX|QUANT|CX|UD\/C|EMBALAGEM)/.test(label))
    return 'unitsPerBox';
  if (/^(TAMANHO|VOLUME|CAPACIDADE)/.test(label)) return 'size';
  if (/^COR$/.test(label)) return 'color';
  return undefined;
};

const mergeAdjacent = (words: PdfWord[]) =>
  [...words]
    .sort((a, b) => a.xMin - b.xMin)
    .reduce<{ text: string; xMin: number; xMax: number }[]>((groups, word) => {
      const last = groups.at(-1);
      const lastKey = last && headerKeyOf(last.text, false);
      const wordKey = headerKeyOf(word.text, false);
      const startsNewLabel =
        lastKey !== undefined && wordKey !== undefined && lastKey !== wordKey;
      if (last && word.xMin - last.xMax < HEADER_GAP && !startsNewLabel) {
        last.text += ` ${word.text}`;
        last.xMax = word.xMax;
      } else {
        groups.push({ text: word.text, xMin: word.xMin, xMax: word.xMax });
      }
      return groups;
    }, []);

const findHeader = (pages: PdfPage[]): HeaderLabel[] | undefined => {
  for (const page of pages.slice(0, 3)) {
    for (const line of groupLines(page.words)) {
      const groups = mergeAdjacent(line);
      const hasNameHeader = groups.some(
        (group) => headerKeyOf(group.text, false) === 'name',
      );
      const labels = groups.flatMap((group) => {
        const key = headerKeyOf(group.text, hasNameHeader);
        return key ? [{ key, xMin: group.xMin, xMax: group.xMax }] : [];
      });
      if (labels.some((label) => label.key === 'price') && labels.length >= 3) {
        return labels;
      }
    }
  }
  return undefined;
};

const nearestLabel = (labels: HeaderLabel[], x: number) =>
  labels.reduce((best, label) => {
    const distance = (candidate: HeaderLabel) =>
      x < candidate.xMin
        ? candidate.xMin - x
        : x > candidate.xMax
          ? x - candidate.xMax
          : 0;
    return distance(label) < distance(best) ? label : best;
  });

const median = (values: number[]) => {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)] ?? 0;
};

export const detectTableFormat = (pages: PdfPage[]): TableFormat => {
  const labels = findHeader(pages);
  if (!labels) {
    throw new Error('Header row not found');
  }
  const textLabels = labels.filter((label) => label.key !== 'image');
  const priceLabel = textLabels.find(
    (label) => label.key === 'price',
  ) as HeaderLabel;

  const isPriceWord = (word: PdfWord) =>
    parsePriceCents(word.text) !== undefined &&
    nearestLabel(textLabels, centerX(word)) === priceLabel;
  const dataLines = pages.flatMap((page) =>
    groupLines(page.words).filter((line) => line.some(isPriceWord)),
  );
  const priceCenter = (priceLabel.xMin + priceLabel.xMax) / 2;
  const priceWords = dataLines.flatMap((line) => {
    const price = line
      .filter(isPriceWord)
      .reduce((best, word) =>
        Math.abs(centerX(word) - priceCenter) <
        Math.abs(centerX(best) - priceCenter)
          ? word
          : best,
      );
    const euro = line.find(
      (word) =>
        word.text === '€' &&
        word.xMin >= price.xMax &&
        word.xMin - price.xMax < 6,
    );
    return euro ? [price, euro] : [price];
  });
  const priceSegment = {
    xMin: Math.floor(Math.min(...priceWords.map((word) => word.xMin))),
    xMax: Math.ceil(Math.max(...priceWords.map((word) => word.xMax))),
  };

  // Column gaps are x positions that (almost) no data line covers; a few overlong cells must not merge columns.
  const width = Math.ceil(Math.max(...pages.map((page) => page.width)));
  const coverage = new Array<number>(width + 1).fill(0);
  dataLines.forEach((line) => {
    const covered = new Set<number>();
    line
      .filter((word) => !priceWords.includes(word))
      .forEach((word) => {
        for (let x = Math.floor(word.xMin); x <= Math.ceil(word.xMax); x += 1)
          covered.add(x);
      });
    covered.forEach((x) => (coverage[x] += 1));
  });
  const threshold = Math.max(1, dataLines.length * 0.04);
  const segments: { xMin: number; xMax: number }[] = [];
  coverage.forEach((count, x) => {
    const last = segments.at(-1);
    if (count < threshold) return;
    if (last && x - last.xMax <= SEGMENT_GAP) last.xMax = x;
    else segments.push({ xMin: x, xMax: x });
  });

  // Prices sit one space away from neighbouring cells, so their column comes from the price words themselves.
  const keyed = [
    ...segments
      .filter(
        (segment) =>
          segment.xMax < priceSegment.xMin || segment.xMin > priceSegment.xMax,
      )
      .map((segment) => ({
        ...segment,
        key: nearestLabel(textLabels, (segment.xMin + segment.xMax) / 2).key,
      })),
    { ...priceSegment, key: 'price' as ColumnKey },
  ].sort((a, b) => a.xMin - b.xMin);

  const columns: TableFormat['columns'] = {};
  keyed.forEach((segment, index) => {
    const previous = keyed[index - 1];
    const next = keyed[index + 1];
    const start =
      previous && previous.key !== segment.key
        ? (previous.xMax + segment.xMin) / 2
        : segment.xMin - 2;
    const end =
      next && next.key !== segment.key
        ? (segment.xMax + next.xMin) / 2
        : segment.xMax + 2;
    const current = columns[segment.key];
    columns[segment.key] = current
      ? [Math.min(current[0], start), Math.max(current[1], end)]
      : [start, end];
  });
  if (columns.name) {
    columns.name[1] = Math.max(
      columns.name[1],
      ...keyed.filter((s) => s.key === 'name').map((s) => s.xMax + 1),
    );
  }

  // A "COR" column without text holds colour swatches, which work as the variant image.
  const imageLabel =
    labels.find((label) => label.key === 'image') ??
    (columns.color ? undefined : labels.find((label) => label.key === 'color'));
  if (imageLabel) {
    const center = (imageLabel.xMin + imageLabel.xMax) / 2;
    const left = Math.max(
      ...keyed.filter((s) => s.xMax < center).map((s) => s.xMax),
      imageLabel.xMin - 30,
    );
    const right = Math.min(
      ...keyed.filter((s) => s.xMin > center).map((s) => s.xMin),
      imageLabel.xMax + 30,
    );
    columns.image = [left + 2, right - 2];
    Object.entries(columns).forEach(([key, range]) => {
      if (key === 'image' || !range) return;
      if ((range[0] + range[1]) / 2 < center)
        range[1] = Math.min(range[1], left + 2);
      else range[0] = Math.max(range[0], right - 2);
    });
  }

  const gaps = pages.flatMap((page) => {
    const ys = dataLines
      .filter((line) => line[0].page === page.page)
      .map((line) => line[0].yMin);
    return ys.slice(1).map((y, index) => y - ys[index]);
  });

  return {
    columns,
    rowAssignment: 'nearest',
    maxRowDistance: Math.min(20, Math.max(6, median(gaps) * 0.45)),
    detectSections: true,
    leadingReference:
      labels.some((label) => label.key === 'reference') && !columns.reference,
    ignoredWords:
      /^(REF|DESIGNA|DESCRI|PRE[ÇC]O|PRODU|C[ÓO]D|BARRA|Q\.|QUANT|TAMANHO|COR\b|VALOR)/,
  };
};
