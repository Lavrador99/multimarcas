import { useState } from 'react';
import { useCatalogue } from '../../contexts/CatalogueContext';
import type { Product } from '../../types/catalogue.types';
import Button from '../Button';
import ProductCard from '../ProductCard';

interface ProductGridProps {
  products: Product[];
  pageSize?: number;
  showBrand?: boolean;
}

const ProductGrid = ({
  products,
  pageSize = 48,
  showBrand = true,
}: ProductGridProps) => {
  const { brandsBySlug } = useCatalogue();
  const [visibleCount, setVisibleCount] = useState(pageSize);
  const visibleProducts = products.slice(0, visibleCount);

  return (
    <div>
      <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
        {visibleProducts.map((product) => (
          <li key={product.slug} className="flex">
            <ProductCard
              product={product}
              brand={
                showBrand ? brandsBySlug.get(product.brandSlug) : undefined
              }
              priceType={brandsBySlug.get(product.brandSlug)?.priceType}
            />
          </li>
        ))}
      </ul>
      {products.length > visibleCount && (
        <div className="mt-10 flex flex-col items-center gap-3">
          <p className="text-sm text-muted">
            A mostrar {visibleCount} de {products.length} produtos
          </p>
          <Button
            variant="secondary"
            onClick={() => setVisibleCount((count) => count + pageSize)}
          >
            Mostrar mais
          </Button>
        </div>
      )}
    </div>
  );
};

export default ProductGrid;
