import { existsSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { CATEGORIES } from '../catalogue/categories';
import type { Catalogue } from '../types/catalogue.types';
import catalogueJson from './catalogue.json';

const catalogue = catalogueJson as Catalogue;
const variants = catalogue.products.flatMap((product) => product.variants);
const categorySlugs = new Set<string>(CATEGORIES.map((category) => category.slug));
const brandSlugs = new Set(catalogue.brands.map((brand) => brand.slug));

const duplicates = (values: string[]) => values.filter((value, index) => values.indexOf(value) !== index);

describe('catalogue data', () => {
  it('has unique product slugs and variant ids', () => {
    expect(duplicates(catalogue.products.map((product) => product.slug))).toEqual([]);
    expect(duplicates(variants.map((variant) => variant.id))).toEqual([]);
  });

  it('gives every product a name, a known brand, a known category and at least one variant', () => {
    const invalid = catalogue.products.filter(
      (product) =>
        !product.name.trim() ||
        !brandSlugs.has(product.brandSlug) ||
        !categorySlugs.has(product.category) ||
        product.variants.length === 0,
    );
    expect(invalid.map((product) => product.slug)).toEqual([]);
  });

  it('gives every variant a positive whole price in cents', () => {
    const invalid = variants.filter((variant) => !Number.isInteger(variant.priceCents) || variant.priceCents <= 0);
    expect(invalid.map((variant) => variant.id)).toEqual([]);
  });

  it('does not repeat a variant label inside the same product', () => {
    const repeated = catalogue.products.filter(
      (product) => duplicates(product.variants.flatMap((variant) => (variant.label ? [variant.label] : []))).length > 0,
    );
    expect(repeated.map((product) => product.slug)).toEqual([]);
  });

  it('points every image to a file that exists in public/', () => {
    const missing = variants.filter(
      (variant) => variant.image && !existsSync(path.join(process.cwd(), 'public', variant.image)),
    );
    expect(missing.map((variant) => variant.id)).toEqual([]);
  });
});
