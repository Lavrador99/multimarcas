import Fuse from 'fuse.js';
import { CATEGORY_NAMES } from '../catalogue/categories';
import type { Brand, Product } from '../types/catalogue.types';

export const normalizeText = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/['’`´]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

interface SearchDocument {
  product: Product;
  name: string;
  brand: string;
  context: string;
  codes: string;
}

export const createProductSearch = (products: Product[], brands: Map<string, Brand>) => {
  const documents: SearchDocument[] = products.map((product) => ({
    product,
    name: normalizeText(product.name),
    brand: normalizeText(brands.get(product.brandSlug)?.name ?? ''),
    context: normalizeText(
      [product.line, CATEGORY_NAMES[product.category], ...product.variants.map((variant) => variant.label)]
        .filter(Boolean)
        .join(' '),
    ),
    codes: normalizeText(
      product.variants.flatMap((variant) => [variant.reference, variant.ean]).filter(Boolean).join(' '),
    ),
  }));

  const keys = [
    { name: 'name', weight: 3 },
    { name: 'brand', weight: 2 },
    { name: 'context', weight: 1 },
    { name: 'codes', weight: 2 },
  ];
  const fuse = new Fuse(documents, { keys, threshold: 0.3, ignoreLocation: true });

  return (query: string) => {
    const tokens = normalizeText(query).split(' ').filter(Boolean);
    if (tokens.length === 0) {
      return products;
    }
    return fuse
      .search({ $and: tokens.map((token) => ({ $or: keys.map(({ name }) => ({ [name]: token })) })) })
      .map((result) => result.item.product);
  };
};
