import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CATEGORIES } from '../../catalogue/categories';
import { useCatalogue } from '../../contexts/CatalogueContext';
import Catalog, { type CatalogFilters } from './Catalog';

const CatalogContainer = () => {
  const { brands, products, searchProducts } = useCatalogue();
  const [searchParams, setSearchParams] = useSearchParams();

  const filters: CatalogFilters = {
    query: searchParams.get('q') ?? '',
    brand: searchParams.get('brand') ?? '',
    category: searchParams.get('category') ?? '',
  };

  // Fuzzy search over the whole catalogue is the expensive step; keep it out of unrelated renders.
  const searchResults = useMemo(
    () => searchProducts(filters.query),
    [searchProducts, filters.query],
  );

  const results = searchResults.filter(
    (product) =>
      (!filters.brand || product.brandSlug === filters.brand) &&
      (!filters.category || product.category === filters.category),
  );

  const availableCategories = CATEGORIES.filter((category) =>
    products.some((product) => product.category === category.slug),
  );

  const handleFiltersChange = (changes: Partial<CatalogFilters>) => {
    const next = { ...filters, ...changes };
    setSearchParams(
      Object.fromEntries(
        [
          ['q', next.query],
          ['brand', next.brand],
          ['category', next.category],
        ].filter(([, value]) => value),
      ),
      { replace: true },
    );
  };

  return (
    <Catalog
      filters={filters}
      results={results}
      brands={brands}
      categories={availableCategories}
      onFiltersChange={handleFiltersChange}
    />
  );
};

export default CatalogContainer;
