import type { Brand, CategorySlug } from '../../src/types/catalogue.types';
import type { TableFormat } from './table-extractor';

export interface CategoryRule {
  pattern: RegExp;
  category: CategorySlug;
}

interface BrandConfigBase {
  slug: string;
  name: string;
  priceTableYear: number;
  priceType?: Brand['priceType'];
  defaultCategory: CategorySlug;
  categoryRules?: CategoryRule[];
  genericCategoryRules?: boolean;
}

export interface TableBrandConfig extends BrandConfigBase {
  source: 'table';
  file: string;
  format?: TableFormat;
  groupVariantsBySize: boolean;
  nameFixes?: [RegExp, string][];
  rowFixes?: Record<string, { name?: string; ean?: string }>;
}

export interface ManualBrandConfig extends BrandConfigBase {
  source: 'manual';
  file: string;
}

export type BrandConfig = TableBrandConfig | ManualBrandConfig;

const CALC_IGNORED_WORDS =
  /^(REF\.?|DESIGNAÇÃO|PREÇO|PRODUTO|CÓD\.?|COD\.?|BARRAS?|Q\.CX\.?)( |$)/;

export const BRANDS: BrandConfig[] = [
  {
    source: 'manual',
    slug: 'schwarzkopf',
    name: 'Schwarzkopf',
    priceTableYear: 2026,
    file: 'data/manual/schwarzkopf.json',
    defaultCategory: 'tratamento-cuidado',
  },
  {
    source: 'table',
    slug: 'risfort',
    name: 'Risfort',
    priceTableYear: 2026,
    file: 'data/source/risfort.pdf',
    defaultCategory: 'tratamento-cuidado',
    groupVariantsBySize: true,
    format: {
      columns: {
        reference: [0, 85],
        name: [85, 312],
        price: [312, 360],
        image: [360, 430],
        ean: [430, 508],
        unitsPerBox: [508, 600],
      },
      rowAssignment: 'nearest',
      maxRowDistance: 20,
      detectSections: true,
      ignoredWords: CALC_IGNORED_WORDS,
    },
    nameFixes: [
      [/\bSHAMPO\b/g, 'SHAMPOO'],
      [/DOCES1000/g, 'DOCES 1000'],
    ],
    categoryRules: [
      { pattern: /unhas/i, category: 'unhas-pestanas' },
      {
        pattern: /oxidante|descolorante|blondeplex/i,
        category: 'descoloracao-oxidantes',
      },
      { pattern: /^COLORAÇÃO/, category: 'coloracao' },
      { pattern: /^(FORMA|STYLING)/, category: 'styling' },
      { pattern: /^CORPO/, category: 'estetica-pele' },
    ],
  },
  {
    source: 'table',
    slug: 'descartaveis',
    name: 'Descartáveis',
    priceTableYear: 2026,
    file: 'data/source/descartaveis.pdf',
    defaultCategory: 'descartaveis-texteis',
    groupVariantsBySize: false,
    format: {
      columns: {
        reference: [0, 86],
        name: [86, 310],
        price: [310, 355],
        image: [355, 418],
        ean: [418, 486],
        unitsPerBox: [486, 600],
      },
      rowAssignment: 'nearest',
      maxRowDistance: 20,
      detectSections: true,
      ignoredWords: CALC_IGNORED_WORDS,
    },
  },
  {
    source: 'table',
    slug: 'capelli',
    name: 'Capelli',
    priceTableYear: 2024,
    file: 'data/source/capelli.pdf',
    defaultCategory: 'aparelhos-acessorios',
    groupVariantsBySize: true,
    nameFixes: [
      [/AMARELACAPELLI/g, 'AMARELA'],
      [/ESCOVA \d{4} /g, 'ESCOVA '],
    ],
    format: {
      columns: {
        reference: [0, 95],
        name: [95, 350],
        price: [350, 400],
        ean: [400, 476],
        unitsPerBox: [476, 600],
      },
      rowAssignment: 'nearest',
      maxRowDistance: 7,
      detectSections: false,
    },
  },
  {
    source: 'table',
    slug: 'wahl',
    name: 'Wahl',
    priceTableYear: 2026,
    priceType: 'recommendedRetail',
    file: 'data/source/wahl.pdf',
    defaultCategory: 'barbearia',
    groupVariantsBySize: false,
    nameFixes: [
      [/\bTM\b|™|®/g, ''],
      [/(\p{Lu}{3,})TM\b/gu, '$1'],
      [/SHAQuantR/g, 'SHAVER'],
      [/Shabe/g, 'Shave'],
      [/^MAGNÉTICOS /, ''],
      [/^#(\d)$/, 'Pente de encaixe Premium #$1'],
    ],
    rowFixes: {
      '0093-6080': { name: 'Frasco spray alumínio' },
      '03166': { name: 'Conjunto de pentes de encaixe #1 – 4 negros' },
      '20102-0460': { name: 'Home Pro 300', ean: '5996415034240' },
    },
    categoryRules: [
      {
        pattern: /depila|lady shaver|bikini|sobrancelhas/i,
        category: 'depilacao',
      },
      {
        pattern: /secador|prancha|modelador|difusor|airstyler|vanquish stand/i,
        category: 'aparelhos-acessorios',
      },
    ],
    format: {
      columns: {
        reference: [0, 76],
        name: [76, 150],
        ean: [150, 198],
        description: [198, 375],
        unitsPerBox: [375, 405],
        price: [405, 440],
        image: [446, 512],
      },
      rowAssignment: 'following',
      maxRowDistance: 36,
      detectSections: false,
      referencePattern: /\d/,
      headerWords: /^(Art-Nr\.|Nome|Bar-Code|Descrição|Quant|PVP|Foto|Kit)$/,
      imageBackground: { minLevel: 185, maxChroma: 60 },
    },
  },
];

const ALL: RegExp = /./;

const detectedTable = (
  slug: string,
  name: string,
  priceTableYear: number,
  defaultCategory: CategorySlug,
  options: Partial<
    Pick<TableBrandConfig, 'categoryRules' | 'nameFixes' | 'format'>
  > = {},
): TableBrandConfig => ({
  source: 'table',
  slug,
  name,
  priceTableYear,
  file: `data/source/${slug}.pdf`,
  defaultCategory,
  groupVariantsBySize: true,
  genericCategoryRules: true,
  ...options,
});

const only = (category: CategorySlug) => ({
  categoryRules: [{ pattern: ALL, category }],
});

const manual = (
  slug: string,
  name: string,
  priceTableYear: number,
  defaultCategory: CategorySlug = 'tratamento-cuidado',
): ManualBrandConfig => ({
  source: 'manual',
  slug,
  name,
  priceTableYear,
  file: `data/manual/${slug}.json`,
  defaultCategory,
});

BRANDS.push(
  manual('l-oreal', "L'Oréal Professionnel", 2026),
  manual('nioxin', 'Nioxin', 2026),
  manual('wella', 'Wella Professionals', 2026),
  {
    ...manual('dona-flora', 'Dona Flora', 2023),
    priceType: 'recommendedRetail',
  },
  manual('revlon', 'Revlon Professional', 2026),
  manual('mutual-smile', 'Mutual Smile', 2026),
  detectedTable(
    'abril-et-nature',
    'Abril et Nature',
    2026,
    'tratamento-cuidado',
  ),
  detectedTable(
    'agv',
    'AGV',
    2026,
    'aparelhos-acessorios',
    only('aparelhos-acessorios'),
  ),
  detectedTable('andreia', 'Andreia', 2026, 'unhas-pestanas', {
    categoryRules: [
      {
        pattern: /descolor|lighten|oxidante/i,
        category: 'descoloracao-oxidantes',
      },
      { pattern: ALL, category: 'unhas-pestanas' },
    ],
  }),
  detectedTable(
    'aparelhos-e-acessorios',
    'Aparelhos e Acessórios',
    2026,
    'aparelhos-acessorios',
    only('aparelhos-acessorios'),
  ),
  detectedTable(
    'apraise',
    'Apraise',
    2024,
    'unhas-pestanas',
    only('unhas-pestanas'),
  ),
  detectedTable(
    'ardell',
    'Ardell',
    2026,
    'unhas-pestanas',
    only('unhas-pestanas'),
  ),
  detectedTable('asuer', 'Asuer', 2025, 'aparelhos-acessorios', {
    categoryRules: [
      { pattern: /^UNHAS/, category: 'unhas-pestanas' },
      { pattern: /^MAQUILHAGEM/, category: 'estetica-pele' },
      { pattern: ALL, category: 'aparelhos-acessorios' },
    ],
  }),
  detectedTable(
    'babyliss',
    'BaBylissPRO',
    2026,
    'aparelhos-acessorios',
    only('aparelhos-acessorios'),
  ),
  detectedTable('bandido', 'Bandido', 2026, 'barbearia'),
  detectedTable('berge', 'Bergê', 2026, 'styling'),
  detectedTable('black', 'Black', 2026, 'tratamento-cuidado', {
    nameFixes: [[/\bMASCARA\b/g, 'MÁSCARA']],
  }),
  detectedTable('ceras-depilatorias', 'Ceras Depilatórias', 2026, 'depilacao', {
    categoryRules: [
      { pattern: /MASSAGEM/, category: 'estetica-pele' },
      { pattern: ALL, category: 'depilacao' },
    ],
  }),
  detectedTable('color-design', 'Color Design', 2025, 'tratamento-cuidado'),
  detectedTable(
    'crazycolor',
    'Crazy Color',
    2026,
    'coloracao',
    only('coloracao'),
  ),
  detectedTable('dcm', 'DCM', 2026, 'tratamento-cuidado'),
  detectedTable('delia', 'Delia', 2026, 'estetica-pele', {
    categoryRules: [
      { pattern: /^(UNHAS|SOBRANCELHAS)/, category: 'unhas-pestanas' },
      { pattern: /depila/i, category: 'depilacao' },
      { pattern: /^CABELO/, category: 'tratamento-cuidado' },
      { pattern: ALL, category: 'estetica-pele' },
    ],
  }),
  detectedTable('dermacelsia', 'Dermacélsia', 2025, 'estetica-pele'),
  detectedTable(
    'dune-tesouras',
    'Dune Tesouras',
    2026,
    'aparelhos-acessorios',
    only('aparelhos-acessorios'),
  ),
  detectedTable(
    'elmot',
    'Elmot',
    2025,
    'aparelhos-acessorios',
    only('aparelhos-acessorios'),
  ),
  detectedTable('enzo', 'Enzo', 2026, 'tratamento-cuidado'),
  detectedTable(
    'enzo-acessorios',
    'Enzo Acessórios',
    2024,
    'aparelhos-acessorios',
  ),
  detectedTable(
    'eti',
    'ETI',
    2025,
    'aparelhos-acessorios',
    only('aparelhos-acessorios'),
  ),
  detectedTable('exitenn', 'Exitenn', 2024, 'tratamento-cuidado', {
    nameFixes: [[/\bMASCARA\b/g, 'MÁSCARA']],
  }),
  detectedTable(
    'framar',
    'Framar',
    2024,
    'aparelhos-acessorios',
    only('aparelhos-acessorios'),
  ),
  detectedTable(
    'gel-ultra-sons',
    'Gel Ultra Sons',
    2026,
    'estetica-pele',
    only('estetica-pele'),
  ),
  detectedTable('hayppy', 'Hayppy', 2026, 'coloracao', only('coloracao')),
  detectedTable(
    'hicut',
    'Hicut',
    2025,
    'aparelhos-acessorios',
    only('aparelhos-acessorios'),
  ),
  detectedTable('hidran', 'Hidran', 2024, 'tratamento-cuidado'),
  detectedTable('ischia', 'Ischia', 2026, 'estetica-pele', {
    categoryRules: [
      { pattern: /^CABELO/, category: 'tratamento-cuidado' },
      { pattern: /depila/i, category: 'depilacao' },
      { pattern: ALL, category: 'estetica-pele' },
    ],
  }),
  detectedTable(
    'ivybears',
    'IvyBears',
    2026,
    'tratamento-cuidado',
    only('tratamento-cuidado'),
  ),
  detectedTable(
    'jrl',
    'JRL',
    2026,
    'aparelhos-acessorios',
    only('aparelhos-acessorios'),
  ),
  detectedTable(
    'junctiox',
    'Junctiox',
    2024,
    'tratamento-cuidado',
    only('tratamento-cuidado'),
  ),
  detectedTable('kuul', 'Kuul', 2026, 'barbearia'),
  detectedTable('limhair', 'LimHair', 2026, 'aparelhos-acessorios', {
    ...only('aparelhos-acessorios'),
    format: {
      columns: {
        reference: [30, 102],
        name: [102, 340],
        price: [340, 396],
        image: [396, 466],
        ean: [466, 560],
      },
      rowAssignment: 'nearest',
      maxRowDistance: 20,
      detectSections: true,
      ignoredWords: CALC_IGNORED_WORDS,
    },
  }),
  detectedTable(
    'lizze',
    'Lizze',
    2026,
    'aparelhos-acessorios',
    only('aparelhos-acessorios'),
  ),
  detectedTable('look-coloor', 'Look Coloor', 2025, 'tratamento-cuidado'),
  detectedTable('mimare', 'Mimare', 2026, 'tratamento-cuidado'),
  detectedTable('modus', 'Modus', 2026, 'barbearia'),
  detectedTable('mooth', 'Mooth', 2026, 'tratamento-cuidado'),
  detectedTable('morfose', 'Morfose', 2026, 'tratamento-cuidado'),
  detectedTable(
    'mrd',
    'MRD',
    2026,
    'aparelhos-acessorios',
    only('aparelhos-acessorios'),
  ),
  detectedTable('nutricells', 'NutriCells', 2024, 'tratamento-cuidado'),
  detectedTable('osmo', 'Osmo', 2026, 'tratamento-cuidado'),
  detectedTable('ossion', 'Ossion', 2026, 'barbearia'),
  detectedTable(
    'panasonic',
    'Panasonic',
    2026,
    'aparelhos-acessorios',
    only('aparelhos-acessorios'),
  ),
  detectedTable('rap', 'RAP', 2024, 'tratamento-cuidado'),
  detectedTable(
    'sara-simar',
    'Sara Simar',
    2026,
    'estetica-pele',
    only('estetica-pele'),
  ),
  detectedTable('serenna', 'Serenna', 2026, 'tratamento-cuidado'),
  detectedTable('she', 'She', 2026, 'tratamento-cuidado', {
    categoryRules: [{ pattern: /EXTENS/, category: 'aparelhos-acessorios' }],
  }),
  detectedTable('sibel', 'Sibel', 2025, 'aparelhos-acessorios'),
  detectedTable('sinep', 'Sinep', 2026, 'barbearia'),
  detectedTable('staleks', 'Staleks', 2025, 'unhas-pestanas', {
    categoryRules: [
      { pattern: /depila/i, category: 'depilacao' },
      { pattern: /celulose/i, category: 'descartaveis-texteis' },
      { pattern: ALL, category: 'unhas-pestanas' },
    ],
  }),
  detectedTable('stargazer', 'Stargazer', 2024, 'coloracao', only('coloracao')),
  detectedTable(
    'stylecraft',
    'StyleCraft',
    2026,
    'aparelhos-acessorios',
    only('aparelhos-acessorios'),
  ),
  detectedTable(
    'termix',
    'Termix',
    2025,
    'aparelhos-acessorios',
    only('aparelhos-acessorios'),
  ),
  detectedTable(
    'toalhas-felpo',
    'Toalhas Felpo',
    2026,
    'descartaveis-texteis',
    only('descartaveis-texteis'),
  ),
  detectedTable('vivants', 'Vivants', 2026, 'tratamento-cuidado'),
);
