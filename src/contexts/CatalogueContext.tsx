import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Brand, Catalogue, Product, Variant } from '../types/catalogue.types';
import { createProductSearch } from '../utils/search';

interface VariantEntry {
  brand: Brand;
  product: Product;
  variant: Variant;
}

export interface CatalogueValue {
  brands: Brand[];
  products: Product[];
  brandsBySlug: Map<string, Brand>;
  productsBySlug: Map<string, Product>;
  variantsById: Map<string, VariantEntry>;
  searchProducts: (query: string) => Product[];
}

const CatalogueContext = createContext<CatalogueValue | undefined>(undefined);

const indexCatalogue = ({ brands, products }: Catalogue): CatalogueValue => {
  const brandsBySlug = new Map(brands.map((brand) => [brand.slug, brand]));
  const variantsById = new Map<string, VariantEntry>();
  products.forEach((product) => {
    const brand = brandsBySlug.get(product.brandSlug);
    if (!brand) {
      return;
    }
    product.variants.forEach((variant) => variantsById.set(variant.id, { brand, product, variant }));
  });
  return {
    brands,
    products,
    brandsBySlug,
    productsBySlug: new Map(products.map((product) => [product.slug, product])),
    variantsById,
    searchProducts: createProductSearch(products, brandsBySlug),
  };
};

interface CatalogueProviderProps {
  children: ReactNode;
}

export const CatalogueProvider = ({ children }: CatalogueProviderProps) => {
  const [catalogue, setCatalogue] = useState<CatalogueValue>();

  useEffect(() => {
    let isActive = true;
    import('../data/catalogue.json').then((module) => {
      if (isActive) {
        setCatalogue(indexCatalogue(module.default as Catalogue));
      }
    });
    return () => {
      isActive = false;
    };
  }, []);

  if (!catalogue) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm tracking-[0.3em] text-muted uppercase">
        A carregar catálogo…
      </div>
    );
  }

  return <CatalogueContext.Provider value={catalogue}>{children}</CatalogueContext.Provider>;
};

export const useCatalogue = () => {
  const context = useContext(CatalogueContext);
  if (!context) {
    throw new Error('useCatalogue must be used within a CatalogueProvider');
  }
  return context;
};
