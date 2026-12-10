import { Link } from 'react-router-dom';
import type { Brand, Product } from '../../types/catalogue.types';
import { formatPrice } from '../../utils/format';
import PriceTypeBadge from '../PriceTypeBadge';
import ProductImage from '../ProductImage';

interface ProductCardProps {
  product: Product;
  brand?: Brand;
  priceType?: Brand['priceType'];
}

const ProductCard = ({ product, brand, priceType }: ProductCardProps) => {
  const prices = product.variants.map((variant) => variant.priceCents);
  const minPrice = Math.min(...prices);
  const hasPriceRange = prices.some((price) => price !== minPrice);
  const image = product.variants.find((variant) => variant.image)?.image;

  return (
    <Link
      to={`/products/${product.slug}`}
      className="group flex w-full flex-col border border-transparent bg-white transition hover:border-line hover:shadow-[0_12px_30px_-18px_rgba(29,27,26,0.35)]"
    >
      <ProductImage src={image} alt={product.name} />
      <div className="flex flex-1 flex-col gap-1 border-t border-cream p-4">
        {brand && (
          <p className="text-[0.65rem] tracking-[0.25em] text-bronze uppercase">
            {brand.name}
          </p>
        )}
        <h3 className="leading-snug group-hover:text-bronze-dark">
          {product.name}
        </h3>
        <p className="mt-auto pt-2 text-sm text-muted">
          {hasPriceRange && 'desde '}
          <span className="font-medium text-ink">{formatPrice(minPrice)}</span>
          <PriceTypeBadge priceType={priceType} />
          {product.variants.length > 1 &&
            ` · ${product.variants.length} opções`}
        </p>
      </div>
    </Link>
  );
};

export default ProductCard;
