import { describe, expect, it } from 'vitest';
import type { Brand, Product } from '../types/catalogue.types';
import { createProductSearch, normalizeText } from './search';

describe('normalizeText', () => {
  it('removes accents, apostrophes and case', () => {
    expect(normalizeText("L'Oréal")).toBe('loreal');
    expect(normalizeText('Coloração  Pó-Descolorante')).toBe('coloracao po descolorante');
  });
});

describe('createProductSearch', () => {
  const brands = new Map<string, Brand>([
    ['loreal', { slug: 'loreal', name: "L'Oréal", priceTableYear: 2026 }],
    ['risfort', { slug: 'risfort', name: 'Risfort', priceTableYear: 2026 }],
  ]);
  const products: Product[] = [
    {
      slug: 'loreal-majirel',
      brandSlug: 'loreal',
      category: 'coloracao',
      name: 'Majirel',
      variants: [{ id: 'a', priceCents: 900, label: '50 ml' }],
    },
    {
      slug: 'risfort-po-descolorante',
      brandSlug: 'risfort',
      category: 'descoloracao-oxidantes',
      name: 'Pó Descolorante',
      variants: [{ id: 'b', priceCents: 2000, reference: 'B119', ean: '8436006860393' }],
    },
  ];
  const search = createProductSearch(products, brands);

  it('returns every product for an empty query', () => {
    expect(search('  ')).toEqual(products);
  });

  it('finds a brand typed without accents or apostrophe', () => {
    expect(search('loreal').map((product) => product.slug)).toEqual(['loreal-majirel']);
  });

  it('finds a product typed without accents and with a small typo', () => {
    expect(search('descolorant').map((product) => product.slug)).toContain('risfort-po-descolorante');
  });

  it('requires every word of the query to match', () => {
    expect(search('po descolorante').map((product) => product.slug)).toEqual(['risfort-po-descolorante']);
    expect(search('majirel descolorante')).toEqual([]);
  });

  it('finds a product by reference and by barcode', () => {
    expect(search('b119')[0].slug).toBe('risfort-po-descolorante');
    expect(search('8436006860393')[0].slug).toBe('risfort-po-descolorante');
  });
});
