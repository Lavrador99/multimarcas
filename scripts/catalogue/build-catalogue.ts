import {
  copyFileSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import path from 'node:path';
import type {
  Brand,
  Catalogue,
  CategorySlug,
  Product,
  Variant,
} from '../../src/types/catalogue.types';
import {
  BRANDS,
  type BrandConfig,
  type ManualBrandConfig,
  type TableBrandConfig,
} from './brands.config';
import { GENERIC_CATEGORY_RULES } from './category-rules';
import { detectTableFormat } from './detect-columns';
import { cropImage, renderPages } from './images';
import { readPdfPages } from './pdf-words';
import {
  extractTable,
  type ExtractedRow,
  type ImageBox,
} from './table-extractor';
import {
  formatSize,
  normalizeGtin,
  slugify,
  splitSizeSuffix,
  toTitleCase,
} from './text';

interface ManualProduct {
  line?: string;
  category: CategorySlug;
  name: string;
  description?: string;
  variants: Omit<Variant, 'id'>[];
}

const ROOT = path.resolve(import.meta.dirname, '../..');
const PUBLIC_DIR = path.join(ROOT, 'public');
const IMAGES_DIR = path.join(PUBLIC_DIR, 'images/products');
const MANUAL_IMAGES_DIR = path.join(ROOT, 'data/manual/images');
const CACHE_DIR = path.join(ROOT, 'data/.cache/pages');
const OUTPUT_FILE = path.join(ROOT, 'src/data/catalogue.json');

const uniqueId = (used: Set<string>, base: string) => {
  let id = base;
  for (let suffix = 2; used.has(id); suffix += 1) {
    id = `${base}-${suffix}`;
  }
  used.add(id);
  return id;
};

const categoryOf = (config: BrandConfig, text: string) =>
  [
    ...(config.categoryRules ?? []),
    ...(config.genericCategoryRules ? GENERIC_CATEGORY_RULES : []),
  ].find((rule) => rule.pattern.test(text))?.category ?? config.defaultCategory;

const applyFixes = (
  config: TableBrandConfig,
  row: ExtractedRow,
): ExtractedRow => {
  const rowFix = row.reference ? config.rowFixes?.[row.reference] : undefined;
  const name = (config.nameFixes ?? []).reduce(
    (current, [pattern, replacement]) => current.replace(pattern, replacement),
    rowFix?.name ?? row.name,
  );
  return {
    ...row,
    name: name.replace(/\s+/g, ' ').trim(),
    ean: rowFix?.ean ?? row.ean,
  };
};

interface PendingVariant {
  variant: Variant;
  imageBox?: ImageBox;
}

const buildTableBrand = async (
  config: TableBrandConfig,
  usedIds: Set<string>,
) => {
  const pages = readPdfPages(path.join(ROOT, config.file));
  const format = config.format ?? detectTableFormat(pages);
  const rows = extractTable(format, pages)
    .map((row) => applyFixes(config, row))
    .filter((row) => row.name);
  const products = new Map<string, Product & { pending: PendingVariant[] }>();
  const sections = new Map<string, string | undefined>();

  rows.forEach((row, index) => {
    const split = row.size
      ? { baseName: row.name, size: row.size }
      : config.groupVariantsBySize
        ? splitSizeSuffix(row.name)
        : { baseName: row.name, size: undefined };
    // Some tables put the size in the section heading (e.g. "LATA 800GR") instead of the row.
    const sectionSize =
      config.groupVariantsBySize && !split.size && row.section
        ? splitSizeSuffix(row.section).size
        : undefined;
    const size = split.size ?? sectionSize;
    const baseName = split.baseName.replace(/\s+(de|da|do|com|c\/|em)$/i, '');
    const name = toTitleCase(baseName);
    const key = !config.groupVariantsBySize
      ? String(index)
      : sectionSize
        ? `|${name}`
        : `${row.section ?? ''}|${name}`;
    let product = products.get(key);
    if (!product) {
      product = {
        slug: '',
        brandSlug: config.slug,
        category: categoryOf(
          config,
          `${row.section ?? ''} ${row.name} ${row.description ?? ''}`,
        ),
        name,
        description: row.description,
        variants: [],
        pending: [],
      };
      products.set(key, product);
      sections.set(key, row.section);
    }
    const sizeLabel =
      [size && formatSize(size), row.color].filter(Boolean).join(' · ') ||
      undefined;
    const isRepeated = product.pending.some(
      ({ variant }) => variant.label === sizeLabel,
    );
    const label =
      isRepeated && row.reference
        ? [sizeLabel, `Ref. ${row.reference}`].filter(Boolean).join(' · ')
        : sizeLabel;
    product.pending.push({
      variant: {
        id: uniqueId(
          usedIds,
          `${config.slug}-${slugify(row.reference ?? `${baseName} ${size ?? ''}`)}`,
        ),
        label,
        reference: row.reference,
        ean: normalizeGtin(row.ean),
        priceCents: row.priceCents,
        unitsPerBox: row.unitsPerBox,
      },
      imageBox: row.imageBox,
    });
  });

  const pagePath = format.columns.image
    ? renderPages(
        path.join(ROOT, config.file),
        path.join(CACHE_DIR, config.slug),
      )
    : undefined;

  // Ranges often reuse generic names ("Shampoo"), so the section tells them apart.
  const groups = [...products.entries()];
  const names = groups.map(([key, { name }]) => {
    const section = sections.get(key);
    const sameNameSections = groups
      .filter(([, other]) => other.name === name)
      .map(([otherKey]) => sections.get(otherKey));
    return section && new Set(sameNameSections).size > 1
      ? `${toTitleCase(section)} ${name}`
      : name;
  });

  const result: Product[] = [];
  for (const [index, [, { pending, ...product }]] of groups.entries()) {
    product.name = names[index];
    const variants: Variant[] = [];
    for (const { variant, imageBox } of pending) {
      const imagePath = `images/products/${config.slug}/${variant.id}.webp`;
      const hasImage =
        pagePath && imageBox
          ? await cropImage(
              pagePath(imageBox.page),
              imageBox,
              path.join(PUBLIC_DIR, imagePath),
              format.imageBackground,
            )
          : false;
      variants.push(
        hasImage ? { ...variant, image: `/${imagePath}` } : variant,
      );
    }
    result.push({
      ...product,
      slug: uniqueId(usedIds, slugify(`${config.slug} ${product.name}`)),
      variants,
    });
  }
  return result;
};

const buildManualBrand = (
  config: ManualBrandConfig,
  usedIds: Set<string>,
): Product[] => {
  const manualProducts = JSON.parse(
    readFileSync(path.join(ROOT, config.file), 'utf8'),
  ) as ManualProduct[];
  return manualProducts.map((product) => ({
    ...product,
    slug: uniqueId(usedIds, slugify(`${config.slug} ${product.name}`)),
    brandSlug: config.slug,
    variants: product.variants.map((variant) => {
      const id = uniqueId(
        usedIds,
        `${config.slug}-${slugify(variant.reference ?? `${product.name} ${variant.label ?? ''}`)}`,
      );
      const ean = normalizeGtin(variant.ean);
      if (!variant.image) {
        return { ...variant, id, ean };
      }
      // Manual images are file names inside data/manual/images/<brand>/.
      const imagePath = `images/products/${config.slug}/${id}${path.extname(variant.image)}`;
      mkdirSync(path.join(IMAGES_DIR, config.slug), { recursive: true });
      copyFileSync(
        path.join(MANUAL_IMAGES_DIR, config.slug, variant.image),
        path.join(PUBLIC_DIR, imagePath),
      );
      return { ...variant, id, ean, image: `/${imagePath}` };
    }),
  }));
};

const main = async () => {
  rmSync(IMAGES_DIR, { recursive: true, force: true });
  const usedIds = new Set<string>();
  const brands: Brand[] = [];
  const products: Product[] = [];

  for (const config of BRANDS) {
    const brandProducts =
      config.source === 'table'
        ? await buildTableBrand(config, usedIds)
        : buildManualBrand(config, usedIds);
    brands.push({
      slug: config.slug,
      name: config.name,
      priceTableYear: config.priceTableYear,
      priceType: config.priceType,
    });
    products.push(...brandProducts);
    const variantCount = brandProducts.reduce(
      (total, product) => total + product.variants.length,
      0,
    );
    const imageCount = brandProducts.reduce(
      (total, product) =>
        total + product.variants.filter((variant) => variant.image).length,
      0,
    );
    console.log(
      `${config.name}: ${brandProducts.length} produtos, ${variantCount} variantes, ${imageCount} imagens`,
    );
  }

  const catalogue: Catalogue = {
    brands: brands.sort((a, b) => a.name.localeCompare(b.name, 'pt-PT')),
    products,
  };
  writeFileSync(OUTPUT_FILE, `${JSON.stringify(catalogue, null, 2)}\n`);
};

await main();
