import type { BackgroundTolerance } from './images';
import type { PdfPage, PdfWord } from './pdf-words';
import { parsePriceCents } from './text';

export type ColumnKey =
  | 'reference'
  | 'name'
  | 'ean'
  | 'description'
  | 'unitsPerBox'
  | 'price'
  | 'image'
  | 'size'
  | 'color';

export interface TableFormat {
  columns: Partial<Record<ColumnKey, [number, number]>>;
  rowAssignment: 'nearest' | 'following';
  maxRowDistance: number;
  detectSections: boolean;
  ignoredWords?: RegExp;
  referencePattern?: RegExp;
  headerWords?: RegExp;
  imageBackground?: BackgroundTolerance;
  leadingReference?: boolean;
}

export interface ImageBox {
  page: number;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  focus?: { y: number; half: number };
}

export interface ExtractedRow {
  page: number;
  section?: string;
  reference?: string;
  name: string;
  description?: string;
  ean?: string;
  unitsPerBox?: number;
  size?: string;
  color?: string;
  priceCents: number;
  imageBox?: ImageBox;
}

const FOLLOWING_TOLERANCE = 2;
const LINE_TOLERANCE = 2;

export const centerX = (word: PdfWord) => (word.xMin + word.xMax) / 2;
const centerY = (word: PdfWord) => (word.yMin + word.yMax) / 2;

const columnOf = (
  format: TableFormat,
  word: PdfWord,
): ColumnKey | undefined => {
  const x = centerX(word);
  return (
    Object.entries(format.columns) as [ColumnKey, [number, number]][]
  ).find(([, [start, end]]) => x >= start && x < end)?.[0];
};

export const joinWords = (words: PdfWord[]) =>
  [...words]
    .sort((a, b) =>
      Math.abs(a.yMin - b.yMin) > LINE_TOLERANCE
        ? a.yMin - b.yMin
        : a.xMin - b.xMin,
    )
    .map((word) => word.text)
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();

export const groupLines = (words: PdfWord[]) => {
  const lines: PdfWord[][] = [];
  [...words]
    .sort((a, b) => a.yMin - b.yMin)
    .forEach((word) => {
      const line = lines.find(
        (candidate) =>
          Math.abs(candidate[0].yMin - word.yMin) <= LINE_TOLERANCE,
      );
      if (line) {
        line.push(word);
      } else {
        lines.push([word]);
      }
    });
  return lines;
};

const isSectionLine = (format: TableFormat, line: PdfWord[]) => {
  const text = joinWords(line);
  const inTextColumns = line.every((word) => {
    const column = columnOf(format, word);
    return column === 'name' || column === 'price' || column === 'description';
  });
  return (
    inTextColumns &&
    text.length > 2 &&
    /\p{L}/u.test(text) &&
    text === text.toLocaleUpperCase('pt-PT') &&
    !format.ignoredWords?.test(text)
  );
};

const findAnchorIndex = (
  format: TableFormat,
  anchors: PdfWord[],
  word: PdfWord,
) => {
  const y = centerY(word);
  if (format.rowAssignment === 'nearest') {
    let best = -1;
    anchors.forEach((anchor, index) => {
      if (
        best === -1 ||
        Math.abs(centerY(anchor) - y) < Math.abs(centerY(anchors[best]) - y)
      ) {
        best = index;
      }
    });
    return best !== -1 &&
      Math.abs(centerY(anchors[best]) - y) <= format.maxRowDistance
      ? best
      : -1;
  }
  let best = -1;
  anchors.forEach((anchor, index) => {
    if (
      anchor.yMin <= y + FOLLOWING_TOLERANCE &&
      (best === -1 || anchor.yMin > anchors[best].yMin)
    ) {
      best = index;
    }
  });
  return best !== -1 && y - anchors[best].yMin <= format.maxRowDistance
    ? best
    : -1;
};

const imageBoxOf = (
  format: TableFormat,
  anchors: PdfWord[],
  index: number,
): ImageBox | undefined => {
  const column = format.columns.image;
  if (!column) {
    return undefined;
  }
  const anchor = anchors[index];
  const previous = anchors[index - 1];
  const next = anchors[index + 1];
  if (format.rowAssignment === 'following') {
    const bottom = next
      ? next.yMin - FOLLOWING_TOLERANCE
      : anchor.yMin + format.maxRowDistance;
    return {
      page: anchor.page,
      x0: column[0],
      x1: column[1],
      y0: anchor.yMin - FOLLOWING_TOLERANCE,
      y1: Math.min(bottom, anchor.yMin + format.maxRowDistance),
    };
  }
  const y = centerY(anchor);
  const gaps = [
    previous && y - centerY(previous),
    next && centerY(next) - y,
  ].filter((gap): gap is number => gap !== undefined);
  const halfHeight =
    gaps.length > 0 ? Math.min(...gaps) / 2 : format.maxRowDistance;
  // Photos are often taller than half the row gap, so look wider and keep the photo nearest the row.
  return {
    page: anchor.page,
    x0: column[0],
    x1: column[1],
    y0: y - halfHeight * 2,
    y1: y + halfHeight * 2,
    focus: { y, half: halfHeight },
  };
};

// Section headings sit in coloured bars that must not bleed into the photo of a lone row.
const SECTION_BAR_PADDING = 6;

const clampToSections = (
  box: ImageBox | undefined,
  sections: { y: number; yMax: number }[],
  anchor: PdfWord,
): ImageBox | undefined => {
  if (!box) {
    return undefined;
  }
  const y = centerY(anchor);
  const above = sections
    .filter((section) => section.yMax <= y)
    .map((section) => section.yMax + SECTION_BAR_PADDING);
  const below = sections
    .filter((section) => section.y >= y)
    .map((section) => section.y - SECTION_BAR_PADDING);
  return {
    ...box,
    y0: Math.max(box.y0, ...above),
    y1: Math.min(box.y1, ...below),
  };
};

const extractPage = (
  format: TableFormat,
  page: PdfPage,
  initialSection?: string,
) => {
  const anchors = page.words
    .filter(
      (word) =>
        columnOf(format, word) === 'price' &&
        parsePriceCents(word.text) !== undefined,
    )
    .sort((a, b) => a.yMin - b.yMin);
  const assigned = anchors.map(() => [] as PdfWord[]);
  const unassigned: PdfWord[] = [];

  page.words.forEach((word) => {
    if (anchors.includes(word) || format.headerWords?.test(word.text)) {
      return;
    }
    const index = findAnchorIndex(format, anchors, word);
    if (index === -1) {
      unassigned.push(word);
    } else {
      assigned[index].push(word);
    }
  });

  const sections = format.detectSections
    ? groupLines(unassigned)
        .filter((line) => isSectionLine(format, line))
        .map((line) => ({
          y: line[0].yMin,
          yMax: Math.max(...line.map((word) => word.yMax)),
          text: joinWords(line),
        }))
    : [];

  let section = initialSection;
  const rows: ExtractedRow[] = anchors.map((anchor, index) => {
    section =
      [...sections].reverse().find((candidate) => candidate.y < anchor.yMin)
        ?.text ?? section;
    const byColumn = (key: ColumnKey) =>
      assigned[index].filter((word) => columnOf(format, word) === key);
    const nameWords = byColumn('name');
    const firstNameWord = [...nameWords].sort((a, b) => a.xMin - b.xMin)[0];
    // Some tables print the reference one space before the name, so it can't be told apart by column.
    const leadingReference =
      format.leadingReference &&
      firstNameWord &&
      /[\d_]/.test(firstNameWord.text) &&
      /^[\p{Lu}\d][\p{Lu}\d./_-]{2,}$/u.test(firstNameWord.text)
        ? firstNameWord
        : undefined;
    const reference =
      joinWords(
        byColumn('reference').filter(
          (word) => format.referencePattern?.test(word.text) ?? true,
        ),
      ) || leadingReference?.text;
    const ean = joinWords(byColumn('ean')).replace(/\s/g, '');
    const unitsPerBox = Number(joinWords(byColumn('unitsPerBox')));
    return {
      page: page.page,
      section: section ?? undefined,
      reference:
        reference && !reference.endsWith('...') ? reference : undefined,
      name: joinWords(nameWords.filter((word) => word !== leadingReference)),
      description: joinWords(byColumn('description')) || undefined,
      size: joinWords(byColumn('size')) || undefined,
      color: joinWords(byColumn('color')) || undefined,
      ean: /^\d{8,14}$/.test(ean) ? ean : undefined,
      unitsPerBox:
        Number.isInteger(unitsPerBox) && unitsPerBox > 0
          ? unitsPerBox
          : undefined,
      priceCents: parsePriceCents(anchor.text) as number,
      imageBox: clampToSections(
        imageBoxOf(format, anchors, index),
        sections,
        anchor,
      ),
    };
  });

  return { rows, lastSection: section };
};

export const extractTable = (format: TableFormat, pages: PdfPage[]) => {
  let section: string | undefined;
  return pages.flatMap((page) => {
    const { rows, lastSection } = extractPage(format, page, section);
    section = lastSection;
    return rows;
  });
};
