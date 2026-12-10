const LOWERCASE_WORDS = new Set([
  'a',
  'ao',
  'c/',
  'com',
  'da',
  'das',
  'de',
  'do',
  'dos',
  'e',
  'em',
  'na',
  'no',
  'p/',
  'para',
  'por',
  's/',
  'sem',
]);

// Price tables are typed in capitals, so accents are often dropped or misplaced.
const SPELLING_FIXES = new Map<string, string>([
  ['agua', 'água'],
  ['aloé', 'aloe'],
  ['aluminio', 'alumínio'],
  ['amendoas', 'amêndoas'],
  ['aneis', 'anéis'],
  ['argonomica', 'ergonómica'],
  ['argonómica', 'ergonómica'],
  ['balsamo', 'bálsamo'],
  ['boiao', 'boião'],
  ['caracois', 'caracóis'],
  ['ce', 'CE'],
  ['ceramica', 'cerâmica'],
  ['cilindrica', 'cilíndrica'],
  ['cleasing', 'cleansing'],
  ['clorofilla', 'clorofila'],
  ['colageno', 'colágeno'],
  ['colletion', 'collection'],
  ['créme', 'creme'],
  ['cuticula', 'cutícula'],
  ['cuticulas', 'cutículas'],
  ['côco', 'coco'],
  ['descartaveis', 'descartáveis'],
  ['descartavel', 'descartável'],
  ['desclorante', 'descolorante'],
  ['descártavel', 'descartável'],
  ['diario', 'diário'],
  ['ecologica', 'ecológica'],
  ['elastica', 'elástica'],
  ['espatula', 'espátula'],
  ['flexivel', 'flexível'],
  ['fuschia', 'fúcsia'],
  ['golg', 'gold'],
  ['japones', 'japonês'],
  ['japonés', 'japonês'],
  ['javalí', 'javali'],
  ['lampada', 'lâmpada'],
  ['macadamia', 'macadâmia'],
  ['magneticos', 'magnéticos'],
  ['meches', 'mèches'],
  ['medio', 'médio'],
  ['melância', 'melancia'],
  ['pelicula', 'película'],
  ['pessego', 'pêssego'],
  ['pessegô', 'pêssego'],
  ['pinceis', 'pincéis'],
  ['pinçel', 'pincel'],
  ['plastico', 'plástico'],
  ['polietineno', 'polietileno'],
  ['refief', 'relief'],
  ['shampo', 'shampoo'],
  ['shampos', 'shampoos'],
  ['shinign', 'shining'],
  ['termica', 'térmica'],
]);

const STANDALONE_UNITS = new Set(['ml', 'mm', 'cm', 'mt', 'gr', 'kg']);

const UNIT_PATTERN =
  /^(\d+(?:[.,]\d+)?(?:x\d+(?:[.,]\d+)?)*)(ml|gr|g|kg|l|mm|cm|m|unid\.?|un\.?|v)$/i;

const formatWord = (word: string, isFirst: boolean) => {
  const typed = word.toLocaleLowerCase('pt-PT');
  const lower = typed.replace(
    /\p{L}+/gu,
    (part) => SPELLING_FIXES.get(part) ?? part,
  );
  const unit = lower.match(UNIT_PATTERN);
  if (unit) {
    return unit[2] === 'v' ? `${unit[1]}V` : `${unit[1]}${unit[2]}`;
  }
  if (/\d/.test(word)) {
    return word;
  }
  if (!isFirst && STANDALONE_UNITS.has(lower)) {
    return lower;
  }
  if (!isFirst && LOWERCASE_WORDS.has(lower)) {
    return lower;
  }
  if (word.length > 1 && !/[aeiouyáàâãéêíóôõú]/i.test(word)) {
    return word.toLocaleUpperCase('pt-PT');
  }
  return lower.replace(
    /(^|[-/(])(\p{L})/gu,
    (_, prefix: string, letter: string) =>
      `${prefix}${letter.toLocaleUpperCase('pt-PT')}`,
  );
};

// Units glued to codes or fractions ("CX.100UNID.", "13/25MM", "30GR+30GR") escape the per-word rules.
const tidyUnits = (text: string) =>
  text
    .replace(/(\d)\s?(?:unidades|unid|un|pcs|pçs)\.?(?=[\s)+,]|$)/giu, '$1 un.')
    .replace(
      /(\d)(gr|g|ml|mm|cm|kg)\.?(?=[\s)+,/]|$)/giu,
      (_, digit: string, unit: string) =>
        `${digit}${unit.toLowerCase() === 'gr' ? 'g' : unit.toLowerCase()}`,
    )
    .replace(/\bcx\.\s?/giu, 'Cx. ');

export const toTitleCase = (text: string) =>
  tidyUnits(
    text
      .split(/\s+/)
      .filter(Boolean)
      .map((word, index) => formatWord(word, index === 0))
      .join(' '),
  );

export const slugify = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

export const parsePriceCents = (text: string): number | undefined => {
  const match = text
    .replace('€', '')
    .trim()
    .match(/^(\d{1,3}(?:\.\d{3})*|\d+),(\d{2})$/);
  if (!match) {
    return undefined;
  }
  return Number(match[1].replace(/\./g, '')) * 100 + Number(match[2]);
};

const SIZE_SUFFIX_PATTERN =
  /\s+(\d+(?:[.,]\d+)?(?:\s?x\s?\d+(?:[.,]\d+)?)*\s?(?:ml|gr|g|kg|l|mm|cm|unid\.?|un\.?))$/i;

export const splitSizeSuffix = (name: string) => {
  const match = name.match(SIZE_SUFFIX_PATTERN);
  if (!match || match.index === undefined || match.index === 0) {
    return { baseName: name, size: undefined };
  }
  return { baseName: name.slice(0, match.index).trim(), size: match[1].trim() };
};

const UNIT_LABELS: Record<string, string> = {
  gr: 'g',
  'unid.': 'un.',
  unid: 'un.',
  un: 'un.',
};

export const formatSize = (size: string) =>
  size
    .toLowerCase()
    .replace(/\s+/g, '')
    .replace(
      /^([\d.,x]+)([a-z.]+)$/,
      (_, amount: string, unit: string) =>
        `${amount} ${UNIT_LABELS[unit] ?? unit}`,
    );

const hasValidCheckDigit = (code: string) => {
  const digits = [...code].map(Number);
  const checkDigit = digits.pop();
  const sum = digits
    .reverse()
    .reduce(
      (total, digit, index) => total + digit * (index % 2 === 0 ? 3 : 1),
      0,
    );
  return (10 - (sum % 10)) % 10 === checkDigit;
};

// Tables drop the leading zero of UPC codes and carry typos, so codes are padded and checked.
export const normalizeGtin = (code: string | undefined) => {
  if (!code || !/^\d{8,14}$/.test(code)) {
    return undefined;
  }
  const padded = code.length === 11 ? `0${code}` : code;
  return [8, 12, 13, 14].includes(padded.length) && hasValidCheckDigit(padded)
    ? padded
    : undefined;
};
