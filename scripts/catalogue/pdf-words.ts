import { execFileSync } from 'node:child_process';

export interface PdfWord {
  page: number;
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
  text: string;
}

export interface PdfPage {
  page: number;
  width: number;
  height: number;
  words: PdfWord[];
}

const PAGE_PATTERN =
  /<page width="([\d.]+)" height="([\d.]+)">([\s\S]*?)<\/page>/g;
const WORD_PATTERN =
  /<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">([^<]*)<\/word>/g;

const decodeEntities = (text: string) =>
  text
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'");

export const readPdfPages = (filePath: string): PdfPage[] => {
  const xhtml = execFileSync('pdftotext', ['-bbox-layout', filePath, '-'], {
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  });

  return [...xhtml.matchAll(PAGE_PATTERN)].map((pageMatch, index) => {
    const page = index + 1;
    const words = [...pageMatch[3].matchAll(WORD_PATTERN)].map((wordMatch) => ({
      page,
      xMin: Number(wordMatch[1]),
      yMin: Number(wordMatch[2]),
      xMax: Number(wordMatch[3]),
      yMax: Number(wordMatch[4]),
      text: decodeEntities(wordMatch[5]),
    }));
    return {
      page,
      width: Number(pageMatch[1]),
      height: Number(pageMatch[2]),
      words,
    };
  });
};
