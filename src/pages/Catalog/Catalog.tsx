import { Search, X } from 'lucide-react';
import type { Brand, Category, Product } from '../../types/catalogue.types';
import Button from '../../ui/Button';
import PriceNote from '../../ui/PriceNote';
import ProductGrid from '../../ui/ProductGrid';
import SectionHeading from '../../ui/SectionHeading';
import { formatProductCount } from '../../utils/format';

export interface CatalogFilters {
  query: string;
  brand: string;
  category: string;
}

interface CatalogProps {
  filters: CatalogFilters;
  results: Product[];
  brands: Brand[];
  categories: Category[];
  onFiltersChange: (changes: Partial<CatalogFilters>) => void;
}

const selectClassName =
  'h-11 w-full border border-line bg-white px-3 text-sm outline-none focus:border-ink sm:w-56';

const Catalog = ({
  filters,
  results,
  brands,
  categories,
  onFiltersChange,
}: CatalogProps) => {
  const hasFilters = Boolean(
    filters.query || filters.brand || filters.category,
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <SectionHeading as="h1" eyebrow="Catálogo" title="Produtos">
        <PriceNote mentionsRecommendedRetail />
      </SectionHeading>

      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <label className="flex h-11 flex-1 items-center gap-2 border border-line bg-white px-3 focus-within:border-ink">
          <Search size={16} className="shrink-0 text-muted" />
          <input
            type="search"
            value={filters.query}
            onChange={(event) => onFiltersChange({ query: event.target.value })}
            placeholder="Nome, marca, referência ou código de barras"
            aria-label="Procurar produtos"
            className="w-full bg-transparent text-sm outline-none"
          />
        </label>
        <select
          aria-label="Filtrar por marca"
          value={filters.brand}
          onChange={(event) => onFiltersChange({ brand: event.target.value })}
          className={selectClassName}
        >
          <option value="">Todas as marcas</option>
          {brands.map((brand) => (
            <option key={brand.slug} value={brand.slug}>
              {brand.name}
            </option>
          ))}
        </select>
        <select
          aria-label="Filtrar por categoria"
          value={filters.category}
          onChange={(event) =>
            onFiltersChange({ category: event.target.value })
          }
          className={selectClassName}
        >
          <option value="">Todas as categorias</option>
          {categories.map((category) => (
            <option key={category.slug} value={category.slug}>
              {category.name}
            </option>
          ))}
        </select>
        {hasFilters && (
          <Button
            variant="ghost"
            onClick={() =>
              onFiltersChange({ query: '', brand: '', category: '' })
            }
          >
            <X size={14} /> Limpar
          </Button>
        )}
      </div>

      <p className="mb-4 text-sm text-muted">
        {formatProductCount(results.length)}
      </p>

      {results.length > 0 ? (
        <ProductGrid
          key={`${filters.query}|${filters.brand}|${filters.category}`}
          products={results}
        />
      ) : (
        <div className="bg-white px-6 py-16 text-center">
          <p className="font-display text-3xl">Sem resultados</p>
          <p className="mt-2 text-sm text-muted">
            Experimente outra palavra ou limpe os filtros. Se não encontrar o
            que procura, inclua-o nas observações do pedido.
          </p>
        </div>
      )}
    </div>
  );
};

export default Catalog;
